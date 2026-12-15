"""Strict Pre-IPO JSON types, shared by the sync, async and realtime clients."""

from __future__ import annotations

import re
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

from edel_finance.generated import rest_models

_CAMPAIGN = r"^pic_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"
_VISIBLE = r"[\x21-\x7e]{1,128}"
_Atoms = Annotated[str, Field(pattern=r"^(0|[1-9][0-9]*)$")]
_CampaignId = Annotated[str, Field(pattern=_CAMPAIGN)]
_Status = Literal[
    "scheduled",
    "open",
    "closing",
    "settling",
    "settled_launched",
    "cancelled_refunding",
    "cancelled_refunded",
]


class _WireModel(BaseModel):
    model_config = ConfigDict(strict=True)


class PreIpoLaunchMarketConfig(_WireModel):
    tickSizeAtoms: _Atoms
    lotSizeAtoms: _Atoms
    minPrice: str
    maxPrice: str
    minQuantity: str
    maxQuantity: str
    minNotionalAtoms: _Atoms
    marketOrderPriceBandBps: int
    makerFeeRateHundredthsBps: int
    takerFeeRateHundredthsBps: int
    category: str


class PreIpoCampaign(rest_models.PreIpoCampaign):
    model_config = ConfigDict(strict=True)
    launchMarketConfig: PreIpoLaunchMarketConfig


PreIpoDepositReceipt = rest_models.PreIpoDepositReceipt


class PreIpoCampaignUpdate(_WireModel):
    preIpoCampaignId: _CampaignId
    status: _Status
    totalCommittedAtoms: _Atoms
    participantCount: int = Field(ge=0)
    oversubscriptionRatioBps: _Atoms


class PreIpoAllocation(_WireModel):
    preIpoCampaignId: _CampaignId
    committedUsdcxAtoms: _Atoms
    acceptedUsdcxAtoms: _Atoms
    allocatedTokenAtoms: _Atoms
    refundUsdcxAtoms: _Atoms
    purchaseFeeAtoms: _Atoms
    status: _Status
    final: bool


class ReferralRewards(_WireModel):
    accruedAtoms: _Atoms
    paidAtoms: _Atoms


class ReferralSummary(_WireModel):
    tradingFeeRewards: ReferralRewards
    preIpoInvestmentRewards: ReferralRewards


class _Accrual(_WireModel):
    baseAtoms: _Atoms
    shareBps: int = Field(ge=0, le=10000)
    payableAtoms: _Atoms
    paid: bool
    settledAtEpochMs: int = Field(ge=0)


class TradingFeeAccrual(_Accrual):
    source: Literal["trading_fee"]
    preIpoCampaignId: None


class PreIpoInvestmentAccrual(_Accrual):
    source: Literal["pre_ipo_investment"]
    preIpoCampaignId: _CampaignId


ReferralAccrual = Annotated[
    TradingFeeAccrual | PreIpoInvestmentAccrual, Field(discriminator="source")
]
campaigns = TypeAdapter(list[PreIpoCampaign])
allocations = TypeAdapter(list[PreIpoAllocation])
accruals = TypeAdapter(list[ReferralAccrual])


def campaign_path(campaign_id: str) -> dict[str, str]:
    if not isinstance(campaign_id, str) or not re.fullmatch(_CAMPAIGN, campaign_id):
        raise ValueError("Invalid pre_ipo_campaign_id")
    return {"preIpoCampaignId": campaign_id}


def account_query(account_id: str | None) -> dict[str, str]:
    if account_id is None:
        return {}
    if not isinstance(account_id, str) or not re.fullmatch(_VISIBLE, account_id):
        raise ValueError("Invalid account_id")
    return {"accountId": account_id}


def deposit_body(
    amount_atoms: str, account_id: str | None, idempotency_key: str
) -> dict[str, str]:
    if not isinstance(amount_atoms, str) or not re.fullmatch(
        r"[1-9][0-9]{0,37}", amount_atoms
    ):
        raise ValueError(
            "amount_atoms must be a positive integer string of up to 38 digits"
        )
    if not isinstance(idempotency_key, str) or not re.fullmatch(
        _VISIBLE, idempotency_key
    ):
        raise ValueError(
            "idempotency_key must contain 1 to 128 visible ASCII characters"
        )
    return {"amountAtoms": amount_atoms, **account_query(account_id)}


def valid_sequence(value: Any) -> bool:
    return type(value) is int and 1 <= value < 2**53


def _is_data(frame: Any, channel: str, visibility: str) -> bool:
    return (
        isinstance(frame, dict)
        and frame.get("version") == "realtime-stream/v1"
        and frame.get("type") == "data"
        and valid_sequence(frame.get("sequence"))
        and frame.get("channel") == channel
        and frame.get("visibility") == visibility
    )


def parse_pre_ipo_campaign(
    frame: Any, pre_ipo_campaign_id: str
) -> PreIpoCampaignUpdate | None:
    """Ignore other frames. Validate data for this campaign without losing atom precision."""
    if not _is_data(frame, "pre_ipo.campaign", "public"):
        return None
    if frame.get("marketId") != pre_ipo_campaign_id:
        return None
    event = PreIpoCampaignUpdate.model_validate(frame.get("payload"))
    return event if event.preIpoCampaignId == pre_ipo_campaign_id else None


def parse_pre_ipo_allocation(frame: Any, account_id: str) -> PreIpoAllocation | None:
    """Return one account's update, or None for control frames and other accounts."""
    if not _is_data(frame, "pre_ipo.allocation", "private"):
        return None
    if not account_id or frame.get("accountId") != account_id:
        return None
    return PreIpoAllocation.model_validate(frame.get("payload"))
