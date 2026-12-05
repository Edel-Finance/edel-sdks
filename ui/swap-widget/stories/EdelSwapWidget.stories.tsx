import {
  EdelClient,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapPair,
  type SwapQuote,
} from "@edel-finance/sdk";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  EDEL_SWAP_WIDGET_EVENTS,
  EDEL_SWAP_WIDGET_TAG,
  EdelSwapWidget,
  type EdelSwapWidgetElement,
  type EdelSwapWidgetProps,
  registerEdelSwapWidgetElement,
} from "../src/index.js";

const MOCK_RATES: Record<string, number> = {
  "CC:USDCx": 0.418,
  "USDCx:CC": 2.3923,
  "EDELx:USDCx": 1.84,
  "USDCx:EDELx": 0.5435,
  "NVDAe:USDCx": 138.42,
  "USDCx:NVDAe": 0.007224,
  "SPYe:USDCx": 602.5,
  "USDCx:SPYe": 0.00166,
  "QQQe:USDCx": 518.2,
  "USDCx:QQQe": 0.00193,
  "SPCXe:USDCx": 185.0,
  "USDCx:SPCXe": 0.005405,
  "ANTe:USDCx": 92.4,
  "USDCx:ANTe": 0.01082,
  "TTWOe:USDCx": 184.75,
  "USDCx:TTWOe": 0.005413,
  "ETH:USDCx": 3420.5,
  "USDCx:ETH": 0.000292,
  "BTC:USDCx": 96500.0,
  "USDCx:BTC": 0.00001036,
};

