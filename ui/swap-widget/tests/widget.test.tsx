import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { EdelClient, type SwapOrder, type SwapQuote } from "@edel-finance/sdk";
import {
  ALPINE_FOREST_THEMES,
  DEFAULT_WIDGET_QUOTE_TTL_SECONDS,
  DEFAULT_WIDGET_SLIPPAGE_BPS,
  EdelSwapWidget,
  SLIPPAGE_PRESETS_BPS,
  SWAP_STATUS_STEPS,
  buildSwapWidgetEmbedSnippet,
  buildSwapWidgetUrl,
  formatBps,
  getIsolatedWidgetCss,
  getStepState,
  parseCustomSlippagePercent,
  resolveInitialSlippageBps,
} from "../src/index.js";

const SAMPLE_QUOTE: SwapQuote = {
  quoteId: "q_widget_1",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  rate: "0.418",
  minReceived: "41.38",
  minAmountOutAtoms: "41382000",
  maxSlippageBps: 100,
  priceImpactBps: 12,
  estimatedSeconds: 8,
  fees: {
    edelRfqFeeAmount: "0.10",
    edelRfqFeeBps: 25,
    networkFeeAmount: "0.02",
    networkFeeAsset: "CC",
    integratorFeeAmount: "0.04",
    integratorFeeBps: 10,
  },
  expiresAtEpochMs: Date.now() + 20_000,
  ttlSeconds: 20,
};

const SAMPLE_ORDER: SwapOrder = {
  orderId: "ord_widget_99",
  swapId: "ord_widget_99",
  quoteId: "q_widget_1",
  status: "locked",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  minReceived: "41.38",
  minAmountOutAtoms: "41382000",
  maxSlippageBps: 100,
  priceImpactBps: 12,
  estimatedSeconds: 8,
  fees: SAMPLE_QUOTE.fees,
  createdAtEpochMs: Date.now() - 5_000,
  updatedAtEpochMs: Date.now(),
  expiresAtEpochMs: Date.now() + 15_000,
};

