import {
  atomsToDecimal,
  decimalToAtoms,
  type SwapInstrumentId,
  type SwapTransactionPayload,
} from "./swap.js";

const holdingInterface = "#splice-api-token-holding-v1:Splice.Api.Token.HoldingV1:Holding";
const factoryInterface =
  "#splice-api-token-transfer-instruction-v1:Splice.Api.Token.TransferInstructionV1:TransferFactory";

export interface CantonSwapInstrument {
  symbol: string;
  instrumentId: SwapInstrumentId;
  registry: string;
}
export interface CantonHolding {
  contractId: string;
  owner: string;
  instrumentId: SwapInstrumentId;
  amount: string;
  synchronizerId?: string;
}
export type CantonLedgerRead = (params: {
  requestMethod: "get" | "post";
  resource: string;
  body?: Record<string, unknown>;
}) => Promise<unknown>;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Invalid Canton response.");
  return value as Record<string, unknown>;
}
function required(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw Error("Missing Canton transaction data.");
  return value;
}
function atoms(amount: string) {
  if (!/^\d{1,28}(?:\.\d{1,10})?$/.test(amount)) throw Error("Invalid Canton amount.");
  return BigInt(decimalToAtoms(amount));
}
function sameInstrument(a: SwapInstrumentId, b: SwapInstrumentId) {
  return a.admin === b.admin && a.id === b.id;
}

/** A single party-scoped snapshot at a known ledger offset. Never count locked contracts. */
export async function readCantonHoldings(
  read: CantonLedgerRead,
  partyId: string,
): Promise<CantonHolding[]> {
  const end = record(await read({ requestMethod: "get", resource: "/v2/state/ledger-end" }));
  const offset = end.offset;
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0)
    throw Error("Invalid ledger offset.");
  const filter = {
    identifierFilter: {
      InterfaceFilter: {
        value: {
          interfaceId: holdingInterface,
          includeInterfaceView: true,
          includeCreatedEventBlob: false,
        },
      },
    },
  };
  const result = await read({
    requestMethod: "post",
    resource: "/v2/state/active-contracts",
    body: {
      activeAtOffset: offset,
      eventFormat: { filtersByParty: { [partyId]: { cumulative: [filter] } }, verbose: true },
    },
  });
  const rows = Array.isArray(result) ? result : record(result).result;
  if (!Array.isArray(rows)) throw Error("Could not read Canton holdings.");
  const holdings = new Map<string, CantonHolding>();
  for (const row of rows) {
    const entry = record(record(row).contractEntry);
    if (entry.JsEmpty || entry.JsIncompleteAssigned || entry.JsIncompleteUnassigned) continue;
    const active = record(entry.JsActiveContract);
    const event = record(active.createdEvent);
    const views = event.interfaceViews;
    if (!Array.isArray(views)) throw Error("Missing Canton holding views.");
    const view = views.find(
      (v) =>
        typeof v?.interfaceId === "string" &&
        v.interfaceId.endsWith(":Splice.Api.Token.HoldingV1:Holding"),
    );
    const holding = record(view?.viewValue);
    if (required(holding.owner) !== partyId || holding.lock != null) continue;
    const id = record(holding.instrumentId);
    const contractId = required(event.contractId);
    const amount = required(holding.amount);
    if (atoms(amount) === 0n) continue;
    holdings.set(contractId, {
      owner: partyId,
      contractId,
      amount,
      instrumentId: { admin: required(id.admin), id: required(id.id) },
      ...(active.synchronizerId ? { synchronizerId: required(active.synchronizerId) } : {}),
    });
  }
  return [...holdings.values()];
}

export function cantonSwapBalances(
  holdings: readonly CantonHolding[],
  instruments: readonly CantonSwapInstrument[],
) {
  const totals = new Map<string, bigint>();
  for (const holding of holdings) {
    const asset = instruments.find((i) => sameInstrument(holding.instrumentId, i.instrumentId));
    if (asset) totals.set(asset.symbol, (totals.get(asset.symbol) ?? 0n) + atoms(holding.amount));
  }
  return Object.fromEntries(
    [...totals].map(([symbol, n]) => [symbol, atomsToDecimal(n.toString())]),
  );
}

