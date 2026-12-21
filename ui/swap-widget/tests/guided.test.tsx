import { describe, expect, test } from "bun:test";
import type { EdelClient, SwapOrderStatusEvent, SwapQuoteRequest } from "@edel-finance/sdk";
import { act } from "react";
import { EdelSwapWidget, type SwapWidgetWalletAdapter } from "../src/index.js";
import {
  ALICE_PARTY,
  BOB_PARTY,
  makeOrder,
  makeQuote,
  setInputValue,
  setupHappyDom,
} from "./swapFixtures.js";

function fixture() {
  const dom = setupHappyDom();
  const requests: SwapQuoteRequest[] = [];
  const record: string[] = [];
  const cues: string[] = [];
  const order = makeOrder({ status: "locked" });
  let emit = (event: SwapOrderStatusEvent) => {
    void event;
  };
  let open = () => {};
  let tick = (event: unknown) => {
    void event;
  };
  let submits = 0,
    signs = 0,
    snapshots = 0,
    settlements = 0,
    connections = 0,
    restores = 0,
    streamClosed = 0;
  const quote = makeQuote({
    recipientPreapprovalStatus: "active",
    route: ["USDCx", "HIDDEN", "QQQe"],
    fees: { ...makeQuote().fees, networkFeeAsset: "CC", feeAsset: "USDCx" },
  });
  const adapter: SwapWidgetWalletAdapter = {
    name: "Example",
    async connect() {
      connections++;
      return { partyId: ALICE_PARTY };
    },
    async restoreSession() {
      restores++;
      return { partyId: ALICE_PARTY };
    },
    async getBalances() {
      return { USDCx: "150.0123456789" };
    },
    async signAllocation() {
      signs++;
      return { contractIds: ["lock"], expiresAtEpochMs: order.expiresAtEpochMs };
    },
  };
  const client = {
    getSwapPairs: async () => [],
    getMarkets: async () => [],
    getSpotTickers: async () => [{ symbol: "QQQe/USDCx", last: "500" }],
    getSwapQuote: async (request: SwapQuoteRequest) => {
      requests.push(request);
      return quote;
    },
    createSwapOrder: async () => ({ ...order, status: "awaiting_lock", fees: quote.fees }),
    submitSwapOrder: async () => {
      submits++;
      return { ...order, fees: quote.fees };
    },
    getSwapOrder: async () => {
      snapshots++;
      return { ...order, fees: quote.fees };
    },
    realtime: () => ({
      subscribe: () => () => {},
      onOpen: (fn: typeof open) => {
        open = fn;
        return () => {
          open = () => {};
        };
      },
      onMessage: (fn: typeof tick) => {
        tick = fn;
        return () => {};
      },
      subscribeSwapOrder: (id: string, fn: typeof emit) => {
        expect(id).toBe(order.orderId);
        emit = fn;
        return () => {
          streamClosed++;
        };
      },
      connect() {},
      close() {},
    }),
  } as unknown as EdelClient;
  const props = {
    client,
    businessId: "partner",
    experience: "guided" as const,
    defaultFrom: "USDCx",
    defaultTo: "QQQe",
    walletAdapters: [adapter],
    replaceBuiltInAdapters: true,
    integratorFeeBps: 10,
    onOrderRecorded: (o: { status: string }) => record.push(o.status),
    onSwapComplete: () => {
      settlements++;
    },
    sounds: {
      enabled: true,
      play: (cue: string) => {
        cues.push(cue);
      },
      toggle: () => {},
    },
  };
  const click = async (text: string) => {
    const button = [...dom.container.querySelectorAll("button")].find((el) =>
      el.textContent?.includes(text),
    );
    expect(button?.disabled).toBe(false);
    await act(async () => {
      button?.click();
    });
  };
  const event = async (status: SwapOrderStatusEvent["status"], delta: number, id = order.orderId) =>
    act(async () => {
      emit({ orderId: id, status, updatedAtEpochMs: order.updatedAtEpochMs + delta });
    });
  const input = async () => {
    const field = dom.container.querySelector(
      '[aria-label="You send"]',
    ) as unknown as HTMLInputElement;
    await act(async () => setInputValue(field, "100"));
    await act(async () => {
      await Bun.sleep(270);
    });
  };
  return {
    ...dom,
    props,
    adapter,
    client,
    click,
    input,
    event,
    requests,
    record,
    cues,
    order,
    text: () => dom.container.querySelector(".edel-swap-flow:last-child")?.textContent ?? "",
    stats: () => ({ signs, submits, snapshots, settlements, connections, restores, streamClosed }),
    tick: async () =>
      act(async () =>
        tick({ channel: "market.ticker", marketId: "QQQe-USDCx", payload: { last: "550" } }),
      ),
    open: async () => act(async () => open()),
  };
}

