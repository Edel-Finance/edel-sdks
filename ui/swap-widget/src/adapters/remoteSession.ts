import { HttpTransport } from "@canton-network/core-rpc-transport";
import RemoteClient, {
  type MessageSignatureEvent,
  type PrepareExecuteParams,
  type StatusEvent,
  type TxChangedEvent,
  type Wallet,
} from "@canton-network/core-wallet-dapp-remote-rpc-client";
import { isPartyId } from "@edel-finance/supanova-core/lite";

export interface RemoteWalletOptions {
  name: string;
  rpcUrl: string;
  /** Exact origin permitted to receive prompts and return the connection token. */
  popupOrigin: string;
  networkId: string;
  /** Distinguish separate widgets using the same provider on one origin. */
  storageScope?: string;
}

function refused(message: string) {
  return Object.assign(new Error(message), { code: 4001 });
}

function activeAccount(account: Wallet | undefined, network: string): account is Wallet {
  return (
    account?.status === "allocated" &&
    !account.disabled &&
    isPartyId(account.partyId) &&
    !!account.publicKey?.trim() &&
    account.networkId === network
  );
}

function primary(wallets: Wallet[], network: string) {
  const candidates = wallets.length === 1 ? wallets : wallets.filter((wallet) => wallet.primary);
  const account = candidates.length === 1 ? candidates[0] : undefined;
  if (!activeAccount(account, network))
    throw Error("Choose an active account on the correct Canton network.");
  return account;
}

function eventData(event: MessageEvent) {
  const parsed = JSON.parse(event.data);
  return Array.isArray(parsed) && parsed.length === 1 && !parsed[0]?.partyId ? parsed[0] : parsed;
}

type Session = { rpc: RemoteClient; account: Wallet; events: EventSource };
type EventMap = {
  statusChanged: { connection: { isConnected: boolean } };
  accountsChanged: { primary: boolean; partyId: string; status: string }[];
};