export interface CantonSwapFunding {
  sender: string;
  receiver: string;
  amount: string;
  memo: string;
  expiresAtEpochMs: number;
  synchronizerId?: string;
  instrument: CantonSwapInstrument;
  holdings: readonly CantonHolding[];
}

/** Construct unsigned CIP-0056 funding. The registry supplies context, never transfer terms. */
export async function prepareCantonSwapTransfer(
  input: CantonSwapFunding,
): Promise<SwapTransactionPayload> {
  const { sender, receiver, amount, memo, expiresAtEpochMs, synchronizerId, instrument } = input;
  const { instrumentId } = instrument;
  const requestedAt = Date.now();
  const target = atoms(amount);
  if (
    !target ||
    !sender ||
    !receiver ||
    sender === receiver ||
    !memo ||
    !(expiresAtEpochMs > requestedAt)
  ) {
    throw Error("Invalid or expired swap transfer.");
  }
  const eligible = input.holdings
    .filter(
      (h) =>
        h.owner === sender &&
        sameInstrument(h.instrumentId, instrumentId) &&
        (!synchronizerId || !h.synchronizerId || h.synchronizerId === synchronizerId),
    )
    .sort((a, b) => Number(atoms(b.amount) - atoms(a.amount)));
  const inputHoldingCids = new Set<string>();
  let total = 0n;
  for (const h of eligible) {
    if (inputHoldingCids.has(h.contractId)) continue;
    inputHoldingCids.add(required(h.contractId));
    total += atoms(h.amount);
    if (total >= target) break;
  }
  if (total < target) throw Error("Insufficient unlocked holdings for this swap.");
  const transfer = {
    sender,
    receiver,
    instrumentId,
    amount,
    requestedAt: new Date(requestedAt).toISOString(),
    executeBefore: new Date(expiresAtEpochMs).toISOString(),
    inputHoldingCids: [...inputHoldingCids],
    meta: { values: { "splice.lfdecentralizedtrust.org/reason": memo } },
  };
  const choiceArguments = {
    expectedAdmin: instrumentId.admin,
    transfer,
    extraArgs: { context: { values: {} }, meta: { values: {} } },
  };
  const url = new URL(
    `${instrument.registry.replace(/\/$/, "")}/registry/transfer-instruction/v1/transfer-factory`,
  );
  if (url.protocol !== "https:") throw Error("An HTTPS registry is required.");
  const response = await fetch(url, {
    method: "POST",
    credentials: "omit",
    redirect: "error",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ choiceArguments, excludeDebugFields: true }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw Error("The instrument registry could not prepare this transfer.");
  const factory = record(await response.json());
  const context = record(factory.choiceContext);
  const data = record(context.choiceContextData);
  record(data.values);
  const disclosedContracts = context.disclosedContracts;
  if (!Array.isArray(disclosedContracts) || !disclosedContracts.length)
    throw Error("Missing transfer disclosures.");
  const disclosures = disclosedContracts.map((raw) => {
    const d = record(raw);
    if (synchronizerId && d.synchronizerId && d.synchronizerId !== synchronizerId)
      throw Error("Wrong transfer synchronizer.");
    return {
      createdEventBlob: required(d.createdEventBlob),
      contractId: required(d.contractId),
      templateId: required(d.templateId),
      ...(d.synchronizerId ? { synchronizerId: required(d.synchronizerId) } : {}),
    };
  });
  if (Date.now() >= expiresAtEpochMs) throw Error("Swap order expired.");
  return {
    actAs: [sender],
    synchronizerId,
    disclosedContracts: disclosures,
    commands: [
      {
        ExerciseCommand: {
          templateId: factoryInterface,
          contractId: required(factory.factoryId),
          choice: "TransferFactory_Transfer",
          choiceArgument: {
            ...choiceArguments,
            extraArgs: { ...choiceArguments.extraArgs, context: data },
          },
        },
      },
    ],
  };
}
