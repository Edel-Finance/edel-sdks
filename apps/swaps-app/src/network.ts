import type { EdelNetwork } from "@edel-finance/sdk";

/**
 * Resolve the target Edel network from URL query parameters.
 * Supports `?network=testnet`; defaults to `"mainnet"`.
 */
export function resolveNetworkFromSearch(search: string): EdelNetwork {
  const params = new URLSearchParams(search);
  const raw = params.get("network")?.trim().toLowerCase();
  if (raw === "testnet") {
    return "testnet";
  }
  return "mainnet";
}

/**
 * Build a relative URL (`pathname + search + hash`) reflecting the target network.
 * Sets `?network=testnet` for Testnet and removes `network` for Mainnet.
 */
export function buildNetworkUrl(currentHref: string, network: EdelNetwork): string {
  const url = new URL(currentHref, "https://swaps.edel.finance");
  if (network === "testnet") {
    url.searchParams.set("network", "testnet");
  } else {
    url.searchParams.delete("network");
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Sync the active network into the browser address bar without triggering a page reload.
 */
export function syncNetworkToUrl(network: EdelNetwork): void {
  if (typeof window === "undefined") return;
  const nextUrl = buildNetworkUrl(window.location.href, network);
  window.history.replaceState(null, "", nextUrl);
}