/** Keep each provider's bearer, event stream and approval window isolated, including in embeds. */
export function remoteSession(options: RemoteWalletOptions) {
  const { name, networkId, popupOrigin } = options;
  const url = new URL(options.rpcUrl);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !popupOrigin.startsWith("https://") ||
    new URL(popupOrigin).origin !== popupOrigin
  )
    throw Error("Invalid wallet endpoint.");
  const key = JSON.stringify([
    "edel.cip0103",
    networkId,
    url.href,
    popupOrigin,
    options.storageScope,
  ]);
  const listeners: { [K in keyof EventMap]: Set<(value: EventMap[K]) => void> } = {
    statusChanged: new Set(),
    accountsChanged: new Set(),
  };
  const provider = {
    on<K extends keyof EventMap>(event: K, listener: (value: EventMap[K]) => void) {
      listeners[event].add(listener);
    },
    removeListener<K extends keyof EventMap>(event: K, listener: (value: EventMap[K]) => void) {
      listeners[event].delete(listener);
    },
  };
  let current: Session | undefined;
  let pending: AbortController | undefined;
  let generation = 0;
  // Chromium can report a closed stream during reload. Keep the grant for the new page.
  function pageHidden(event: PageTransitionEvent) {
    if (!event.persisted) dispose();
  }
  function dispose() {
    generation++;
    const session = current;
    current = undefined;
    if (session) {
      window.removeEventListener("pagehide", pageHidden);
      session.events.close();
    }
    pending?.abort();
  }
  function clear() {
    dispose();
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      /* storage may be disabled */
    }
  }
  function lost() {
    clear();
    for (const notify of listeners.statusChanged) notify({ connection: { isConnected: false } });
  }
  function checkStatus(status: StatusEvent) {
    if (
      !status.connection.isConnected ||
      !status.connection.isNetworkConnected ||
      status.network?.networkId !== networkId
    )
      throw Error(`Connect ${name} to ${networkId}.`);
  }
  async function identify(rpc: RemoteClient) {
    checkStatus(await rpc.request({ method: "status" }));
    return primary(await rpc.request({ method: "listAccounts" }), networkId);
  }
  async function attach(token: string, attempt: number, expected?: string, signal?: AbortSignal) {
    const rpc = new RemoteClient(new HttpTransport(url, token));
    const account = await identify(rpc);
    signal?.throwIfAborted();
    if (attempt !== generation || (expected && expected !== account.partyId))
      throw Error("Wallet account changed.");
    const streamUrl = new URL(url);
    streamUrl.pathname = `${streamUrl.pathname.replace(/\/$/, "")}/events`;
    streamUrl.searchParams.set("token", token);
    const events = new EventSource(streamUrl);
    current?.events.close();
    const session = { account, rpc, events };
    current = session;
    window.addEventListener("pagehide", pageHidden);
    const watch = (event: MessageEvent) => {
      if (current !== session) return;
      let accounts: EventMap["accountsChanged"];
      try {
        const data = eventData(event);
        if (event.type === "statusChanged") return checkStatus(data);
        const wallets: Wallet[] = Array.isArray(data) ? data : [data];
        const updated = primary(wallets, networkId);
        if (updated.partyId !== account.partyId || updated.publicKey !== account.publicKey)
          throw Error("Wallet account changed.");
        accounts = wallets
          .filter((wallet) => activeAccount(wallet, networkId))
          .map(({ partyId, primary, status }) => ({ partyId, primary, status }));
      } catch {
        return lost();
      }
      for (const notify of listeners.accountsChanged) notify(accounts);
    };
    events.addEventListener("statusChanged", watch);
    events.addEventListener("accountsChanged", watch);
    events.onerror = () => {
      if (current === session && events.readyState === EventSource.CLOSED) lost();
    };
    try {
      window.sessionStorage.setItem(key, JSON.stringify({ partyId: account.partyId, token }));
    } catch {
      /* session stays in memory */
    }
    return { partyId: account.partyId, address: account.publicKey };
  }

  // Reserve a window before awaiting the ledger or registry. Only a pinned wallet URL may open in it.
  async function prompt<T>(run: (popup: Window, signal: AbortSignal) => Promise<T>): Promise<T> {
    if (pending) throw Error("A wallet request is already open.");
    const popup = window.open("about:blank", "_blank", "popup,width=460,height=740");
    if (!popup) throw refused(`${name} popup blocked. Allow popups and retry.`);
    const controller = new AbortController();
    pending = controller;
    const { signal } = controller;
    let closedAt = 0;
    const closed = setInterval(() => {
      if (!popup.closed) return;
      closedAt ||= Date.now();
      // The close can precede the final wallet event. A missing receipt is never a rejection.
      if (Date.now() - closedAt >= 3000)
        controller.abort(Error("Wallet closed without confirmation."));
    }, 500);
    const timeout = setTimeout(
      () => controller.abort(Error("Wallet confirmation timed out.")),
      300_000,
    );
    const cancelled = new Promise<never>((_, reject) =>
      signal.addEventListener("abort", () => reject(signal.reason), { once: true }),
    );
    try {
      return await Promise.race([run(popup, signal), cancelled]);
    } finally {
      clearInterval(closed);
      clearTimeout(timeout);
      controller.abort();
      if (pending === controller) pending = undefined;
      popup.close();
    }
  }
  function navigate(popup: Window, userUrl: string | undefined, signal: AbortSignal) {
    signal.throwIfAborted();
    if (
      !userUrl ||
      new URL(userUrl).protocol !== "https:" ||
      new URL(userUrl).origin !== popupOrigin
    )
      throw Error("Unexpected wallet approval origin.");
    if (popup.closed) throw refused("Wallet popup closed before approval.");
    popup.location.href = userUrl;
  }
  async function connect() {
    if (pending) throw Error("A wallet request is already open.");
    clear();
    const attempt = generation;
    return prompt(async (popup, signal) => {
      const rpc = new RemoteClient(new HttpTransport(url));
      const { userUrl } = await rpc.request({ method: "connect" });
      const token = await new Promise<string>((resolve) => {
        const receive = (event: MessageEvent) => {
          if (
            event.source !== popup ||
            event.origin !== popupOrigin ||
            event.data?.type !== "SPLICE_WALLET_IDP_AUTH_SUCCESS"
          )
            return;
          if (typeof event.data.token === "string" && event.data.token) resolve(event.data.token);
        };
        window.addEventListener("message", receive, { signal });
        navigate(popup, userUrl, signal);
      });
      return attach(token, attempt, undefined, signal);
    });
  }
  async function restoreSession(expectedPartyId?: string) {
    const attempt = generation;
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(key) ?? "null");
      if (
        !saved ||
        typeof saved.token !== "string" ||
        !saved.token ||
        !isPartyId(saved.partyId) ||
        (expectedPartyId && saved.partyId !== expectedPartyId)
      )
        return null;
      return await attach(saved.token, attempt, saved.partyId);
    } catch {
      if (generation === attempt) clear();
      return null;
    }
  }
  async function disconnect() {
    const rpc = current?.rpc;
    clear();
    await rpc?.request({ method: "disconnect" });
  }
  function active() {
    if (!current) throw Error("Connect a wallet first.");
    return current;
  }
  async function verify(session: Session) {
    if (current !== session) throw Error("Wallet disconnected.");
    try {
      const account = await identify(session.rpc);
      if (
        current !== session ||
        account.partyId !== session.account.partyId ||
        account.publicKey !== session.account.publicKey
      )
        throw Error("Wallet account changed.");
    } catch (err) {
      if (current === session) lost();
      throw err;
    }
  }
  function waitForApproval(
    session: Session,
    signal: AbortSignal,
    event: "messageSignature" | "txChanged",
    id: string,
  ) {
    return new Promise<string>((resolve, reject) => {
      session.events.addEventListener(
        event,
        (message: MessageEvent) => {
          try {
            const result: MessageSignatureEvent | TxChangedEvent = eventData(message);
            if (
              event === "txChanged"
                ? !("commandId" in result) || result.commandId !== id
                : !("messageId" in result) || result.messageId !== id
            )
              return;
            if (result.status === "failed") {
              reject(
                Object.assign(Error(result.error?.message || "Wallet approval failed."), {
                  code: result.error?.code,
                }),
              );
            } else if (event === "txChanged" && result.status === "executed") {
              if (!result.payload.updateId?.trim()) throw Error();
              resolve(result.payload.updateId);
            } else if (event === "messageSignature" && result.status === "signed") {
              if (!("signature" in result) || !result.signature) throw Error();
              resolve(result.signature);
            }
          } catch {
            reject(Error("Invalid wallet confirmation."));
          }
        },
        { signal },
      );
    });
  }
  async function signMessage(message: string) {
    const session = active();
    return prompt(async (popup, signal) => {
      await verify(session);
      signal.throwIfAborted();
      const { messageId, userUrl } = await session.rpc.request({
        method: "signMessage",
        params: { message },
      });
      if (!messageId) throw Error("Missing wallet message reference.");
      const result = waitForApproval(session, signal, "messageSignature", messageId);
      navigate(popup, userUrl, signal);
      const signature = await result;
      await verify(session);
      return { signature, publicKey: session.account.publicKey };
    });
  }
  async function execute(
    build: (session: Session) => Promise<PrepareExecuteParams | undefined>,
    beforeSubmit?: () => void,
  ) {
    const session = active();
    return prompt(async (popup, signal) => {
      await verify(session);
      signal.throwIfAborted();
      const params = await build(session);
      if (!params) return;
      await verify(session);
      signal.throwIfAborted();
      const commandId = params.commandId || crypto.randomUUID();
      beforeSubmit?.();
      const { userUrl } = await session.rpc.request({
        method: "prepareExecute",
        params: { ...params, commandId },
      });
      const result = waitForApproval(session, signal, "txChanged", commandId);
      navigate(popup, userUrl, signal);
      return result;
    });
  }
  return {
    connect,
    disconnect,
    restoreSession,
    dispose,
    sessionProvider: () => provider,
    active,
    verify,
    signMessage,
    execute,
  };
}
