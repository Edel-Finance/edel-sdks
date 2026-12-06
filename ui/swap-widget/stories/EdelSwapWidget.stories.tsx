import {
  EdelClient,
  type MarketSummary,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapPair,
  type SwapQuote,
} from "@edel-finance/sdk";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useRef, useState } from "react";
import { EdelSwapWidgetAngularController } from "../src/adapters/angular.js";
import { createLoopSdkWalletAdapter } from "../src/adapters/loop.js";
import { createSolidSwapWidget } from "../src/adapters/solid.js";
import { edelSwapWidget as svelteSwapWidgetAction } from "../src/adapters/svelte.js";
import { vEdelSwapWidget } from "../src/adapters/vue.js";
import {
  createSupaWalletAdapter,
  EDEL_SWAP_WIDGET_EVENTS,
  EDEL_SWAP_WIDGET_TAG,
  EdelSwapWidget,
  type EdelSwapWidgetElement,
  type EdelSwapWidgetProps,
  MAINNET_SPOT_LOGO_URLS,
  registerEdelSwapWidgetElement,
  SUPA_WALLET_LOGO_DATA_URI,
  type SwapWidgetWalletAdapter,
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

const MOCK_MARKETS: MarketSummary[] = Object.entries(MAINNET_SPOT_LOGO_URLS).map(
  ([base, logoUrl]) => ({
    id: `${base}-USDCx`,
    symbol: `${base}/USDCx`,
    base,
    quote: "USDCx",
    active: true,
    info: {
      baseAsset: base,
      logoUrl,
      logoUnavailable: false,
    },
  }),
);

function createInteractiveMockClient(): EdelClient {
  let quoteCounter = 1;
  let orderCounter = 1;
  const quotes = new Map<string, SwapQuote>();
  const orders = new Map<string, SwapOrder>();

  const fakeFetch: typeof fetch = (async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method ?? "GET").toUpperCase();

    if (method === "GET" && url.pathname.endsWith("/v2/markets")) {
      return new Response(JSON.stringify(MOCK_MARKETS), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (method === "GET" && url.pathname.endsWith("/v2/swaps/pairs")) {
      return new Response(JSON.stringify(MOCK_PAIRS), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (method === "POST" && url.pathname.endsWith("/v2/swaps/quotes")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        fromAsset: string;
        toAsset: string;
        fromAmount?: string;
        amountAtoms?: string;
        maxSlippageBps?: number;
        integratorFeeBps?: number;
      };
      const directRate = MOCK_RATES[`${body.fromAsset}:${body.toAsset}`];
      const fromToUsdc =
        body.fromAsset === "USDCx" ? 1 : (MOCK_RATES[`${body.fromAsset}:USDCx`] ?? 1);
      const toToUsdc = body.toAsset === "USDCx" ? 1 : (MOCK_RATES[`${body.toAsset}:USDCx`] ?? 1);
      const rate = directRate ?? fromToUsdc / toToUsdc;
      const fromNum = body.fromAmount
        ? Number(body.fromAmount) || 0
        : body.amountAtoms
          ? Number(body.amountAtoms) / 1e8 || 0
          : 0;
      const fromAmountStr = body.fromAmount ?? String(fromNum);
      const maxSlippageBps = body.maxSlippageBps ?? 100;
      const integratorFeeBps = body.integratorFeeBps ?? 10;
      const edelRfqFeeBps = 25;
      const grossOut = fromNum * rate;
      const edelFee = grossOut * (edelRfqFeeBps / 10_000);
      const integratorFee = grossOut * (integratorFeeBps / 10_000);
      const netOut = Math.max(0, grossOut - edelFee - integratorFee);
      const minReceived = netOut * (1 - maxSlippageBps / 10_000);
      const quoteId = `q_sb_${quoteCounter++}`;
      const now = Date.now();
      const quote: SwapQuote = {
        quoteId,
        fromAsset: body.fromAsset,
        toAsset: body.toAsset,
        fromAmount: fromAmountStr,
        toAmount: netOut.toFixed(4),
        rate: rate.toFixed(4),
        minReceived: minReceived.toFixed(4),
        minAmountOutAtoms: String(Math.floor(minReceived * 100_000_000)),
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
        quotedAtEpochMs: now,
        expiresAtEpochMs: now + 20_000,
        ttlSeconds: 20,
      };
      quotes.set(quoteId, quote);
      return new Response(JSON.stringify(quote), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (method === "POST" && url.pathname.endsWith("/v2/swaps/orders")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        quoteId: string;
        idempotencyKey?: string;
        senderPartyId?: string;
        receiverPartyId?: string;
        maxSlippageBps?: number;
        minAmountOutAtoms?: string;
        integratorId?: string;
      };
      const q = quotes.get(body.quoteId);
      const orderId = `ord_sb_${orderCounter++}`;
      const now = Date.now();
      const order: SwapOrder = {
        orderId,
        swapId: orderId,
        quoteId: body.quoteId,
        idempotencyKey: body.idempotencyKey,
        senderPartyId: body.senderPartyId,
        receiverPartyId: body.receiverPartyId ?? body.senderPartyId,
        status: "awaiting_lock",
        fromAsset: q?.fromAsset ?? "CC",
        toAsset: q?.toAsset ?? "USDCx",
        fromAmount: q?.fromAmount ?? "100",
        toAmount: q?.toAmount ?? "41.8000",
        minReceived: q?.minReceived ?? "41.3820",
        minAmountOutAtoms: body.minAmountOutAtoms ?? q?.minAmountOutAtoms ?? "41382000",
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

  // Simulate WebSocket settlement transitions once an order has been signed and locked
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
        const current = orders.get(orderId);
        if (!current || (current.status !== "locked" && current.status !== "filled")) {
          return () => {};
        }
        const steps: Array<{ status: SwapOrderStatus; delayMs: number }> = [
          { status: "filled", delayMs: 1200 },
          { status: "settled", delayMs: 2400 },
        ];
        for (const step of steps) {
          const timer = setTimeout(() => {
            const existing = orders.get(orderId);
            if (existing) {
              orders.set(orderId, {
                ...existing,
                status: step.status,
                settlementTxHash:
                  step.status === "settled" ? `0xsettle_${orderId}` : existing.settlementTxHash,
                updatedAtEpochMs: Date.now(),
              });
            }
            handler({
              orderId,
              status: step.status,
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

function createMockSupaWalletAdapter(): SwapWidgetWalletAdapter {
  return {
    name: "Supa Wallet",
    subtitle: "Canton & Multi-Chain",
    icon: SUPA_WALLET_LOGO_DATA_URI,
    async connect() {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return {
        partyId: "canton::supa-demo-8f3a91c4e2b0",
      };
    },
    async disconnect() {},
    async signAllocation(instructions) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return {
        contractIds: [`cid_supa_${instructions.swapId}`],
        expiresAtEpochMs: Date.now() + 60_000,
      };
    },
  };
}

function FrameworkSnippetCard({
  framework,
  subpath,
  code,
}: {
  framework: string;
  subpath: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(code)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        })
        .catch(() => {});
    }
  };

  return (
    <div
      style={{
        width: "min(452px, 100%)",
        background: "#0e1312",
        border: "1px solid rgba(172, 231, 204, 0.08)",
        borderRadius: 14,
        padding: 14,
        color: "#eff3f1",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#8bfbd5", fontSize: 12.5, fontWeight: 600 }}>{framework}</span>
          <code
            style={{
              fontSize: 11,
              color: "#9ba8a2",
              background: "rgba(172, 231, 204, 0.06)",
              padding: "2px 7px",
              borderRadius: 999,
            }}
          >
            {subpath}
          </code>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            border: 0,
            borderRadius: 999,
            height: 26,
            padding: "0 10px",
            background: copied ? "rgba(139, 251, 213, 0.16)" : "rgba(172, 231, 204, 0.08)",
            color: copied ? "#8bfbd5" : "#eff3f1",
            fontSize: 11.5,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: 12,
          borderRadius: 10,
          background: "#020c0a",
          color: "#d4e7df",
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace',
          fontSize: 11.5,
          lineHeight: 1.55,
          overflowX: "auto",
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

const meta: Meta<EdelSwapWidgetProps> = {
  title: "Edel Markets/EdelSwapWidget",
  component: EdelSwapWidget,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (StoryFn) => (
      <div
        style={{
          minHeight: "100vh",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          padding: "40px 24px 64px",
        }}
      >
        <div
          style={{
            width: "min(452px, 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <StoryFn />
        </div>
      </div>
    ),
  ],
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
    ctaLabel: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<EdelSwapWidgetProps>;

function MockedStoryWrapper(props: EdelSwapWidgetProps) {
  const client = useMemo(() => createInteractiveMockClient(), []);
  const walletAdapter = useMemo(() => createMockSupaWalletAdapter(), []);
  return (
    <EdelSwapWidget
      initialLogoUrls={MAINNET_SPOT_LOGO_URLS}
      walletAdapter={walletAdapter}
      {...props}
      client={client}
    />
  );
}

export const ReactDark: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    integratorFeeBps: 10,
    ctaLabel: "Swap",
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

export const ReactLight: Story = {
  globals: {
    backgrounds: { value: "alpineLight" },
  },
  args: {
    theme: "light",
    network: "mainnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    integratorFeeBps: 10,
    ctaLabel: "Swap",
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

const STORY_PARTY_ID = "79f7230a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b57d5e8";

const STORY_SETTLING_ORDER: SwapOrder = {
  orderId: "swap_sb_settling_1",
  swapId: "swap_sb_settling_1",
  quoteId: "q_sb_settling_1",
  status: "locked",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "25",
  toAmount: "0.30796875",
  minReceived: "0.30488906",
  minAmountOutAtoms: "30488906",
  maxSlippageBps: 100,
  priceImpactBps: 12,
  estimatedSeconds: 18,
  senderPartyId: STORY_PARTY_ID,
  receiverPartyId: STORY_PARTY_ID,
  fees: {
    edelRfqFeeAmount: "0.0008",
    edelRfqFeeBps: 25,
    networkFeeAmount: "0.02",
    networkFeeAsset: "CC",
    integratorFeeAmount: "0.0003",
    integratorFeeBps: 10,
  },
  createdAtEpochMs: Date.now() - 4_000,
  updatedAtEpochMs: Date.now(),
  expiresAtEpochMs: Date.now() + 60_000,
};

const STORY_SETTLED_ORDER: SwapOrder = {
  ...STORY_SETTLING_ORDER,
  orderId: "swap_sb_settled_1",
  swapId: "swap_sb_settled_1",
  status: "settled",
  settlementTxHash: "0x9a4f7c2e8b1d0f6a3c5e9b2d4f7a8c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d42a1",
};

export const SettlingAnimation: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    connectedPartyId: STORY_PARTY_ID,
    initialOrder: STORY_SETTLING_ORDER,
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

export const SettledReceipt: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    connectedPartyId: STORY_PARTY_ID,
    initialOrder: STORY_SETTLED_ORDER,
  },
  render: (args) => <MockedStoryWrapper {...args} />,
};

function LiveStoryWrapper({
  loopNetwork,
  ...props
}: EdelSwapWidgetProps & { loopNetwork: "mainnet" | "testnet" }) {
  const walletAdapters = useMemo(
    () => [
      createSupaWalletAdapter(),
      createLoopSdkWalletAdapter({
        appName: "Edel Swap Playground",
        network: loopNetwork,
      }),
    ],
    [loopNetwork],
  );
  return (
    <EdelSwapWidget
      initialLogoUrls={MAINNET_SPOT_LOGO_URLS}
      walletAdapters={walletAdapters}
      {...props}
    />
  );
}

export const LiveMainNetQuotes: Story = {
  args: {
    theme: "dark",
    network: "mainnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    ctaLabel: "Swap",
  },
  render: (args) => <LiveStoryWrapper loopNetwork="mainnet" {...args} />,
};

export const LiveTestNetQuotes: Story = {
  args: {
    theme: "dark",
    network: "testnet",
    businessId: "edel-internal",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
    ctaLabel: "Swap",
  },
  render: (args) => <LiveStoryWrapper loopNetwork="testnet" {...args} />,
};

const VUE_SNIPPET = `<script setup lang="ts">
import { vEdelSwapWidget } from "@edel-finance/swap-widget/vue";

const swapProps = {
  network: "mainnet" as const,
  theme: "dark" as const,
  businessId: "edel-internal",
  defaultFrom: "NVDAe",
  defaultTo: "USDCx",
  defaultMaxSlippageBps: 100,
};
</script>

<template>
  <div v-edel-swap-widget="swapProps" />
</template>`;

function Vue3AdapterDemo() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    vEdelSwapWidget.mounted(el, {
      value: {
        theme: "dark",
        network: "mainnet",
        businessId: "edel-internal",
        defaultFrom: "NVDAe",
        defaultTo: "USDCx",
        defaultMaxSlippageBps: 100,
        initialLogoUrls: MAINNET_SPOT_LOGO_URLS,
        walletAdapter: createMockSupaWalletAdapter(),
        client: createInteractiveMockClient(),
      },
    });
    return () => {
      vEdelSwapWidget.unmounted(el);
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 14, width: "100%", justifyItems: "center" }}>
      <div ref={hostRef} style={{ width: "100%", display: "flex", justifyContent: "center" }} />
      <FrameworkSnippetCard
        framework="Vue 3 Adapter"
        subpath="@edel-finance/swap-widget/vue"
        code={VUE_SNIPPET}
      />
    </div>
  );
}

export const Vue3Adapter: Story = {
  render: () => <Vue3AdapterDemo />,
};

const SVELTE_SNIPPET = `<script lang="ts">
  import { edelSwapWidget } from "@edel-finance/swap-widget/svelte";

  let swapProps = $state({
    network: "mainnet" as const,
    theme: "dark" as const,
    businessId: "edel-internal",
    defaultFrom: "SPYe",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
  });
</script>

<div use:edelSwapWidget={swapProps}></div>`;

function Svelte5AdapterDemo() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const action = svelteSwapWidgetAction(el, {
      theme: "dark",
      network: "mainnet",
      businessId: "edel-internal",
      defaultFrom: "SPYe",
      defaultTo: "USDCx",
      defaultMaxSlippageBps: 100,
      initialLogoUrls: MAINNET_SPOT_LOGO_URLS,
      walletAdapter: createMockSupaWalletAdapter(),
      client: createInteractiveMockClient(),
    });
    return () => {
      action.destroy?.();
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 14, width: "100%", justifyItems: "center" }}>
      <div ref={hostRef} style={{ width: "100%", display: "flex", justifyContent: "center" }} />
      <FrameworkSnippetCard
        framework="Svelte 5 Adapter"
        subpath="@edel-finance/swap-widget/svelte"
        code={SVELTE_SNIPPET}
      />
    </div>
  );
}

export const Svelte5Adapter: Story = {
  render: () => <Svelte5AdapterDemo />,
};

const ANGULAR_SNIPPET = `import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";
import { EdelSwapWidgetAngularController } from "@edel-finance/swap-widget/angular";

@Component({
  selector: "app-edel-swap",
  standalone: true,
  template: \`<div #swapHost></div>\`,
})
export class EdelSwapComponent implements AfterViewInit, OnDestroy {
  @ViewChild("swapHost", { static: true }) host!: ElementRef<HTMLElement>;
  private readonly widget = new EdelSwapWidgetAngularController();

  ngAfterViewInit(): void {
    this.widget.attach(this.host.nativeElement, {
      network: "mainnet",
      theme: "dark",
      businessId: "edel-internal",
      defaultFrom: "EDELx",
      defaultTo: "USDCx",
    });
  }

  ngOnDestroy(): void {
    this.widget.destroy();
  }
}`;

function AngularAdapterDemo() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const controller = new EdelSwapWidgetAngularController();
    controller.attach(el, {
      theme: "dark",
      network: "mainnet",
      businessId: "edel-internal",
      defaultFrom: "EDELx",
      defaultTo: "USDCx",
      defaultMaxSlippageBps: 100,
      initialLogoUrls: MAINNET_SPOT_LOGO_URLS,
      walletAdapter: createMockSupaWalletAdapter(),
      client: createInteractiveMockClient(),
    });
    return () => {
      controller.destroy();
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 14, width: "100%", justifyItems: "center" }}>
      <div ref={hostRef} style={{ width: "100%", display: "flex", justifyContent: "center" }} />
      <FrameworkSnippetCard
        framework="Angular Adapter"
        subpath="@edel-finance/swap-widget/angular"
        code={ANGULAR_SNIPPET}
      />
    </div>
  );
}

export const AngularAdapter: Story = {
  render: () => <AngularAdapterDemo />,
};

const SOLID_SNIPPET = `import { onCleanup } from "solid-js";
import { createSolidSwapWidget } from "@edel-finance/swap-widget/solid";

export function EdelSwapPanel() {
  const widget = createSolidSwapWidget({
    network: "mainnet",
    theme: "dark",
    businessId: "edel-internal",
    defaultFrom: "QQQe",
    defaultTo: "USDCx",
    defaultMaxSlippageBps: 100,
  });

  onCleanup(() => widget.cleanup());
  return <div ref={widget.ref} />;
}`;

function SolidJSAdapterDemo() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const handle = createSolidSwapWidget({
      theme: "dark",
      network: "mainnet",
      businessId: "edel-internal",
      defaultFrom: "QQQe",
      defaultTo: "USDCx",
      defaultMaxSlippageBps: 100,
      initialLogoUrls: MAINNET_SPOT_LOGO_URLS,
      walletAdapter: createMockSupaWalletAdapter(),
      client: createInteractiveMockClient(),
    });
    handle.ref(el);
    return () => {
      handle.cleanup();
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 14, width: "100%", justifyItems: "center" }}>
      <div ref={hostRef} style={{ width: "100%", display: "flex", justifyContent: "center" }} />
      <FrameworkSnippetCard
        framework="SolidJS Adapter"
        subpath="@edel-finance/swap-widget/solid"
        code={SOLID_SNIPPET}
      />
    </div>
  );
}

export const SolidJSAdapter: Story = {
  render: () => <SolidJSAdapterDemo />,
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
    el.setAttribute("business-id", "edel-internal");
    el.setAttribute("from", "CC");
    el.setAttribute("to", "USDCx");
    el.setAttribute("max-slippage-bps", "100");
    el.setProps({
      initialLogoUrls: MAINNET_SPOT_LOGO_URLS,
      walletAdapter: createMockSupaWalletAdapter(),
      client: createInteractiveMockClient(),
    });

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
    <div style={{ display: "grid", gap: 14, width: "100%", justifyItems: "center" }}>
      <div ref={hostRef} style={{ width: "100%", display: "flex", justifyContent: "center" }} />
      <div
        style={{
          background: "#0e1312",
          border: "1px solid rgba(172, 231, 204, 0.08)",
          borderRadius: 14,
          padding: 12,
          color: "#9ba8a2",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 11,
        }}
      >
        <div style={{ color: "#8bfbd5", fontWeight: 600, marginBottom: 6 }}>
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
