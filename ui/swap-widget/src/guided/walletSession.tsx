import type { EdelNetwork } from "@edel-finance/sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LOOP_WALLET_LOGO_DATA_URI,
  LoopWalletNotFoundError,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
} from "../wallet.js";
import { Sheet, Spinner } from "./Controls.js";
export interface SessionProvider {
  on(
    event: "statusChanged",
    listener: (data: { connection: { isConnected: boolean } }) => void,
  ): unknown;
  on(
    event: "accountsChanged",
    listener: (data: { primary: boolean; partyId: string; status: string }[]) => void,
  ): unknown;
  removeListener(
    event: "statusChanged",
    listener: (data: { connection: { isConnected: boolean } }) => void,
  ): unknown;
  removeListener(
    event: "accountsChanged",
    listener: (data: { primary: boolean; partyId: string; status: string }[]) => void,
  ): unknown;
}

// Only remember which session to ask for. The provider owns its credentials.

interface WalletHint {
  network: EdelNetwork;
  name: string;
  partyId: string;
}

function saveWalletHint(key: string, hint: WalletHint | null) {
  try {
    if (hint) window.sessionStorage.setItem(key, JSON.stringify(hint));
    else window.sessionStorage.removeItem(key);
  } catch {
    // Connecting still works when tab storage is unavailable.
  }
}

function readWalletHint(key: string, network: EdelNetwork): WalletHint | null {
  try {
    const value = window.sessionStorage.getItem(key);
    if (!value) return null;
    const hint = JSON.parse(value);
    if (
      hint?.network === network &&
      typeof hint.name === "string" &&
      hint.name.trim() &&
      typeof hint.partyId === "string" &&
      hint.partyId.trim()
    )
      return hint;
  } catch {
    // Ignore missing or unreadable storage.
  }
  return null;
}

export function watchSession(provider: SessionProvider, partyId: string, lost: () => void) {
  const status = ({ connection }: { connection: { isConnected: boolean } }) => {
    if (!connection.isConnected) lost();
  };
  const accounts = (list: { primary: boolean; partyId: string; status: string }[]) => {
    const account = list.find((a) => a.primary) ?? list[0];
    if (!account || account.partyId !== partyId || account.status === "removed") lost();
  };
  provider.on("statusChanged", status);
  provider.on("accountsChanged", accounts);
  return () => {
    provider.removeListener("statusChanged", status);
    provider.removeListener("accountsChanged", accounts);
  };
}

interface WalletModalError {
  message: string;
  installUrl?: string;
  installLabel?: string;
}

export function resolveAdapterIcon(adapter: SwapWidgetWalletAdapter): string {
  if (adapter.icon) return adapter.icon;
  return adapter.name.toLowerCase().includes("loop")
    ? LOOP_WALLET_LOGO_DATA_URI
    : SUPA_WALLET_LOGO_DATA_URI;
}

interface SessionOptions<A extends SwapWidgetWalletAdapter> {
  network: EdelNetwork;
  adapters: readonly A[];
  storageKey?: string;
  onConnect?: (account: SwapWidgetWalletAccount) => void;
  onDisconnect?: (partyId: string) => void;
  onInvalidHint?: (partyId: string) => void;
  onError?: (error: Error) => void;
}