const MOCK_PAIRS: SwapPair[] = [
  {
    pairId: "CC-USDCx",
    fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "1",
    maxFromAmount: "500000",
    active: true,
  },
  {
    pairId: "EDELx-USDCx",
    fromAsset: { symbol: "EDELx", name: "Edel Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "1",
    maxFromAmount: "250000",
    active: true,
  },
  {
    pairId: "NVDAe-USDCx",
    fromAsset: { symbol: "NVDAe", name: "NVIDIA Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.01",
    maxFromAmount: "5000",
    active: true,
  },
  {
    pairId: "SPYe-USDCx",
    fromAsset: { symbol: "SPYe", name: "S&P 500 Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.01",
    maxFromAmount: "2000",
    active: true,
  },
  {
    pairId: "QQQe-USDCx",
    fromAsset: { symbol: "QQQe", name: "Nasdaq 100 Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.01",
    maxFromAmount: "2000",
    active: true,
  },
  {
    pairId: "SPCXe-USDCx",
    fromAsset: { symbol: "SPCXe", name: "SpaceX Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.05",
    maxFromAmount: "5000",
    active: true,
  },
  {
    pairId: "ANTe-USDCx",
    fromAsset: { symbol: "ANTe", name: "Anthropic Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.05",
    maxFromAmount: "5000",
    active: true,
  },
  {
    pairId: "TTWOe-USDCx",
    fromAsset: { symbol: "TTWOe", name: "Take-Two Token", decimals: 6 },
    toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6 },
    minFromAmount: "0.05",
    maxFromAmount: "5000",
    active: true,
  },
];

function createInteractiveMockClient(): EdelClient {
  let quoteCounter = 1;
  let orderCounter = 1;
  const quotes = new Map<string, SwapQuote>();
  const orders = new Map<string, SwapOrder>();

  const fakeFetch: typeof fetch = (async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method ?? "GET").toUpperCase();

    if (
      method === "GET" &&
      (url.pathname.endsWith("/v2/swap/pairs") || url.pathname.endsWith("/v2/swaps/pairs"))
    ) {
      return new Response(JSON.stringify(MOCK_PAIRS), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (
      method === "POST" &&
      (url.pathname.endsWith("/v2/swap/quotes") || url.pathname.endsWith("/v2/swaps/quotes"))
    ) {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        fromAsset: string;
        toAsset: string;
        fromAmount: string;
        maxSlippageBps?: number;
        integratorFeeBps?: number;
      };
      const rate = MOCK_RATES[`${body.fromAsset}:${body.toAsset}`] ?? 1.0;
      const fromNum = Number(body.fromAmount) || 0;
      const maxSlippageBps = body.maxSlippageBps ?? 100;
      const integratorFeeBps = body.integratorFeeBps ?? 10;
      const edelRfqFeeBps = 25;
      const grossOut = fromNum * rate;
      const edelFee = grossOut * (edelRfqFeeBps / 10_000);
      const integratorFee = grossOut * (integratorFeeBps / 10_000);
      const netOut = Math.max(0, grossOut - edelFee - integratorFee);
      const minReceived = netOut * (1 - maxSlippageBps / 10_000);
      const quoteId = `q_sb_${quoteCounter++}`;
      const quote: SwapQuote = {
        quoteId,
        fromAsset: body.fromAsset,
        toAsset: body.toAsset,
        fromAmount: body.fromAmount,
        toAmount: netOut.toFixed(4),
        rate: rate.toFixed(4),
        minReceived: minReceived.toFixed(4),
        minAmountOutAtoms: String(Math.floor(minReceived * 1_000_000)),
        maxSlippageBps,
        priceImpactBps: 12,
        estimatedSeconds: 8,
        fees: {
          edelRfqFeeAmount: edelFee.toFixed(4),
          edelRfqFeeBps,
          networkFeeAmount: "0.02",
          networkFeeAsset: body.fromAsset,
          integratorFeeAmount: integratorFee.toFixed(4),
          integratorFeeBps,
        },
        expiresAtEpochMs: Date.now() + 20_000,
        ttlSeconds: 20,
      };
      quotes.set(quoteId, quote);
      return new Response(JSON.stringify(quote), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (
      method === "POST" &&
      (url.pathname.endsWith("/v2/swap/orders") || url.pathname.endsWith("/v2/swaps/orders"))
    ) {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        quoteId: string;
        maxSlippageBps?: number;
      };
      const q = quotes.get(body.quoteId);
      const orderId = `ord_sb_${orderCounter++}`;
      const now = Date.now();
      const order: SwapOrder = {
        orderId,
        swapId: orderId,
        quoteId: body.quoteId,
        status: "quoted",
        fromAsset: q?.fromAsset ?? "CC",
        toAsset: q?.toAsset ?? "USDCx",
        fromAmount: q?.fromAmount ?? "100",
        toAmount: q?.toAmount ?? "41.8000",
        minReceived: q?.minReceived ?? "41.3820",
        minAmountOutAtoms: q?.minAmountOutAtoms ?? "41382000",
        maxSlippageBps: body.maxSlippageBps ?? q?.maxSlippageBps ?? 100,
        priceImpactBps: q?.priceImpactBps ?? 12,
        estimatedSeconds: 8,
        fees: q?.fees ?? {
          edelRfqFeeAmount: "0.1045",
          edelRfqFeeBps: 25,
          networkFeeAmount: "0.02",
          networkFeeAsset: "CC",
          integratorFeeAmount: "0.0418",
          integratorFeeBps: 10,
        },
        createdAtEpochMs: now,
        updatedAtEpochMs: now,
        expiresAtEpochMs: now + 20_000,
      };
      orders.set(orderId, order);
      return new Response(JSON.stringify(order), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (method === "POST" && url.pathname.endsWith("/submit")) {
      const parts = url.pathname.split("/");
      const swapId = parts[parts.length - 2] ?? "";
      const existing = orders.get(swapId);
      const updated: SwapOrder = {
        ...(existing as SwapOrder),
        status: "locked",
        txHash: `0xsb_lock_${swapId}`,
        updatedAtEpochMs: Date.now(),
      };
      orders.set(swapId, updated);
      return new Response(JSON.stringify(updated), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Not mocked" }), { status: 404 });
  }) as typeof fetch;

  const client = new EdelClient({ network: "mainnet", fetchImpl: fakeFetch });

  // Simulate the 5-step WebSocket settlement lifecycle locally in Storybook
  client.realtime = (() => {
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    return {
      connect() {},
      close() {
        for (const t of timers) clearTimeout(t);
        timers.length = 0;
      },
      subscribeSwapOrder(
        orderId: string,
        handler: (event: {
          orderId: string;
          status: SwapOrderStatus;
          txHash?: string;
          settlementTxHash?: string;
          updatedAtEpochMs: number;
        }) => void,
      ) {
        const steps: Array<{ status: SwapOrderStatus; delayMs: number }> = [
          { status: "awaiting_lock", delayMs: 900 },
          { status: "locked", delayMs: 2100 },
          { status: "filled", delayMs: 3300 },
          { status: "settled", delayMs: 4500 },
        ];
        for (const step of steps) {
          const timer = setTimeout(() => {
            handler({
              orderId,
              status: step.status,
              txHash: step.status === "locked" ? `0xlock_${orderId}` : undefined,
              settlementTxHash: step.status === "settled" ? `0xsettle_${orderId}` : undefined,
              updatedAtEpochMs: Date.now(),
            });
          }, step.delayMs);
          timers.push(timer);
        }
        return () => {
          for (const t of timers) clearTimeout(t);
          timers.length = 0;
        };
      },
    };
  }) as unknown as EdelClient["realtime"];

  return client;
}

const meta: Meta<EdelSwapWidgetProps> = {
  title: "Edel Markets/EdelSwapWidget",
  component: EdelSwapWidget,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    theme: {
      control: "inline-radio",
      options: ["dark", "light"],
    },
    network: {
      control: "inline-radio",
      options: ["mainnet", "testnet"],
    },
    defaultMaxSlippageBps: {
      control: { type: "number", min: 1, max: 5000, step: 50 },
    },
    integratorFeeBps: {
      control: { type: "number", min: 0, max: 200, step: 5 },
    },
  },
};

export default meta;
type Story = StoryObj<EdelSwapWidgetProps>;

function MockedStoryWrapper(props: EdelSwapWidgetProps) {
  const client = useMemo(() => createInteractiveMockClient(), []);
  return <EdelSwapWidget {...props} client={client} />;
}

export const AlpineForestDark: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    integratorId: "supernova",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    integratorFeeBps: 10,
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

export const AlpineForestLight: Story = {
  globals: {
    backgrounds: { value: "alpineLight" },
  },
  args: {
    theme: "light",
    network: "mainnet",
    integratorId: "loop",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    integratorFeeBps: 10,
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

export const LiveMainNetQuotes: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    integratorId: "edel-storybook",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
  },
  render: (args) => <EdelSwapWidget {...args} />,
};

export const HighSlippagePresets: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    integratorId: "institutional-desk",
    defaultFrom: "ETH",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 200,
    integratorFeeBps: 20,
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

function WebComponentDemo() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    registerEdelSwapWidgetElement();
    const container = hostRef.current;
    if (!container) return;

    const el = document.createElement(EDEL_SWAP_WIDGET_TAG) as EdelSwapWidgetElement;
    el.setAttribute("network", "mainnet");
    el.setAttribute("theme", "dark");
    el.setAttribute("integrator-id", "shadow-dom-partner");
    el.setAttribute("from", "CC");
    el.setAttribute("to", "USDCx");
    el.setAttribute("max-slippage-bps", "100");
    el.setProps({ client: createInteractiveMockClient() });

    const logEvent = (name: string) => (event: Event) => {
      const custom = event as CustomEvent;
      setEvents((prev) =>
        [
          `${new Date().toLocaleTimeString()} ${name}: ${JSON.stringify(custom.detail)}`,
          ...prev,
        ].slice(0, 6),
      );
    };

    const listeners: Array<[string, EventListener]> = [
      [EDEL_SWAP_WIDGET_EVENTS.quote, logEvent(EDEL_SWAP_WIDGET_EVENTS.quote)],
      [EDEL_SWAP_WIDGET_EVENTS.complete, logEvent(EDEL_SWAP_WIDGET_EVENTS.complete)],
      [EDEL_SWAP_WIDGET_EVENTS.error, logEvent(EDEL_SWAP_WIDGET_EVENTS.error)],
      [EDEL_SWAP_WIDGET_EVENTS.slippageChange, logEvent(EDEL_SWAP_WIDGET_EVENTS.slippageChange)],
    ];

    for (const [name, fn] of listeners) {
      el.addEventListener(name, fn);
    }

    container.appendChild(el);

    return () => {
      for (const [name, fn] of listeners) {
        el.removeEventListener(name, fn);
      }
      el.remove();
    };
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 440 }}>
      <div ref={hostRef} />
      <div
        style={{
          background: "#0c1b15",
          border: "1px solid #1d3a2e",
          borderRadius: 12,
          padding: 12,
          color: "#8aa89b",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 11,
        }}
      >
        <div style={{ color: "#22c58b", fontWeight: 700, marginBottom: 6 }}>
          Shadow DOM CustomEvents (&lt;edel-swap-widget&gt;)
        </div>
        {events.length === 0 ? (
          <div>Interact with the widget to inspect live CustomEvents...</div>
        ) : (
          events.map((line) => (
            <div key={line} style={{ marginBottom: 4, wordBreak: "break-all" }}>
              {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export const WebComponentShadowDom: Story = {
  render: () => <WebComponentDemo />,
};
