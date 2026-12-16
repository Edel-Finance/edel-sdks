import { afterEach, expect, test } from "bun:test";
import { type EdelClient, swapSigningWasRefused } from "@edel-finance/sdk";
import { findInstrument } from "@edel-finance/supanova-core/lite";
import { act } from "react";
import {
  COVE_RPC_URL,
  createCip0103WalletAdapter,
  createCoveWalletAdapter,
} from "../src/adapters/cip0103.js";
import { EdelSwapWidget } from "../src/index.js";
import {
  ALICE_PARTY,
  BOB_PARTY,
  makeOrder,
  makeQuote,
  makeRealtimeStub,
  setInputValue,
  setupHappyDom,
} from "./swapFixtures.js";

const networkId = "canton:mainnet";
const origin = "https://cove.qasara.ai";
const instrumentId = findInstrument(networkId, "USDCx")?.instrumentId;
const output = findInstrument(networkId, "QQQe")?.instrumentId;
const user = {
  partyId: ALICE_PARTY,
  networkId,
  primary: true,
  status: "allocated",
  publicKey: "public",
};
const order = {
  swapId: "rfq",
  quoteId: "quote",
  fromAsset: "USDCx",
  toAsset: "QQQe",
  minReceived: "0.198",
  fromAmount: "100",
  amountDecimal: "100.0000000000",
  instrumentId,
  senderPartyId: ALICE_PARTY,
  receiverPartyId: BOB_PARTY,
  memo: "rfq-123",
  expiresAtEpochMs: Date.now() + 60000,
};
const approval = {
  commands: [
    {
      CreateCommand: {
        templateId:
          "#utility-registry-app-v0:Utility.Registry.App.V0.Model.TransferPreapproval:TransferPreapproval",
        createArguments: {
          receiver: ALICE_PARTY,
          instrumentAdmin: output.admin,
          instrumentAllowances: [{ id: output.id }],
        },
      },
    },
  ],
  disclosedContracts: [],
  actAs: [ALICE_PARTY],
};
const details = { preapproval: { asset: "QQQe", instrumentId: output } };
const original = { fetch: globalThis.fetch, EventSource: globalThis.EventSource };
let cleanup: (() => Promise<void>) | undefined;
afterEach(async () => {
  await cleanup?.();
  Object.assign(globalThis, original);
});

