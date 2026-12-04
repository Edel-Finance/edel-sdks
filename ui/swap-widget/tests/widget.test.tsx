import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import {
  ALPINE_FOREST_THEMES,
  EdelSwapWidget,
  SWAP_STATUS_STEPS,
  buildSwapWidgetEmbedSnippet,
  buildSwapWidgetUrl,
  formatBps,
  getIsolatedWidgetCss,
  getStepState,
} from "../src/index.js";

const SAMPLE_QUOTE: SwapQuote = {
  quoteId: "q_widget_1",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  rate: "0.418",
  minReceived: "41.59",
  priceImpactBps: 12,
  fees: {
    edelRfqFeeAmount: "0.10",
    edelRfqFeeBps: 25,
    networkFeeAmount: "0.02",
    networkFeeAsset: "CC",
    integratorFeeAmount: "0.04",
    integratorFeeBps: 10,
  },
  expiresAtEpochMs: Date.now() + 30_000,
  ttlSeconds: 30,
};

const SAMPLE_ORDER: SwapOrder = {
  orderId: "ord_widget_99",
  quoteId: "q_widget_1",
  status: "locked",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  minReceived: "41.59",
  fees: SAMPLE_QUOTE.fees,
  createdAtEpochMs: Date.now() - 5_000,
  updatedAtEpochMs: Date.now(),
  expiresAtEpochMs: Date.now() + 25_000,
};

describe("@edel-finance/swap-widget", () => {
  test("renders Alpine Forest II dark and light themes with explicit fee breakdown and status tracker", () => {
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
    expect(htmlDark).toContain("Edel Swap");
    expect(htmlDark).toContain("Edel RFQ fee (0.25%)");
    expect(htmlDark).toContain("Network fee");
    expect(htmlDark).toContain("Integrator markup (0.10%)");
    expect(htmlDark).toContain("Price impact");
    expect(htmlDark).toContain("0.12%");
    expect(htmlDark).toContain("Min received");
    expect(htmlDark).toContain("41.59 USDCx");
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
    expect(htmlLight).toContain("TestNet");
    expect(htmlLight).toContain(ALPINE_FOREST_THEMES.light.cardBg);
  });

  test("CSS isolation scopes all rules under .edel-sw-root with all: initial", () => {
    const css = getIsolatedWidgetCss("dark");
    expect(css).toContain(".edel-sw-root {");
    expect(css).toContain("all: initial;");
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