describe("@edel-finance/swap-widget", () => {
  test("renders Alpine Forest II dark and light themes with 1.0% default slippage, presets, hardened quote fields, and status tracker", () => {
    const htmlDark = renderToStaticMarkup(
      <EdelSwapWidget
        integratorId="supernova"
        theme="dark"
        network="mainnet"
        defaultFrom="CC"
        defaultTo="USDCx"
        initialQuote={SAMPLE_QUOTE}
        initialOrder={SAMPLE_ORDER}
      />,
    );

    expect(htmlDark).toContain('data-edel-theme="dark"');
    expect(htmlDark).toContain('data-edel-network="mainnet"');
    expect(htmlDark).toContain('data-max-slippage-bps="100"');
    expect(htmlDark).toContain('data-testid="slippage-selector"');
    expect(htmlDark).toContain('data-slippage-bps="100" data-active="true"');
    expect(htmlDark).toContain('data-slippage-bps="200" data-active="false"');
    expect(htmlDark).toContain('data-slippage-bps="300" data-active="false"');
    expect(htmlDark).toContain("1.0%");
    expect(htmlDark).toContain("2.0%");
    expect(htmlDark).toContain("3.0%");
    expect(htmlDark).toContain('placeholder="Custom"');
    expect(htmlDark).toContain("Edel Swap");
    expect(htmlDark).toContain("Edel RFQ fee (0.25%)");
    expect(htmlDark).toContain("Network fee");
    expect(htmlDark).toContain("Integrator markup (0.10%)");
    expect(htmlDark).toContain("Price impact");
    expect(htmlDark).toContain("0.12%");
    expect(htmlDark).toContain("Min received");
    expect(htmlDark).toContain("41.38 USDCx");
    expect(htmlDark).toContain('data-min-amount-out-atoms="41382000"');
    expect(htmlDark).toContain("41382000");
    expect(htmlDark).toContain("~8s");
    expect(htmlDark).toContain("20s");
    expect(htmlDark).toContain("Order ord_widget_99");
    expect(htmlDark).toContain('data-status="quoted" data-state="done"');
    expect(htmlDark).toContain('data-status="awaiting_lock" data-state="done"');
    expect(htmlDark).toContain('data-status="locked" data-state="active"');
    expect(htmlDark).toContain('data-status="filled" data-state="pending"');
    expect(htmlDark).toContain('data-status="settled" data-state="pending"');

    const htmlLight = renderToStaticMarkup(
      <EdelSwapWidget theme="light" network="testnet" defaultFrom="CC" defaultTo="USDCx" />,
    );
    expect(htmlLight).toContain('data-edel-theme="light"');
    expect(htmlLight).toContain('data-max-slippage-bps="100"');
    expect(htmlLight).toContain("TestNet");
    expect(htmlLight).toContain(ALPINE_FOREST_THEMES.light.cardBg);
  });

  test("slippage presets default to 1.0% (100 bps), support 2.0%/3.0%/Custom, and enforce 1..5000 bps bounds", () => {
    expect(SLIPPAGE_PRESETS_BPS).toEqual([100, 200, 300]);
    expect(DEFAULT_WIDGET_SLIPPAGE_BPS).toBe(100);
    expect(DEFAULT_WIDGET_QUOTE_TTL_SECONDS).toBe(20);

    // Never defaults below 1.0% when omitted or invalid
    expect(resolveInitialSlippageBps(undefined)).toBe(100);
    expect(resolveInitialSlippageBps(Number.NaN)).toBe(100);
    expect(resolveInitialSlippageBps(0)).toBe(100);
    expect(resolveInitialSlippageBps(5001)).toBe(100);
    expect(resolveInitialSlippageBps(200)).toBe(200);
    expect(resolveInitialSlippageBps(300)).toBe(300);
    expect(resolveInitialSlippageBps(50)).toBe(50);

    // Custom slippage percent parsing
    expect(parseCustomSlippagePercent("1.5")).toBe(150);
    expect(parseCustomSlippagePercent("0.01")).toBe(1);
    expect(parseCustomSlippagePercent("50")).toBe(5000);
    expect(parseCustomSlippagePercent("0")).toBeNull();
    expect(parseCustomSlippagePercent("-1")).toBeNull();
    expect(parseCustomSlippagePercent("50.01")).toBeNull();
    expect(parseCustomSlippagePercent("abc")).toBeNull();

    // Renders custom preset active when defaultMaxSlippageBps is non-preset
    const htmlCustom = renderToStaticMarkup(
      <EdelSwapWidget defaultMaxSlippageBps={175} initialQuote={SAMPLE_QUOTE} />,
    );
    expect(htmlCustom).toContain('data-max-slippage-bps="175"');
    expect(htmlCustom).toContain("1.75%");
    expect(htmlCustom).toContain('data-slippage-bps="100" data-active="false"');
  });

  test("renders Submit Swap Order action for awaiting_lock orders and wires submitSwapOrder via EdelClient", async () => {
    const awaitingOrder: SwapOrder = {
      ...SAMPLE_ORDER,
      status: "awaiting_lock",
    };

    const htmlAwaiting = renderToStaticMarkup(
      <EdelSwapWidget initialQuote={SAMPLE_QUOTE} initialOrder={awaitingOrder} />,
    );
    expect(htmlAwaiting).toContain('data-testid="submit-swap-order-btn"');
    expect(htmlAwaiting).toContain("Submit Swap Order");

    const calls: Array<{ url: string; method: string; body: unknown }> = [];
    const fakeFetch: typeof fetch = (async (input, init) => {
      calls.push({
        url: String(input),
        method: init?.method ?? "GET",
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      });
      return new Response(
        JSON.stringify({
          ...awaitingOrder,
          status: "locked",
          txHash: "0xsubmit_hash",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const submitted = await client.submitSwapOrder(awaitingOrder.swapId ?? awaitingOrder.orderId, {
      senderAddress: "canton::alice",
    });
    expect(submitted.status).toBe("locked");
    expect(submitted.txHash).toBe("0xsubmit_hash");
    expect(calls[0].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/orders/ord_widget_99/submit");
    expect(calls[0].method).toBe("POST");
  });

  test("CSS isolation scopes all rules under .edel-sw-root with all: initial", () => {
    const css = getIsolatedWidgetCss("dark");
    expect(css).toContain(".edel-sw-root {");
    expect(css).toContain("all: initial;");
    expect(css).toContain(".edel-sw-slippage");
    expect(css).toContain(ALPINE_FOREST_THEMES.dark.accent);
  });

  test("status stepper covers all five lifecycle stages", () => {
    expect(SWAP_STATUS_STEPS.map((s) => s.status)).toEqual([
      "quoted",
      "awaiting_lock",
      "locked",
      "filled",
      "settled",
    ]);
    expect(getStepState("quoted", "settled")).toBe("done");
    expect(getStepState("settled", "settled")).toBe("done");
    expect(getStepState("filled", "locked")).toBe("pending");
    expect(formatBps(25)).toBe("0.25%");
  });

  test("buildSwapWidgetUrl and 3-line iframe embed snippet produce canonical URLs", () => {
    const url = buildSwapWidgetUrl({
      network: "testnet",
      integratorId: "loop",
      defaultFrom: "CC",
      defaultTo: "USDCx",
      theme: "light",
    });
    expect(url).toBe(
      "https://testnet.edel.finance/embed/swap?network=testnet&integratorId=loop&from=CC&to=USDCx&theme=light",
    );

    const snippet = buildSwapWidgetEmbedSnippet({
      network: "mainnet",
      integratorId: "supernova",
      defaultFrom: "CC",
      defaultTo: "USDCx",
      theme: "dark",
    });
    expect(snippet.split("\n")).toHaveLength(3);
    expect(snippet).toContain("https://app.edel.finance/embed/swap");
    expect(snippet).toContain("integratorId=supernova");
  });
});
