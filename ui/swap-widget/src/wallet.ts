/**
 * Wallet adapter interface and built-in Supa Wallet connector for @edel-finance/swap-widget.
 */

export const SUPA_WALLET_INSTALL_URL = "https://supanova.app";

export interface SwapWidgetWalletAccount {
  /** Canton Network party identifier (e.g. "canton::alice-8f3a91c4"). */
  partyId: string;
  /** Optional wallet address alias. */
  address?: string;
}

export interface SwapWidgetAllocationInstructions {
  swapId: string;
  quoteId: string;
  fromAsset: string;
  fromAmount: string;
  toAsset: string;
  minReceived: string;
  recipientAddress?: string;
}

export interface SwapWidgetSignedAllocation {
  contractIds: string[];
  expiresAtEpochMs: number;
}

export interface SwapWidgetWalletAdapter {
  /** Display name shown on the connect/sign CTA (e.g. "Supa Wallet"). */
  readonly name: string;
  /** Connect to the wallet and return the active Canton party ID. */
  connect(): Promise<SwapWidgetWalletAccount>;
  /** Optional disconnect hook. */
  disconnect?(): Promise<void>;
  /** Optional allocation signing hook invoked before submitting a swap order. */
  signAllocation?(
    instructions: SwapWidgetAllocationInstructions,
  ): Promise<SwapWidgetSignedAllocation>;
}

export class SupaWalletNotFoundError extends Error {
  readonly installUrl = SUPA_WALLET_INSTALL_URL;

  constructor() {
    super("Supa Wallet not detected. Install Supa Wallet at https://supanova.app to sign swaps.");
    this.name = "SupaWalletNotFoundError";
  }
}

interface InjectedCantonProvider {
  connect?: () => Promise<unknown>;
  disconnect?: () => Promise<void>;
  signAllocation?: (
    instructions: SwapWidgetAllocationInstructions,
  ) => Promise<SwapWidgetSignedAllocation>;
  request?: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

interface WindowWithCantonProvider {
  supa?: InjectedCantonProvider;
  canton?: InjectedCantonProvider;
}

function getInjectedSupaProvider(): InjectedCantonProvider | null {
  if (typeof globalThis === "undefined") return null;
  const win = (globalThis as { window?: WindowWithCantonProvider }).window;
  if (!win) return null;
  return win.supa ?? win.canton ?? null;
}

function parseConnectedAccount(raw: unknown): SwapWidgetWalletAccount {
  if (typeof raw === "string" && raw.trim().length > 0) {
    return { partyId: raw.trim() };
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const partyCandidate =
      typeof record.partyId === "string"
        ? record.partyId
        : typeof record.party === "string"
          ? record.party
          : typeof record.address === "string"
            ? record.address
            : "";
    const partyId = partyCandidate.trim();
    if (partyId.length > 0) {
      return {
        partyId,
        address: typeof record.address === "string" ? record.address.trim() : undefined,
      };
    }
  }
  throw new Error("Supa Wallet returned an invalid account response.");
}

/**
 * Built-in Supa Wallet connector that detects `window.supa` or `window.canton`.
 * Throws `SupaWalletNotFoundError` (with `installUrl: "https://supanova.app"`)
 * when no injected provider is present.
 */
export function createSupaWalletAdapter(): SwapWidgetWalletAdapter {
  return {
    name: "Supa Wallet",
    async connect(): Promise<SwapWidgetWalletAccount> {
      const provider = getInjectedSupaProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      if (typeof provider.connect === "function") {
        const res = await provider.connect();
        return parseConnectedAccount(res);
      }
      if (typeof provider.request === "function") {
        const res = await provider.request({ method: "canton_connect" });
        return parseConnectedAccount(res);
      }
      throw new SupaWalletNotFoundError();
    },
    async disconnect(): Promise<void> {
      const provider = getInjectedSupaProvider();
      if (provider && typeof provider.disconnect === "function") {
        await provider.disconnect();
      }
    },
    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      const provider = getInjectedSupaProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      if (typeof provider.signAllocation === "function") {
        return provider.signAllocation(instructions);
      }
      if (typeof provider.request === "function") {
        const res = await provider.request({
          method: "canton_signAllocation",
          params: [instructions],
        });
        if (res && typeof res === "object") {
          const record = res as Partial<SwapWidgetSignedAllocation>;
          if (Array.isArray(record.contractIds) && typeof record.expiresAtEpochMs === "number") {
            return {
              contractIds: record.contractIds.map(String),
              expiresAtEpochMs: record.expiresAtEpochMs,
            };
          }
        }
      }
      return {
        contractIds: [],
        expiresAtEpochMs: Date.now() + 60_000,
      };
    },
  };
}

/**
 * Truncate a Canton party ID for compact header pill display.
 */
export function formatPartyId(partyId: string): string {
  const trimmed = partyId.trim();
  if (trimmed.length <= 16) return trimmed;
  return `${trimmed.slice(0, 8)}...${trimmed.slice(-6)}`;
}
