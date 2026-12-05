import { describe, expect, test } from "bun:test";
import { EdelClient, type SwapOrder, type SwapQuote } from "@edel-finance/sdk";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ALPINE_FOREST_THEMES,
  buildSwapWidgetEmbedSnippet,
  buildSwapWidgetUrl,
  CantonChainBadge,
  DEFAULT_WIDGET_QUOTE_TTL_SECONDS,
  DEFAULT_WIDGET_SLIPPAGE_BPS,
  EdelBrandMark,
  EdelSwapWidget,
  extractMarketLogoUrls,
  filterTokenOptions,
  formatBps,
  getIsolatedWidgetCss,
  getStepState,
  getSwapRailProgress,
  getTokenDisplayName,
  getTokenMonogram,
  isValidHttpsLogoUrl,
  KNOWN_TOKEN_LOGO_SYMBOLS,
  MAINNET_SPOT_LOGO_URLS,
  parseCustomSlippagePercent,
  resolveInitialSlippageBps,
  SLIPPAGE_PRESETS_BPS,
  SWAP_RAIL_STEPS,
  SWAP_STATUS_STEPS,
  TokenLogo,
  TokenOnChainLogo,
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
    expect(snippet).toContain("&amp;integratorId=supernova");
  });

  test("buildSwapWidgetUrl and buildSwapWidgetEmbedSnippet reject unsafe embedOrigin and height injection", () => {
    // Reject dangerous schemes and credentials in embedOrigin
    expect(() => buildSwapWidgetUrl({ embedOrigin: "javascript:alert(1)//" })).toThrow(RangeError);
    expect(() =>
      buildSwapWidgetUrl({ embedOrigin: "data:text/html,<script>alert(1)</script>" }),
    ).toThrow(RangeError);
    expect(() => buildSwapWidgetUrl({ embedOrigin: "http://evil.example/embed" })).toThrow(
      RangeError,
    );
    expect(() =>
      buildSwapWidgetUrl({ embedOrigin: "https://user:pass@app.edel.finance/embed/swap" }),
    ).toThrow(RangeError);

    // Allow https and localhost/127.0.0.1 http
    expect(buildSwapWidgetUrl({ embedOrigin: "http://localhost:3000/embed/swap" })).toContain(
      "http://localhost:3000/embed/swap?network=mainnet",
    );
    expect(buildSwapWidgetUrl({ embedOrigin: "http://127.0.0.1:8080/embed/swap" })).toContain(
      "http://127.0.0.1:8080/embed/swap?network=mainnet",
    );

    // Reject HTML attribute injection and out-of-range height values
    expect(() => buildSwapWidgetEmbedSnippet({ height: '560" onload="alert(1)' })).toThrow(
      RangeError,
    );
    expect(() => buildSwapWidgetEmbedSnippet({ height: 50 })).toThrow(RangeError);
    expect(() => buildSwapWidgetEmbedSnippet({ height: 2401 })).toThrow(RangeError);
    expect(() => buildSwapWidgetEmbedSnippet({ height: Number.NaN })).toThrow(RangeError);
    expect(() => buildSwapWidgetEmbedSnippet({ height: "0px" })).toThrow(RangeError);

    // Accept valid numeric and CSS dimension heights and escape HTML attribute characters
    const snippetPx = buildSwapWidgetEmbedSnippet({
      height: "640px",
      integratorId: "a&b\"'<>",
    });
    expect(snippetPx).toContain('height="640px"');
    expect(snippetPx).not.toContain('onload="');
    expect(snippetPx).toContain("&amp;");
    expect(buildSwapWidgetEmbedSnippet({ height: "100%" })).toContain('height="100%"');
    expect(buildSwapWidgetEmbedSnippet({ height: 600 })).toContain('height="600"');
  });

  test("renders inline Edel brand mark, bespoke token SVG logos, Alpine Forest II fallback, and custom pill selectors", () => {
    const widgetHtml = renderToStaticMarkup(
      <EdelSwapWidget theme="dark" defaultFrom="NVDAe" defaultTo="USDCx" />,
    );

    expect(widgetHtml).toContain('data-edel-brand-mark="true"');
    expect(widgetHtml).toContain('data-testid="from-asset-selector"');
    expect(widgetHtml).toContain('data-testid="to-asset-selector"');
    expect(widgetHtml).toContain('data-selected-asset="NVDAe"');
    expect(widgetHtml).toContain('data-selected-asset="USDCx"');
    expect(widgetHtml).toContain('data-token-logo="NVDAe"');
    expect(widgetHtml).toContain('data-token-logo="USDCx"');
    expect(widgetHtml).not.toContain("<select");

    const brandHtml = renderToStaticMarkup(<EdelBrandMark size={24} />);
    expect(brandHtml).toContain("<svg");
    expect(brandHtml).toContain('data-edel-brand-mark="true"');

    for (const symbol of KNOWN_TOKEN_LOGO_SYMBOLS) {
      const svgHtml = renderToStaticMarkup(<TokenLogo symbol={symbol} size={22} />);
      expect(svgHtml).toContain("<svg");
      expect(svgHtml).toContain(`data-token-logo="${symbol}"`);
      expect(svgHtml).not.toContain("data-token-logo-fallback");
    }

    const fallbackHtml = renderToStaticMarkup(<TokenLogo symbol="TSLAe" size={22} />);
    expect(fallbackHtml).toContain('data-token-logo="TSLAe"');
    expect(fallbackHtml).toContain('data-token-logo-fallback="true"');
    expect(fallbackHtml).toContain("TSL");
    expect(getTokenMonogram("TSLAe")).toBe("TSL");
    expect(getTokenMonogram("USDCx")).toBe("USD");

    const css = getIsolatedWidgetCss("dark");
    expect(css).toContain(".edel-sw-token-trigger");
    expect(css).toContain(".edel-sw-token-menu");
    expect(css).toContain(".edel-sw-token-search");
    expect(css).toContain(".edel-sw-rail");
    expect(css).toContain("#8bfbd5");
    expect(css).toContain("#0e1312");
  });

  test("dynamically resolves HTTPS logoUrl from client.getMarkets() and falls back to inline SVG when missing or unavailable", async () => {
    const fakeMarkets = [
      {
        id: "NVDAe-USDCx",
        symbol: "NVDAe/USDCx",
        base: "NVDAe",
        quote: "USDCx",
        active: true,
        info: {
          baseAsset: "NVDAe",
          logoUrl: "https://cdn.edel.finance/logos/nvda.png",
          logoUnavailable: false,
        },
      },
      {
        id: "SPYe-USDCx",
        symbol: "SPYe/USDCx",
        base: "SPYe",
        quote: "USDCx",
        active: true,
        info: {
          baseAsset: "SPYe",
          logoUrl: "https://cdn.edel.finance/logos/spy.png",
          logoUnavailable: true,
        },
      },
      {
        id: "QQQe-USDCx",
        symbol: "QQQe/USDCx",
        base: "QQQe",
        quote: "USDCx",
        active: true,
        info: {
          baseAsset: "QQQe",
          logoUrl: "http://insecure.example/qqq.png",
          logoUnavailable: false,
        },
      },
      {
        id: "TSLAe-USDCx",
        symbol: "TSLAe/USDCx",
        base: "TSLAe",
        quote: "USDCx",
        active: true,
        info: {
          baseAsset: "TSLAe",
          logoUrl: null,
          logoUnavailable: false,
        },
      },
    ];

    const fakeFetch: typeof fetch = (async () =>
      new Response(JSON.stringify(fakeMarkets), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const markets = await client.getMarkets();
    const logoMap = extractMarketLogoUrls(markets);

    expect(logoMap).toEqual({
      NVDAe: "https://cdn.edel.finance/logos/nvda.png",
    });
    expect(isValidHttpsLogoUrl("https://cdn.edel.finance/logos/nvda.png")).toBe(true);
    expect(isValidHttpsLogoUrl("http://insecure.example/qqq.png")).toBe(false);
    expect(isValidHttpsLogoUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpsLogoUrl(null)).toBe(false);

    const widgetHtml = renderToStaticMarkup(
      <EdelSwapWidget
        theme="dark"
        defaultFrom="NVDAe"
        defaultTo="TSLAe"
        initialLogoUrls={logoMap}
      />,
    );

    expect(widgetHtml).toContain('<img src="https://cdn.edel.finance/logos/nvda.png"');
    expect(widgetHtml).toContain('alt="NVDAe"');
    expect(widgetHtml).toContain('loading="lazy"');
    expect(widgetHtml).toContain('referrerPolicy="no-referrer"');
    expect(widgetHtml).toContain('data-token-logo="NVDAe" data-token-logo-src="remote"');
    expect(widgetHtml).toContain('data-token-logo="TSLAe" data-token-logo-fallback="true"');

    const insecureFallbackHtml = renderToStaticMarkup(
      <TokenLogo symbol="QQQe" size={22} logoUrl="http://insecure.example/qqq.png" />,
    );
    expect(insecureFallbackHtml).toContain("<svg");
    expect(insecureFallbackHtml).not.toContain("<img");
    expect(insecureFallbackHtml).toContain('data-token-logo="QQQe"');
  });

  test("renders 4-step Deposit Bridge rail, USDCx Canton mini-badge, center flip button, and searchable token filtering", () => {
    expect(SWAP_RAIL_STEPS).toEqual(["Quote", "Review", "Sign", "Settled"]);
    expect(getSwapRailProgress(null, null)).toEqual({ index: 0, complete: false });
    expect(getSwapRailProgress(SAMPLE_QUOTE, null)).toEqual({ index: 1, complete: false });
    expect(getSwapRailProgress(SAMPLE_QUOTE, SAMPLE_ORDER)).toEqual({ index: 2, complete: false });
    expect(getSwapRailProgress(SAMPLE_QUOTE, { ...SAMPLE_ORDER, status: "filled" })).toEqual({
      index: 3,
      complete: false,
    });
    expect(getSwapRailProgress(SAMPLE_QUOTE, { ...SAMPLE_ORDER, status: "settled" })).toEqual({
      index: 3,
      complete: true,
    });

    const html = renderToStaticMarkup(
      <EdelSwapWidget
        theme="dark"
        defaultFrom="NVDAe"
        defaultTo="USDCx"
        initialLogoUrls={MAINNET_SPOT_LOGO_URLS}
        initialQuote={SAMPLE_QUOTE}
      />,
    );

    expect(html).toContain('data-testid="swap-step-rail"');
    expect(html).toContain("You send");
    expect(html).toContain("You receive");
    expect(html).toContain('data-testid="flip-pair-btn"');
    expect(html).toContain('aria-label="Flip swap pair"');
    expect(html).toContain('data-flip-count="0"');
    expect(html).toContain('data-chain-badge="canton"');
    expect(html).toContain("NVIDIA Token");
    expect(html).toContain("USD Coin (Canton)");

    // TokenOnChainLogo attaches Canton mini-badge on USDCx and Spot assets, not double-badging CC
    const usdcxBadgeHtml = renderToStaticMarkup(<TokenOnChainLogo symbol="USDCx" size={24} />);
    expect(usdcxBadgeHtml).toContain('data-token-logo="USDCx"');
    expect(usdcxBadgeHtml).toContain('data-chain-badge="canton"');

    const ccBadgeHtml = renderToStaticMarkup(<TokenOnChainLogo symbol="CC" size={24} />);
    expect(ccBadgeHtml).toContain('data-token-logo="CC"');
    expect(ccBadgeHtml).not.toContain('data-chain-badge="canton"');

    const cantonSvgHtml = renderToStaticMarkup(<CantonChainBadge size={12} />);
    expect(cantonSvgHtml).toContain('data-chain-badge="canton"');
    expect(cantonSvgHtml).toContain("#f3ff97");

    // Searchable token dropdown filtering by symbol or display name
    const options = ["CC", "USDCx", "EDELx", "NVDAe", "SPYe", "QQQe", "SPCXe", "ANTe", "TTWOe"];
    expect(filterTokenOptions(options, "")).toEqual(options);
    expect(filterTokenOptions(options, "nvda")).toEqual(["NVDAe"]);
    expect(filterTokenOptions(options, "nvidia")).toEqual(["NVDAe"]);
    expect(filterTokenOptions(options, "usd coin")).toEqual(["USDCx"]);
    expect(filterTokenOptions(options, "spacex")).toEqual(["SPCXe"]);
    expect(filterTokenOptions(options, "nonexistent")).toEqual([]);
    expect(getTokenDisplayName("USDCx")).toBe("USD Coin (Canton)");

    // All canonical MainNet spot logo URLs must be valid HTTPS URLs
    for (const [symbol, url] of Object.entries(MAINNET_SPOT_LOGO_URLS)) {
      expect(isValidHttpsLogoUrl(url)).toBe(true);
      expect(symbol.length).toBeGreaterThan(0);
    }
  });

  test("defaults CTA button label to Swap and supports custom ctaLabel", () => {
    const defaultHtml = renderToStaticMarkup(
      <EdelSwapWidget defaultFrom="CC" defaultTo="USDCx" initialQuote={SAMPLE_QUOTE} />,
    );
    expect(defaultHtml).toContain('class="edel-sw-cta">Swap</button>');
    expect(defaultHtml).not.toContain("Swap CC to USDCx");

    const customHtml = renderToStaticMarkup(
      <EdelSwapWidget
        defaultFrom="CC"
        defaultTo="USDCx"
        initialQuote={SAMPLE_QUOTE}
        ctaLabel="Convert Now"
      />,
    );
    expect(customHtml).toContain('class="edel-sw-cta">Convert Now</button>');
  });
});
