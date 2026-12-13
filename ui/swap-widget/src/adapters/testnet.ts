import type {
  SwapWidgetAllocationInstructions,
  SwapWidgetSignedAllocation,
  SwapWidgetTransactionPayload,
  SwapWidgetWalletAccount,
  SwapWidgetWalletAdapter,
} from "../wallet.js";

export const TESTNET_API_BASE_URL = "https://testnet.edel-api.xyz";
export const TESTNET_INTEGRATOR_ID = "edel-testnet";
export const TESTNET_WALLET_PARTY_ID_STORAGE_KEY = "edel_testnet_wallet_party_id";

/**
 * Bundled Edel Test Wallet icon SVG as an offline data URI.
 */
export const EDEL_TEST_WALLET_LOGO_DATA_URI =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%20fill%3D%22none%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2214%22%20fill%3D%22%230d1512%22%2F%3E%3Crect%20x%3D%221%22%20y%3D%221%22%20width%3D%2262%22%20height%3D%2262%22%20rx%3D%2213%22%20stroke%3D%22%23f0be6d%22%20stroke-opacity%3D%220.4%22%20stroke-width%3D%222%22%2F%3E%3Cg%20transform%3D%22translate(13%2015)%20scale(0.49)%22%20fill%3D%22%238bfbd5%22%3E%3Cpath%20d%3D%22M21.1645%207.51419C21.9479%208.67468%2022.9488%209.80616%2024.1093%2010.8796C25.2843%2011.9386%2026.6334%2012.925%2028.1275%2013.7954L38.9201%2020.091C39.6164%2020.3957%2040.2546%2020.5262%2040.9509%2020.3811C41.7052%2019.8154%2042.1%2018.8%2041.4876%2017.9151L34.8438%209.51604C31.2463%205.94753%2026.6624%202.5821%2019.0756%200.681793C18.9741%202.88673%2019.801%205.19321%2021.15%207.5287Z%22%2F%3E%3Cpath%20d%3D%22M52.0916%2022.4555C52.7298%2022.9052%2053.4696%2022.9342%2053.8468%2022.8762L61.6076%2020.8018C64.7264%2019.1626%2066.5252%2016.508%2066.3656%2013.2151C63.2903%2012.3737%2058.5903%2012.3737%2056.1388%2014.6077L51.3082%2019.8734C50.9%2020.7%2051.2%2021.9%2052.048%2022.4265Z%22%2F%3E%3Cpath%20d%3D%22M71.6314%2030.4194C69.354%2029.0413%2067.004%2027.6922%2064.4654%2027.5037L54.9493%2025.995C53.5277%2026.2271%2053.1%2027.5%2054.6012%2029.462L64.5524%2035.5546C68.1645%2037.832%2073.4592%2038.6%2077.9126%2036.3959C75.9397%2034.0604%2073.8364%2032.0731%2071.6169%2030.4484Z%22%2F%3E%3Cpath%20d%3D%22M38.891%2027.0975C40.2%2026.2%2040.3%2024.1%2037.9916%2023.0938L24.5009%2020.7293C16.6095%2020.3957%208.29752%2022.296%200%2026.7784C4.33734%2029.3314%2010.4589%2031.6669%2017.3494%2032.1746C21.3531%2032.1746%2025.1247%2031.2463%2026.0095%2030.9851L38.891%2027.1265Z%22%2F%3E%3Cpath%20d%3D%22M44.8675%2030.724C43.7651%2029.7521%2042.1984%2029.6%2041.386%2030.3324L32.2037%2039.7759C26.2561%2046.9564%2024.1237%2056.661%2024.878%2068.0919C32.1456%2063.5805%2039.0215%2056.1533%2043.0688%2045.8975L45.4623%2032.6969C45.55%2031.8%2045.3%2031.1%2044.882%2030.724Z%22%2F%3E%3Cpath%20d%3D%22M66.5687%2052.0336C65.1471%2048.32%2063.3049%2044.9546%2061.0854%2041.9518L52.7734%2031.841C51.4%2030.6%2049.1%2030.9%2049.2919%2033.1756L52.991%2046.3617C55.312%2054.1225%2061.7237%2062.0%2068.382%2064.9295C68.353%2060.3456%2067.7292%2056.0373%2066.5832%2052.0336Z%22%2F%3E%3Cpath%20d%3D%22M49.9301%207.96388C49.5385%205.20771%2047.6091%202.53858%2045.3897%200C42.7641%201.81327%2041.4585%204.78703%2041.9372%208.7182L44.5773%2017.2768C45.3462%2018.8%2047.6%2019.2%2048.2764%2018.0457L49.8141%2010.7055C50.0172%209.82%2050.0172%208.89%2049.9011%207.96388Z%22%2F%3E%3C%2Fg%3E%3Ccircle%20cx%3D%2252%22%20cy%3D%2212%22%20r%3D%225%22%20fill%3D%22%23f0be6d%22%2F%3E%3C%2Fsvg%3E";