/** Call inside a network-keyed boundary. Never reconnect a different party silently. */
export function useSwapWallet<A extends SwapWidgetWalletAdapter>(options: SessionOptions<A>) {
  const { network, adapters, storageKey = "edel.swaps.wallet" } = options;
  const callbacks = useRef(options);
  callbacks.current = options;
  const [wallet, setWallet] = useState<{ partyId: string; adapter: A } | null>(null);
  const [restoring, setRestoring] = useState(() => readWalletHint(storageKey, network));
  const [open, setOpen] = useState(false);
  const [connectingName, setConnectingName] = useState<string | null>(null);
  const [error, setError] = useState<WalletModalError | null>(null);
  const attempt = useRef(0);
  const usedAdapter = useRef<A | undefined>(undefined);
  useEffect(
    () => () => {
      attempt.current++;
      usedAdapter.current?.dispose?.();
    },
    [],
  );
  useEffect(() => {
    if (!restoring) return;
    const adapter = adapters.find((a) => a.name === restoring.name);
    const token = ++attempt.current;
    queueMicrotask(async () => {
      if (token !== attempt.current) return;
      try {
        usedAdapter.current = adapter;
        const account = await adapter?.restoreSession?.(restoring.partyId);
        if (token !== attempt.current) return;
        if (adapter && account?.partyId === restoring.partyId) {
          setWallet({ adapter, partyId: account.partyId });
          callbacks.current.onConnect?.(account);
        } else {
          saveWalletHint(storageKey, null);
          callbacks.current.onInvalidHint?.(restoring.partyId);
        }
      } catch {
        // A temporary provider failure must not block manual connection.
      } finally {
        if (token === attempt.current) setRestoring(null);
      }
    });
    return () => {
      if (token === attempt.current) attempt.current++;
    };
  }, [adapters, restoring, storageKey]);
  const requestConnect = useCallback(() => {
    attempt.current++;
    setRestoring(null);
    setError(null);
    setOpen(true);
  }, []);
  const disconnect = useCallback(
    async (lost = false) => {
      attempt.current++;
      saveWalletHint(storageKey, null);
      setRestoring(null);
      setWallet(null);
      setOpen(false);
      setConnectingName(null);
      if (restoring) callbacks.current.onInvalidHint?.(restoring.partyId);
      if (!wallet) return;
      callbacks.current.onDisconnect?.(wallet.partyId);
      if (!lost)
        try {
          await wallet.adapter.disconnect?.();
        } catch {
          /* The local session was already cleared. */
        }
    },
    [wallet, restoring, storageKey],
  );
  useEffect(() => {
    const provider = wallet?.adapter.sessionProvider?.();
    if (!wallet || !provider?.on) return;
    return watchSession(provider, wallet.partyId, () => {
      void disconnect(true);
    });
  }, [wallet, disconnect]);
  const connect = async (adapter: A) => {
    const token = ++attempt.current;
    setConnectingName(adapter.name);
    setError(null);
    try {
      usedAdapter.current?.dispose?.();
      usedAdapter.current = adapter;
      const account = await adapter.connect();
      if (token !== attempt.current) return;
      if (!account.partyId?.trim()) throw Error("No active wallet account. Please try again.");
      setWallet({ adapter, partyId: account.partyId });
      saveWalletHint(
        storageKey,
        adapter.restoreSession ? { network, name: adapter.name, partyId: account.partyId } : null,
      );
      setOpen(false);
      callbacks.current.onConnect?.(account);
    } catch (err) {
      if (token !== attempt.current) return;
      const reason = err instanceof Error ? err : new Error(String(err));
      if (err instanceof SupaWalletNotFoundError || err instanceof LoopWalletNotFoundError)
        setError({
          message: reason.message,
          installUrl: err.installUrl,
          installLabel:
            err instanceof SupaWalletNotFoundError ? "Install Supanova" : "Install Loop Wallet",
        });
      else setError({ message: reason.message });
      callbacks.current.onError?.(reason);
    } finally {
      if (token === attempt.current) setConnectingName(null);
    }
  };
  return {
    wallet,
    adapters,
    disconnect: useCallback(() => disconnect(), [disconnect]),
    open,
    requestConnect,
    close: () => setOpen(false),
    connectingName,
    error,
    connect,
    restoring: !!restoring,
  };
}

export function SwapWalletSheet<A extends SwapWidgetWalletAdapter>({
  session,
}: {
  session: ReturnType<typeof useSwapWallet<A>>;
}) {
  const {
    open,
    adapters: baseAdapters,
    connectingName,
    error: walletError,
    connect: connectWallet,
    close,
  } = session;
  if (!open) return null;
  return (
    <div className="edel-swap-flow">
      <Sheet title="Connect Wallet" wallet busy={!!connectingName} close={close}>
        <p className="swaps-modal-subtitle">
          Choose a Canton Network wallet to sign swaps on Edel.
        </p>

        <div className="swaps-wallet-list">
          {baseAdapters.map((adapter) => {
            const isConnecting = connectingName === adapter.name;
            return (
              <button
                key={adapter.name}
                type="button"
                className="swaps-wallet-option"
                data-wallet-name={adapter.name}
                disabled={Boolean(connectingName)}
                onClick={() => {
                  void connectWallet(adapter);
                }}
              >
                <span className="swaps-wallet-option-left">
                  <img
                    src={resolveAdapterIcon(adapter)}
                    alt={adapter.name}
                    className="swaps-wallet-logo"
                  />
                  <span className="swaps-wallet-text">
                    <span className="swaps-wallet-name">{adapter.name}</span>
                    {adapter.subtitle ? (
                      <span className="swaps-wallet-desc">{adapter.subtitle}</span>
                    ) : null}
                  </span>
                </span>
                <span className="swaps-wallet-action">
                  {isConnecting ? (
                    <>
                      <Spinner /> Connecting…
                    </>
                  ) : (
                    "Connect"
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {walletError ? (
          <div className="swaps-modal-error" role="alert">
            <div>{walletError.message}</div>
            {walletError.installUrl ? (
              <a
                className="swaps-modal-install-link"
                href={walletError.installUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {walletError.installLabel ?? "Install Wallet"} &rarr;
              </a>
            ) : null}
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
