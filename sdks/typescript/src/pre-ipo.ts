import type { PreIpoAllocations, PreIpoCampaign } from "./generated/rest/types.gen.js";

export type {
  PreIpoAllocations,
  PreIpoCampaign,
  PreIpoCampaigns,
  PreIpoDepositReceipt,
  PreIpoDepositRequest,
  ReferralAccruals,
  ReferralSummary,
} from "./generated/rest/types.gen.js";

export type PreIpoAllocation = PreIpoAllocations[number];
export type PreIpoCampaignUpdate = Pick<
  PreIpoCampaign,
  | "preIpoCampaignId"
  | "totalCommittedAtoms"
  | "participantCount"
  | "oversubscriptionRatioBps"
  | "status"
>;

const campaignId = /^pic_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const statuses = new Set<PreIpoCampaign["status"]>([
  "scheduled",
  "open",
  "closing",
  "settling",
  "settled_launched",
  "cancelled_refunding",
  "cancelled_refunded",
]);

export function requireCampaignId(id: string): void {
  if (typeof id !== "string" || !campaignId.test(id)) {
    throw new TypeError("Invalid preIpoCampaignId");
  }
}

export function requireAccountId(id: string): void {
  if (typeof id !== "string" || !/^[\x21-\x7e]{1,128}$/.test(id)) {
    throw new TypeError("Invalid accountId");
  }
}

export function validateDeposit(amountAtoms: string, idempotencyKey: string): void {
  if (typeof amountAtoms !== "string" || !/^[1-9][0-9]{0,37}$/.test(amountAtoms)) {
    throw new TypeError("amountAtoms must be a positive integer string of at most 38 digits");
  }
  if (typeof idempotencyKey !== "string" || !/^[\x21-\x7e]{1,128}$/.test(idempotencyKey)) {
    throw new TypeError("idempotencyKey must contain 1 to 128 visible ASCII characters");
  }
}

function isAtoms(value: unknown): value is string {
  return typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value);
}

function isPreIpoData(frame: unknown): frame is Record<string, unknown> & {
  sequence: number;
  payload: Record<string, unknown>;
} {
  if (!frame || typeof frame !== "object") return false;
  const { type, version, payload, sequence } = frame as Record<string, unknown>;
  if (
    version !== "realtime-stream/v1" ||
    type !== "data" ||
    typeof sequence !== "number" ||
    !Number.isSafeInteger(sequence) ||
    sequence < 1 ||
    !payload ||
    typeof payload !== "object"
  ) {
    return false;
  }
  const { preIpoCampaignId, status } = payload as Record<string, unknown>;
  return (
    typeof preIpoCampaignId === "string" &&
    campaignId.test(preIpoCampaignId) &&
    statuses.has(status as PreIpoCampaign["status"])
  );
}

export function campaignUpdate(frame: unknown, id: string) {
  if (
    !isPreIpoData(frame) ||
    frame.channel !== "pre_ipo.campaign" ||
    frame.visibility !== "public" ||
    frame.marketId !== id ||
    frame.payload.preIpoCampaignId !== id
  )
    return;
  const p = frame.payload;
  if (
    !isAtoms(p.totalCommittedAtoms) ||
    !isAtoms(p.oversubscriptionRatioBps) ||
    typeof p.participantCount !== "number" ||
    !Number.isSafeInteger(p.participantCount) ||
    p.participantCount < 0
  )
    return;
  return { payload: p as PreIpoCampaignUpdate, sequence: frame.sequence };
}

export function allocationUpdate(frame: unknown, accountId: string) {
  if (
    !isPreIpoData(frame) ||
    frame.channel !== "pre_ipo.allocation" ||
    frame.visibility !== "private" ||
    frame.accountId !== accountId
  )
    return;
  const p = frame.payload;
  if (
    typeof p.final !== "boolean" ||
    !isAtoms(p.committedUsdcxAtoms) ||
    !isAtoms(p.acceptedUsdcxAtoms) ||
    !isAtoms(p.allocatedTokenAtoms) ||
    !isAtoms(p.refundUsdcxAtoms) ||
    !isAtoms(p.purchaseFeeAtoms)
  )
    return;
  return { payload: p as PreIpoAllocation, sequence: frame.sequence };
}