function fixture(accounts?: (typeof user)[]) {
  const dom = setupHappyDom();
  const adapter = createCoveWalletAdapter({ network: "mainnet" });
  const state = {
    party: { ...user },
    holdingId: instrumentId,
    network: networkId,
    popupOrigin: origin,
    result: "executed",
    opens: 0,
    closed: 0,
    rpc: COVE_RPC_URL,
    requests: [] as string[],
    submissions: [] as Record<string, unknown>[],
    token: "",
    badRead: false,
    decline: false,
    blocked: false,
    registry: "",
  };
  let stream: EventTarget;
  class FakeSource extends dom.win.EventTarget {
    constructor(url: URL) {
      super();
      stream = this;
      expect(url.href).toBe(`${state.rpc}/events?token=grant`);
    }
    close() {
      state.closed++;
    }
  }
  function event(type: string, data: unknown) {
    stream.dispatchEvent(Object.assign(new Event(type), { data: JSON.stringify(data) }));
  }
  const open = () => {
    if (state.blocked) return null;
    state.opens++;
    const popup = {
      closed: false,
      close() {
        this.closed = true;
      },
      location: {
        set href(url: string) {
          queueMicrotask(() => {
            if (url.endsWith("/connect")) {
              for (const [source, host, token] of [
                [popup, "https://wrong.test", "wrong"],
                [dom.win, state.popupOrigin, "wrong"],
                [popup, state.popupOrigin, "grant"],
              ] as const) {
                const msg = new dom.win.MessageEvent("message", {
                  origin: host,
                  data: { type: "SPLICE_WALLET_IDP_AUTH_SUCCESS", token },
                });
                Object.defineProperty(msg, "source", { value: source });
                dom.win.dispatchEvent(msg);
              }
            } else if (url.endsWith("/message")) {
              event("messageSignature", {
                status: "signed",
                messageId: "wrong",
                signature: "wrong",
              });
              event("messageSignature", [
                { status: "signed", messageId: "id", signature: "approved" },
              ]);
            } else {
              const commandId = state.submissions.at(-1)?.commandId;
              event("txChanged", {
                status: "executed",
                commandId: "other",
                payload: { updateId: "wrong" },
              });
              event("txChanged", {
                status: "signed",
                commandId,
                payload: { signature: "signed only" },
              });
              if (state.result === "closure") return popup.close();
              if (state.result === "timeout") return;
              event("txChanged", {
                status: state.result === "unknown" ? "executed" : state.result,
                commandId,
                payload: { updateId: state.result === "unknown" ? "" : "settlement-id" },
                error: { code: 4001, message: "User declined" },
              });
            }
          });
        },
      },
    };
    return popup;
  };
  Object.assign(dom.win, { open });
  const fetchMock = async (url: string | URL, init: RequestInit) => {
    const payload = JSON.parse(String(init.body));
    if (String(url) !== state.rpc) {
      state.registry = String(url);
      return Response.json({
        factoryId: "factory",
        choiceContext: {
          choiceContextData: { values: {} },
          disclosedContracts: [
            { contractId: "factory", templateId: "Factory", createdEventBlob: "data" },
          ],
        },
      });
    }
    const { method, id, params } = payload;
    state.requests.push(method);
    const headers = new Headers(init.headers);
    if (method !== "connect") state.token = headers.get("Authorization") ?? "";
    const respond = (result: unknown) => Response.json({ jsonrpc: "2.0", id, result });
    if (method === "connect") {
      if (state.decline)
        return Response.json({
          jsonrpc: "2.0",
          id,
          error: { code: 4001, message: "User declined" },
        });
      return respond({ userUrl: `${state.popupOrigin}/connect` });
    }
    if (method === "status")
      return respond({
        network: { networkId: state.network },
        connection: { isConnected: true, isNetworkConnected: true },
      });
    if (method === "listAccounts") return respond(accounts ?? [state.party]);
    if (method === "ledgerApi") {
      if (state.badRead) return respond({});
      if (params.requestMethod === "get") return respond({ offset: 7 });
      return respond([
        {
          contractEntry: {
            JsActiveContract: {
              createdEvent: {
                contractId: "owned",
                interfaceViews: [
                  {
                    interfaceId: "pkg:Splice.Api.Token.HoldingV1:Holding",
                    viewValue: {
                      owner: ALICE_PARTY,
                      instrumentId: state.holdingId,
                      amount: "123.0000000001",
                      lock: null,
                    },
                  },
                ],
              },
            },
          },
        },
      ]);
    }
    if (method === "signMessage")
      return respond({ messageId: "id", userUrl: `${state.popupOrigin}/message` });
    if (method === "prepareExecute") {
      state.submissions.push(params);
      return respond({ userUrl: `${state.popupOrigin}/review` });
    }
    if (method === "disconnect") return respond(null);
    throw Error(method);
  };
  Object.assign(globalThis, { fetch: fetchMock, EventSource: FakeSource });
  cleanup = async () => {
    adapter.dispose?.();
    await dom.cleanup();
  };
  return { ...dom, adapter, state, event };
}

test("pins the popup origin and source, scopes storage and restores without a prompt", async () => {
  const { adapter, state } = fixture();
  expect(await adapter.connect()).toEqual({ partyId: ALICE_PARTY, address: "public" });
  expect(state.token).toBe("Bearer grant");
  expect(await adapter.getBalances?.()).toEqual({ USDCx: "123.0000000001" });
  expect(await adapter.signMessage("history")).toEqual({
    signature: "approved",
    publicKey: "public",
  });
  adapter.dispose?.();
  expect(
    await createCoveWalletAdapter({ network: "mainnet", storageScope: "other" }).restoreSession?.(),
  ).toBeNull();
  expect(await adapter.restoreSession?.(BOB_PARTY)).toBeNull();
  expect(await adapter.restoreSession?.(ALICE_PARTY)).toMatchObject({ partyId: ALICE_PARTY });
  expect(state.opens).toBe(2);
  await adapter.disconnect?.();
  expect(state.requests.at(-1)).toBe("disconnect");
  expect(state.closed).toBe(2);
  expect(await adapter.restoreSession?.()).toBeNull();
});
test("navigating away closes a pending event stream without revoking the next page’s session", async () => {
  const { adapter, state, win } = fixture();
  await adapter.connect();
  win.dispatchEvent(new win.Event("pagehide"));
  expect(state.closed).toBe(1);
  await expect(adapter.getBalances?.()).rejects.toThrow("Connect");
  expect(await adapter.restoreSession?.(ALICE_PARTY)).toMatchObject({ partyId: ALICE_PARTY });
  expect(state.opens).toBe(1);
});

