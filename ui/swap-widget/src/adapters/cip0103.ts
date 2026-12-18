import type { PrepareExecuteParams } from "@canton-network/core-wallet-dapp-remote-rpc-client";
import {
  type CantonSwapInstrument,
  cantonSwapBalances,
  prepareCantonSwapTransfer,
  readCantonHoldings,
  type SwapInstrumentId,
} from "@edel-finance/sdk";
import {
  AMULET_PREAPPROVAL_PROPOSAL,
  amountProblem,
  INSTRUMENTS,
  isPartyId,
  REGISTRY_PREAPPROVAL,
  sameAmount,
  templateRef,
} from "@edel-finance/supanova-core/lite";
import type {
  SwapWidgetSubmitTransactionOptions,
  SwapWidgetTransactionPayload,
  SwapWidgetWalletAdapter,
} from "../wallet.js";
import { type RemoteWalletOptions, remoteSession } from "./remoteSession.js";

export interface Cip0103WalletOptions extends RemoteWalletOptions {
  icon: string;
  instruments: readonly CantonSwapInstrument[];
}

export interface Cip0103WalletAdapter extends SwapWidgetWalletAdapter {
  signMessage(message: string): Promise<{ signature: string; publicKey: string }>;
}

function match(
  instruments: readonly CantonSwapInstrument[],
  symbol: string,
  expected?: SwapInstrumentId,
) {
  const item = instruments.find((i) => i.symbol === symbol);
  if (
    !item ||
    (expected &&
      (expected.id !== item.instrumentId.id || expected.admin !== item.instrumentId.admin))
  ) {
    throw Error("Unknown or mismatched swap instrument.");
  }
  return item;
}

function params(payload: SwapWidgetTransactionPayload, partyId: string): PrepareExecuteParams {
  if (
    payload.actAs?.some((p) => p !== partyId) ||
    payload.readAs?.some((p) => p !== partyId) ||
    !payload.commands.length
  ) {
    throw Error("Unexpected wallet transaction authority.");
  }
  return {
    commands: payload.commands.map((command) => {
      const { CreateCommand, ExerciseCommand } = command;
      if (CreateCommand && typeof CreateCommand === "object") return { CreateCommand };
      if (ExerciseCommand && typeof ExerciseCommand === "object") return { ExerciseCommand };
      throw Error("Unsupported Canton transaction.");
    }),
    actAs: [partyId],
    readAs: payload.readAs ? [...payload.readAs] : undefined,
    disclosedContracts: [
      ...payload.disclosedContracts,
    ] as PrepareExecuteParams["disclosedContracts"],
    commandId: payload.commandId,
    synchronizerId: payload.synchronizerId,
  };
}

function checkApproval(
  payload: SwapWidgetTransactionPayload,
  partyId: string,
  instrument: SwapInstrumentId,
) {
  const create = payload.commands[0]?.CreateCommand as
    | { templateId?: string; createArguments?: Record<string, unknown> }
    | undefined;
  const args = create?.createArguments;
  const allowances = args?.instrumentAllowances;
  const valid =
    instrument.id === "Amulet"
      ? create?.templateId === templateRef(AMULET_PREAPPROVAL_PROPOSAL) &&
        args?.expectedDso === instrument.admin
      : create?.templateId === templateRef(REGISTRY_PREAPPROVAL) &&
        args?.instrumentAdmin === instrument.admin &&
        Array.isArray(allowances) &&
        allowances.length === 1 &&
        allowances[0]?.id === instrument.id;
  if (
    payload.packageIdSelectionPreference?.length ||
    payload.commands.length !== 1 ||
    Object.keys(payload.commands[0]).length !== 1 ||
    args?.receiver !== partyId ||
    !valid
  )
    throw Error("Approval does not match this account and asset.");
}