interface TestWalletSession {
  partyId: string;
  balances: Record<string, string>;
}

export interface CreateEdelTestWalletAdapterOptions {
  baseUrl?: string;
  integratorId?: string;
  fetchImpl?: typeof fetch;
}

function normalizeBalances(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") {
    return {};
  }
  const normalized: Record<string, string> = {};
  for (const [asset, amount] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof amount === "string") {
      normalized[asset] = amount;
    } else if (typeof amount === "number" && Number.isFinite(amount)) {
      normalized[asset] = String(amount);
    }
  }
  return normalized;
}

function readStoredPartyId(): string | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }
    const stored = window.localStorage.getItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY);
    if (typeof stored === "string") {
      const trimmed = stored.trim();
      if (trimmed.length > 0 && !trimmed.startsWith("EdelOperator")) {
        return trimmed;
      }
      if (trimmed.length > 0) {
        window.localStorage.removeItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage access errors in SSR or private browsing mode
  }
  return null;
}

function writeStoredPartyId(partyId: string): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY, partyId);
  } catch {
    // Ignore storage access errors in SSR or private browsing mode
  }
}

function clearStoredPartyId(): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(TESTNET_WALLET_PARTY_ID_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in SSR or private browsing mode
  }
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown; message?: unknown };
    if (typeof body.error === "string" && body.error.trim().length > 0) {
      return body.error;
    }
    if (typeof body.message === "string" && body.message.trim().length > 0) {
      return body.message;
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return `${fallback} (HTTP ${response.status})`;
}