test("supports a second provider without sharing a Cove grant", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  const config = {
    networkId,
    name: "Example",
    rpcUrl: "https://rpc.example.com/api",
    popupOrigin: "https://wallet.example.com",
    icon: "icon",
    instruments: [],
  };
  expect(() => createCip0103WalletAdapter({ ...config, rpcUrl: "http://wallet.test" })).toThrow();
  expect(() => createCoveWalletAdapter({ network: "testnet" as "mainnet" })).toThrow();
  const other = createCip0103WalletAdapter(config);
  expect(await other.restoreSession?.()).toBeNull();
  state.rpc = config.rpcUrl;
  state.popupOrigin = config.popupOrigin;
  expect((await other.connect()).partyId).toBe(ALICE_PARTY);
  await other.disconnect?.();
});
test("rejects blocked popups, refusals, unexpected hosts, inactive parties and non-mainnet sessions", async () => {
  const { adapter, state } = fixture();
  state.blocked = true;
  await expect(adapter.connect()).rejects.toThrow("popup blocked");
  state.blocked = false;
  state.decline = true;
  await expect(adapter.connect()).rejects.toMatchObject({ code: 4001 });
  state.decline = false;
  state.popupOrigin = "https://wrong.test";
  await expect(adapter.connect()).rejects.toThrow("origin");
  state.popupOrigin = origin;
  state.network = "canton:testnet";
  await expect(adapter.connect()).rejects.toThrow("mainnet");
  state.network = networkId;
  state.party.status = "removed";
  await expect(adapter.connect()).rejects.toThrow("active");
  expect(await adapter.restoreSession?.()).toBeNull();
});
test("multiple approved accounts require a unique primary, even when it is listed last", async () => {
  const alice = { ...user, primary: false };
  const bob = { ...user, partyId: BOB_PARTY, publicKey: "bob-key" };
  const { adapter } = fixture([alice, bob]);
  expect(await adapter.connect()).toEqual({ partyId: BOB_PARTY, address: "bob-key" });
  expect(await adapter.signMessage("history")).toMatchObject({ publicKey: "bob-key" });
  await adapter.disconnect?.();
  for (const primary of [false, true]) {
    alice.primary = primary;
    bob.primary = primary;
    await expect(adapter.connect()).rejects.toThrow("active account");
    expect(await adapter.restoreSession?.()).toBeNull();
  }
});
test("forwards validated account updates while the approved primary stays active", async () => {
  const { adapter, event } = fixture();
  await adapter.connect();
  const provider = adapter.sessionProvider?.();
  const updates: unknown[] = [];
  const listener = (accounts: unknown) => updates.push(accounts);
  provider?.on("accountsChanged", listener);
  const secondary = { ...user, primary: false, partyId: BOB_PARTY, publicKey: "bob-key" };
  event("accountsChanged", [[secondary, user]]);
  event("accountsChanged", [{ ...secondary, disabled: true }, user]);
  provider?.removeListener("accountsChanged", listener);
  event("accountsChanged", [user]);
  const primary = { partyId: ALICE_PARTY, primary: true, status: "allocated" };
  expect(updates).toEqual([
    [{ partyId: BOB_PARTY, primary: false, status: "allocated" }, primary],
    [primary],
  ]);
  expect(await adapter.getBalances?.()).toEqual({ USDCx: "123.0000000001" });
});
test("a replacement signing key for the same party cancels funding and disconnects once", async () => {
  const { adapter, event, state } = fixture();
  await adapter.connect();
  const notifications: string[] = [];
  const provider = adapter.sessionProvider?.();
  provider?.on("accountsChanged", () => notifications.push("accounts"));
  provider?.on("statusChanged", ({ connection }) => {
    if (!connection.isConnected) notifications.push("disconnected");
  });
  const funding = adapter.signAllocation?.(order);
  event("accountsChanged", [{ ...user, publicKey: "replacement" }]);
  await expect(funding).rejects.toThrow();
  event("statusChanged", { connection: { isConnected: false } });
  expect(notifications).toEqual(["disconnected"]);
  expect(state.submissions).toHaveLength(0);
  expect(await adapter.restoreSession?.()).toBeNull();
});
test("invalidates a changed or revoked account and never restores a different party", async () => {
  const { adapter, event, state } = fixture();
  await adapter.connect();
  let losses = 0;
  adapter.sessionProvider?.().on("statusChanged", () => {
    losses++;
  });
  event("accountsChanged", [[{ ...user, partyId: BOB_PARTY }]]);
  expect(losses).toBe(1);
  await expect(adapter.getBalances?.()).rejects.toThrow("Connect");
  await adapter.connect();
  event("statusChanged", { connection: { isConnected: false } });
  expect(losses).toBe(2);
  await adapter.connect();
  adapter.dispose?.();
  state.party.partyId = BOB_PARTY;
  expect(await adapter.restoreSession?.()).toBeNull();
});
test("rejects stale sender, insufficient funds, failed reads and changed authority before signing", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  for (const change of [
    { expiresAtEpochMs: 0 },
    { amountDecimal: "100.1" },
    { senderPartyId: BOB_PARTY },
    { instrumentId: { ...instrumentId, admin: "wrong" } },
    { amountDecimal: "1000", fromAmount: "1000" },
  ]) {
    await expect(adapter.signAllocation?.({ ...order, ...change })).rejects.toMatchObject({
      code: "signing_unavailable",
    });
  }
  state.badRead = true;
  await expect(adapter.getBalances?.()).rejects.toThrow("offset");
  state.badRead = false;
  state.party.partyId = BOB_PARTY;
  await expect(adapter.signAllocation?.(order)).rejects.toThrow();
  expect(state.submissions).toHaveLength(0);
});
test("rejects a lookalike preapproval package or a substituted package selection before prompting", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  const lookalike = structuredClone(approval);
  lookalike.commands[0].CreateCommand.templateId =
    "#unrelated:Utility.Registry.App.V0.Model.TransferPreapproval:TransferPreapproval";
  await expect(adapter.submitTransaction?.(lookalike, details)).rejects.toThrow();
  await expect(
    adapter.submitTransaction?.(
      { ...approval, packageIdSelectionPreference: ["a".repeat(64)] },
      details,
    ),
  ).rejects.toThrow();
  expect(state.opens).toBe(1);
  expect(state.submissions).toHaveLength(0);
});