/** Remote CIP-0103 wallet with a trusted instrument catalogue supplied by the integrator. */
export function createCip0103WalletAdapter(options: Cip0103WalletOptions): Cip0103WalletAdapter {
  const session = remoteSession(options);
  const { instruments } = options;
  if (new Set(instruments.map((i) => i.symbol.toLowerCase())).size !== instruments.length)
    throw Error("Duplicate instrument symbol.");
  const holdings = (active: ReturnType<typeof session.active>) =>
    readCantonHoldings(
      (params) => active.rpc.request({ method: "ledgerApi", params }),
      active.account.partyId,
    );
  function approvalParams(
    payload: SwapWidgetTransactionPayload,
    details?: SwapWidgetSubmitTransactionOptions,
  ) {
    const partyId = session.active().account.partyId;
    const requested = details?.preapproval;
    if (!requested) throw Error("Missing preapproval instrument.");
    const instrument = match(instruments, requested.asset, requested.instrumentId);
    const snapshot = structuredClone(payload);
    checkApproval(snapshot, partyId, instrument.instrumentId);
    return params(snapshot, partyId);
  }
  return {
    name: options.name,
    icon: options.icon,
    subtitle: "Canton Wallet",
    connect: session.connect,
    restoreSession: session.restoreSession,
    disconnect: session.disconnect,
    sessionProvider: session.sessionProvider,
    dispose: session.dispose,
    signMessage: session.signMessage,
    async getBalances() {
      const active = session.active();
      await session.verify(active);
      const rows = await holdings(active);
      if (session.active() !== active) throw Error("Wallet account changed.");
      return cantonSwapBalances(rows, instruments);
    },
    async submitTransaction(payload, details) {
      const command = approvalParams(payload, details);
      const updateId = await session.execute(async () => command);
      return { updateId };
    },
    async submitPreparedTransaction(prepare, details) {
      await session.execute(async () => {
        const payload = await prepare();
        if (payload) return approvalParams(payload, details);
      });
    },
    async signAllocation(order) {
      const expiresAtEpochMs = order.expiresAtEpochMs;
      const receiver = order.receiverPartyId;
      const amount = order.amountDecimal ?? order.fromAmount;
      let submitted = false;
      try {
        if (
          !receiver ||
          !isPartyId(receiver) ||
          !order.swapId ||
          !expiresAtEpochMs ||
          expiresAtEpochMs <= Date.now() ||
          amountProblem(amount) ||
          amountProblem(order.fromAmount) ||
          !sameAmount(amount, order.fromAmount)
        ) {
          throw Error("Invalid or expired swap transfer.");
        }
        const instrument = match(instruments, order.fromAsset, order.instrumentId);
        const updateId = await session.execute(
          async (active) => {
            const sender = active.account.partyId;
            if (order.senderPartyId && sender !== order.senderPartyId)
              throw Error("Swap sender changed.");
            const transfer = await prepareCantonSwapTransfer({
              sender,
              receiver,
              amount,
              expiresAtEpochMs,
              instrument,
              memo: order.memo || `edel-swap:${order.swapId}`,
              synchronizerId: order.synchronizerId,
              holdings: await holdings(active),
            });
            return params({ ...transfer, commandId: `edel-swap-${order.swapId}` }, sender);
          },
          () => {
            if (Date.now() >= expiresAtEpochMs) throw Error("Swap order expired.");
            submitted = true;
          },
        );
        if (!updateId) throw Error("Missing transfer confirmation.");
        return { contractIds: [updateId], expiresAtEpochMs };
      } catch (error) {
        // A local preparation failure cannot have moved funds. After submission, preserve uncertainty.
        if (submitted) throw error;
        throw Object.assign(
          Error(error instanceof Error ? error.message : "Unable to prepare wallet transfer."),
          { code: "signing_unavailable" },
        );
      }
    },
  };
}

export const COVE_RPC_URL = "https://walletapi.cove.qasara.ai/api/v0/dapp";
export function createCoveWalletAdapter(options: {
  network: "mainnet";
  storageScope?: string;
}): Cip0103WalletAdapter {
  if (options.network !== "mainnet") throw Error("Cove is available on Canton mainnet only.");
  return createCip0103WalletAdapter({
    name: "Cove",
    icon: "https://cove.qasara.ai/icon.svg",
    networkId: "canton:mainnet",
    rpcUrl: COVE_RPC_URL,
    popupOrigin: "https://cove.qasara.ai",
    storageScope: options.storageScope,
    instruments: INSTRUMENTS["canton:mainnet"].map(({ symbol, instrumentId, registry }) => ({
      symbol,
      instrumentId,
      registry:
        registry.kind === "utilities"
          ? registry.url
          : "https://scan.sv-1.global.canton.network.sync.global",
    })),
  });
}
