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