describe("guided widget", () => {
  test("shares prices, partner attribution, mixed fees and wallet signing through live settlement", async () => {
    const f = fixture();
    try {
      await act(async () => f.root.render(<EdelSwapWidget {...f.props} />));
      await f.click("Connect Wallet");
      await f.click("Example");
      await f.input();
      expect(f.requests).toHaveLength(1);
      expect(f.requests[0]).toMatchObject({
        businessId: "partner",
        integratorFeeBps: 10,
        senderPartyId: ALICE_PARTY,
        recipientPartyId: ALICE_PARTY,
      });
      expect(f.text()).toContain("0.03 CC + 0.1 USDCx");
      expect(f.text()).not.toContain("HIDDEN");
      expect(f.text()).toContain("≈ $100.00");
      await f.tick();
      expect(f.text()).toContain("≈ $110.00");
      expect(f.requests).toHaveLength(1);
      await f.click("Review swap");
      await f.click("Prepare swap");
      expect(f.stats().signs).toBe(0);
      await f.click("Sign swap");
      expect(f.stats()).toMatchObject({ signs: 1, submits: 1, snapshots: 0 });
      expect(f.cues).toEqual(["sign"]);
      await f.open();
      await f.event("filled", 5);
      await f.event("locked", 2);
      await f.event("settled", 8, "other");
      expect(f.text()).toContain("Order filled");
      await f.open();
      expect(f.stats().snapshots).toBe(2);
      expect(f.text()).toContain("Order filled");
      await f.event("settled", 10);
      await f.event("settled", 11);
      expect(f.stats()).toMatchObject({ settlements: 1, streamClosed: 1 });
      expect(f.cues).toEqual(["sign", "settled"]);
      expect(f.record.at(-1)).toBe("settled");
      await f.click("Swap again");
      expect(f.text()).toContain("Enter an amount");
    } finally {
      await f.cleanup();
    }
  });

  test("allows the host to control wallet connection, reverse, slippage, and mute", async () => {
    const f = fixture();
    let connections = 0,
      bps = 0,
      muted = false;
    let reversed: string[] = [];
    try {
      await act(async () =>
        f.root.render(
          <EdelSwapWidget
            {...f.props}
            onRequestConnect={() => {
              connections++;
            }}
            onPairReversed={(from, to) => {
              reversed = [from, to];
            }}
            onSlippageChange={(value) => {
              bps = value;
            }}
            sounds={{
              ...f.props.sounds,
              toggle: () => {
                muted = true;
              },
            }}
          />,
        ),
      );
      await f.click("Connect Wallet");
      expect(connections).toBe(1);
      await f.click("1% slippage");
      await f.click("Swap sounds");
      expect(muted).toBe(true);
      await f.click("2%");
      await f.click("Save slippage");
      expect(bps).toBe(200);
      await act(async () => {
        f.container.querySelector('button[aria-label="Reverse pair"]')?.click();
      });
      expect(reversed).toEqual(["QQQe", "USDCx"]);
      expect(f.cues).toEqual(["reverse"]);
    } finally {
      await f.cleanup();
    }
  });
  test("renders a settled receipt without replaying audio or completion", async () => {
    const f = fixture();
    let viewed = "";
    try {
      await act(async () =>
        f.root.render(
          <EdelSwapWidget
            {...f.props}
            initialOrder={{ ...f.order, status: "settled" }}
            onViewReceipt={(id) => {
              viewed = id;
            }}
          />,
        ),
      );
      expect(f.text()).toContain("Swap settled");
      await f.click("View receipt");
      expect(viewed).toBe(f.order.orderId);
      expect(f.stats()).toMatchObject({ snapshots: 0, settlements: 0 });
      expect(f.cues).toHaveLength(0);
    } finally {
      await f.cleanup();
    }
  });
  test("preserves the preview at expiry and refreshes on demand without polling", async () => {
    const f = fixture();
    let count = 0;
    f.client.getSwapQuote = async () =>
      makeQuote({ expiresAtEpochMs: Date.now() + (++count === 1 ? 120 : 20000) });
    try {
      await act(async () =>
        f.root.render(
          <EdelSwapWidget {...f.props} walletAdapter={f.adapter} connectedPartyId={ALICE_PARTY} />,
        ),
      );
      await f.input();
      await act(async () => {
        await Bun.sleep(420);
      });
      expect(count).toBe(1);
      expect(f.text()).toContain("0.20");
      await f.click("Refresh quote");
      await act(async () => {
        await Bun.sleep(270);
      });
      expect(count).toBe(2);
      await f.click("Review swap");
      expect(f.text()).toContain("Prepare swap");
    } finally {
      await f.cleanup();
    }
  });
  test("restores only the original party and forgets an explicit disconnect", async () => {
    const f = fixture();
    const key = "edel.widget.wallet.partner";
    try {
      f.win.sessionStorage.setItem(
        key,
        JSON.stringify({ network: "mainnet", partyId: ALICE_PARTY, name: "Example" }),
      );
      await act(async () => f.root.render(<EdelSwapWidget {...f.props} />));
      expect(f.stats()).toMatchObject({ connections: 0, restores: 1 });
      expect(f.text()).toContain("150.0123456789");
      await f.click("Disconnect");
      expect(f.win.sessionStorage.getItem(key)).toBeNull();
      f.win.sessionStorage.setItem(
        key,
        JSON.stringify({ network: "mainnet", partyId: BOB_PARTY, name: "Example" }),
      );
      await act(async () => f.root.render(<EdelSwapWidget key="reload" {...f.props} />));
      expect(f.win.sessionStorage.getItem(key)).toBeNull();
      expect(f.text()).toContain("Connect Wallet");
      expect(f.text()).not.toContain("150.0123456789");
    } finally {
      await f.cleanup();
    }
  });

  test("checks the original order after an ambiguous signature instead of signing twice", async () => {
    const f = fixture();
    try {
      f.adapter.signAllocation = async () => {
        throw new Error("network request timed out");
      };
      await act(async () =>
        f.root.render(
          <EdelSwapWidget {...f.props} walletAdapter={f.adapter} connectedPartyId={ALICE_PARTY} />,
        ),
      );
      await f.input();
      await f.click("Review swap");
      await f.click("Prepare swap");
      await f.click("Sign swap");
      expect(f.stats()).toMatchObject({ submits: 0, snapshots: 1 });
      expect(f.text()).toContain("Funds locked");
      await f.event("refunded", 20);
      expect(f.text()).toContain("Funds refunded");
      expect(f.cues).toEqual(["sign"]);
    } finally {
      await f.cleanup();
    }
  });

  test("forwards optional allocation_v2_dvp settlementMode through quote, order creation, wallet signing, and submission", async () => {
    const f = fixture();
    const seenModes: {
      quote?: string;
      create?: string;
      sign?: string;
      submit?: string;
    } = {};
    const origQuote = f.props.client.getSwapQuote.bind(f.props.client);
    f.props.client.getSwapQuote = async (req) => {
      seenModes.quote = req.settlementMode;
      return origQuote(req);
    };
    const origCreate = f.props.client.createSwapOrder.bind(f.props.client);
    f.props.client.createSwapOrder = async (req) => {
      seenModes.create = req.settlementMode;
      return origCreate(req);
    };
    const origSubmit = f.props.client.submitSwapOrder.bind(f.props.client);
    f.props.client.submitSwapOrder = async (id, req) => {
      seenModes.submit = req.settlementMode;
      return origSubmit(id, req);
    };
    const origSign = f.adapter.signAllocation?.bind(f.adapter);
    f.adapter.signAllocation = async (instructions) => {
      seenModes.sign = instructions.settlementMode;
      if (!origSign) throw new Error("missing signAllocation");
      return origSign(instructions);
    };
    try {
      await act(async () =>
        f.root.render(
          <EdelSwapWidget
            {...f.props}
            settlementMode="allocation_v2_dvp"
            walletAdapter={f.adapter}
            connectedPartyId={ALICE_PARTY}
          />,
        ),
      );
      await f.input();
      await f.click("Review swap");
      await f.click("Prepare swap");
      await f.click("Sign swap");
      expect(seenModes).toEqual({
        quote: "allocation_v2_dvp",
        create: "allocation_v2_dvp",
        sign: "allocation_v2_dvp",
        submit: "allocation_v2_dvp",
      });
    } finally {
      await f.cleanup();
    }
  });
});
