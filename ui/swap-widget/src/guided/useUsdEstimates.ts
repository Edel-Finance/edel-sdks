import {
  type EdelClient,
  type EdelNetwork,
  estimateSwapUsdAmounts,
  extractSpotUsdPrices,
  type MarketSummary,
  type SwapQuote,
  type SwapQuoteRequest,
} from "@edel-finance/sdk";
import { useEffect, useState } from "react";
import { extractLiveMidPriceFromFrame, resolveSpotMarketForPair } from "../widget.js";

export function useUsdEstimates(
  client: EdelClient,
  network: EdelNetwork,
  spotPricesUrl: string | undefined,
  request: SwapQuoteRequest,
  quote: SwapQuote | undefined,
  paused: boolean,
  markets: MarketSummary[],
) {
  const [bootstrap, setBootstrap] = useState<Record<string, number>>({});
  const [live, setLive] = useState<Record<string, number>>({});
  const testnet = network === "testnet";
  useEffect(() => {
    setBootstrap({});
    if (paused) return;
    const controller = new AbortController();
    const { signal } = controller;
    void client
      .getSpotTickers(spotPricesUrl, { signal })
      .then((tickers) => {
        if (!signal.aborted) setBootstrap(extractSpotUsdPrices(tickers, { testnet }));
      })
      .catch(() => {
        /* Quote conversion still works if the price service is unavailable. */
      });
    return () => controller.abort();
  }, [client, spotPricesUrl, testnet, paused]);

  const { fromAsset, toAsset } = request;
  useEffect(() => {
    setLive({});
    if (paused || !client.realtime) return;
    const usd = testnet ? "USD.E" : "USDCx";
    const assets = [fromAsset, toAsset].filter(
      (symbol) => symbol.toUpperCase() !== "USDCX" && symbol.toUpperCase() !== usd.toUpperCase(),
    );
    if (!assets.length) return;
    const rt = client.realtime();
    const cleanups = assets.flatMap((asset) => {
      const { marketId, inverted } = resolveSpotMarketForPair(asset, usd, markets);
      return [
        rt.subscribe({ channel: "market.ticker", marketId }),
        rt.subscribe({ channel: "market.book", marketId }),
        rt.onMessage((frame) => {
          if (assets.length > 1 && !hasMarketId(frame)) return;
          const price = extractLiveMidPriceFromFrame(frame, asset, usd, marketId, inverted);
          if (price !== null) setLive((prev) => ({ ...prev, [asset.toUpperCase()]: price }));
        }),
      ];
    });
    rt.connect();
    return () => {
      for (const off of cleanups) off();
      rt.close();
    };
  }, [client, fromAsset, toAsset, markets, testnet, paused]);
  const { sendUsd, receiveUsd } = estimateSwapUsdAmounts(
    { ...bootstrap, ...live },
    request,
    quote,
    { testnet },
  );
  return { sendUsd: sendUsd ?? "—", receiveUsd: receiveUsd ?? "—" };
}

function hasMarketId(frame: unknown) {
  if (!frame || typeof frame !== "object") return false;
  const record = frame as Record<string, unknown>;
  const payload = (record.payload ?? record.data ?? record) as Record<string, unknown>;
  return [
    record.market_id,
    record.marketId,
    payload.market_id,
    payload.marketId,
    payload.symbol,
  ].some((key) => typeof key === "string" && key.trim().length > 0);
}