test("signs the validated approval even if its original input is later modified", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  const payload = structuredClone(approval);
  const result = adapter.submitTransaction?.(payload, details);
  payload.commands[0].CreateCommand.createArguments.receiver = BOB_PARTY;
  await result;
  expect(state.submissions).toMatchObject([{ commands: approval.commands }]);
});

test("preparation without a transaction releases the popup without requesting a signature", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  await adapter.submitPreparedTransaction?.(async () => undefined, details);
  expect(state.submissions).toHaveLength(0);
  expect(await adapter.signMessage("history")).toMatchObject({ signature: "approved" });
});

test("accepts only narrowly scoped preapproval and returns matching executed receipts", async () => {
  const { adapter, state } = fixture();
  await adapter.connect();
  await expect(adapter.submitTransaction?.(approval)).rejects.toThrow();
  await expect(
    adapter.submitTransaction?.({ ...approval, readAs: [BOB_PARTY] }, details),
  ).rejects.toThrow();
  await expect(
    adapter.submitTransaction?.(
      { ...approval, commands: [...approval.commands, ...approval.commands] },
      details,
    ),
  ).rejects.toThrow();
  const wide = structuredClone(approval);
  wide.commands[0].CreateCommand.createArguments.instrumentAllowances = [];
  await expect(adapter.submitTransaction?.(wide, details)).rejects.toThrow();
  expect(state.submissions).toHaveLength(0);
  expect(await adapter.submitTransaction?.(approval, details)).toEqual({
    updateId: "settlement-id",
  });
  state.result = "failed";
  await expect(adapter.signAllocation?.(order)).rejects.toMatchObject({ code: 4001 });
  state.result = "executed";
  expect(await adapter.signAllocation?.(order)).toEqual({
    contractIds: ["settlement-id"],
    expiresAtEpochMs: order.expiresAtEpochMs,
  });
  expect(state.registry).toContain("https://api.utilities.digitalasset.com/");
  expect(state.submissions.at(-1)).toMatchObject({
    commandId: "edel-swap-rfq",
    actAs: [ALICE_PARTY],
    commands: [
      {
        ExerciseCommand: {
          choiceArgument: {
            transfer: {
              receiver: BOB_PARTY,
              amount: order.amountDecimal,
              inputHoldingCids: ["owned"],
            },
          },
        },
      },
    ],
  });
});