export interface EdelTestWalletAdapter extends SwapWidgetWalletAdapter {
  signMessage(message: string): Promise<{ signature: string; publicKey: string }>;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Creates a TestNet-only wallet adapter backed by the Edel TestNet Validator Faucet.
 * Never attach this adapter on MainNet.
 */
export function createEdelTestWalletAdapter(
  options?: CreateEdelTestWalletAdapterOptions,
): EdelTestWalletAdapter {
  const baseUrl = (options?.baseUrl ?? TESTNET_API_BASE_URL).replace(/\/+$/u, "");
  const integratorId = options?.integratorId ?? TESTNET_INTEGRATOR_ID;
  let session: TestWalletSession | null = null;
  let localKeyPairPromise: Promise<CryptoKeyPair> | null = null;

  const getLocalKeyPair = (): Promise<CryptoKeyPair> => {
    if (!localKeyPairPromise) {
      if (typeof globalThis.crypto?.subtle?.generateKey !== "function") {
        return Promise.reject(new Error("WebCrypto Ed25519 is unavailable in this environment."));
      }
      localKeyPairPromise = globalThis.crypto.subtle.generateKey({ name: "Ed25519" }, true, [
        "sign",
        "verify",
      ]) as Promise<CryptoKeyPair>;
    }
    return localKeyPairPromise;
  };

  const getFetch = (): typeof fetch => options?.fetchImpl ?? globalThis.fetch;

  const fetchSession = async (restorePartyId?: string): Promise<TestWalletSession> => {
    const storedPartyId = restorePartyId ?? session?.partyId ?? readStoredPartyId();
    const response = await getFetch()(`${baseUrl}/v2/test-wallet/session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        integratorId,
        ...(storedPartyId ? { partyId: storedPartyId } : {}),
      }),
    });

    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, "Failed to connect Edel Test Wallet"));
    }

    const data = (await response.json()) as {
      partyId?: unknown;
      balances?: unknown;
    };

    if (typeof data.partyId !== "string" || data.partyId.trim().length === 0) {
      throw new Error("Edel Test Wallet session response is missing a valid partyId.");
    }

    if (restorePartyId && data.partyId !== restorePartyId) {
      throw new Error("Edel Test Wallet account changed during restoration.");
    }

    const nextSession: TestWalletSession = {
      partyId: data.partyId,
      balances: normalizeBalances(data.balances),
    };
    session = nextSession;
    writeStoredPartyId(nextSession.partyId);
    return nextSession;
  };

  return {
    name: "Edel Test Wallet",
    subtitle: "TestNet Validator Faucet",
    icon: EDEL_TEST_WALLET_LOGO_DATA_URI,

    async connect(): Promise<SwapWidgetWalletAccount> {
      const nextSession = await fetchSession();
      return { partyId: nextSession.partyId };
    },

    async restoreSession() {
      const partyId = readStoredPartyId();
      if (!partyId) return null;
      await fetchSession(partyId);
      return { partyId };
    },

    async getBalances(): Promise<Record<string, string>> {
      try {
        const nextSession = await fetchSession();
        return { ...nextSession.balances };
      } catch (err) {
        if (session) {
          return { ...session.balances };
        }
        throw err;
      }
    },

    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      const activeSession = session ?? (await fetchSession());
      const response = await getFetch()(`${baseUrl}/v2/test-wallet/transfer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          partyId: activeSession.partyId,
          receiverPartyId: instructions.receiverPartyId,
          asset: instructions.fromAsset,
          amountDecimal: instructions.amountDecimal ?? instructions.fromAmount,
          executeBeforeIso: new Date(
            instructions.expiresAtEpochMs ?? Date.now() + 300_000,
          ).toISOString(),
          memo: instructions.memo ?? `edel-swap:${instructions.swapId}`,
          integratorId,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await parseErrorMessage(response, "Failed to sign allocation with Edel Test Wallet"),
        );
      }

      const data = (await response.json()) as {
        contractIds?: unknown;
        expiresAtEpochMs?: unknown;
      };

      if (
        !Array.isArray(data.contractIds) ||
        !data.contractIds.every((id) => typeof id === "string") ||
        typeof data.expiresAtEpochMs !== "number"
      ) {
        throw new Error("Edel Test Wallet transfer response is invalid.");
      }

      return {
        contractIds: data.contractIds,
        expiresAtEpochMs: data.expiresAtEpochMs,
      };
    },

    async submitTransaction(payload: SwapWidgetTransactionPayload): Promise<unknown> {
      const activeSession = session ?? (await fetchSession());
      const response = await getFetch()(`${baseUrl}/v2/test-wallet/submit-transaction`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          partyId: activeSession.partyId,
          commands: payload.commands,
          disclosedContracts: payload.disclosedContracts ?? [],
          ...(payload.synchronizerId ? { synchronizerId: payload.synchronizerId } : {}),
          integratorId,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await parseErrorMessage(response, "Failed to submit transaction with Edel Test Wallet"),
        );
      }

      return response.json();
    },

    async signMessage(message: string): Promise<{ signature: string; publicKey: string }> {
      const keyPair = await getLocalKeyPair();
      const encoded = new TextEncoder().encode(message);
      const rawSig = await globalThis.crypto.subtle.sign("Ed25519", keyPair.privateKey, encoded);
      const rawPub = await globalThis.crypto.subtle.exportKey("raw", keyPair.publicKey);
      return {
        signature: bytesToHex(new Uint8Array(rawSig)),
        publicKey: bytesToHex(new Uint8Array(rawPub)),
      };
    },

    async disconnect(): Promise<void> {
      session = null;
      localKeyPairPromise = null;
      clearStoredPartyId();
    },
  };
}
