import { describe, expect, test } from "bun:test";
import {
  type CreateSwapOrderRequest,
  EdelApiError,
  EdelClient,
  type PrepareSwapPreapprovalRequest,
  type SwapOrder,
  type SwapPair,
  type SwapQuote,
} from "@edel-finance/sdk";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { createSupaSdkWalletAdapter as createSupaSdkWalletAdapterSubpath } from "../src/adapters/supa.js";
import {
  ALPINE_FOREST_THEMES,
  buildSwapWidgetEmbedSnippet,
  buildSwapWidgetUrl,
  CantonChainBadge,
  createSupaSdkWalletAdapter,
  createSupaWalletAdapter,
  DEFAULT_WIDGET_QUOTE_TTL_SECONDS,
  DEFAULT_WIDGET_SLIPPAGE_BPS,
  EdelBrandMark,
  EdelSwapWidget,
  estimateSwapUsdAmounts,
  extractLiveBookQuoteFromFrame,
  extractLivePriceFromFrame,
  extractMarketLogoUrls,
  extractSpotUsdPrices,
  filterTokenOptions,
  findValidCounterpartAsset,
  formatBps,
  formatPartyId,
  formatTotalSwapFees,
  formatWalletBalance,
  getBlobFallbackLogoUrl,
  getIsolatedWidgetCss,
  getStepState,
  getSwapRailProgress,
  getTokenDisplayName,
  getTokenLogoCandidates,
  getTokenMonogram,
  getWalletAdapterFamilyKey,
  hasActivePair,
  hasSwapRoute,
  isValidCantonPartyId,
  isValidHttpsLogoUrl,
  KNOWN_TOKEN_LOGO_SYMBOLS,
  LoopWalletNotFoundError,
  MAINNET_SPOT_LOGO_URLS,
  normalizeDecimalInput,
  normalizeWidgetErrorMessage,
  parseCustomSlippagePercent,
  recalculateQuoteWithLiveRate,
  resolveAvailableWalletAdapters,
  resolveInitialSlippageBps,
  resolveQuoteFeeAsset,
  resolveSpotMarketForPair,
  resolveSwapRoute,
  SLIPPAGE_PRESETS_BPS,
  SUPA_WALLET_INSTALL_URL,
  SupaWalletNotFoundError,
  SWAP_RAIL_STEPS,
  SWAP_STATUS_STEPS,
  type SwapWidgetWalletAdapter,
  summarizeSwapFees,
  TokenLogo,
  TokenOnChainLogo,
  VERCEL_BLOB_LOGO_FALLBACK_URLS,
  validateSwapAmountForPair,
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
  test("renders Alpine Forest II dark and light themes with 1.0% default slippage, presets, hardened quote fields, and animated progress view", () => {
    const htmlDark = renderToStaticMarkup(
      <EdelSwapWidget
        integratorId="supernova"
        theme="dark"
        network="mainnet"
        defaultFrom="CC"
        defaultTo="USDCx"
        initialQuote={SAMPLE_QUOTE}
      />,
    );

    expect(htmlDark).toContain('data-edel-theme="dark"');
    expect(htmlDark).toContain('data-edel-network="mainnet"');
    expect(htmlDark).toContain('data-max-slippage-bps="100"');
    expect(htmlDark).toContain('data-testid="slippage-trigger"');
    expect(htmlDark).toContain("1% slippage");
    expect(htmlDark).not.toContain('data-testid="slippage-selector"');
    expect(htmlDark).not.toContain('data-testid="swap-step-rail"');
    expect(htmlDark).toContain("Edel Swap");
    expect(htmlDark).toContain('data-testid="quote-details-toggle"');
    expect(htmlDark).toContain('aria-expanded="false"');
    expect(htmlDark).toContain('data-testid="quote-gas-icon"');
    expect(htmlDark).toContain('data-testid="quote-live-badge"');
    expect(htmlDark).toContain('data-testid="quote-summary-totals"');
    expect(htmlDark).toContain('data-testid="quote-total-fees"');
    expect(htmlDark).toContain('data-testid="quote-min-received"');
    expect(htmlDark).toContain("1 CC = 0.418 USDCx");
    expect(htmlDark).toContain("0.02 CC");
    expect(htmlDark).toContain('data-min-amount-out-atoms="41382000"');
    expect(htmlDark).not.toContain('data-testid="quote-details-panel"');
    expect(htmlDark).not.toContain("Edel RFQ fee (0.25%)");
    expect(htmlDark).toContain("~8s");
    expect(htmlDark).toContain("Mainnet");

    const htmlSettling = renderToStaticMarkup(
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
    expect(htmlSettling).toContain('data-testid="swap-step-rail"');
    expect(htmlSettling).toContain('data-testid="swap-progress-view"');
    expect(htmlSettling).toContain('data-testid="swap-orbital-spinner"');
    expect(htmlSettling).toContain("Swapping 100 CC to USDCx");
    expect(htmlSettling).toContain('data-testid="swap-progress-checklist"');
    expect(htmlSettling).toContain("Transfer signed");
    expect(htmlSettling).toContain("Executing on Edel Spot");
    expect(htmlSettling).not.toContain('data-testid="swap-status-tracker"');
    expect(htmlSettling).not.toContain('data-testid="submit-swap-order-btn"');

    const htmlLight = renderToStaticMarkup(
      <EdelSwapWidget theme="light" network="testnet" defaultFrom="CC" defaultTo="USDCx" />,
    );
    expect(htmlLight).toContain('data-edel-theme="light"');
    expect(htmlLight).toContain('data-max-slippage-bps="100"');
    expect(htmlLight).toContain("Testnet");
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

    // Renders custom slippage in compact top-bar trigger when defaultMaxSlippageBps is non-preset
    const htmlCustom = renderToStaticMarkup(
      <EdelSwapWidget defaultMaxSlippageBps={175} initialQuote={SAMPLE_QUOTE} />,
    );
    expect(htmlCustom).toContain('data-max-slippage-bps="175"');
    expect(htmlCustom).toContain('data-testid="slippage-trigger"');
    expect(htmlCustom).toContain("1.75% slippage");
  });

  test("renders single Sign in Supanova CTA for awaiting_lock orders and wires submitSwapOrder via EdelClient", async () => {
    const awaitingOrder: SwapOrder = {
      ...SAMPLE_ORDER,
      status: "awaiting_lock",
    };

    const htmlAwaiting = renderToStaticMarkup(
      <EdelSwapWidget
        connectedPartyId="canton::alice-1234567890"
        initialQuote={SAMPLE_QUOTE}
        initialOrder={awaitingOrder}
      />,
    );
    expect(htmlAwaiting).toContain('data-testid="swap-primary-cta"');
    expect(htmlAwaiting).toContain(">Sign in Supanova</button>");
    expect(htmlAwaiting).toContain('data-testid="swap-status-caption"');
    expect(htmlAwaiting).not.toContain('data-testid="submit-swap-order-btn"');
    expect(htmlAwaiting).not.toContain('data-testid="swap-status-tracker"');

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
      userAllocationContractIds: ["cid_widget_1"],
      userAllocationExpiresAtEpochMs: 1_760_000_300_000,
    });
    expect(submitted.status).toBe("locked");
    expect(submitted.txHash).toBe("0xsubmit_hash");
    expect(calls[0].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/orders/ord_widget_99/submit");
    expect(calls[0].method).toBe("POST");
    expect(calls[0].body).toEqual({
      userAllocationContractIds: ["cid_widget_1"],
      userAllocationExpiresAtEpochMs: 1_760_000_300_000,
    });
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
      "https://swaps.edel.finance/embed?network=testnet&integratorId=loop&from=CC&to=USDCx&theme=light",
    );

    const snippet = buildSwapWidgetEmbedSnippet({
      network: "mainnet",
      integratorId: "supernova",
      defaultFrom: "CC",
      defaultTo: "USDCx",
      theme: "dark",
    });
    expect(snippet.split("\n")).toHaveLength(3);
    expect(snippet).toContain("https://swaps.edel.finance/embed");
    expect(snippet).toContain("integratorId=supernova");
    expect(snippet).toContain("&amp;integratorId=supernova");

    const businessUrl = buildSwapWidgetUrl({
      network: "mainnet",
      businessId: "edel-internal",
      integratorId: "legacy-partner",
      defaultFrom: "CC",
      defaultTo: "USDCx",
    });
    expect(businessUrl).toBe(
      "https://swaps.edel.finance/embed?network=mainnet&businessId=edel-internal&from=CC&to=USDCx",
    );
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
      const logoHtml = renderToStaticMarkup(<TokenLogo symbol={symbol} size={22} />);
      if (symbol in VERCEL_BLOB_LOGO_FALLBACK_URLS) {
        expect(logoHtml).toContain("<img");
        expect(logoHtml).toContain(`src="${VERCEL_BLOB_LOGO_FALLBACK_URLS[symbol]}"`);
        expect(logoHtml).toContain('data-token-logo-src="blob-fallback"');
      } else {
        expect(logoHtml).toContain("<svg");
      }
      expect(logoHtml).toContain(`data-token-logo="${symbol}"`);
      expect(logoHtml).not.toContain("data-token-logo-fallback");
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

  test("falls back from failing primary logoUrl to verified Vercel Blob URLs for CC and EDELx before inline SVG or monogram", async () => {
    expect(getBlobFallbackLogoUrl("CC")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.CC);
    expect(getBlobFallbackLogoUrl("cc")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.CC);
    expect(getBlobFallbackLogoUrl("EDELx")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx);
    expect(getBlobFallbackLogoUrl("EDEL")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx);
    expect(getBlobFallbackLogoUrl("NVDAe")).toBeNull();

    expect(getTokenLogoCandidates("CC", "https://assets.edel.finance/tokens/CC.png")).toEqual([
      "https://assets.edel.finance/tokens/CC.png",
      VERCEL_BLOB_LOGO_FALLBACK_URLS.CC,
    ]);
    expect(getTokenLogoCandidates("CC", VERCEL_BLOB_LOGO_FALLBACK_URLS.CC)).toEqual([
      VERCEL_BLOB_LOGO_FALLBACK_URLS.CC,
    ]);
    expect(getTokenLogoCandidates("EDELx", null)).toEqual([VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx]);
    expect(getTokenLogoCandidates("TSLAe", "https://assets.edel.finance/tokens/TSLAe.png")).toEqual(
      ["https://assets.edel.finance/tokens/TSLAe.png"],
    );

    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    try {
      // 1. CC: primary assets.edel.finance fails -> Vercel Blob fallback -> inline SVG
      await act(async () => {
        root.render(
          <TokenLogo symbol="CC" size={24} logoUrl="https://assets.edel.finance/tokens/CC.png" />,
        );
      });
      let img = container.querySelector("img");
      expect(img?.getAttribute("src")).toBe("https://assets.edel.finance/tokens/CC.png");
      expect(img?.getAttribute("data-token-logo-src")).toBe("remote");

      await act(async () => {
        img?.dispatchEvent(new win.Event("error"));
      });
      img = container.querySelector("img");
      expect(img?.getAttribute("src")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.CC);
      expect(img?.getAttribute("data-token-logo-src")).toBe("blob-fallback");

      await act(async () => {
        img?.dispatchEvent(new win.Event("error"));
      });
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector('svg[data-token-logo="CC"]')).not.toBeNull();

      // 2. Switching symbol to EDELx resets error state and follows the same 3-tier chain
      await act(async () => {
        root.render(
          <TokenLogo
            symbol="EDELx"
            size={24}
            logoUrl="https://assets.edel.finance/tokens/EDELx.png"
          />,
        );
      });
      img = container.querySelector("img");
      expect(img?.getAttribute("src")).toBe("https://assets.edel.finance/tokens/EDELx.png");
      expect(img?.getAttribute("data-token-logo-src")).toBe("remote");

      await act(async () => {
        img?.dispatchEvent(new win.Event("error"));
      });
      img = container.querySelector("img");
      expect(img?.getAttribute("src")).toBe(VERCEL_BLOB_LOGO_FALLBACK_URLS.EDELx);
      expect(img?.getAttribute("data-token-logo-src")).toBe("blob-fallback");

      await act(async () => {
        img?.dispatchEvent(new win.Event("error"));
      });
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector('svg[data-token-logo="EDELx"]')).not.toBeNull();

      // 3. Unknown token without blob fallback degrades directly to monogram badge on error
      await act(async () => {
        root.render(
          <TokenLogo
            symbol="TSLAe"
            size={24}
            logoUrl="https://assets.edel.finance/tokens/TSLAe.png"
          />,
        );
      });
      img = container.querySelector("img");
      expect(img?.getAttribute("src")).toBe("https://assets.edel.finance/tokens/TSLAe.png");

      await act(async () => {
        img?.dispatchEvent(new win.Event("error"));
      });
      expect(container.querySelector("img")).toBeNull();
      expect(
        container.querySelector('svg[data-token-logo="TSLAe"][data-token-logo-fallback="true"]'),
      ).not.toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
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

    // Idle input screen keeps the card clean by hiding the 4-step rail until an order is active
    expect(html).not.toContain('data-testid="swap-step-rail"');
    const activeHtml = renderToStaticMarkup(
      <EdelSwapWidget
        theme="dark"
        defaultFrom="NVDAe"
        defaultTo="USDCx"
        initialLogoUrls={MAINNET_SPOT_LOGO_URLS}
        initialQuote={SAMPLE_QUOTE}
        initialOrder={SAMPLE_ORDER}
      />,
    );
    expect(activeHtml).toContain('data-testid="swap-step-rail"');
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

  test("shows Wallet icon + Connect Wallet when disconnected, respects connectLabel, and skips connect when connectedPartyId is passed", () => {
    const disconnectedHtml = renderToStaticMarkup(
      <EdelSwapWidget defaultFrom="CC" defaultTo="USDCx" initialQuote={SAMPLE_QUOTE} />,
    );
    expect(disconnectedHtml).toContain('data-testid="cta-wallet-icon"');
    expect(disconnectedHtml).toContain("Connect Wallet</button>");
    expect(disconnectedHtml).not.toContain('data-testid="wallet-connected-pill"');
    expect(disconnectedHtml).not.toContain('data-testid="wallet-connect-sheet"');

    const customConnectHtml = renderToStaticMarkup(
      <EdelSwapWidget
        defaultFrom="CC"
        defaultTo="USDCx"
        initialQuote={SAMPLE_QUOTE}
        connectLabel="Link Wallet"
      />,
    );
    expect(customConnectHtml).toContain('data-testid="cta-wallet-icon"');
    expect(customConnectHtml).toContain("Link Wallet</button>");

    const defaultHtml = renderToStaticMarkup(
      <EdelSwapWidget
        defaultFrom="CC"
        defaultTo="USDCx"
        connectedPartyId="canton::alice-8f3a91c4e2b0"
        initialQuote={SAMPLE_QUOTE}
      />,
    );
    expect(defaultHtml).toContain('data-testid="wallet-connected-pill"');
    expect(defaultHtml).toContain(formatPartyId("canton::alice-8f3a91c4e2b0"));
    expect(defaultHtml).toContain(">Confirm Swap</button>");
    expect(defaultHtml).not.toContain('data-testid="cta-wallet-icon"');
    expect(defaultHtml).not.toContain("Swap CC to USDCx");

    const customHtml = renderToStaticMarkup(
      <EdelSwapWidget
        defaultFrom="CC"
        defaultTo="USDCx"
        connectedPartyId="canton::alice-8f3a91c4e2b0"
        initialQuote={SAMPLE_QUOTE}
        ctaLabel="Convert Now"
      />,
    );
    expect(customHtml).toContain(">Convert Now</button>");
  });

  test("collapses quote details by default and toggles full 9-row breakdown on click", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const toggle = container.querySelector(
        '[data-testid="quote-details-toggle"]',
      ) as HTMLElement | null;
      expect(toggle).not.toBeNull();
      expect(toggle?.getAttribute("aria-expanded")).toBe("false");
      expect(container.querySelector('[data-testid="quote-gas-icon"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="quote-live-badge"]')?.textContent).toBe("Live");
      expect(container.querySelector('[data-testid="quote-ttl-countdown"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-ttl-bar"]')).not.toBeNull();
      expect(toggle?.textContent).toContain("1 CC = 0.418 USDCx");
      expect(toggle?.textContent).toContain("0.02 CC");
      expect(container.querySelector('[data-testid="quote-details-panel"]')).toBeNull();

      // Click to expand full 9-row breakdown table
      await act(async () => {
        toggle?.click();
      });

      expect(toggle?.getAttribute("aria-expanded")).toBe("true");
      const panel = container.querySelector('[data-testid="quote-details-panel"]');
      expect(panel).not.toBeNull();
      const panelText = panel?.textContent ?? "";
      expect(panelText).toContain("Rate");
      expect(panelText).toContain("Edel RFQ fee (0.25%)");
      expect(panelText).toContain("Network fee");
      expect(panelText).toContain("Integrator markup (0.10%)");
      expect(panelText).toContain("Price impact");
      expect(panelText).toContain("0.12%");
      expect(panelText).toContain("Min received");
      expect(panelText).toContain("41.38 USDCx");
      expect(panelText).toContain("Min output (atoms)");
      expect(panelText).toContain("41382000");
      expect(panelText).toContain("Estimated settlement");
      expect(panelText).toContain("~8s");
      expect(panelText).toContain("Price feed");
      expect(panelText).toContain("Live");
      expect(panel?.querySelectorAll(".edel-sw-fee-line")).toHaveLength(9);

      // Click again to collapse
      await act(async () => {
        toggle?.click();
      });

      expect(toggle?.getAttribute("aria-expanded")).toBe("false");
      expect(container.querySelector('[data-testid="quote-details-panel"]')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("connects Supa Wallet, advances single CTA + 4-step rail through Swap -> Sign -> Settled -> Swap again, and configures built-in Supanova", async () => {
    const defaultAdapter = createSupaWalletAdapter();
    expect(defaultAdapter.name).toBe("Supanova");
    expect(defaultAdapter.subtitle).toBe("Canton Wallet");
    expect(defaultAdapter.supanovaOptions).toEqual({
      network: "canton:mainnet",
      projectId: "prj_5f2e83c0254e60d89a3456f4b342b005",
      discovery: false,
    });
    expect(SUPA_WALLET_INSTALL_URL).toBe("https://supanova.app");
    expect(formatPartyId("canton::short")).toBe("canton::short");
    expect(formatPartyId("canton::supa-demo-8f3a91c4e2b0")).toBe("canton::...c4e2b0");

    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    let signedSwaps = 0;
    let disconnectedCount = 0;
    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Supa Wallet",
      async connect() {
        return { partyId: "canton::supa-demo-8f3a91c4e2b0" };
      },
      async disconnect() {
        disconnectedCount += 1;
      },
      async signAllocation() {
        signedSwaps += 1;
        return { contractIds: ["cid_1"], expiresAtEpochMs: Date.now() + 60_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
      createSwapOrder: async () => ({
        ...SAMPLE_ORDER,
        status: "awaiting_lock" as const,
      }),
      submitSwapOrder: async () => ({
        ...SAMPLE_ORDER,
        status: "settled" as const,
        settlementTxHash: "0xsettle_1",
      }),
      realtime: () => ({
        connect() {},
        close() {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      // Disconnected: CTA renders wallet icon + Connect Wallet, quote is still visible
      expect(getCta()?.textContent).toBe("Connect Wallet");
      expect(container.querySelector('[data-testid="cta-wallet-icon"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();
      expect(container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-details-toggle"]')).not.toBeNull();

      // Click Connect Wallet -> opens inline wallet picker sheet showing Supa Wallet
      await act(async () => {
        getCta()?.click();
      });

      const sheet = container.querySelector('[data-testid="wallet-connect-sheet"]');
      expect(sheet).not.toBeNull();
      expect(sheet?.textContent).toContain("Supa Wallet");
      expect(sheet?.textContent).toContain("Canton Wallet");
      expect(sheet?.textContent).toContain("Loop");
      expect(sheet?.textContent).toContain("Five North Canton Wallet");
      expect(sheet?.textContent).not.toContain("Supanova Connect");
      const walletButtons = sheet?.querySelectorAll("[data-wallet-name]");
      expect(walletButtons?.length).toBe(2);

      // Close sheet with the X button, then reopen
      const closeSheetBtn = container.querySelector(
        '[data-testid="wallet-sheet-close"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        closeSheetBtn?.click();
      });
      expect(container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();

      await act(async () => {
        getCta()?.click();
      });
      const supaOption = container.querySelector(
        '[data-wallet-name="Supa Wallet"]',
      ) as HTMLButtonElement | null;
      expect(supaOption).not.toBeNull();

      // Select Supa Wallet -> connects, closes sheet automatically, and switches CTA to Confirm Swap
      await act(async () => {
        supaOption?.click();
      });

      expect(container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();
      expect(
        container.querySelector('[data-testid="wallet-connected-pill"]')?.textContent,
      ).toContain("canton::...c4e2b0");
      expect(getCta()?.textContent).toBe("Confirm Swap");
      expect(container.querySelector('[data-testid="cta-wallet-icon"]')).toBeNull();

      // Click Confirm Swap -> creates order AND immediately signs + submits in ONE click -> Settled receipt view
      await act(async () => {
        getCta()?.click();
      });

      expect(signedSwaps).toBe(1);
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-settled-checkmark"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-settled-title"]')?.textContent).toBe(
        "Swap complete",
      );
      expect(container.querySelector('[data-testid="swap-receipt-sent"]')?.textContent).toBe(
        "100 CC",
      );
      expect(container.querySelector('[data-testid="swap-receipt-received"]')?.textContent).toBe(
        "41.80 USDCx",
      );
      expect(getCta()?.textContent).toBe("Swap again");

      // Click Swap again -> clears settled order back to Confirm Swap
      await act(async () => {
        getCta()?.click();
      });
      expect(getCta()?.textContent).toBe("Confirm Swap");
      expect(container.querySelector('[data-testid="swap-settled-view"]')).toBeNull();

      // Disconnect wallet -> CTA returns to Connect Wallet with wallet icon
      const disconnectBtn = container.querySelector(
        '[data-testid="wallet-disconnect-btn"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        disconnectBtn?.click();
      });

      expect(disconnectedCount).toBe(1);
      expect(container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();
      expect(getCta()?.textContent).toBe("Connect Wallet");
      expect(container.querySelector('[data-testid="cta-wallet-icon"]')).not.toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("lists multiple custom walletAdapters in the Connect Wallet sheet and connects with the chosen adapter", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const adapters: SwapWidgetWalletAdapter[] = [
      {
        name: "Supa Wallet",
        subtitle: "Canton & Multi-Chain",
        async connect() {
          return { partyId: "canton::supa-11111111" };
        },
      },
      {
        name: "Loop Wallet",
        subtitle: "Canton Native",
        async connect() {
          return { partyId: "canton::loop-99999999" };
        },
      },
    ];

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapters={adapters}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      await act(async () => {
        getCta()?.click();
      });

      const sheet = container.querySelector('[data-testid="wallet-connect-sheet"]');
      expect(sheet?.textContent).toContain("Supa Wallet");
      expect(sheet?.textContent).toContain("Canton & Multi-Chain");
      expect(sheet?.textContent).toContain("Loop Wallet");
      expect(sheet?.textContent).toContain("Canton Native");

      const loopOption = container.querySelector(
        '[data-wallet-name="Loop Wallet"]',
      ) as HTMLButtonElement | null;
      expect(loopOption).not.toBeNull();

      await act(async () => {
        loopOption?.click();
      });

      expect(container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();
      expect(
        container.querySelector('[data-testid="wallet-connected-pill"]')?.textContent,
      ).toContain(formatPartyId("canton::loop-99999999"));
      expect(getCta()?.textContent).toBe("Confirm Swap");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("debounces amount input (~300ms) before requesting a fresh RFQ quote", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const requestedAmounts: string[] = [];
    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async (params: { fromAmount: string }) => {
        requestedAmounts.push(params.fromAmount);
        return {
          ...SAMPLE_QUOTE,
          fromAmount: params.fromAmount,
          toAmount: String(Number(params.fromAmount) * 0.418),
        };
      },
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            connectedPartyId="canton::alice-8f3a91c4e2b0"
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      // Initial mount fetches quote for default "100"
      expect(requestedAmounts).toEqual(["100"]);

      const input = container.querySelector('input[aria-label="From amount"]') as HTMLInputElement;
      expect(input).not.toBeNull();

      // Simulate rapid typing "25" then "250"
      const fireInputChange = (nextVal: string) => {
        const reactPropsKey = Object.keys(input).find((k) => k.startsWith("__reactProps$"));
        expect(reactPropsKey).toBeDefined();
        const props = (
          input as unknown as Record<
            string,
            { onChange?: (e: { target: { value: string } }) => void }
          >
        )[reactPropsKey as string];
        props?.onChange?.({ target: { value: nextVal } });
      };

      await act(async () => {
        fireInputChange("25");
      });
      await act(async () => {
        fireInputChange("250");
      });

      // Immediately after typing, debounce has not fired yet
      expect(requestedAmounts).toEqual(["100"]);

      // Wait for ~300ms debounce to fire once for the final value "250"
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 360));
      });

      expect(requestedAmounts).toEqual(["100", "250"]);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("streams live WebSocket price ticks during browsing with Live badge (zero 0s counter, zero REST polling) and handles firm-quote expiration in Review", async () => {
    expect(resolveSpotMarketForPair("CC", "USDCx")).toEqual({
      marketId: "CC-USDCx",
      inverted: false,
    });
    expect(resolveSpotMarketForPair("USDCx", "CC")).toEqual({
      marketId: "CC-USDCx",
      inverted: true,
    });
    expect(
      extractLivePriceFromFrame(
        {
          channel: "market.ticker",
          market_id: "CC-USDCx",
          payload: { bid: "0.452", ask: "0.454" },
        },
        "CC",
        "USDCx",
        "CC-USDCx",
        false,
      ),
    ).toBe(0.452);
    expect(
      extractLivePriceFromFrame(
        {
          version: "realtime-stream/v1",
          type: "data",
          channel: "market.book",
          marketId: "CC-USDCx-SPOT",
          payload: {
            bids: [{ price: "0.0696", size: "1934.25" }],
            asks: [{ price: "0.0706", size: "1711.08" }],
          },
        },
        "CC",
        "USDCx",
        "CC-USDCx-SPOT",
        false,
        100,
      ),
    ).toBeCloseTo(0.0696, 8);
    expect(
      extractLivePriceFromFrame(
        {
          version: "realtime-stream/v1",
          type: "data",
          channel: "market.book",
          marketId: "CC-USDCx-SPOT",
          payload: {
            bids: [{ price: "0.0696", size: "1934.25" }],
            asks: [{ price: "0.0706", size: "1711.08" }],
          },
        },
        "USDCx",
        "CC",
        "CC-USDCx-SPOT",
        true,
        10,
      ),
    ).toBeCloseTo(1 / 0.0706, 8);

    // Multi-level market.book depth walk (selling base -> quote across 2 bid levels)
    const multiBidTick = extractLiveBookQuoteFromFrame(
      {
        version: "realtime-stream/v1",
        type: "data",
        channel: "market.book",
        marketId: "CC-USDCx-SPOT",
        payload: {
          bids: [
            { price: "0.0700", size: "100" },
            { price: "0.0680", size: "200" },
          ],
          asks: [{ price: "0.0706", size: "1711.08" }],
        },
      },
      "CC",
      "USDCx",
      "CC-USDCx-SPOT",
      false,
      200,
    );
    expect(multiBidTick).not.toBeNull();
    expect(multiBidTick?.insufficientLiquidity).toBe(false);
    expect(multiBidTick?.rate).toBeCloseTo(0.069, 8);
    expect(multiBidTick?.priceImpactBps).toBe(143);

    // Multi-level market.book depth walk (buying base with quote across 2 ask levels)
    const multiAskTick = extractLiveBookQuoteFromFrame(
      {
        version: "realtime-stream/v1",
        type: "data",
        channel: "market.book",
        marketId: "CC-USDCx-SPOT",
        payload: {
          bids: [{ price: "0.0696", size: "1934.25" }],
          asks: [
            { price: "0.0700", size: "100" },
            { price: "0.0720", size: "200" },
          ],
        },
      },
      "USDCx",
      "CC",
      "CC-USDCx-SPOT",
      true,
      14.2,
    );
    expect(multiAskTick).not.toBeNull();
    expect(multiAskTick?.insufficientLiquidity).toBe(false);
    expect(multiAskTick?.rate).toBeCloseTo(200 / 14.2, 8);
    expect(multiAskTick?.priceImpactBps).toBe(143);

    // Insufficient depth must NOT return a fake top-of-book price
    const insufficientTick = extractLiveBookQuoteFromFrame(
      {
        version: "realtime-stream/v1",
        type: "data",
        channel: "market.book",
        marketId: "CC-USDCx-SPOT",
        payload: {
          bids: [{ price: "0.0696", size: "50" }],
          asks: [{ price: "0.0706", size: "50" }],
        },
      },
      "CC",
      "USDCx",
      "CC-USDCx-SPOT",
      false,
      100,
    );
    expect(insufficientTick).toEqual({ rate: 0, insufficientLiquidity: true });

    // Fee deduction: 100 CC * 0.455 = 45.5 gross; minus 25bps (0.11375) - 10bps (0.0455) - 0.02 CC*0.455 (0.0091) = 45.33165
    const recalculated = recalculateQuoteWithLiveRate(SAMPLE_QUOTE, 0.455, 100, 143);
    expect(recalculated.rate).toBe("0.455");
    expect(recalculated.toAmount).toBe("45.3317");
    expect(recalculated.priceImpactBps).toBe(143);

    // Fee deduction with networkFeeAsset in USDCx (quote asset)
    const usdcxFeeQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fees: {
        ...SAMPLE_QUOTE.fees,
        networkFeeAmount: "0.02",
        networkFeeAsset: "USDCx",
      },
    };
    // 100 CC * 0.0696 = 6.96 gross; minus 25bps (0.0174) - 10bps (0.00696) - 0.02 USDCx = 6.91564
    const recalcUsdcx = recalculateQuoteWithLiveRate(usdcxFeeQuote, 0.0696, 100, 0);
    expect(recalcUsdcx.rate).toBe("0.0696");
    expect(recalcUsdcx.toAmount).toBe("6.9156");

    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const subscribedChannels: Array<{ channel: string; marketId?: string }> = [];
    const messageListeners = new Set<(frame: unknown) => void>();
    let quoteRestCalls = 0;

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => {
        quoteRestCalls += 1;
        const now = Date.now();
        return {
          ...SAMPLE_QUOTE,
          quoteId: `q_live_${quoteRestCalls}`,
          quotedAtEpochMs: now,
          expiresAtEpochMs: now + 60,
        };
      },
      createSwapOrder: async () => ({
        ...SAMPLE_ORDER,
        status: "awaiting_lock" as const,
        expiresAtEpochMs: Date.now() - 1_000,
      }),
      realtime: () => ({
        connect() {},
        close() {},
        subscribe(sub: { channel: string; marketId?: string }) {
          subscribedChannels.push(sub);
          return () => {};
        },
        onMessage(listener: (frame: unknown) => void) {
          messageListeners.add(listener);
          return () => {
            messageListeners.delete(listener);
          };
        },
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            connectedPartyId="canton::alice-8f3a91c4e2b0"
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      // Only one initial REST bootstrap quote call, zero REST polling
      expect(quoteRestCalls).toBe(1);
      expect(subscribedChannels.map((s) => `${s.channel}:${s.marketId}`)).toEqual([
        "market.ticker:CC-USDCx",
        "market.book:CC-USDCx",
      ]);

      // Live emerald badge is shown; no dead 0s countdown or progress bar during browsing
      expect(container.querySelector('[data-testid="quote-live-badge"]')?.textContent).toBe("Live");
      expect(container.querySelector('[data-testid="quote-ttl-countdown"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-ttl-bar"]')).not.toBeNull();

      const getToInput = () =>
        container.querySelector('input[aria-label="To amount"]') as HTMLInputElement | null;
      expect(getToInput()?.value).toBe("41.80");

      // Emit a live WebSocket market.book tick BEFORE backend expiresAtEpochMs elapses -> must NOT jitter displayed quote
      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: {
              bids: [{ price: "0.0500", size: "1934.25" }],
              asks: [{ price: "0.0510", size: "1711.08" }],
            },
          });
        }
      });

      expect(quoteRestCalls).toBe(1);
      expect(getToInput()?.value).toBe("41.80");
      expect(
        container.querySelector('[data-testid="quote-details-toggle"]')?.textContent,
      ).toContain("1 CC = 0.418 USDCx");

      // Wait for backend expiresAtEpochMs to elapse, then emit a live WebSocket market.book tick -> smoothly updates quote
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 80));
      });

      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: {
              bids: [{ price: "0.0696", size: "1934.25" }],
              asks: [{ price: "0.0706", size: "1711.08" }],
            },
          });
        }
      });

      // Displayed rate and fee-adjusted You receive recalculate live with zero additional REST calls
      // 100 * 0.0696 = 6.96 gross; - 25bps (0.0174) - 10bps (0.00696) - 0.02*0.0696 (0.001392) = 6.934248 -> 6.9342
      expect(quoteRestCalls).toBe(1);
      expect(getToInput()?.value).toBe("6.9342");
      expect(
        container.querySelector('[data-testid="quote-details-toggle"]')?.textContent,
      ).toContain("1 CC = 0.0696 USDCx");

      // Another tick immediately after stays held for the next backend-derived quote window
      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: {
              bids: [{ price: "0.0900", size: "1934.25" }],
              asks: [{ price: "0.0910", size: "1711.08" }],
            },
          });
        }
      });

      expect(quoteRestCalls).toBe(1);
      expect(getToInput()?.value).toBe("6.9342");

      // Click Swap -> enters firm Review step with expired firm quote -> cleanly prompts refresh
      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;
      await act(async () => {
        getCta()?.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      expect(container.querySelector('[data-testid="quote-live-badge"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-ttl-bar"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="quote-ttl-countdown"]')?.textContent).toBe(
        "Expired",
      );
      expect(container.querySelector('[data-testid="swap-status-caption"]')?.textContent).toContain(
        "Quote expired \u2014 click Swap to refresh",
      );
      expect(getCta()?.textContent).toBe("Confirm Swap");
      expect(getCta()?.disabled).toBe(false);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("createSupaSdkWalletAdapter connects via @supanovaapp/sdk bridge, surfaces cantonUser.partyId, signs raw hash, and disconnects cleanly", async () => {
    expect(createSupaSdkWalletAdapter).toBe(createSupaSdkWalletAdapterSubpath);

    let authenticated = false;
    let partyId: string | null = null;
    let loginCalls = 0;
    let logoutCalls = 0;
    const signedHashes: string[] = [];

    const adapter = createSupaSdkWalletAdapter({
      auth: () => ({
        ready: true,
        authenticated,
        async login() {
          loginCalls += 1;
          authenticated = true;
          partyId = "canton::supa-sdk-party-9a1b2c";
        },
        async logout() {
          logoutCalls += 1;
          authenticated = false;
          partyId = null;
        },
      }),
      canton: () => ({
        cantonUser: partyId ? { partyId, publicKey: "0xpub_supa_123" } : null,
      }),
      async signRawHash(input) {
        signedHashes.push(input.hash);
        return { signature: "sig_canton_alloc_1" };
      },
    });

    expect(adapter.name).toBe("Supa Wallet");

    const account = await adapter.connect();
    expect(loginCalls).toBe(1);
    expect(account).toEqual({
      partyId: "canton::supa-sdk-party-9a1b2c",
      address: "0xpub_supa_123",
    });

    const signed = await adapter.signAllocation?.({
      swapId: "ord_supa_1",
      quoteId: "q_supa_1",
      fromAsset: "CC",
      fromAmount: "100",
      toAsset: "USDCx",
      minReceived: "41.38",
      recipientAddress: account.partyId,
    });
    expect(signedHashes).toHaveLength(1);
    expect(signedHashes[0]).toContain("ord_supa_1");
    expect(signed?.contractIds).toEqual(["sig_canton_alloc_1"]);

    await adapter.disconnect?.();
    expect(logoutCalls).toBe(1);
    expect(authenticated).toBe(false);

    // Rejects cleanly when SDK is not yet ready
    const unreadyAdapter = createSupaSdkWalletAdapter({
      auth: { ready: false, authenticated: false, login() {} },
      canton: { cantonUser: null },
    });
    await expect(unreadyAdapter.connect()).rejects.toThrow("still initializing");
  });

  test("automatically snaps counterpart asset to a valid active pair when selecting an unpaired token with no 2-hop route", async () => {
    const activePairs: SwapPair[] = [
      {
        pairId: "BTC-ETH",
        fromAsset: { symbol: "BTC", name: "Bitcoin", decimals: 8, chain: "canton" },
        toAsset: { symbol: "ETH", name: "Ethereum", decimals: 8, chain: "canton" },
        minFromAmount: "0.01",
        maxFromAmount: "100",
        active: true,
      },
      {
        pairId: "CC-USDCx",
        fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 6, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "100000",
        active: true,
      },
      {
        pairId: "BTC-CC",
        fromAsset: { symbol: "BTC", name: "Bitcoin", decimals: 8, chain: "canton" },
        toAsset: { symbol: "CC", name: "Canton Coin", decimals: 6, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "100000",
        active: false,
      },
    ];

    expect(hasActivePair(activePairs, "BTC", "ETH")).toBe(true);
    expect(hasActivePair(activePairs, "ETH", "BTC")).toBe(true);
    expect(hasActivePair(activePairs, "CC", "USDCx")).toBe(true);
    expect(hasActivePair(activePairs, "BTC", "CC")).toBe(false);
    expect(hasSwapRoute(activePairs, "BTC", "CC")).toBe(false);
    expect(findValidCounterpartAsset(activePairs, "BTC", ["USDCx"])).toBe("ETH");
    expect(findValidCounterpartAsset(activePairs, "CC", ["USDCx"])).toBe("USDCx");

    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const quotedPairs: Array<{ fromAsset: string; toAsset: string }> = [];
    const mockClient = {
      getSwapPairs: async () => activePairs,
      getMarkets: async () => [],
      getSwapQuote: async (params: { fromAsset: string; toAsset: string }) => {
        quotedPairs.push({ fromAsset: params.fromAsset, toAsset: params.toAsset });
        if (!hasSwapRoute(activePairs, params.fromAsset, params.toAsset)) {
          throw new Error("Swap pair not found.");
        }
        return {
          ...SAMPLE_QUOTE,
          fromAsset: params.fromAsset,
          toAsset: params.toAsset,
        };
      },
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="USDCx" defaultTo="CC" />);
      });

      // Open From asset picker and select BTC while toAsset is CC (neither direct nor 2-hop via USDCx)
      const fromTrigger = container.querySelector(
        '[data-testid="from-asset-selector"] button',
      ) as HTMLButtonElement | null;
      await act(async () => {
        fromTrigger?.click();
      });

      const btcOption = container.querySelector(
        '[data-testid="from-asset-dropdown"] [data-token-option="BTC"]',
      ) as HTMLButtonElement | null;
      expect(btcOption).not.toBeNull();

      await act(async () => {
        btcOption?.click();
      });

      // toAsset automatically snapped from CC to ETH so BTC/ETH is quoted cleanly
      const selectedFrom = container
        .querySelector('[data-testid="from-asset-selector"] button')
        ?.getAttribute("data-selected-asset");
      const selectedTo = container
        .querySelector('[data-testid="to-asset-selector"] button')
        ?.getAttribute("data-selected-asset");
      expect(selectedFrom).toBe("BTC");
      expect(selectedTo).toBe("ETH");
      expect(quotedPairs).not.toContainEqual({ fromAsset: "BTC", toAsset: "CC" });
      expect(quotedPairs).toContainEqual({ fromAsset: "BTC", toAsset: "ETH" });
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      // Reverse: switch fromAsset back to CC (which pairs with USDCx), then pick toAsset = BTC
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="from-asset-selector"] button',
          ) as HTMLButtonElement | null
        )?.click();
      });
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="from-asset-dropdown"] [data-token-option="CC"]',
          ) as HTMLButtonElement | null
        )?.click();
      });

      await act(async () => {
        (
          container.querySelector(
            '[data-testid="to-asset-selector"] button',
          ) as HTMLButtonElement | null
        )?.click();
      });
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="to-asset-dropdown"] [data-token-option="BTC"]',
          ) as HTMLButtonElement | null
        )?.click();
      });

      // fromAsset automatically snapped from CC to ETH so ETH/BTC is quoted cleanly
      expect(
        container
          .querySelector('[data-testid="from-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("ETH");
      expect(
        container
          .querySelector('[data-testid="to-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("BTC");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("keeps walletError strictly separate from quoteError and never renders wallet install links on quote errors", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const missingLoopAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        throw new LoopWalletNotFoundError();
      },
    };
    const missingSupaAdapter: SwapWidgetWalletAdapter = {
      name: "Supa Wallet",
      async connect() {
        throw new SupaWalletNotFoundError();
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => {
        throw new Error("Swap pair not found.");
      },
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapters={[missingSupaAdapter, missingLoopAdapter]}
            defaultFrom="CC"
            defaultTo="USDCx"
          />,
        );
      });

      // Quote error renders cleanly without any wallet install link
      const quoteErrEl = container.querySelector('[data-testid="quote-error"]');
      expect(quoteErrEl?.textContent).toBe("Swap pair not found.");
      expect(quoteErrEl?.textContent).not.toContain("Install Loop");
      expect(quoteErrEl?.textContent).not.toContain("Install Supa Wallet");

      // Open Connect Wallet sheet and trigger LoopWalletNotFoundError
      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      const loopBtn = container.querySelector(
        '[data-wallet-name="Loop"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        loopBtn?.click();
      });

      // Wallet error renders inside sheet with proper space before "Install Loop"
      const walletErrEl = container.querySelector('[data-testid="wallet-error"]');
      expect(walletErrEl).not.toBeNull();
      expect(walletErrEl?.textContent).toContain(" Install Loop");
      expect(walletErrEl?.textContent).not.toContain(".Install Loop");

      // Close wallet sheet -> walletError is cleared, quoteError never shows "Install Loop" or "Install Supa Wallet"
      const closeBtn = container.querySelector(
        '[data-testid="wallet-sheet-close"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        closeBtn?.click();
      });

      expect(container.querySelector('[data-testid="wallet-error"]')).toBeNull();
      const afterCloseQuoteErr = container.querySelector('[data-testid="quote-error"]');
      expect(afterCloseQuoteErr?.textContent).toBe("Swap pair not found.");
      expect(afterCloseQuoteErr?.textContent).not.toContain("Install Loop");
      expect(afterCloseQuoteErr?.textContent).not.toContain("Install Supa Wallet");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("editable recipient pill validates Canton Party ID, passes receiverPartyId when custom, and omits it when reset", async () => {
    const senderParty = `sender::1220${"1".repeat(64)}`;
    const customReceiver = `alice::1220${"a".repeat(64)}`;
    expect(isValidCantonPartyId(customReceiver)).toBe(true);
    expect(isValidCantonPartyId("not-a-party-id")).toBe(false);
    expect(isValidCantonPartyId(`alice::1220${"A".repeat(64)}`)).toBe(false);

    const win = new Window({ url: "https://app.edel.finance/swap" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const orderRequests: CreateSwapOrderRequest[] = [];
    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      createSwapOrder: async (body: CreateSwapOrderRequest) => {
        orderRequests.push(body);
        return {
          ...SAMPLE_ORDER,
          status: "settled" as const,
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const setInputValue = (input: HTMLInputElement, value: string) => {
      const reactPropsKey = Object.keys(input).find((k) => k.startsWith("__reactProps$"));
      expect(reactPropsKey).toBeDefined();
      const props = (
        input as unknown as Record<
          string,
          { onChange?: (e: { target: { value: string } }) => void }
        >
      )[reactPropsKey as string];
      input.value = value;
      props.onChange?.({ target: { value } });
    };

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            connectedPartyId={senderParty}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
          />,
        );
      });

      const pill = () => container.querySelector('[data-testid="recipient-party-pill"]');
      expect(pill()?.textContent).toContain(formatPartyId(senderParty));
      expect(pill()?.getAttribute("data-custom")).toBe("false");

      // Open editor by clicking pencil button
      const editBtn = () =>
        container.querySelector(
          'button[aria-label="Edit recipient Party ID"]',
        ) as HTMLButtonElement | null;
      await act(async () => {
        editBtn()?.click();
      });

      const input = () =>
        container.querySelector('[data-testid="recipient-party-input"]') as HTMLInputElement | null;
      const applyBtn = () =>
        container.querySelector('[data-testid="recipient-apply-btn"]') as HTMLButtonElement | null;
      const resetBtn = () =>
        container.querySelector('[data-testid="recipient-reset-btn"]') as HTMLButtonElement | null;

      expect(input()).not.toBeNull();

      // Rejects invalid Canton Party ID with inline error
      await act(async () => {
        if (input()) setInputValue(input() as HTMLInputElement, "bad-party-id");
      });
      await act(async () => {
        applyBtn()?.click();
      });
      expect(container.querySelector('[data-testid="recipient-party-error"]')).not.toBeNull();
      expect(pill()?.getAttribute("data-custom")).toBe("false");

      // Accepts valid Canton Party ID and passes receiverPartyId to createSwapOrder
      await act(async () => {
        if (input()) setInputValue(input() as HTMLInputElement, customReceiver);
      });
      await act(async () => {
        applyBtn()?.click();
      });
      expect(container.querySelector('[data-testid="recipient-editor"]')).toBeNull();
      expect(pill()?.getAttribute("data-custom")).toBe("true");
      expect(pill()?.textContent).toContain(formatPartyId(customReceiver));

      const cta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;
      await act(async () => {
        cta()?.click();
      });

      expect(orderRequests).toHaveLength(1);
      expect(orderRequests[0].receiverPartyId).toBe(customReceiver);

      // Click "Swap again", reset recipient to connected wallet, and confirm receiverPartyId is omitted
      await act(async () => {
        cta()?.click();
      });
      await act(async () => {
        editBtn()?.click();
      });
      await act(async () => {
        resetBtn()?.click();
      });
      expect(pill()?.getAttribute("data-custom")).toBe("false");
      expect(pill()?.textContent).toContain(formatPartyId(senderParty));

      await act(async () => {
        cta()?.click();
      });

      expect(orderRequests).toHaveLength(2);
      expect("receiverPartyId" in orderRequests[1]).toBe(false);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("clears stale quote on quote error and pre-validates sub-minimum and sub-fee amounts before calling getSwapQuote", async () => {
    const pairs: SwapPair[] = [
      {
        pairId: "ANTe/USDCx",
        fromAsset: { symbol: "ANTe", name: "Anthropic Token", decimals: 8, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 8, chain: "canton" },
        minFromAmount: "0.01",
        maxFromAmount: "3471.86",
        minQuantityAtoms: "1000000",
        networkFeeAtoms: "150000000",
        networkFeeAsset: "USDCx",
        active: true,
      },
    ];

    // Pure pre-validation checks
    expect(validateSwapAmountForPair(pairs, "ANTe", "USDCx", "0.005")).toBe(
      "Amount is below the minimum swap size for this pair.",
    );
    expect(validateSwapAmountForPair(pairs, "ANTe", "USDCx", "0.01")).toBeNull();
    expect(validateSwapAmountForPair(pairs, "USDCx", "ANTe", "1")).toBe(
      "Amount must be greater than the 1.5 USDCx network fee.",
    );
    expect(validateSwapAmountForPair(pairs, "USDCx", "ANTe", "1.5")).toBe(
      "Amount must be greater than the 1.5 USDCx network fee.",
    );
    expect(validateSwapAmountForPair(pairs, "USDCx", "ANTe", "2")).toBeNull();

    const win = new Window({ url: "https://app.edel.finance/swap" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    let quoteCalls = 0;
    let shouldFailNextQuote = false;
    const mockClient = {
      getSwapPairs: async () => pairs,
      getMarkets: async () => [],
      getSwapQuote: async (params: { fromAsset: string; toAsset: string; fromAmount: string }) => {
        quoteCalls += 1;
        if (shouldFailNextQuote) {
          throw new Error("400 swap_invalid_amount: amount rejected by venue");
        }
        return {
          ...SAMPLE_QUOTE,
          fromAsset: params.fromAsset,
          toAsset: params.toAsset,
          fromAmount: params.fromAmount,
          toAmount: "0.75",
          quotedAtEpochMs: Date.now(),
          expiresAtEpochMs: Date.now() + 20_000,
        };
      },
    } as unknown as EdelClient;

    const setFromInput = (value: string) => {
      const input = container.querySelector(
        'input[aria-label="From amount"]',
      ) as HTMLInputElement | null;
      expect(input).not.toBeNull();
      const reactPropsKey = Object.keys(input as object).find((k) => k.startsWith("__reactProps$"));
      expect(reactPropsKey).toBeDefined();
      const props = (
        input as unknown as Record<
          string,
          { onChange?: (e: { target: { value: string } }) => void }
        >
      )[reactPropsKey as string];
      (input as HTMLInputElement).value = value;
      props.onChange?.({ target: { value } });
    };

    const getToInput = () =>
      container.querySelector('input[aria-label="To amount"]') as HTMLInputElement | null;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="USDCx" defaultTo="ANTe" />);
      });

      // Initial valid quote (100 USDCx -> ANTe)
      expect(quoteCalls).toBe(1);
      expect(getToInput()?.value).toBe("0.75");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      // 1. Sub-fee amount (1 USDCx <= 1.5 USDCx) is rejected client-side without firing POST /v2/swaps/quotes and clears stale quote
      await act(async () => {
        setFromInput("1");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 350));
      });

      expect(quoteCalls).toBe(1);
      expect(getToInput()?.value).toBe("0");
      expect(container.querySelector('[data-testid="quote-fee-breakdown"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toBe(
        "Amount must be greater than the 1.5 USDCx network fee.",
      );

      // 2. Valid amount restores quote, then backend 400 error clears stale quote cleanly
      await act(async () => {
        setFromInput("200");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 350));
      });
      expect(quoteCalls).toBe(2);
      expect(getToInput()?.value).toBe("0.75");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      shouldFailNextQuote = true;
      await act(async () => {
        setFromInput("250");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 350));
      });
      expect(quoteCalls).toBe(3);
      expect(getToInput()?.value).toBe("0");
      expect(container.querySelector('[data-testid="quote-fee-breakdown"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toContain(
        "400 swap_invalid_amount",
      );

      // 3. Flip to ANTe -> USDCx and test sub-minimum base amount (0.005 ANTe < 0.01 ANTe)
      shouldFailNextQuote = false;
      const flipBtn = container.querySelector(
        '[data-testid="flip-pair-btn"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        flipBtn?.click();
      });
      const callsAfterFlip = quoteCalls;

      await act(async () => {
        setFromInput("0.005");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 350));
      });
      expect(quoteCalls).toBe(callsAfterFlip);
      expect(getToInput()?.value).toBe("0");
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toBe(
        "Amount is below the minimum swap size for this pair.",
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("ignores empty-side WebSocket market.book frames and never interrupts fresh REST quotes with transient liquidity errors", async () => {
    // Empty side during partial/initial WS hydration returns null instead of insufficientLiquidity
    expect(
      extractLiveBookQuoteFromFrame(
        {
          version: "realtime-stream/v1",
          type: "data",
          channel: "market.book",
          marketId: "CC-USDCx-SPOT",
          payload: { bids: [], asks: [{ price: "0.0706", size: "500" }] },
        },
        "CC",
        "USDCx",
        "CC-USDCx-SPOT",
        false,
        100,
      ),
    ).toBeNull();

    expect(
      extractLiveBookQuoteFromFrame(
        {
          version: "realtime-stream/v1",
          type: "data",
          channel: "market.book",
          marketId: "CC-USDCx-SPOT",
          payload: { bids: [{ price: "0.0696", size: "500" }], asks: [] },
        },
        "USDCx",
        "CC",
        "CC-USDCx-SPOT",
        true,
        100,
      ),
    ).toBeNull();

    const win = new Window({ url: "https://app.edel.finance/swap" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const messageListeners = new Set<(frame: unknown) => void>();
    let resolveQuote: ((q: SwapQuote) => void) | null = null;

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: () =>
        new Promise<SwapQuote>((resolve) => {
          resolveQuote = resolve;
        }),
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage(listener: (frame: unknown) => void) {
          messageListeners.add(listener);
          return () => {
            messageListeners.delete(listener);
          };
        },
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const getToInput = () =>
      container.querySelector('input[aria-label="To amount"]') as HTMLInputElement | null;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="CC" defaultTo="USDCx" />);
      });

      // While REST quote is still in-flight, a shallow WS book frame must NOT trigger insufficient liquidity error
      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: { bids: [{ price: "0.0696", size: "10" }], asks: [] },
          });
        }
      });
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      // Resolve REST quote with a short 60ms hold window
      await act(async () => {
        const now = Date.now();
        resolveQuote?.({
          ...SAMPLE_QUOTE,
          toAmount: "41.80",
          quotedAtEpochMs: now,
          expiresAtEpochMs: now + 60,
        });
      });
      expect(getToInput()?.value).toBe("41.80");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      // Wait for hold window to roll over
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 80));
      });

      // Empty-side WS book frame after hold window MUST NOT overwrite valid quote
      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: { bids: [], asks: [{ price: "0.0706", size: "500" }] },
          });
        }
      });
      expect(getToInput()?.value).toBe("41.80");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();

      // Non-empty shallow WS book frame AFTER hold window rolls over DOES surface insufficient liquidity
      await act(async () => {
        for (const listener of messageListeners) {
          listener({
            version: "realtime-stream/v1",
            type: "data",
            channel: "market.book",
            marketId: "CC-USDCx",
            payload: { bids: [{ price: "0.0696", size: "10" }], asks: [] },
          });
        }
      });
      expect(getToInput()?.value).toBe("0");
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toBe(
        "Insufficient orderbook liquidity for this amount",
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("displays wallet balance + Max pill on connect, keeps quoting when amount exceeds balance, highlights balance in red, and disables CTA with Insufficient balance", async () => {
    const win = new Window({ url: "https://swap.edel.finance" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      navigator: globalThis.navigator,
      HTMLElement: globalThis.HTMLElement,
      Element: globalThis.Element,
      Node: globalThis.Node,
      Event: globalThis.Event,
      KeyboardEvent: globalThis.KeyboardEvent,
      PointerEvent: globalThis.PointerEvent,
      MouseEvent: globalThis.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      navigator: win.navigator,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      Node: win.Node,
      Event: win.Event,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MouseEvent: win.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container);

    let quoteCalls = 0;
    let balanceCalls = 0;
    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async (req: { fromAmount: string; fromAsset: string; toAsset: string }) => {
        quoteCalls += 1;
        const amt = Number(req.fromAmount);
        return {
          ...SAMPLE_QUOTE,
          fromAsset: req.fromAsset,
          toAsset: req.toAsset,
          fromAmount: req.fromAmount,
          toAmount: (amt * 0.418).toFixed(2),
          rate: "0.418",
          expiresAtEpochMs: Date.now() + 20_000,
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const mockWalletAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      subtitle: "Five North Canton Wallet",
      async connect() {
        return { partyId: "canton::loop-balance-user-1220abcd" };
      },
      async disconnect() {},
      async getBalances() {
        balanceCalls += 1;
        return { CC: "57.46", USDCx: "120.5" };
      },
    };

    const getFromInput = () =>
      container.querySelector('input[aria-label="From amount"]') as HTMLInputElement | null;
    const getToInput = () =>
      container.querySelector('input[aria-label="To amount"]') as HTMLInputElement | null;
    const getBalanceEl = () =>
      container.querySelector('[data-testid="from-asset-balance"]') as HTMLElement | null;
    const getMaxBtn = () =>
      container.querySelector('[data-testid="from-amount-max-btn"]') as HTMLButtonElement | null;
    const getPrimaryCta = () =>
      container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockWalletAdapter}
            defaultFrom="CC"
            defaultTo="USDCx"
          />,
        );
      });

      // Before connect, balance is not shown
      expect(getBalanceEl()).toBeNull();
      expect(getMaxBtn()).toBeNull();
      expect(balanceCalls).toBe(0);

      // Open Connect Wallet sheet and connect Loop
      await act(async () => {
        getPrimaryCta()?.click();
      });
      await act(async () => {
        const loopBtn = container.querySelector(
          'button[data-wallet-name="Loop"]',
        ) as HTMLButtonElement | null;
        loopBtn?.click();
      });

      // Balance fetched once on connect and displayed as "Balance: 57.46" with Max pill
      expect(balanceCalls).toBe(1);
      expect(getBalanceEl()?.textContent).toBe("Balance: 57.46");
      expect(getMaxBtn()?.textContent).toBe("Max");

      // Default fromAmount is "100" (> 57.46): quote MUST STILL be displayed, balance highlighted red, CTA disabled
      expect(getFromInput()?.value).toBe("100");
      expect(quoteCalls).toBeGreaterThanOrEqual(1);
      expect(getToInput()?.value).toBe("41.80");
      expect(container.querySelector('[data-testid="quote-fee-breakdown"]')).not.toBeNull();
      expect(getBalanceEl()?.getAttribute("data-insufficient")).toBe("true");
      expect(getIsolatedWidgetCss("dark")).toContain(
        '.edel-sw-balance[data-insufficient="true"] {\n  color: #ff6b7a;',
      );
      expect(getPrimaryCta()?.disabled).toBe(true);
      expect(getPrimaryCta()?.textContent).toBe("Insufficient CC balance");

      // Clicking Max sets fromAmount to "57.46", clears red insufficient state, and enables CTA
      await act(async () => {
        getMaxBtn()?.click();
      });
      expect(getFromInput()?.value).toBe("57.46");
      expect(getBalanceEl()?.getAttribute("data-insufficient")).toBe("false");
      expect(getToInput()?.value).toBe((57.46 * 0.418).toFixed(2));
      expect(getPrimaryCta()?.disabled).toBe(false);
      expect(getPrimaryCta()?.textContent).toBe("Confirm Swap");

      // Disconnecting clears balance display
      await act(async () => {
        const disconnectBtn = container.querySelector(
          '[data-testid="wallet-disconnect-btn"]',
        ) as HTMLButtonElement | null;
        disconnectBtn?.click();
      });
      expect(getBalanceEl()).toBeNull();
      expect(getMaxBtn()).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("always displays approximate USD value (~$0.71 for 10 CC) even while minimum-fee error is shown, and shows You receive USD when quoted", async () => {
    const win = new Window({ url: "https://app.edel.finance/swap" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      CustomEvent: globalThis.CustomEvent,
      KeyboardEvent: globalThis.KeyboardEvent,
      PointerEvent: globalThis.PointerEvent,
      MouseEvent: globalThis.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean })
        .IS_REACT_ACT_ENVIRONMENT,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MouseEvent: win.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container);

    const pairs: SwapPair[] = [
      {
        pairId: "CC/USDCx",
        fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 8, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 8, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "1000000",
        minQuantityAtoms: "100000000",
        lotSizeAtoms: "100000000",
        networkFeeAtoms: "150000000",
        networkFeeAsset: "USDCx",
        active: true,
      },
    ];

    let quoteCalls = 0;
    const mockClient = {
      getSwapPairs: async () => pairs,
      getMarkets: async () => [
        {
          id: "CC-USDCx-SPOT",
          symbol: "CC/USDCx",
          base: "CC",
          quote: "USDCx",
          spot: true,
          last: 0.071,
        },
      ],
      getSwapQuote: async (req: { fromAmount: string; fromAsset: string; toAsset: string }) => {
        quoteCalls += 1;
        const amt = Number(req.fromAmount);
        const netOut = Math.max(0, amt * 0.071 - 1.5);
        return {
          ...SAMPLE_QUOTE,
          fromAsset: req.fromAsset,
          toAsset: req.toAsset,
          fromAmount: req.fromAmount,
          toAmount: netOut.toFixed(2),
          rate: "0.071",
          expiresAtEpochMs: Date.now() + 20_000,
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const getFromInput = () =>
      container.querySelector('input[aria-label="From amount"]') as HTMLInputElement | null;
    const getFromUsd = () =>
      container.querySelector('[data-testid="from-amount-usd"]') as HTMLElement | null;
    const getToUsd = () =>
      container.querySelector('[data-testid="to-amount-usd"]') as HTMLElement | null;
    const getQuoteError = () =>
      container.querySelector('[data-testid="quote-error"]') as HTMLElement | null;

    const setAmountInput = (nextValue: string) => {
      const input = getFromInput();
      expect(input).not.toBeNull();
      const reactPropsKey = Object.keys(input as object).find((k) => k.startsWith("__reactProps$"));
      expect(reactPropsKey).toBeDefined();
      const props = (
        input as unknown as Record<
          string,
          { onChange?: (e: { target: { value: string } }) => void }
        >
      )[reactPropsKey as string];
      (input as HTMLInputElement).value = nextValue;
      props.onChange?.({ target: { value: nextValue } });
    };

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="CC" defaultTo="USDCx" />);
      });

      // Default 100 CC -> valid quote: You send ≈ $7.10, You receive ≈ $5.60
      expect(quoteCalls).toBe(1);
      expect(getFromUsd()?.textContent).toBe("≈ $7.10");
      expect(getToUsd()?.textContent).toBe("≈ $5.60");
      expect(getQuoteError()).toBeNull();

      // Enter 10 CC (below ~1.50 USDCx network fee): ≈ $0.71 stays visible, human-friendly error shown, no extra quote call
      await act(async () => {
        setAmountInput("10");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 360));
      });

      expect(quoteCalls).toBe(1);
      expect(getFromUsd()?.textContent).toBe("≈ $0.71");
      expect(getToUsd()).toBeNull();
      expect(getQuoteError()?.textContent).toBe(
        "Minimum swap amount must exceed the ~1.50 USDCx network fee (at least ~22 CC).",
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("validates lotSizeAtoms with clear error and floors Max button from 57.46 CC to 57 for immediate valid quote", async () => {
    const win = new Window({ url: "https://app.edel.finance/swap" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      CustomEvent: globalThis.CustomEvent,
      KeyboardEvent: globalThis.KeyboardEvent,
      PointerEvent: globalThis.PointerEvent,
      MouseEvent: globalThis.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean })
        .IS_REACT_ACT_ENVIRONMENT,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MouseEvent: win.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container);

    const pairs: SwapPair[] = [
      {
        pairId: "CC/USDCx",
        fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 8, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 8, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "1000000",
        minQuantityAtoms: "100000000",
        lotSizeAtoms: "100000000",
        networkFeeAtoms: "150000000",
        networkFeeAsset: "USDCx",
        active: true,
      },
    ];

    const quotedAmounts: string[] = [];
    const mockClient = {
      getSwapPairs: async () => pairs,
      getMarkets: async () => [
        {
          id: "CC-USDCx-SPOT",
          symbol: "CC/USDCx",
          base: "CC",
          quote: "USDCx",
          spot: true,
          last: 0.071,
        },
      ],
      getSwapQuote: async (req: { fromAmount: string; fromAsset: string; toAsset: string }) => {
        quotedAmounts.push(req.fromAmount);
        const amt = Number(req.fromAmount);
        return {
          ...SAMPLE_QUOTE,
          fromAsset: req.fromAsset,
          toAsset: req.toAsset,
          fromAmount: req.fromAmount,
          toAmount: Math.max(0, amt * 0.071 - 1.5).toFixed(2),
          rate: "0.071",
          expiresAtEpochMs: Date.now() + 20_000,
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const mockWalletAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      subtitle: "Five North Canton Wallet",
      async connect() {
        return { partyId: "canton::loop-lot-user-1220abcd" };
      },
      async disconnect() {},
      async getBalances() {
        return { CC: "57.46", USDCx: "120.5" };
      },
    };

    const getFromInput = () =>
      container.querySelector('input[aria-label="From amount"]') as HTMLInputElement | null;
    const getMaxBtn = () =>
      container.querySelector('[data-testid="from-amount-max-btn"]') as HTMLButtonElement | null;
    const getPrimaryCta = () =>
      container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;
    const getQuoteError = () =>
      container.querySelector('[data-testid="quote-error"]') as HTMLElement | null;

    const setAmountInput = (nextValue: string) => {
      const input = getFromInput();
      expect(input).not.toBeNull();
      const reactPropsKey = Object.keys(input as object).find((k) => k.startsWith("__reactProps$"));
      expect(reactPropsKey).toBeDefined();
      const props = (
        input as unknown as Record<
          string,
          { onChange?: (e: { target: { value: string } }) => void }
        >
      )[reactPropsKey as string];
      (input as HTMLInputElement).value = nextValue;
      props.onChange?.({ target: { value: nextValue } });
    };

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockWalletAdapter}
            defaultFrom="CC"
            defaultTo="USDCx"
          />,
        );
      });

      // Connect Loop wallet (balance 57.46 CC)
      await act(async () => {
        getPrimaryCta()?.click();
      });
      await act(async () => {
        const loopBtn = container.querySelector(
          'button[data-wallet-name="Loop"]',
        ) as HTMLButtonElement | null;
        loopBtn?.click();
      });

      // Typing fractional lot 57.46 triggers clear lot-size error without hitting getSwapQuote
      const callsBeforeFractional = quotedAmounts.length;
      await act(async () => {
        setAmountInput("57.46");
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 360));
      });
      expect(quotedAmounts.length).toBe(callsBeforeFractional);
      expect(getQuoteError()?.textContent).toBe("Amount must be a multiple of 1 CC.");

      // Clicking Max floors 57.46 CC -> 57, clears error, and produces a valid quote immediately
      await act(async () => {
        getMaxBtn()?.click();
      });
      expect(getFromInput()?.value).toBe("57");
      expect(getQuoteError()).toBeNull();
      expect(quotedAmounts[quotedAmounts.length - 1]).toBe("57");
      expect(getPrimaryCta()?.disabled).toBe(false);
      expect(getPrimaryCta()?.textContent).toBe("Confirm Swap");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("widget createSwapOrder and submitSwapOrder send exact strict backend REST keys", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      navigator: globalThis.navigator,
      HTMLElement: globalThis.HTMLElement,
      Element: globalThis.Element,
      Node: globalThis.Node,
      SVGElement: globalThis.SVGElement,
      Event: globalThis.Event,
      CustomEvent: globalThis.CustomEvent,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean })
        .IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      navigator: win.navigator,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      Node: win.Node,
      SVGElement: win.SVGElement,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container);

    const senderParty = `alice::1220${"a".repeat(64)}`;
    const allowedCreateKeys = new Set([
      "quoteId",
      "idempotencyKey",
      "senderPartyId",
      "receiverPartyId",
      "maxSlippageBps",
      "minAmountOutAtoms",
      "integratorId",
    ]);
    const allowedSubmitKeys = new Set([
      "userAllocationContractIds",
      "userAllocationExpiresAtEpochMs",
      "maxSlippageBps",
      "minAmountOutAtoms",
    ]);

    const posted: Array<{
      path: string;
      headers: Record<string, string>;
      body: Record<string, unknown>;
    }> = [];

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = new URL(String(input));
      const method = (init?.method ?? "GET").toUpperCase();
      if (method === "GET" && url.pathname.endsWith("/v2/swaps/pairs")) {
        return new Response(JSON.stringify({ pairs: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (method === "GET" && url.pathname.endsWith("/v2/markets")) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (method === "POST" && url.pathname.endsWith("/v2/swaps/orders")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        posted.push({
          path: url.pathname,
          headers: (init?.headers ?? {}) as Record<string, string>,
          body,
        });
        return new Response(
          JSON.stringify({
            replayed: false,
            order: {
              swapId: "swap_dom_1",
              quoteId: body.quoteId,
              idempotencyKey: body.idempotencyKey,
              status: "awaiting_lock",
              pairId: "CC/USDCx",
              spotMarketId: "CC-USDCx",
              side: "sell",
              fromAsset: "CC",
              toAsset: "USDCx",
              fromAmountAtoms: "10000000000",
              toAmountAtoms: "4180000000",
              minAmountOutAtoms: "4138200000",
              maxSlippageBps: 100,
              worstFillPriceAtoms: "41382000",
              priceImpactBps: 12,
              estimatedSeconds: 18,
              feeBreakdown: {
                spotTakerFeeBps: 2.5,
                spotTakerFeeAtoms: "1045000",
                rfqFeeBps: 25,
                rfqFeeAtoms: "10450000",
                networkFeeAtoms: "150000000",
                integratorFeeBps: 0,
                integratorFeeAtoms: "0",
                feeAsset: "USDCx",
              },
              senderPartyId: body.senderPartyId,
              receiverPartyId: body.receiverPartyId ?? body.senderPartyId,
              integratorId: body.integratorId ?? null,
              allocationInstructions: {
                standardVersion: "v2",
                interfaceId: "splice-api-token-allocation-v1",
                sender: { owner: String(body.senderPartyId), provider: null, id: "" },
                receiver: { owner: "canton::edel-vault", provider: null, id: "" },
                asset: "CC",
                amountAtoms: "10000000000",
                lockExpiresAtEpochMs: 1_760_000_300_000,
                memo: "swap_dom_1",
              },
              filledAmountOutAtoms: null,
              settlementTxId: null,
              unwindTxId: null,
              failureReason: null,
              createdAtEpochMs: Date.now(),
              updatedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 300_000,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (method === "POST" && url.pathname.endsWith("/v2/swaps/orders/swap_dom_1/submit")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        posted.push({
          path: url.pathname,
          headers: (init?.headers ?? {}) as Record<string, string>,
          body,
        });
        return new Response(
          JSON.stringify({
            order: {
              ...SAMPLE_ORDER,
              orderId: "swap_dom_1",
              swapId: "swap_dom_1",
              status: "locked",
            },
            settlementTxId: null,
            circuitBreakerTripped: false,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify(SAMPLE_QUOTE), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const realClient = new EdelClient({ network: "mainnet", fetchImpl: fakeFetch });
    realClient.realtime = (() => ({
      connect() {},
      close() {},
      subscribe: () => () => {},
      onMessage: () => () => {},
      subscribeSwapOrder: () => () => {},
    })) as unknown as EdelClient["realtime"];

    let capturedAllocationInstructions: Record<string, unknown> | null = null;
    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId: senderParty };
      },
      async signAllocation(instructions) {
        capturedAllocationInstructions = instructions as unknown as Record<string, unknown>;
        return {
          contractIds: ["cid_dom_alloc_1"],
          expiresAtEpochMs: 1_760_000_300_000,
        };
      },
    };

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={realClient}
            walletAdapter={mockAdapter}
            connectedPartyId={senderParty}
            integratorId="playground"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      // Single click on Confirm Swap -> POST /v2/swaps/orders -> signAllocation -> POST /v2/swaps/orders/swap_dom_1/submit
      await act(async () => {
        getCta()?.click();
      });

      expect(posted).toHaveLength(2);
      expect(posted[0].path).toBe("/v2/swaps/orders");
      for (const key of Object.keys(posted[0].body)) {
        expect(allowedCreateKeys.has(key)).toBe(true);
      }
      expect("recipientAddress" in posted[0].body).toBe(false);
      expect("receiverPartyId" in posted[0].body).toBe(false);
      expect(posted[0].body.senderPartyId).toBe(senderParty);
      expect(posted[0].body.integratorId).toBe("playground");
      expect(posted[0].headers["Idempotency-Key"]).toBe(posted[0].body.idempotencyKey);

      expect(capturedAllocationInstructions?.receiverPartyId).toBe("canton::edel-vault");
      expect(capturedAllocationInstructions?.expiresAtEpochMs).toBe(1_760_000_300_000);
      expect(capturedAllocationInstructions?.memo).toBe("swap_dom_1");
      expect(posted[1].path).toBe("/v2/swaps/orders/swap_dom_1/submit");
      for (const key of Object.keys(posted[1].body)) {
        expect(allowedSubmitKeys.has(key)).toBe(true);
      }
      expect("senderAddress" in posted[1].body).toBe(false);
      expect(posted[1].body).toEqual({
        userAllocationContractIds: ["cid_dom_alloc_1"],
        userAllocationExpiresAtEpochMs: 1_760_000_300_000,
        maxSlippageBps: 100,
        minAmountOutAtoms: "4138200000",
      });
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("widget resolves businessId over deprecated integratorId and serializes integratorId to REST API", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      Element: globalThis.Element,
      Node: globalThis.Node,
      navigator: globalThis.navigator,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      Node: win.Node,
      navigator: win.navigator,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const posted: Array<{ path: string; body: Record<string, unknown> }> = [];
    const senderParty = `alice::1220${"a".repeat(64)}`;

    const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      if (url.pathname === "/v2/swaps/pairs") {
        return new Response(
          JSON.stringify([
            {
              symbol: "CC/USDCx",
              baseAsset: "CC",
              quoteAsset: "USDCx",
              minQuantityAtoms: "100000000",
              lotSizeAtoms: "100000000",
              networkFeeAtoms: "0",
              active: true,
            },
          ]),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      if (url.pathname === "/v2/spot/markets") {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url.pathname === "/v2/swaps/orders" && init?.method === "POST") {
        const body = JSON.parse(String(init.body ?? "{}")) as Record<string, unknown>;
        posted.push({ path: url.pathname, body });
        return new Response(
          JSON.stringify({
            swap: {
              swapId: "swap_biz_dom_1",
              quoteId: String(body.quoteId ?? "q_1"),
              status: "awaiting_lock",
              fromAsset: "CC",
              toAsset: "USDCx",
              amountInAtoms: "10000000000",
              expectedAmountOutAtoms: "4180000000",
              minAmountOutAtoms: "4138200000",
              maxSlippageBps: 100,
              integratorId: body.integratorId ?? null,
              feeBreakdown: {
                edelRfqFeeBps: 25,
                edelRfqFeeAtoms: "10450000",
                integratorFeeBps: 0,
                integratorFeeAtoms: "0",
                networkFeeAsset: "USDCx",
                networkFeeAtoms: "0",
              },
              createdAtEpochMs: 1_760_000_000_000,
              updatedAtEpochMs: 1_760_000_000_000,
              expiresAtEpochMs: 1_760_000_300_000,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const realClient = new EdelClient({ fetchImpl: fakeFetch });
    realClient.realtime = (() => ({
      connect: () => {},
      subscribe: () => () => {},
      unsubscribe: () => {},
      close: () => {},
      onMessage: () => () => {},
    })) as unknown as EdelClient["realtime"];

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={realClient}
            connectedPartyId={senderParty}
            businessId="edel-internal"
            integratorId="legacy-partner"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      expect(posted).toHaveLength(1);
      expect(posted[0].body.integratorId).toBe("edel-internal");
      expect("businessId" in posted[0].body).toBe(false);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("one-click Swap renders animated signing view, settling checklist, WebSocket settled receipt, and Swap again balance refresh", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = "79f7230a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b57d5e8";
    let resolveSign!: (val: { contractIds: string[]; expiresAtEpochMs: number }) => void;
    let signCalls = 0;
    let submitCalls = 0;
    let balanceCalls = 0;
    let wsStatusHandler:
      | ((event: {
          orderId: string;
          status: SwapOrder["status"];
          settlementTxHash?: string;
          updatedAtEpochMs: number;
        }) => void)
      | null = null;

    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async getBalances() {
        balanceCalls += 1;
        return { CC: balanceCalls > 1 ? "175" : "200", USDCx: "10" };
      },
      signAllocation() {
        signCalls += 1;
        return new Promise((resolve) => {
          resolveSign = resolve;
        });
      },
    };

    const quote25: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAmount: "25",
      toAmount: "0.30796875",
      minReceived: "0.30488906",
      estimatedSeconds: 18,
      quotedAtEpochMs: Date.now(),
      expiresAtEpochMs: Date.now() + 20_000,
    };

    const order25: SwapOrder = {
      ...SAMPLE_ORDER,
      orderId: "swap_anim_1",
      swapId: "swap_anim_1",
      fromAmount: "25",
      toAmount: "0.30796875",
      minReceived: "0.30488906",
      estimatedSeconds: 18,
      senderPartyId: partyId,
      receiverPartyId: partyId,
      status: "awaiting_lock",
      expiresAtEpochMs: Date.now() + 60_000,
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => quote25,
      createSwapOrder: async () => order25,
      submitSwapOrder: async () => {
        submitCalls += 1;
        return {
          ...order25,
          status: "locked" as const,
          txHash: "0xlock_anim_1",
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder(
          _orderId: string,
          handler: (event: {
            orderId: string;
            status: SwapOrder["status"];
            settlementTxHash?: string;
            updatedAtEpochMs: number;
          }) => void,
        ) {
          wsStatusHandler = handler;
          return () => {
            wsStatusHandler = null;
          };
        },
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={quote25}
          />,
        );
      });

      const initialBalanceCalls = balanceCalls;
      expect(initialBalanceCalls).toBeGreaterThanOrEqual(1);

      // Click Swap once -> creates order AND immediately invokes signAllocation -> shows Confirm in Loop view
      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;
      await act(async () => {
        getCta()?.click();
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(signCalls).toBe(1);
      expect(container.querySelector('[data-testid="swap-progress-view"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-orbital-spinner"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-progress-title"]')?.textContent).toBe(
        "Confirm in Loop",
      );
      expect(container.querySelector('[data-testid="swap-progress-subtitle"]')?.textContent).toBe(
        "Approve the transfer of 25 CC in your wallet.",
      );
      expect(container.querySelector('[data-testid="swap-progress-eta"]')?.textContent).toContain(
        "~18s",
      );

      // Resolve wallet signature -> submitSwapOrder returns locked -> transitions to live settling checklist
      await act(async () => {
        resolveSign({ contractIds: ["cid_anim_1"], expiresAtEpochMs: Date.now() + 300_000 });
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(submitCalls).toBe(1);
      expect(container.querySelector('[data-testid="swap-progress-title"]')?.textContent).toBe(
        "Swapping 25 CC to USDCx",
      );
      const checklist = container.querySelector('[data-testid="swap-progress-checklist"]');
      expect(checklist).not.toBeNull();
      expect(checklist?.textContent).toContain("Transfer signed");
      expect(checklist?.textContent).toContain("Executing on Edel Spot");
      expect(checklist?.textContent).toContain("Delivering USDCx to 79f7230a...57d5e8");
      expect(
        checklist?.querySelector('[data-step-id="signed"]')?.getAttribute("data-step-state"),
      ).toBe("done");
      expect(
        checklist?.querySelector('[data-step-id="executing"]')?.getAttribute("data-step-state"),
      ).toBe("active");

      // WebSocket transitions order to settled -> renders celebratory Swap complete receipt
      await act(async () => {
        wsStatusHandler?.({
          orderId: "swap_anim_1",
          status: "settled",
          settlementTxHash: "0x9a4f7c2e8b1d0f6a3c5e9b2d4f7a8c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d42a1",
          updatedAtEpochMs: Date.now(),
        });
      });

      expect(container.querySelector('[data-testid="swap-progress-view"]')).toBeNull();
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-settled-checkmark"] svg')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-settled-title"]')?.textContent).toBe(
        "Swap complete",
      );
      expect(container.querySelector('[data-testid="swap-receipt-sent"]')?.textContent).toBe(
        "25 CC",
      );
      expect(container.querySelector('[data-testid="swap-receipt-received"]')?.textContent).toBe(
        "0.30796875 USDCx",
      );
      expect(container.querySelector('[data-testid="swap-receipt-recipient"]')?.textContent).toBe(
        "79f7230a...57d5e8",
      );
      expect(container.querySelector('[data-testid="swap-receipt-tx"]')?.textContent).toBe(
        "0x9a4f7c...9d42a1",
      );
      expect(container.querySelector('[data-testid="swap-receipt-copy-btn"]')).not.toBeNull();

      // Click Swap again -> resets to clean Quote view and refreshes balances
      const callsBeforeReset = balanceCalls;
      await act(async () => {
        getCta()?.click();
      });
      expect(container.querySelector('[data-testid="swap-settled-view"]')).toBeNull();
      expect(getCta()?.textContent).toBe("Confirm Swap");
      expect(balanceCalls).toBeGreaterThan(callsBeforeReset);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("shows clean error banner with Retry Sign when wallet signing fails and renders bundled wallet logos", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    let signAttempts = 0;
    const mockLoopAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId: "canton::retry-party-1234567890" };
      },
      async signAllocation() {
        signAttempts += 1;
        if (signAttempts === 1) {
          throw new Error("User rejected transfer in Loop");
        }
        return { contractIds: ["cid_retry_ok"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      createSwapOrder: async () => ({
        ...SAMPLE_ORDER,
        status: "awaiting_lock" as const,
        expiresAtEpochMs: Date.now() + 60_000,
      }),
      submitSwapOrder: async () => ({
        ...SAMPLE_ORDER,
        status: "settled" as const,
        settlementTxHash: "0xretry_settled_1",
      }),
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockLoopAdapter}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      // Open Connect Wallet sheet -> verify bundled Supa Wallet & Loop offline data URI icons
      await act(async () => {
        getCta()?.click();
      });
      const icon0 = container.querySelector(
        '[data-testid="wallet-option-icon-0"]',
      ) as HTMLImageElement | null;
      const icon1 = container.querySelector(
        '[data-testid="wallet-option-icon-1"]',
      ) as HTMLImageElement | null;
      expect(icon0?.getAttribute("src")).toContain("data:image/svg+xml");
      expect(icon1?.getAttribute("src")).toContain("data:image/png;base64,");

      // Connect Loop wallet
      const loopBtn = container.querySelector(
        '[data-wallet-name="Loop"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        loopBtn?.click();
      });

      // Click Swap -> signing fails on attempt 1 -> shows error banner + Retry Sign button
      await act(async () => {
        getCta()?.click();
      });

      expect(signAttempts).toBe(1);
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toContain(
        "User rejected transfer in Loop",
      );
      const retryBtn = container.querySelector(
        '[data-testid="error-retry-action"]',
      ) as HTMLButtonElement | null;
      expect(retryBtn?.textContent).toBe("Retry Sign");
      expect(getCta()?.textContent).toBe("Retry Sign");

      // Click Retry Sign -> succeeds and renders Settled receipt view
      await act(async () => {
        retryBtn?.click();
      });

      expect(signAttempts).toBe(2);
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("forwards instrumentId, decimals, amountDecimal, and synchronizerId into signAllocation and executes 1-click Enable USDCx Pre-approval flow", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `alice::1220${"c".repeat(64)}`;
    let createAttempts = 0;
    let capturedPrepareReq: PrepareSwapPreapprovalRequest | null = null;
    let capturedSubmitTx: { payload: unknown; options: unknown } | null = null;
    let capturedSignInstructions: Record<string, unknown> | null = null;

    const preapprovalPayload = {
      commands: [{ CreateCommand: { templateId: "Splice.AmuletRules:TransferPreapproval" } }],
      disclosedContracts: [{ contractId: "00disc_usdcx" }],
      actAs: [partyId],
      synchronizerId: "global-domain::1220sync",
    };

    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async signAllocation(instructions) {
        capturedSignInstructions = instructions as unknown as Record<string, unknown>;
        return { contractIds: ["cid_alloc_preapproved_1"], expiresAtEpochMs: Date.now() + 300_000 };
      },
      async submitTransaction(payload, options) {
        capturedSubmitTx = { payload, options };
        return { update_id: "upd_preapproval_ok_1" };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      async createSwapOrder() {
        createAttempts += 1;
        if (createAttempts === 1) {
          throw new EdelApiError(
            400,
            "recipient_preapproval_required",
            "Recipient party does not have a TransferPreapproval for USDCx.",
          );
        }
        return {
          ...SAMPLE_ORDER,
          orderId: "swap_preapproved_1",
          swapId: "swap_preapproved_1",
          status: "awaiting_lock" as const,
          expiresAtEpochMs: Date.now() + 60_000,
          allocationInstructions: {
            standardVersion: "v2" as const,
            interfaceId: "Splice.Api.Token.TransferInstructionV1:TransferFactory",
            sender: { owner: partyId, provider: null, id: partyId },
            receiver: { owner: "vault::1220edel", provider: null, id: "vault::1220edel" },
            asset: "CC",
            amountAtoms: "10000000000",
            lockExpiresAtEpochMs: Date.now() + 60_000,
            memo: "edel-swap:swap_preapproved_1",
            instrumentId: { admin: "DSO::1220amulet", id: "Amulet" },
            decimals: 10,
            amountDecimal: "100.0000000000",
            synchronizerId: "global-domain::1220sync",
          },
        };
      },
      async prepareSwapPreapproval(req: PrepareSwapPreapprovalRequest) {
        capturedPrepareReq = req;
        return {
          supported: true,
          transactionPayload: preapprovalPayload,
          instructions: null,
        };
      },
      async submitSwapOrder() {
        return {
          ...SAMPLE_ORDER,
          orderId: "swap_preapproved_1",
          swapId: "swap_preapproved_1",
          status: "settled" as const,
          settlementTxHash: "0xpreapproved_settled_1",
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            businessId="edel-internal"
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      // Attempt 1 fails with recipient_preapproval_required -> renders stacked pre-approval banner
      await act(async () => {
        getCta()?.click();
      });

      expect(createAttempts).toBe(1);
      const quoteErrorEl = container.querySelector('[data-testid="quote-error"]');
      expect(quoteErrorEl?.getAttribute("data-layout")).toBe("stacked");
      expect(quoteErrorEl?.classList.contains("edel-sw-error-stacked")).toBe(true);
      expect(quoteErrorEl?.querySelector(".edel-sw-error-body")?.textContent).toBe(
        "Canton TransferPreapproval required",
      );
      const enableBtn = container.querySelector(
        '[data-testid="enable-preapproval-action"]',
      ) as HTMLButtonElement | null;
      expect(enableBtn).not.toBeNull();
      expect(enableBtn?.classList.contains("edel-sw-error-action-full")).toBe(true);
      expect(enableBtn?.textContent).toBe("Enable USDCx Pre-approval");

      // Click 1-click button -> prepareSwapPreapproval -> adapter.submitTransaction -> creates order and pauses for fresh click to sign
      await act(async () => {
        enableBtn?.click();
      });

      expect(capturedPrepareReq).toEqual({
        partyId,
        asset: "USDCx",
        businessId: "edel-internal",
      });
      expect(capturedSubmitTx).toEqual({
        payload: preapprovalPayload,
        options: {
          preapproval: { asset: "USDCx" },
          requestLabel: "Enable USDCx Pre-approval",
          message: "Approve receiving USDCx directly from Edel Swaps",
        },
      });
      expect(createAttempts).toBe(2);
      expect(capturedSignInstructions).toBeNull();
      expect(getCta()?.textContent).toBe("Pre-approval ready · Sign Swap");
      expect(getCta()?.disabled).toBe(false);

      // Click "Pre-approval ready · Sign Swap" -> signs allocation with fresh click -> settles!
      await act(async () => {
        getCta()?.click();
      });

      expect(capturedSignInstructions?.instrumentId).toEqual({
        admin: "DSO::1220amulet",
        id: "Amulet",
      });
      expect(capturedSignInstructions?.decimals).toBe(10);
      expect(capturedSignInstructions?.amountDecimal).toBe("100.0000000000");
      expect(capturedSignInstructions?.synchronizerId).toBe("global-domain::1220sync");
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("shows fallback instructions when prepareSwapPreapproval returns supported: false", async () => {
    const win = new Window({ url: "https://playground.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `alice::1220${"d".repeat(64)}`;
    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async submitTransaction() {
        return {};
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      async createSwapOrder() {
        throw new Error("Missing TransferPreapproval for recipient");
      },
      async prepareSwapPreapproval() {
        return {
          supported: false,
          instructions: "Open your Canton wallet settings and enable USDCx receiving manually.",
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      const enableBtn = container.querySelector(
        '[data-testid="enable-preapproval-action"]',
      ) as HTMLButtonElement | null;
      expect(enableBtn?.textContent).toBe("Enable USDCx Pre-approval");

      await act(async () => {
        enableBtn?.click();
      });

      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toContain(
        "Open your Canton wallet settings and enable USDCx receiving manually.",
      );
      expect(container.querySelector('[data-testid="enable-preapproval-action"]')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("refreshes order status on submitSwapOrder failure: refunded transitions to Try Again and resets for a fresh swap", async () => {
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `alice::1220${"e".repeat(64)}`;
    let balanceReads = 0;
    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async getBalances() {
        balanceReads += 1;
        return { CC: "100", USDCx: "50" };
      },
      async signAllocation() {
        return {
          contractIds: ["cid_refund_1"],
          expiresAtEpochMs: Date.now() + 60_000,
        };
      },
    };

    const awaitingOrder: SwapOrder = {
      ...SAMPLE_ORDER,
      orderId: "swap_refund_1",
      swapId: "swap_refund_1",
      status: "awaiting_lock",
      expiresAtEpochMs: Date.now() + 60_000,
    };
    const refundedOrder: SwapOrder = {
      ...awaitingOrder,
      status: "refunded",
      updatedAtEpochMs: Date.now() + 1_000,
    };

    let getSwapOrderCalls = 0;
    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      async submitSwapOrder() {
        throw new Error("Execution failed and funds were refunded");
      },
      async getSwapOrder(swapId: string) {
        getSwapOrderCalls += 1;
        expect(swapId).toBe("swap_refund_1");
        return refundedOrder;
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
            initialOrder={awaitingOrder}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      expect(getCta()?.textContent).toBe("Sign in Loop");
      const balanceReadsBeforeSubmit = balanceReads;

      await act(async () => {
        getCta()?.click();
      });

      expect(getSwapOrderCalls).toBe(1);
      expect(getCta()?.textContent).toBe("Try Again");
      expect(getCta()?.textContent).not.toBe("Retry Sign");
      expect(container.textContent).not.toContain("Retry Sign");
      expect(balanceReads).toBeGreaterThan(balanceReadsBeforeSubmit);

      // Clicking Try Again resets the terminal order for a fresh swap
      await act(async () => {
        getCta()?.click();
      });

      expect(getCta()?.textContent).toBe("Confirm Swap");
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("refreshes order status on awaiting_lock submit failure: settled transitions cleanly to Settled / Swap again", async () => {
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `alice::1220${"f".repeat(64)}`;
    let completedOrder: SwapOrder | null = null;
    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async signAllocation() {
        return {
          contractIds: ["cid_settled_1"],
          expiresAtEpochMs: Date.now() + 60_000,
        };
      },
    };

    const awaitingOrder: SwapOrder = {
      ...SAMPLE_ORDER,
      orderId: "swap_already_settled_1",
      swapId: "swap_already_settled_1",
      status: "awaiting_lock",
      expiresAtEpochMs: Date.now() + 60_000,
    };
    const settledOrder: SwapOrder = {
      ...awaitingOrder,
      status: "settled",
      settlementTxHash: "0xsettled_recovered_1",
      updatedAtEpochMs: Date.now() + 1_000,
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => ({
        ...SAMPLE_QUOTE,
        quotedAtEpochMs: Date.now(),
        expiresAtEpochMs: Date.now() + 20_000,
      }),
      async submitSwapOrder() {
        throw new Error("Swap order is not in awaiting_lock state");
      },
      async getSwapOrder(swapId: string) {
        expect(swapId).toBe("swap_already_settled_1");
        return settledOrder;
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={{
              ...SAMPLE_QUOTE,
              quotedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 20_000,
            }}
            initialOrder={awaitingOrder}
            onSwapComplete={(o) => {
              completedOrder = o;
            }}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      await act(async () => {
        getCta()?.click();
      });

      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="quote-error"]')).toBeNull();
      expect(getCta()?.textContent).toBe("Swap again");
      expect(completedOrder?.orderId).toBe("swap_already_settled_1");
      expect(completedOrder?.status).toBe("settled");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("serializes 10 Canton decimals (10^10), prevents duplicate submitSwapOrder calls, and surfaces refunded failureReason cleanly", async () => {
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `alice::1220${"9".repeat(64)}`;
    let capturedAmountAtoms: string | undefined;
    let submitCount = 0;

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      if (url.endsWith("/v2/swaps/pairs")) {
        return new Response(
          JSON.stringify({
            pairs: [
              {
                pairId: "EDELx/USDCx",
                baseAsset: "EDELx",
                quoteAsset: "USDCx",
                active: true,
                halted: false,
                minQuantityAtoms: "10000000000",
                maxSellBaseAtoms: "100000000000000",
                networkFeeAtoms: "0",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/v2/markets")) {
        return new Response(JSON.stringify({ markets: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/v2/swaps/quotes")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as { amountAtoms?: string };
        capturedAmountAtoms = body.amountAtoms;
        return new Response(
          JSON.stringify({
            quote: {
              quoteId: "q_10dec_widget",
              fromAsset: "USDCx",
              toAsset: "EDELx",
              fromAmountAtoms: "1000000000000",
              toAmountAtoms: "10000000000",
              minAmountOutAtoms: "9900000000",
              maxSlippageBps: 100,
              priceImpactBps: 0,
              feeBreakdown: {
                feeAsset: "USDCx",
                spotTakerFeeAtoms: "0",
                rfqFeeAtoms: "0",
                networkFeeAtoms: "0",
                integratorFeeAtoms: "0",
              },
              expiresAtEpochMs: Date.now() + 20_000,
              ttlMs: 20_000,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/v2/swaps/orders")) {
        return new Response(
          JSON.stringify({
            order: {
              swapId: "swap_refund_reason_1",
              quoteId: "q_10dec_widget",
              status: "awaiting_lock",
              fromAsset: "USDCx",
              toAsset: "EDELx",
              fromAmountAtoms: "1000000000000",
              toAmountAtoms: "10000000000",
              minAmountOutAtoms: "9900000000",
              expiresAtEpochMs: Date.now() + 60_000,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/v2/swaps/orders/swap_refund_reason_1/submit")) {
        submitCount += 1;
        return new Response(
          JSON.stringify({
            code: "swap_invalid_status",
            message: "Swap order is not in awaiting_lock state",
          }),
          { status: 409, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/v2/swaps/orders/swap_refund_reason_1")) {
        return new Response(
          JSON.stringify({
            order: {
              swapId: "swap_refund_reason_1",
              quoteId: "q_10dec_widget",
              status: "refunded",
              fromAsset: "USDCx",
              toAsset: "EDELx",
              fromAmountAtoms: "1000000000000",
              toAmountAtoms: "10000000000",
              minAmountOutAtoms: "9900000000",
              failureReason: "Order notional below minimum after fees",
              expiresAtEpochMs: Date.now() + 60_000,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const realClient = new EdelClient({
      network: "testnet",
      fetchImpl: fakeFetch,
      maxRetries: 0,
    });
    const quote = await realClient.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "EDELx",
      fromAmount: "100",
    });
    expect(capturedAmountAtoms).toBe("1000000000000");
    expect(quote.fromAmount).toBe("100");
    expect(quote.toAmount).toBe("1");

    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId };
      },
      async signAllocation() {
        return {
          contractIds: ["cid_refund_1"],
          expiresAtEpochMs: Date.now() + 60_000,
        };
      },
    };

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={realClient}
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            defaultFrom="USDCx"
            defaultTo="EDELx"
            initialQuote={quote}
            initialOrder={{
              ...SAMPLE_ORDER,
              orderId: "swap_refund_reason_1",
              swapId: "swap_refund_reason_1",
              status: "awaiting_lock",
              fromAsset: "USDCx",
              toAsset: "EDELx",
              fromAmount: "100",
              toAmount: "1",
              expiresAtEpochMs: Date.now() + 60_000,
            }}
          />,
        );
      });

      const getCta = () =>
        container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement | null;

      await act(async () => {
        getCta()?.click();
        getCta()?.click();
      });

      expect(submitCount).toBe(1);
      const errText = container.querySelector('[data-testid="quote-error"]')?.textContent ?? "";
      expect(errText).toContain("Order notional below minimum after fees");
      expect(errText).not.toContain("awaiting_lock");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("normalizes swap_insufficient_liquidity and verbose Spot liquidity errors to 'Insufficient liquidity'", async () => {
    expect(
      normalizeWidgetErrorMessage(
        new EdelApiError(
          422,
          "swap_insufficient_liquidity",
          "Insufficient live Spot order book liquidity for the requested swap size.",
        ),
      ),
    ).toBe("Insufficient liquidity");
    expect(
      normalizeWidgetErrorMessage(
        new Error("Insufficient live Spot order book liquidity for the requested swap size."),
      ),
    ).toBe("Insufficient liquidity");
    expect(normalizeWidgetErrorMessage(new Error("Some other quote failure"))).toBe(
      "Some other quote failure",
    );

    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => {
        throw new EdelApiError(
          422,
          "swap_insufficient_liquidity",
          "Insufficient live Spot order book liquidity for the requested swap size.",
        );
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="CC" defaultTo="USDCx" />);
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 300));
      });
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toBe(
        "Insufficient liquidity",
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("passes supanovaProjectId and network into built-in Supa Wallet and renders only Supa Wallet + Loop in Connect Wallet sheet", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            network="testnet"
            supanovaProjectId="custom_proj"
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      const sheet = container.querySelector('[data-testid="wallet-connect-sheet"]');
      expect(sheet).not.toBeNull();
      const walletButtons = Array.from(sheet?.querySelectorAll("[data-wallet-name]") ?? []);
      expect(walletButtons.map((b) => b.getAttribute("data-wallet-name"))).toEqual([
        "Supanova",
        "Loop",
      ]);
      expect(sheet?.textContent).toContain("Canton Wallet");
      expect(sheet?.textContent).toContain("Five North Canton Wallet");
      expect(sheet?.textContent).not.toContain("Supanova Connect");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("auto-refreshes expired server quotes before createSwapOrder and retries once on quote-expired race", async () => {
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: (globalThis as Record<string, unknown>).window,
      document: (globalThis as Record<string, unknown>).document,
      HTMLElement: (globalThis as Record<string, unknown>).HTMLElement,
      HTMLInputElement: (globalThis as Record<string, unknown>).HTMLInputElement,
      Node: (globalThis as Record<string, unknown>).Node,
      Event: (globalThis as Record<string, unknown>).Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const partyId = `supa1::1220${"a".repeat(64)}`;
    let quoteCallCount = 0;
    const submittedQuoteIds: string[] = [];

    const freshQuote1: SwapQuote = {
      ...SAMPLE_QUOTE,
      quoteId: "q_initial_server_expiring",
      quotedAtEpochMs: Date.now(),
      expiresAtEpochMs: Date.now() + 20_000,
      ttlSeconds: 20,
    };
    const freshQuote2: SwapQuote = {
      ...SAMPLE_QUOTE,
      quoteId: "q_auto_refreshed_on_retry",
      quotedAtEpochMs: Date.now() + 1_000,
      expiresAtEpochMs: Date.now() + 30_000,
      ttlSeconds: 30,
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => {
        quoteCallCount += 1;
        return {
          ...freshQuote2,
          quoteId: `q_auto_refreshed_${quoteCallCount}`,
          quotedAtEpochMs: Date.now(),
          expiresAtEpochMs: Date.now() + 30_000,
        };
      },
      createSwapOrder: async (req: { quoteId: string }) => {
        submittedQuoteIds.push(req.quoteId);
        if (submittedQuoteIds.length === 1) {
          throw new Error("Swap quote has expired. Request a fresh quote.");
        }
        return {
          orderId: "swap_retry_ok_1",
          quoteId: req.quoteId,
          status: "settled",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmount: "10",
          toAmount: "0.66729",
          minToAmount: "0.660617",
          expiresAtEpochMs: Date.now() + 60_000,
        };
      },
      realtime: () => ({
        connect() {},
        close() {},
        subscribe: () => () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Supa Wallet",
      async connect() {
        return { partyId };
      },
      async signAllocation() {
        return { contractIds: ["cid_1"] };
      },
    };

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            network="mainnet"
            walletAdapter={mockAdapter}
            connectedPartyId={partyId}
            recipient={partyId}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={freshQuote1}
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(cta).not.toBeNull();

      await act(async () => {
        cta?.click();
      });

      expect(submittedQuoteIds.length).toBe(2);
      expect(submittedQuoteIds[1]).not.toBe(submittedQuoteIds[0]);
      expect(submittedQuoteIds[1]).toBe(`q_auto_refreshed_${quoteCallCount}`);
      expect(container.textContent).not.toContain("Swap quote has expired");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("supports cross-asset 2-hop swaps (CC -> ANTe) without exposing internal route hops in UI, subscribes to both leg books, and preserves 1-hop CC -> USDCx", async () => {
    const activePairs: SwapPair[] = [
      {
        pairId: "CC-USDCx",
        fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 10, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 10, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "100000",
        active: true,
      },
      {
        pairId: "ANTe-USDCx",
        fromAsset: { symbol: "ANTe", name: "Anthropic Token", decimals: 10, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 10, chain: "canton" },
        minFromAmount: "0.01",
        maxFromAmount: "10000",
        active: true,
      },
      {
        pairId: "HALTED-USDCx",
        fromAsset: { symbol: "HALTED", name: "Halted Asset", decimals: 10, chain: "canton" },
        toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 10, chain: "canton" },
        minFromAmount: "1",
        maxFromAmount: "1000",
        active: false,
      },
    ];

    expect(resolveSwapRoute(activePairs, "CC", "USDCx")).toEqual(["CC", "USDCx"]);
    expect(resolveSwapRoute(activePairs, "CC", "ANTe")).toEqual(["CC", "USDCx", "ANTe"]);
    expect(resolveSwapRoute(activePairs, "ANTe", "CC")).toEqual(["ANTe", "USDCx", "CC"]);
    expect(resolveSwapRoute(activePairs, "CC", "HALTED")).toBeNull();
    expect(hasSwapRoute(activePairs, "CC", "ANTe")).toBe(true);
    expect(hasSwapRoute(activePairs, "CC", "HALTED")).toBe(false);

    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const quotedRequests: Array<{ fromAsset: string; toAsset: string; fromAmount: string }> = [];
    const subscribedMarkets: string[] = [];
    const messageListeners = new Set<(frame: unknown) => void>();

    const mockClient = {
      getSwapPairs: async () => activePairs,
      getMarkets: async () => [],
      getSwapQuote: async (params: {
        fromAsset: string;
        toAsset: string;
        fromAmount: string;
      }): Promise<SwapQuote> => {
        quotedRequests.push({
          fromAsset: params.fromAsset,
          toAsset: params.toAsset,
          fromAmount: params.fromAmount,
        });
        const isTwoHop = params.fromAsset !== "USDCx" && params.toAsset !== "USDCx";
        return {
          ...SAMPLE_QUOTE,
          quoteId: `q_${params.fromAsset}_${params.toAsset}`,
          fromAsset: params.fromAsset,
          toAsset: params.toAsset,
          fromAmount: params.fromAmount,
          toAmount: isTwoHop ? "25.0" : "41.80",
          rate: isTwoHop ? "0.25" : "0.418",
          minReceived: isTwoHop ? "24.75" : "41.38",
          route: isTwoHop ? [params.fromAsset, "USDCx", params.toAsset] : undefined,
          quotedAtEpochMs: Date.now(),
          expiresAtEpochMs: Date.now() + 20_000,
        };
      },
      realtime: () => ({
        connect: () => {},
        close: () => {
          messageListeners.clear();
        },
        subscribe: (sub: { channel: string; marketId?: string }) => {
          if (sub.marketId) {
            subscribedMarkets.push(`${sub.channel}:${sub.marketId}`);
          }
          return () => {};
        },
        onMessage: (listener: (frame: unknown) => void) => {
          messageListeners.add(listener);
          return () => {
            messageListeners.delete(listener);
          };
        },
        subscribeSwapOrder: () => () => {},
      }),
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="CC" defaultTo="USDCx" />);
      });

      // 1) Initial 1-hop CC -> USDCx works with zero regressions and no Route row
      expect(quotedRequests).toContainEqual({
        fromAsset: "CC",
        toAsset: "USDCx",
        fromAmount: "100",
      });
      const detailsToggle = container.querySelector(
        '[data-testid="quote-details-toggle"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        detailsToggle?.click();
      });
      expect(container.querySelector('[data-testid="quote-details-panel"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="quote-route-row"]')).toBeNull();

      // 2) Select ANTe as To while From is CC -> keeps CC -> ANTe intact (never snaps to USDCx)
      subscribedMarkets.length = 0;
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="to-asset-selector"] button',
          ) as HTMLButtonElement | null
        )?.click();
      });
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="to-asset-dropdown"] [data-token-option="ANTe"]',
          ) as HTMLButtonElement | null
        )?.click();
      });

      expect(
        container
          .querySelector('[data-testid="from-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("CC");
      expect(
        container
          .querySelector('[data-testid="to-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("ANTe");
      expect(quotedRequests).toContainEqual({
        fromAsset: "CC",
        toAsset: "ANTe",
        fromAmount: "100",
      });

      // Internal hops stay hidden from the widget UI (backend-only routing detail)
      expect(container.querySelector('[data-testid="quote-route-row"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-route-value"]')).toBeNull();
      const detailsText =
        container.querySelector('[data-testid="quote-details-panel"]')?.textContent ?? "";
      expect(detailsText).not.toContain("Route");
      expect(detailsText).not.toContain("→");

      // WebSocket subscribes to both leg spot markets (CC-USDCx and ANTe-USDCx), never CC-ANTe
      expect(subscribedMarkets).toContain("market.book:CC-USDCx");
      expect(subscribedMarkets).toContain("market.book:ANTe-USDCx");
      expect(subscribedMarkets.some((s) => s.includes("CC-ANTe"))).toBe(false);

      // 3) Selecting fromAsset === toAsset (ANTe) flips cleanly to ANTe -> CC
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="from-asset-selector"] button',
          ) as HTMLButtonElement | null
        )?.click();
      });
      await act(async () => {
        (
          container.querySelector(
            '[data-testid="from-asset-dropdown"] [data-token-option="ANTe"]',
          ) as HTMLButtonElement | null
        )?.click();
      });

      expect(
        container
          .querySelector('[data-testid="from-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("ANTe");
      expect(
        container
          .querySelector('[data-testid="to-asset-selector"] button')
          ?.getAttribute("data-selected-asset"),
      ).toBe("CC");
      expect(container.querySelector('[data-testid="quote-route-row"]')).toBeNull();
      expect(container.querySelector('[data-testid="quote-route-value"]')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("deduplicates Supanova / Supa Wallet adapters to strictly 2 wallets and supports replaceBuiltInAdapters", async () => {
    const defaultSupa = createSupaWalletAdapter();
    const defaultLoop: SwapWidgetWalletAdapter = {
      name: "Loop",
      subtitle: "Five North Canton Wallet",
      async connect() {
        return { partyId: "loop::1220test" };
      },
    };
    const hostSupanova: SwapWidgetWalletAdapter = {
      name: "Supanova",
      subtitle: "Canton Wallet",
      async connect() {
        return { partyId: "supanova::1220host" };
      },
    };
    const hostLegacySupa: SwapWidgetWalletAdapter = {
      name: "Supa Wallet",
      subtitle: "Canton Wallet",
      async connect() {
        return { partyId: "supa::1220legacy" };
      },
    };
    const hostLoop: SwapWidgetWalletAdapter = {
      name: "Loop",
      subtitle: "Five North Canton Wallet",
      async connect() {
        return { partyId: "loop::1220host" };
      },
    };

    expect(getWalletAdapterFamilyKey(defaultSupa)).toBe("supanova");
    expect(getWalletAdapterFamilyKey(hostSupanova)).toBe("supanova");
    expect(getWalletAdapterFamilyKey(hostLegacySupa)).toBe("supanova");
    expect(getWalletAdapterFamilyKey(hostLoop)).toBe("loop");

    // Passing host [Supanova, Loop] replaces defaults cleanly -> strictly 2 wallets
    const mergedHost = resolveAvailableWalletAdapters({
      defaultSupaAdapter: defaultSupa,
      defaultLoopAdapter: defaultLoop,
      walletAdapters: [hostSupanova, hostLoop],
    });
    expect(mergedHost.map((a) => a.name)).toEqual(["Supanova", "Loop"]);
    expect(mergedHost[0]).toBe(hostSupanova);
    expect(mergedHost[1]).toBe(hostLoop);

    // Even if both "Supa Wallet" and "Supanova" are passed, they collapse into 1 entry
    const dedupedMixed = resolveAvailableWalletAdapters({
      defaultSupaAdapter: defaultSupa,
      defaultLoopAdapter: defaultLoop,
      walletAdapters: [hostLegacySupa, hostSupanova, hostLoop],
    });
    expect(dedupedMixed.map((a) => a.name)).toEqual(["Supanova", "Loop"]);

    // replaceBuiltInAdapters keeps only host-provided adapters
    const replaced = resolveAvailableWalletAdapters({
      defaultSupaAdapter: defaultSupa,
      defaultLoopAdapter: defaultLoop,
      walletAdapters: [hostSupanova],
      replaceBuiltInAdapters: true,
    });
    expect(replaced.map((a) => a.name)).toEqual(["Supanova"]);

    // Verify rendered Connect Wallet sheet shows strictly 2 wallets (Supanova + Loop)
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapters={[hostSupanova, hostLoop]}
            defaultFrom="CC"
            defaultTo="USDCx"
            initialQuote={SAMPLE_QUOTE}
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      const sheet = container.querySelector('[data-testid="wallet-connect-sheet"]');
      const buttons = Array.from(sheet?.querySelectorAll("[data-wallet-name]") ?? []);
      expect(buttons.map((b) => b.getAttribute("data-wallet-name"))).toEqual(["Supanova", "Loop"]);
      expect(sheet?.textContent).not.toContain("Supa Wallet");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("TokenOnChainLogo embeds self-contained inline badge positioning styles for standalone rendering", () => {
    const html = renderToStaticMarkup(
      <TokenOnChainLogo
        symbol="ANTe"
        size={32}
        logoUrl="https://cdn.edel.finance/logos/ante.png"
      />,
    );
    expect(html).toContain('class="edel-sw-on-chain"');
    expect(html).toContain("position:relative");
    expect(html).toContain("display:inline-flex");
    expect(html).toContain('class="edel-sw-on-chain-badge"');
    expect(html).toContain("position:absolute");
    expect(html).toContain("right:-2px");
    expect(html).toContain("bottom:-2px");
    expect(html).toContain('src="https://cdn.edel.finance/logos/ante.png"');
    expect(html).toContain('data-chain-badge="canton"');
  });

  test("normalizes comma decimal input (0,0045 -> 0.0045), preserves small balance precision, and refreshes balances on balanceRefreshTrigger", async () => {
    expect(normalizeDecimalInput("0,0045")).toBe("0.0045");
    expect(normalizeDecimalInput("0,058")).toBe("0.058");
    expect(normalizeDecimalInput(",5")).toBe(".5");
    expect(normalizeDecimalInput("10,")).toBe("10.");
    expect(normalizeDecimalInput("1,234.56")).toBe("1234.56");
    expect(normalizeDecimalInput("0.0045,")).toBe("0.0045");
    expect(parseCustomSlippagePercent("1,5")).toBe(150);

    expect(formatWalletBalance("0.058")).toBe("0.058");
    expect(formatWalletBalance("0.0580000000")).toBe("0.058");
    expect(formatWalletBalance("0.0045")).toBe("0.0045");
    expect(formatWalletBalance("0.0045000000")).toBe("0.0045");
    expect(formatWalletBalance("0.00000045")).toBe("0.00000045");
    expect(formatWalletBalance("0.0000000001")).toBe("0.0000000001");
    expect(formatWalletBalance("4.5e-7")).toBe("0.00000045");
    expect(formatWalletBalance("1e-12")).toBe("0.000000000001");
    expect(formatWalletBalance("0")).toBe("0");

    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const requestedAmounts: string[] = [];
    let balanceFetchCount = 0;
    const balanceAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      subtitle: "Canton Wallet",
      async connect() {
        return { partyId: "supanova::1220test" };
      },
      async getBalances() {
        balanceFetchCount += 1;
        return balanceFetchCount === 1
          ? { QQQe: "0", ANTe: "0.0580000000" }
          : { QQQe: "0.0045000000", ANTe: "0.0580000000" };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [
        {
          id: "QQQe-USDCx",
          symbol: "QQQe/USDCx",
          base: "QQQe",
          quote: "USDCx",
          spot: true,
          active: true,
          last: 500,
        },
      ],
      getSwapQuote: async (params: { fromAmount: string }) => {
        requestedAmounts.push(params.fromAmount);
        return {
          ...SAMPLE_QUOTE,
          fromAsset: "QQQe",
          toAsset: "USDCx",
          fromAmount: params.fromAmount,
          toAmount: String(Number(params.fromAmount) * 500),
          rate: "500",
        };
      },
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={balanceAdapter}
            connectedPartyId="supanova::1220test"
            defaultFrom="QQQe"
            defaultTo="USDCx"
            balanceRefreshTrigger={0}
          />,
        );
      });

      expect(container.querySelector('[data-testid="from-asset-balance"]')?.textContent).toBe(
        "Balance: 0",
      );

      // Increment balanceRefreshTrigger (e.g. after accepting pending transfer) -> displays 0.0045 QQQe
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={balanceAdapter}
            connectedPartyId="supanova::1220test"
            defaultFrom="QQQe"
            defaultTo="USDCx"
            balanceRefreshTrigger={1}
          />,
        );
      });

      expect(balanceFetchCount).toBe(2);
      expect(container.querySelector('[data-testid="from-asset-balance"]')?.textContent).toBe(
        "Balance: 0.0045",
      );

      const fireInputChange = (el: HTMLInputElement | null, nextVal: string) => {
        expect(el).not.toBeNull();
        if (!el) return;
        const reactPropsKey = Object.keys(el).find((k) => k.startsWith("__reactProps$"));
        expect(reactPropsKey).toBeDefined();
        const props = (
          el as unknown as Record<string, { onChange?: (e: { target: { value: string } }) => void }>
        )[reactPropsKey as string];
        props?.onChange?.({ target: { value: nextVal } });
      };

      // Type European comma decimal "0,0045" -> normalizes immediately to "0.0045" and computes USD + quote
      const fromInput = container.querySelector(
        'input[aria-label="From amount"]',
      ) as HTMLInputElement | null;
      await act(async () => {
        fireInputChange(fromInput, "0,0045");
      });

      expect(fromInput?.value).toBe("0.0045");
      expect(container.querySelector('[data-testid="from-amount-usd"]')?.textContent).toBe(
        "≈ $2.25",
      );

      // Open slippage popover and type comma decimal "1,5" in custom slippage -> updates to 150 bps (1.50%)
      const slippageTrigger = container.querySelector(
        '[data-testid="slippage-trigger"]',
      ) as HTMLButtonElement | null;
      expect(slippageTrigger).not.toBeNull();
      await act(async () => {
        slippageTrigger?.click();
      });
      const slippageInput = container.querySelector(
        'input[aria-label="Custom slippage percent"]',
      ) as HTMLInputElement | null;
      await act(async () => {
        fireInputChange(slippageInput, "1,5");
      });
      expect(slippageInput?.value).toBe("1.5");
      expect(container.querySelector(".edel-sw-root")?.getAttribute("data-max-slippage-bps")).toBe(
        "150",
      );

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 360));
      });
      expect(requestedAmounts).toContain("0.0045");
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("renders Edel RFQ fee and Integrator markup in quote feeAsset instead of toAsset across buy, 2-hop, sell, fallback, and live ticks", async () => {
    const scenarios = [
      {
        label: "Buy USDCx -> NVDAe ($1,000) with zero integrator markup",
        fromAsset: "USDCx",
        toAsset: "NVDAe",
        fromAmount: "1000",
        rawQuote: {
          quote: {
            quoteId: "q_buy_nvdae_1000",
            pairId: "NVDAe/USDCx",
            fromAsset: "USDCx",
            toAsset: "NVDAe",
            fromDecimals: 10,
            toDecimals: 10,
            fromAmountAtoms: "10000000000000",
            toAmountAtoms: "78670000000",
            minAmountOutAtoms: "77883300000",
            maxSlippageBps: 100,
            priceImpactBps: 171,
            estimatedSeconds: 18,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 0,
              spotTakerFeeAtoms: "2500000000",
              rfqFeeAtoms: "22500000000",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "0",
              totalFeeAtoms: "25150000000",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "2.5 USDCx",
        forbiddenRfq: "2.5 NVDAe",
        expectedNetwork: "0.015 USDCx",
        expectedIntegrator: "0 USDCx",
        forbiddenIntegrator: "0 NVDAe",
      },
      {
        label: "Buy USDCx -> NVDAe ($1,000) with 10 bps integrator markup and 6-decimal toAsset",
        fromAsset: "USDCx",
        toAsset: "NVDAe",
        fromAmount: "1000",
        rawQuote: {
          quote: {
            quoteId: "q_buy_nvdae_markup",
            pairId: "NVDAe/USDCx",
            fromAsset: "USDCx",
            toAsset: "NVDAe",
            fromDecimals: 10,
            toDecimals: 6,
            fromAmountAtoms: "10000000000000",
            toAmountAtoms: "7867000",
            minAmountOutAtoms: "7788330",
            maxSlippageBps: 100,
            priceImpactBps: 171,
            estimatedSeconds: 18,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 10,
              spotTakerFeeAtoms: "2500000000",
              rfqFeeAtoms: "22500000000",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "10000000000",
              totalFeeAtoms: "35150000000",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "2.5 USDCx",
        forbiddenRfq: "2.5 NVDAe",
        expectedNetwork: "0.015 USDCx",
        expectedIntegrator: "1 USDCx",
        forbiddenIntegrator: "1 NVDAe",
      },
      {
        label: "Buy USDCx -> CC (100)",
        fromAsset: "USDCx",
        toAsset: "CC",
        fromAmount: "100",
        rawQuote: {
          quote: {
            quoteId: "q_buy_cc_100",
            pairId: "CC/USDCx",
            fromAsset: "USDCx",
            toAsset: "CC",
            fromDecimals: 10,
            toDecimals: 10,
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "14047100000000",
            minAmountOutAtoms: "13906629000000",
            maxSlippageBps: 100,
            priceImpactBps: 0,
            estimatedSeconds: 18,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 0,
              spotTakerFeeAtoms: "250000000",
              rfqFeeAtoms: "2250000000",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "0",
              totalFeeAtoms: "2650000000",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "0.25 USDCx",
        forbiddenRfq: "0.25 CC",
        expectedNetwork: "0.015 USDCx",
        expectedIntegrator: "0 USDCx",
        forbiddenIntegrator: "0 CC",
      },
      {
        label: "Multi-hop CC -> EDELx (10) via USDCx",
        fromAsset: "CC",
        toAsset: "EDELx",
        fromAmount: "10",
        rawQuote: {
          quote: {
            quoteId: "q_2hop_cc_edelx_10",
            pairId: "CC/EDELx",
            fromAsset: "CC",
            toAsset: "EDELx",
            fromDecimals: 10,
            toDecimals: 10,
            fromAmountAtoms: "100000000000",
            toAmountAtoms: "885200000000",
            minAmountOutAtoms: "876348000000",
            maxSlippageBps: 100,
            priceImpactBps: 0,
            estimatedSeconds: 18,
            route: ["CC", "USDCx", "EDELx"],
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 0,
              spotTakerFeeAtoms: "3384231",
              rfqFeeAtoms: "15229038",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "0",
              totalFeeAtoms: "168613269",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "0.0018613269 USDCx",
        forbiddenRfq: "0.0018613269 EDELx",
        expectedNetwork: "0.015 USDCx",
        expectedIntegrator: "0 USDCx",
        forbiddenIntegrator: "0 EDELx",
      },
      {
        label: "Sell CC -> USDCx (100)",
        fromAsset: "CC",
        toAsset: "USDCx",
        fromAmount: "100",
        rawQuote: {
          quote: {
            quoteId: "q_sell_cc_usdcx_100",
            pairId: "CC/USDCx",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromDecimals: 10,
            toDecimals: 10,
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "65186250000",
            minAmountOutAtoms: "64534387500",
            maxSlippageBps: 100,
            priceImpactBps: 0,
            estimatedSeconds: 18,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 10,
              spotTakerFeeAtoms: "16375000",
              rfqFeeAtoms: "147375000",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "65500000",
              totalFeeAtoms: "379250000",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "0.016375 USDCx",
        forbiddenRfq: "0.016375 CC",
        expectedNetwork: "0.015 USDCx",
        expectedIntegrator: "0.00655 USDCx",
        forbiddenIntegrator: "0.00655 CC",
      },
      {
        label: "Fallback when feeAsset is absent",
        fromAsset: "USDCx",
        toAsset: "NVDAe",
        fromAmount: "1000",
        rawQuote: {
          quote: {
            quoteId: "q_missing_fee_asset",
            pairId: "NVDAe/USDCx",
            fromAsset: "USDCx",
            toAsset: "NVDAe",
            fromDecimals: 10,
            toDecimals: 10,
            fromAmountAtoms: "10000000000000",
            toAmountAtoms: "78670000000",
            minAmountOutAtoms: "77883300000",
            maxSlippageBps: 100,
            priceImpactBps: 0,
            estimatedSeconds: 18,
            feeBreakdown: {
              spotTakerFeeBps: 25,
              rfqFeeBps: 0,
              integratorFeeBps: 0,
              spotTakerFeeAtoms: "196675000",
              rfqFeeAtoms: "0",
              networkFeeAtoms: "10000000",
              integratorFeeAtoms: "0",
            },
            expiresAtEpochMs: Date.now() + 20_000,
            ttlMs: 20_000,
          },
        },
        expectedRfq: "0.0196675 NVDAe",
        forbiddenRfq: "0.0196675 USDCx",
        expectedNetwork: "0.001 NVDAe",
        expectedIntegrator: "0 NVDAe",
        forbiddenIntegrator: "0 USDCx",
      },
    ];

    for (const scenario of scenarios) {
      const fakeFetch: typeof fetch = (async (input) => {
        const url = new URL(String(input));
        if (url.pathname.endsWith("/v2/swaps/quotes")) {
          return new Response(JSON.stringify(scenario.rawQuote), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }) as typeof fetch;

      const client = new EdelClient({ fetchImpl: fakeFetch });
      const normalizedQuote = await client.getSwapQuote({
        fromAsset: scenario.fromAsset,
        toAsset: scenario.toAsset,
        fromAmount: scenario.fromAmount,
      });

      const win = new Window({ url: "https://swaps.edel.finance/" });
      const prevGlobals = {
        window: globalThis.window,
        document: globalThis.document,
        HTMLElement: globalThis.HTMLElement,
        HTMLInputElement: globalThis.HTMLInputElement,
        Node: globalThis.Node,
        Event: globalThis.Event,
        IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
      };

      Object.assign(globalThis, {
        window: win,
        document: win.document,
        HTMLElement: win.HTMLElement,
        HTMLInputElement: win.HTMLInputElement,
        Node: win.Node,
        Event: win.Event,
        IS_REACT_ACT_ENVIRONMENT: true,
      });

      const container = win.document.createElement("div");
      win.document.body.appendChild(container);
      const root = createRoot(container);

      const staticClient = {
        getSwapPairs: async () => [],
        getMarkets: async () => [],
        getSwapQuote: async () => normalizedQuote,
        realtime: () => ({
          connect: () => {},
          subscribe: () => () => {},
          unsubscribe: () => {},
          onMessage: () => () => {},
          close: () => {},
        }),
      } as unknown as EdelClient;

      try {
        await act(async () => {
          root.render(
            <EdelSwapWidget
              client={staticClient}
              defaultFrom={scenario.fromAsset}
              defaultTo={scenario.toAsset}
              initialQuote={normalizedQuote}
            />,
          );
        });

        const toggle = container.querySelector(
          '[data-testid="quote-details-toggle"]',
        ) as HTMLButtonElement | null;
        expect(toggle).not.toBeNull();
        await act(async () => {
          toggle?.click();
        });

        const panelText =
          container.querySelector('[data-testid="quote-details-panel"]')?.textContent ?? "";
        expect(container.querySelector('[data-testid="quote-rfq-fee-value"]')?.textContent).toBe(
          scenario.expectedRfq,
        );
        expect(
          container.querySelector('[data-testid="quote-network-fee-value"]')?.textContent,
        ).toBe(scenario.expectedNetwork);
        expect(
          container.querySelector('[data-testid="quote-integrator-fee-value"]')?.textContent,
        ).toBe(scenario.expectedIntegrator);
        expect(panelText).toContain(scenario.expectedRfq);
        expect(panelText).not.toContain(scenario.forbiddenRfq);
        expect(panelText).toContain(scenario.expectedNetwork);
        expect(panelText).toContain(scenario.expectedIntegrator);
        expect(panelText).not.toContain(scenario.forbiddenIntegrator);
        expect(container.querySelector('[data-testid="quote-route-row"]')).toBeNull();
        expect(panelText).not.toContain("Route");
        expect(panelText).not.toContain("→");
      } finally {
        await act(async () => {
          root.unmount();
        });
        await win.happyDOM.close();
        Object.assign(globalThis, prevGlobals);
      }
    }

    // Verify recalculateQuoteWithLiveRate preserves feeAsset denomination on live ticks
    const buyNvdaQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAsset: "USDCx",
      toAsset: "NVDAe",
      fromAmount: "1000",
      toAmount: "7.867",
      rate: "0.007867",
      minReceived: "7.78833",
      fees: {
        feeAsset: "USDCx",
        edelRfqFeeAmount: "2.5",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.015",
        networkFeeAsset: "USDCx",
        integratorFeeAmount: "1",
        integratorFeeBps: 10,
      },
    };
    const buyNvdaTick = recalculateQuoteWithLiveRate(buyNvdaQuote, 0.0078, 100, 175);
    expect(buyNvdaTick.fees.edelRfqFeeAmount).toBe("2.5");
    expect(buyNvdaTick.fees.integratorFeeAmount).toBe("1");

    const buyCcQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAsset: "USDCx",
      toAsset: "CC",
      fromAmount: "100",
      toAmount: "1404.71",
      rate: "14.0471",
      minReceived: "1390.6629",
      fees: {
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.25",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.015",
        networkFeeAsset: "USDCx",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      },
    };
    const buyCcTick = recalculateQuoteWithLiveRate(buyCcQuote, 14.2, 100, 0);
    expect(buyCcTick.fees.edelRfqFeeAmount).toBe("0.25");
    expect(buyCcTick.fees.integratorFeeAmount).toBe("0");

    const twoHopQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAsset: "CC",
      toAsset: "EDELx",
      fromAmount: "10",
      toAmount: "88.52",
      rate: "8.852",
      minReceived: "87.6348",
      route: ["CC", "USDCx", "EDELx"],
      fees: {
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.0018613269",
        edelRfqFeeBps: 27.5,
        networkFeeAmount: "0.015",
        networkFeeAsset: "USDCx",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      },
    };
    const twoHopTick = recalculateQuoteWithLiveRate(twoHopQuote, 9.1, 100, 0);
    expect(twoHopTick.fees.edelRfqFeeAmount).toBe("0.0018613269");
    expect(twoHopTick.fees.integratorFeeAmount).toBe("0");

    const sellCcQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      toAmount: "6.5186",
      rate: "0.0655",
      minReceived: "6.4534",
      fees: {
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.016375",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.015",
        networkFeeAsset: "USDCx",
        integratorFeeAmount: "0.00655",
        integratorFeeBps: 10,
      },
    };
    const sellCcTick = recalculateQuoteWithLiveRate(sellCcQuote, 0.0696, 100, 0);
    expect(sellCcTick.fees.edelRfqFeeAmount).toBe("0.0174");
    expect(sellCcTick.fees.integratorFeeAmount).toBe("0.00696");

    // Verify resolveQuoteFeeAsset precedence: explicit feeAsset -> networkFeeAsset -> toAsset
    expect(
      resolveQuoteFeeAsset({
        ...buyNvdaQuote,
        fees: { ...buyNvdaQuote.fees, feeAsset: "USDCx", networkFeeAsset: "CC" },
      }),
    ).toBe("USDCx");
    expect(
      resolveQuoteFeeAsset({
        ...buyNvdaQuote,
        fees: { ...buyNvdaQuote.fees, feeAsset: undefined, networkFeeAsset: "USDCx" },
      }),
    ).toBe("USDCx");
    expect(
      resolveQuoteFeeAsset({
        ...buyNvdaQuote,
        fees: { ...buyNvdaQuote.fees, feeAsset: "  ", networkFeeAsset: "" },
      }),
    ).toBe("NVDAe");
  });

  test("re-exports fee summary and USD estimate helpers and renders Total fees, Minimum received, slippage popover, spotPricesUrl, and standalone parity callbacks", async () => {
    expect(typeof summarizeSwapFees).toBe("function");
    expect(typeof formatTotalSwapFees).toBe("function");
    expect(typeof extractSpotUsdPrices).toBe("function");
    expect(typeof estimateSwapUsdAmounts).toBe("function");

    // Verify mixed-currency Total fees never sums CC + USDCx into one number
    const mixedQuote: SwapQuote = {
      ...SAMPLE_QUOTE,
      fromAsset: "CC",
      toAsset: "NVDAe",
      fromAmount: "100",
      toAmount: "0.05",
      rate: "0.0005",
      minReceived: "0.0495",
      route: ["CC", "USDCx", "NVDAe"],
      fees: {
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.015",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0.05",
        networkFeeAsset: "CC",
        integratorFeeAmount: "0.005",
        integratorFeeBps: 10,
      },
    };
    expect(formatTotalSwapFees(mixedQuote.fees, mixedQuote.toAsset)).toBe("0.05 CC + 0.02 USDCx");

    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      CustomEvent: globalThis.CustomEvent,
      KeyboardEvent: globalThis.KeyboardEvent,
      PointerEvent: globalThis.PointerEvent,
      MouseEvent: globalThis.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MouseEvent: win.MouseEvent,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const spotTickerCalls: Array<string | undefined> = [];
    const reversedPairs: Array<[string, string]> = [];
    const recordedOrders: SwapOrder[] = [];
    const viewedReceipts: string[] = [];
    let connectRequests = 0;
    let signingPrompts = 0;
    const slippageChanges: number[] = [];

    const settledOrder: SwapOrder = {
      ...SAMPLE_ORDER,
      orderId: "swap_parity_1",
      swapId: "swap_parity_1",
      status: "settled",
      fromAsset: "CC",
      toAsset: "NVDAe",
      fromAmount: "100",
      toAmount: "0.05",
      minReceived: "0.0495",
      fees: mixedQuote.fees,
      settlementTxId: "tx_parity_999",
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSpotTickers: async (urlOverride?: string) => {
        spotTickerCalls.push(urlOverride);
        return [
          { symbol: "CC/USDCx", bid: "0.0700", ask: "0.0706" },
          { symbol: "NVDAe/USDCx", last: "140.00" },
        ];
      },
      getSwapQuote: async () => mixedQuote,
      createSwapOrder: async () => ({
        ...settledOrder,
        status: "awaiting_lock" as const,
      }),
      submitSwapOrder: async () => settledOrder,
      realtime: () => ({
        connect: () => {},
        subscribe: () => () => {},
        unsubscribe: () => {},
        onMessage: () => () => {},
        subscribeSwapOrder: () => () => {},
        close: () => {},
      }),
    } as unknown as EdelClient;

    const mockAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: "canton::parity-party-123456" };
      },
      async signAllocation() {
        return { contractIds: ["cid_parity_1"], expiresAtEpochMs: Date.now() + 60_000 };
      },
    };

    try {
      // 1. Disconnected with onRequestConnect + connectWalletLabel + spotPricesUrl
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            defaultFrom="CC"
            defaultTo="NVDAe"
            spotPricesUrl="/api/spot-prices/mainnet"
            connectWalletLabel="Open Wallet Modal"
            onRequestConnect={() => {
              connectRequests += 1;
            }}
            onPairReversed={(nextFrom, nextTo) => {
              reversedPairs.push([nextFrom, nextTo]);
            }}
            onSlippageChange={(bps) => {
              slippageChanges.push(bps);
            }}
            initialQuote={mixedQuote}
          />,
        );
      });

      expect(spotTickerCalls).toEqual(["/api/spot-prices/mainnet"]);
      expect(container.querySelector('[data-testid="from-amount-usd"]')?.textContent).toBe(
        "≈ $7.03",
      );
      expect(container.querySelector('[data-testid="to-amount-usd"]')?.textContent).toBe("≈ $7.00");
      expect(container.querySelector('[data-testid="quote-total-fees"]')?.textContent).toBe(
        "0.05 CC + 0.02 USDCx",
      );
      expect(container.querySelector('[data-testid="quote-min-received"]')?.textContent).toBe(
        "0.0495 NVDAe",
      );
      expect(container.querySelector('[data-testid="swap-step-rail"]')).toBeNull();

      // Clicking Connect Wallet calls onRequestConnect and does NOT open internal sheet
      const ctaBtn = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(ctaBtn?.textContent).toBe("Open Wallet Modal");
      await act(async () => {
        ctaBtn?.click();
      });
      expect(connectRequests).toBe(1);
      expect(container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();

      // Slippage popover opens from top-bar pill trigger, selects 2.0% preset, and closes on Escape
      const trigger = container.querySelector(
        '[data-testid="slippage-trigger"]',
      ) as HTMLButtonElement | null;
      expect(trigger?.textContent).toContain("1% slippage");
      await act(async () => {
        trigger?.click();
      });
      expect(container.querySelector('[data-testid="slippage-selector"]')).not.toBeNull();
      const preset200 = container.querySelector(
        '[data-slippage-bps="200"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        preset200?.click();
      });
      expect(slippageChanges).toEqual([200]);
      expect(trigger?.textContent).toContain("2% slippage");
      await act(async () => {
        win.document.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape" }));
      });
      expect(container.querySelector('[data-testid="slippage-selector"]')).toBeNull();

      // Flip pair triggers onPairReversed
      const flipBtn = container.querySelector(
        '[data-testid="flip-pair-btn"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        flipBtn?.click();
      });
      expect(reversedPairs).toEqual([["NVDAe", "CC"]]);

      // 2. Connected flow exercises onSigningPrompt, onOrderRecorded, receipt Total fees, and onViewReceipt
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={mockAdapter}
            connectedPartyId="canton::parity-party-123456"
            defaultFrom="CC"
            defaultTo="NVDAe"
            onSigningPrompt={() => {
              signingPrompts += 1;
            }}
            onOrderRecorded={(order) => {
              recordedOrders.push(order);
            }}
            onViewReceipt={(swapId) => {
              viewedReceipts.push(swapId);
            }}
            initialQuote={mixedQuote}
          />,
        );
      });

      const confirmBtn = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        confirmBtn?.click();
      });

      expect(signingPrompts).toBe(1);
      expect(recordedOrders.map((o) => o.status)).toEqual(["awaiting_lock", "settled"]);
      expect(container.querySelector('[data-testid="swap-step-rail"]')).not.toBeNull();
      expect(container.querySelector('[data-testid="swap-receipt-fees"]')?.textContent).toBe(
        "0.05 CC + 0.02 USDCx",
      );

      const receiptBtn = container.querySelector(
        '[data-testid="swap-view-receipt-btn"]',
      ) as HTMLButtonElement | null;
      expect(receiptBtn).not.toBeNull();
      await act(async () => {
        receiptBtn?.click();
      });
      expect(viewedReceipts).toEqual(["swap_parity_1"]);
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });

  test("rejects unsafe spotPricesUrl on fallback fetch, clears stale spot prices on network change, and updates TestNet USD.e live WS estimates", async () => {
    const win = new Window({ url: "https://swaps.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      CustomEvent: globalThis.CustomEvent,
      KeyboardEvent: globalThis.KeyboardEvent,
      PointerEvent: globalThis.PointerEvent,
      MouseEvent: globalThis.MouseEvent,
      fetch: globalThis.fetch,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };
    const fetchCalls: string[] = [];
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MouseEvent: win.MouseEvent,
      fetch: (async (input: string | URL | Request) => {
        fetchCalls.push(String(input));
        return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
      }) as typeof fetch,
      IS_REACT_ACT_ENVIRONMENT: true,
    });

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);

    const noSpotMethodClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => SAMPLE_QUOTE,
      realtime: () => ({
        connect: () => {},
        subscribe: () => () => {},
        unsubscribe: () => {},
        onMessage: () => () => {},
        close: () => {},
      }),
    } as unknown as EdelClient;

    let wsListener: ((frame: unknown) => void) | null = null;
    const makeNetworkClient = (price: number) =>
      ({
        getSwapPairs: async () => [
          {
            pairId: "CC/USD.e",
            fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 10, chain: "canton" },
            toAsset: { symbol: "USD.e", name: "TestNet USD", decimals: 10, chain: "canton" },
            minFromAmount: "1",
            maxFromAmount: "100000",
            active: true,
          },
        ],
        getMarkets: async () => [],
        getSpotTickers: async () =>
          price > 0 ? [{ symbol: "CC/USDCx", last: String(price) }] : {},
        getSwapQuote: async () => ({
          ...SAMPLE_QUOTE,
          fromAsset: "CC",
          toAsset: "USD.e",
          fromAmount: "100",
          toAmount: "20",
          rate: "0.2",
        }),
        realtime: () => ({
          connect: () => {},
          subscribe: () => () => {},
          unsubscribe: () => {},
          onMessage: (fn: (frame: unknown) => void) => {
            wsListener = fn;
            return () => {
              wsListener = null;
            };
          },
          close: () => {},
        }),
      }) as unknown as EdelClient;

    try {
      // 1. Unsafe spotPricesUrl values are blocked before globalThis.fetch on the fallback path
      for (const unsafeUrl of [
        "http://evil.example/tickers",
        "//evil.example/tickers",
        "/\\evil.example/tickers",
        "https://user:pass@evil.example/tickers",
        "javascript:alert(1)",
      ]) {
        await act(async () => {
          root.render(
            <EdelSwapWidget
              key="unsafe-fallback"
              client={noSpotMethodClient}
              spotPricesUrl={unsafeUrl}
              defaultFrom="CC"
              defaultTo="USDCx"
            />,
          );
        });
      }
      expect(fetchCalls).toEqual([]);

      // 2. Switching network / client clears stale spotTickerUsdPrices and cachedUsdPrices
      const mainnetClient = makeNetworkClient(0.5);
      await act(async () => {
        root.render(
          <EdelSwapWidget
            key="network-switch"
            client={mainnetClient}
            network="mainnet"
            defaultFrom="CC"
            defaultTo="USD.e"
          />,
        );
      });
      expect(container.querySelector('[data-testid="from-amount-usd"]')?.textContent).toBe(
        "≈ $50.00",
      );

      const emptyTestnetClient = makeNetworkClient(0);
      await act(async () => {
        root.render(
          <EdelSwapWidget
            key="network-switch"
            client={emptyTestnetClient}
            network="testnet"
            defaultFrom="CC"
            defaultTo="USD.e"
          />,
        );
      });
      // MainNet $50.00 price must be cleared; falls back to quote.rate 0.2 * $1 USD.e = $20.00
      expect(container.querySelector('[data-testid="from-amount-usd"]')?.textContent).toBe(
        "≈ $20.00",
      );

      // 3. Live WS tick on TestNet CC/USD.e updates USD estimate via isUsdQuoteSymbol(..., true)
      expect(wsListener).not.toBeNull();
      await act(async () => {
        wsListener?.({
          channel: "market.book",
          market_id: "CC-USD.e",
          payload: {
            bids: [["0.35", "500"]],
            asks: [["0.35", "500"]],
          },
        });
      });
      expect(container.querySelector('[data-testid="from-amount-usd"]')?.textContent).toBe(
        "≈ $35.00",
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      await win.happyDOM.close();
      Object.assign(globalThis, prevGlobals);
    }
  });
});