test("Canton Coin uses the pinned DSO and Scan registry, including CC preapproval", async () => {
  const { adapter, state } = fixture();
  const cc = findInstrument(networkId, "CC")?.instrumentId;
  if (!cc) throw Error("Missing Canton Coin in registry");
  state.holdingId = cc;
  await adapter.connect();
  expect(await adapter.getBalances?.()).toEqual({ CC: "123.0000000001" });
  const proposal = {
    ...approval,
    commands: [
      {
        CreateCommand: {
          templateId:
            "#splice-wallet:Splice.Wallet.TransferPreapproval:TransferPreapprovalProposal",
          createArguments: { receiver: ALICE_PARTY, expectedDso: cc.admin, provider: BOB_PARTY },
        },
      },
    ],
  };
  await adapter.submitTransaction?.(proposal, { preapproval: { asset: "CC" } });
  expect(
    await adapter.signAllocation?.({ ...order, fromAsset: "CC", instrumentId: cc }),
  ).toMatchObject({ contractIds: ["settlement-id"] });
  expect(state.registry).toBe(
    "https://scan.sv-1.global.canton.network.sync.global/registry/transfer-instruction/v1/transfer-factory",
  );
  proposal.commands[0].CreateCommand.createArguments.expectedDso = "different";
  await expect(
    adapter.submitTransaction?.(proposal, { preapproval: { asset: "CC" } }),
  ).rejects.toThrow();
  expect(state.submissions).toHaveLength(2);
});

for (const [result, message] of [
  ["timeout", "timed out"],
  ["closure", "closed without confirmation"],
]) {
  test(`missing receipt after popup ${result} leaves funding uncertain`, async () => {
    const { adapter, state } = fixture();
    await adapter.connect();
    state.result = result;
    // Capture only the prompt's timers. Do not leave time mocked across any await.
    const timers = { setTimeout, setInterval };
    let poll = () => {};
    let timeout = () => {};
    let signing: Promise<unknown> | undefined;
    try {
      Object.assign(globalThis, {
        setInterval(callback: () => void) {
          poll = callback;
        },
        setTimeout(callback: () => void) {
          timeout = callback;
        },
      });
      signing = adapter.signAllocation?.(order);
    } finally {
      Object.assign(globalThis, timers);
    }
    const completion = Promise.allSettled([signing]);
    await Bun.sleep(0);
    expect(state.submissions).toHaveLength(1);
    const now = Date.now;
    try {
      poll();
      Date.now = () => now() + 4_000;
      poll();
      timeout();
    } finally {
      Date.now = now;
    }
    const [outcome] = await completion;
    expect(outcome.status).toBe("rejected");
    if (outcome.status === "rejected") {
      expect(outcome.reason.message).toContain(message);
      expect(swapSigningWasRefused(outcome.reason)).toBe(false);
    }
    expect(await adapter.signMessage("history")).toMatchObject({ signature: "approved" });
    expect(state.submissions).toHaveLength(1);
  });
}

test("concurrent prompts are blocked and session revocation cancels in-flight funding", async () => {
  const { adapter, state, event } = fixture();
  await adapter.connect();
  const signing = adapter.signAllocation?.(order);
  const challenge = adapter.signMessage("challenge");
  event("statusChanged", [{ connection: { isConnected: false } }]);
  const [funding, history] = await Promise.allSettled([signing, challenge]);
  expect(history.status).toBe("rejected");
  if (history.status === "rejected") expect(history.reason.message).toContain("already open");
  expect(funding.status).toBe("rejected");
  expect(state.submissions).toHaveLength(0);
  expect(await adapter.restoreSession?.()).toBeNull();
});

for (const outcome of ["executed", "unknown"]) {
  test(`guided Cove approval, funding and ${outcome} completion`, async () => {
    const { root, container, adapter, state, win } = fixture();
    const quote = makeQuote({ toInstrumentId: output });
    const swap = makeOrder();
    const allocation = swap.allocationInstructions;
    if (!allocation) throw Error();
    allocation.instrumentId = instrumentId;
    allocation.receiver = { owner: BOB_PARTY, id: BOB_PARTY, provider: null };
    const submissions: unknown[] = [];
    const client = {
      getMarkets: async () => [],
      getSwapPairs: async () => [],
      getSpotTickers: async () => [],
      getSwapQuote: async () => ({
        ...quote,
        preapprovalRequired: !state.submissions.length,
        recipientPreapprovalStatus: state.submissions.length ? "active" : "missing",
      }),
      prepareSwapPreapproval: async () => ({ supported: true, transactionPayload: approval }),
      createSwapOrder: async () => swap,
      getSwapOrder: async () => swap,
      submitSwapOrder: async (_id: string, body: unknown) => {
        submissions.push(body);
        return { ...swap, status: "settled" };
      },
      realtime: () => ({
        ...makeRealtimeStub(),
        onOpen: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;
    const click = async (label: string) => {
      const button = [...container.querySelectorAll("button")].find((el) =>
        el.textContent?.includes(label),
      );
      expect(button?.disabled).toBe(false);
      await act(async () => {
        button?.click();
        if (label === "Enable incoming transfers") {
          // The browser only grants popup access synchronously during the click.
          state.blocked = true;
          expect(state.opens).toBe(2);
        }
        await Bun.sleep(15);
        state.blocked = false;
      });
    };
    await act(async () =>
      root.render(
        <EdelSwapWidget
          experience="guided"
          client={client}
          walletAdapters={[adapter]}
          replaceBuiltInAdapters
          defaultFrom="USDCx"
          defaultTo="QQQe"
        />,
      ),
    );
    await click("Connect Wallet");
    await click("Cove");
    await act(async () =>
      setInputValue(
        container.querySelector('[aria-label="You send"]') as unknown as HTMLInputElement,
        "100",
      ),
    );
    await act(async () => {
      await Bun.sleep(300);
    });
    await click("Review swap");
    await click("Enable incoming transfers");
    expect(state.submissions).toHaveLength(1);
    await click("Prepare swap");
    expect(container.querySelector('[aria-label="Copy recipient"]')?.getAttribute("title")).toBe(
      ALICE_PARTY,
    );
    const escrow = container.querySelector('[aria-label="Copy escrow party"]');
    expect(escrow?.textContent).toBe("bob::122...bbbbbb");
    expect(escrow?.getAttribute("title")).toBe(BOB_PARTY);
    const toggle = container.querySelector('[aria-label="Full escrow ID"]');
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain(BOB_PARTY);
    await click("Escrow");
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain(BOB_PARTY);
    await click("Escrow");
    expect(container.textContent).not.toContain(BOB_PARTY);
    const prior = globalThis.navigator;
    const clipboard = outcome === "executed" ? win.navigator.clipboard : undefined;
    try {
      Object.assign(globalThis, { navigator: { clipboard } });
      await click("bob::122...bbbbbb");
      if (clipboard) {
        expect(await clipboard.readText()).toBe(BOB_PARTY);
        expect(escrow?.textContent).toBe("Copied");
      } else {
        expect(toggle?.getAttribute("aria-expanded")).toBe("true");
        expect(container.textContent).toContain(BOB_PARTY);
      }
    } finally {
      Object.assign(globalThis, { navigator: prior });
    }
    state.result = outcome;
    await click("Sign swap");
    expect(state.submissions).toHaveLength(2);
    if (outcome === "unknown") {
      expect(submissions).toHaveLength(0);
      expect(container.textContent).toContain("Don’t send the transfer again");
    } else {
      expect(submissions).toMatchObject([{ userAllocationContractIds: ["settlement-id"] }]);
      expect(container.textContent).toContain("Swap settled");
    }
  });
}
