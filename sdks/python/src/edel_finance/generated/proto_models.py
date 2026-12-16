"""Auto-generated Pydantic v2 models from contracts/realtime-streams.proto.

Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.
"""

from __future__ import annotations

from enum import IntEnum
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class MarketDataCandleSeries(IntEnum):
    MARKET_DATA_CANDLE_SERIES_UNSPECIFIED = 0
    MARKET_DATA_CANDLE_SERIES_TRADE = 1
    MARKET_DATA_CANDLE_SERIES_INDEX = 2
    MARKET_DATA_CANDLE_SERIES_MARK = 3


class OrderSides(IntEnum):
    ORDER_SIDES_UNSPECIFIED = 0
    ORDER_SIDES_BUY = 1
    ORDER_SIDES_SELL = 2


class RealtimeStreamSubscribeRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    request_id: str = Field(default="")
    channel: str = Field(default="")
    series: MarketDataCandleSeries | None = Field(default=None)
    market_id: str | None = Field(default=None)
    account_id: str | None = Field(default=None)
    environment: str | None = Field(default=None)
    snapshot_sequence: int | None = Field(default=None)
    from_sequence: int | None = Field(default=None)
    replay_from_projection: bool | None = Field(default=None)
    limit: int | None = Field(default=None)


class RealtimeStreamSubscribeAcceptedReplaySnapshotItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    order_id: str = Field(default="")
    account_id: str = Field(default="")
    market_id: str = Field(default="")
    command_type: str = Field(default="")
    cancel_reason: str | None = Field(default=None)
    side: OrderSides | None = Field(default=None)
    price_atoms: str | None = Field(default=None)
    quantity_atoms: str | None = Field(default=None)
    remaining_quantity_atoms: str | None = Field(default=None)
    status: str | None = Field(default=None)
    origin: str | None = Field(default=None)
    filled_quantity_atoms: str | None = Field(default=None)
    order_type: str | None = Field(default=None)
    post_only: bool | None = Field(default=None)
    reduce_only: bool | None = Field(default=None)
    event_type: str | None = Field(default=None)
    time_in_force: str | None = Field(default=None)
    client_order_id: str | None = Field(default=None)


class RealtimeStreamSubscribeAcceptedReplayPositionSnapshotItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    account_root_hash: str | None = Field(default=None)
    journal_sequence: int = Field(default=0)
    market_id: str | None = Field(default=None)
    signed_base_atoms: str | None = Field(default=None)
    entry_notional_atoms: str | None = Field(default=None)
    entry_price_atoms: str | None = Field(default=None)
    mark_price_atoms: str | None = Field(default=None)
    unrealized_pnl_atoms: str | None = Field(default=None)
    realized_pnl_delta_atoms: str | None = Field(default=None)
    risk_evidence: str | None = Field(default=None)
    closed: bool | None = Field(default=None)
    market_data_sequence: int | None = Field(default=None)
    adl_indicator: int | None = Field(default=None)
    liquidation_price_atoms: str | None = Field(default=None)
    maintenance_requirement_atoms: str | None = Field(default=None)
    leverage: str | None = Field(default=None)


class RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemCheckpoint(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    kind: str = Field(default="")
    journal_sequence: int | None = Field(default=None)
    journal_record_hash: str | None = Field(default=None)
    read_model_sequence: int | None = Field(default=None)
    read_model_digest: str | None = Field(default=None)
    source_event_id: str | None = Field(default=None)


class RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    message_id: str = Field(default="")
    type: str = Field(default="")
    channel: str = Field(default="")
    sequence: int = Field(default=0)
    occurred_at_epoch_ms: int = Field(default=0)
    visibility: str = Field(default="")
    market_id: str | None = Field(default=None)
    account_id: str | None = Field(default=None)
    environment: str | None = Field(default=None)
    checkpoint: (
        RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemCheckpoint | None
    ) = Field(default=None)
    payload: RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemPayload | None = (
        Field(default=None)
    )


class RealtimeStreamSubscribeAcceptedReplay(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    mode: str = Field(default="")
    snapshot_sequence: int | None = Field(default=None)
    gap_error_code: str = Field(default="")
    resync_error_code: str = Field(default="")
    watermark_journal_sequence: int | None = Field(default=None)
    snapshot: list[RealtimeStreamSubscribeAcceptedReplaySnapshotItem] = Field(
        default_factory=list
    )
    position_watermark_journal_sequence: int | None = Field(default=None)
    position_snapshot: list[
        RealtimeStreamSubscribeAcceptedReplayPositionSnapshotItem
    ] = Field(default_factory=list)
    trade_snapshot: list[RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItem] = (
        Field(default_factory=list)
    )


class RealtimeStreamSubscribeAcceptedAccountSnapshot(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    state: str = Field(default="")
    cash_balance_atoms: str = Field(default="")
    equity_atoms: str = Field(default="")
    available_for_orders_atoms: str = Field(default="")
    maintenance_requirement_atoms: str = Field(default="")
    bad_debt_atoms: str = Field(default="")
    liquidation_candidate: bool = Field(default=False)
    positions: list[str] = Field(default_factory=list)
    initial_margin_atoms: str | None = Field(default=None)
    position_initial_margin_atoms: str | None = Field(default=None)
    order_reserve_atoms: str | None = Field(default=None)


class RealtimeStreamSubscribeAccepted(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    request_id: str = Field(default="")
    channel: str = Field(default="")
    series: MarketDataCandleSeries | None = Field(default=None)
    visibility: str = Field(default="")
    market_id: str | None = Field(default=None)
    account_id: str | None = Field(default=None)
    environment: str | None = Field(default=None)
    next_sequence: int = Field(default=0)
    heartbeat_interval_ms: int = Field(default=0)
    replay: RealtimeStreamSubscribeAcceptedReplay | None = Field(default=None)
    account_snapshot: RealtimeStreamSubscribeAcceptedAccountSnapshot | None = Field(
        default=None
    )
    limit: int | None = Field(default=None)


class RealtimeStreamDataMessageCheckpoint(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    kind: str = Field(default="")
    journal_sequence: int | None = Field(default=None)
    journal_record_hash: str | None = Field(default=None)
    read_model_sequence: int | None = Field(default=None)
    read_model_digest: str | None = Field(default=None)
    source_event_id: str | None = Field(default=None)


class RealtimeStreamDataMessage(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    message_id: str = Field(default="")
    type: str = Field(default="")
    channel: str = Field(default="")
    sequence: int = Field(default=0)
    occurred_at_epoch_ms: int = Field(default=0)
    visibility: str = Field(default="")
    market_id: str | None = Field(default=None)
    account_id: str | None = Field(default=None)
    environment: str | None = Field(default=None)
    checkpoint: RealtimeStreamDataMessageCheckpoint | None = Field(default=None)
    market_trade: RealtimeMarketTradePayload | None = Field(default=None)
    market_book: RealtimeMarketBookPayload | None = Field(default=None)
    market_ticker: RealtimeMarketTickerPayload | None = Field(default=None)
    market_price: RealtimeMarketPricePayload | None = Field(default=None)
    market_funding: RealtimeMarketFundingPayload | None = Field(default=None)
    market_status: RealtimeMarketStatusPayload | None = Field(default=None)
    market_candle: RealtimeMarketCandlePayload | None = Field(default=None)
    account_order: RealtimeAccountOrderPayload | None = Field(default=None)
    account_fill: RealtimeAccountFillPayload | None = Field(default=None)
    account_position: RealtimeAccountPositionPayload | None = Field(default=None)
    account_pnl: RealtimeAccountPnlPayload | None = Field(default=None)
    account_margin: RealtimeAccountMarginPayload | None = Field(default=None)
    account_balance: RealtimeAccountBalancePayload | None = Field(default=None)
    account_withdrawal: RealtimeAccountWithdrawalPayload | None = Field(default=None)
    account_reconciliation: RealtimeAccountReconciliationPayload | None = Field(
        default=None
    )
    account_alert: RealtimeAccountAlertPayload | None = Field(default=None)
    admin_markets: RealtimeAdminMarketsPayload | None = Field(default=None)
    admin_bots: RealtimeAdminBotsPayload | None = Field(default=None)
    admin_commands: RealtimeAdminCommandsPayload | None = Field(default=None)
    admin_contracts: RealtimeAdminContractsPayload | None = Field(default=None)
    account_durability: RealtimeAccountDurabilityPayload | None = Field(default=None)
    account_earnings: RealtimeAccountEarningsPayload | None = Field(default=None)
    account_agent: RealtimeAccountAgentPayload | None = Field(default=None)
    account_deposit: RealtimeAccountDepositPayload | None = Field(default=None)
    markets_prices: RealtimeMarketsPricesPayload | None = Field(default=None)
    system_status: RealtimeSystemStatusPayload | None = Field(default=None)
    account_performance_snapshot: AccountPerformanceSnapshot | None = Field(
        default=None
    )
    fee_share_offer_event: FeeShareOfferEvent | None = Field(default=None)
    squid_transfer_observation: SquidTransferObservation | None = Field(default=None)
    xreserve_bridge_state: RealtimeXreserveBridgeStatePayload | None = Field(
        default=None
    )
    account_settlement: RealtimeAccountSettlementPayload | None = Field(default=None)
    market_orderbook: RealtimeMarketOrderbookPayload | None = Field(default=None)
    pre_ipo_campaign: RealtimePreIpoCampaignPayload | None = Field(default=None)
    pre_ipo_allocation: RealtimePreIpoAllocationPayload | None = Field(default=None)


class RealtimeStreamHeartbeatSubscriptionsItemCheckpoint(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    kind: str = Field(default="")
    journal_sequence: int | None = Field(default=None)
    journal_record_hash: str | None = Field(default=None)
    read_model_sequence: int | None = Field(default=None)
    read_model_digest: str | None = Field(default=None)
    source_event_id: str | None = Field(default=None)


class RealtimeStreamHeartbeatSubscriptionsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    channel: str = Field(default="")
    series: MarketDataCandleSeries | None = Field(default=None)
    market_id: str | None = Field(default=None)
    account_id: str | None = Field(default=None)
    environment: str | None = Field(default=None)
    next_sequence: int = Field(default=0)
    checkpoint: RealtimeStreamHeartbeatSubscriptionsItemCheckpoint | None = Field(
        default=None
    )


class RealtimeStreamHeartbeat(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    message_id: str = Field(default="")
    type: str = Field(default="")
    channel: str = Field(default="")
    sequence: int = Field(default=0)
    occurred_at_epoch_ms: int = Field(default=0)
    subscriptions: list[RealtimeStreamHeartbeatSubscriptionsItem] = Field(
        default_factory=list
    )


class RealtimeStreamError(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    request_id: str = Field(default="")
    code: str = Field(default="")
    channel: str | None = Field(default=None)
    safe_message: str = Field(default="")
    retryable: bool = Field(default=False)
    recovery_action: str = Field(default="")
    occurred_at_epoch_ms: int = Field(default=0)


class TraderWsAuthRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    op: str = Field(default="")
    token: str | None = Field(default=None)
    ticket: str | None = Field(default=None)


class TraderWsAuthOk(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class TraderWsAuthExpiring(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class TraderWsPrivateSubscriptionsDropped(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    op: str = Field(default="")
    reason: str = Field(default="")


class TraderWsAuthError(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    op: str = Field(default="")
    code: str = Field(default="")
    realtime_ticket_failure: str | None = Field(default=None)


class RealtimeStreamServerMessage(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    subscription_accepted: RealtimeStreamSubscribeAccepted | None = Field(default=None)
    data: RealtimeStreamDataMessage | None = Field(default=None)
    heartbeat: RealtimeStreamHeartbeat | None = Field(default=None)
    error: RealtimeStreamError | None = Field(default=None)
    auth_ok: TraderWsAuthOk | None = Field(default=None)
    auth_expiring: TraderWsAuthExpiring | None = Field(default=None)
    private_subscriptions_dropped: TraderWsPrivateSubscriptionsDropped | None = Field(
        default=None
    )
    auth_error: TraderWsAuthError | None = Field(default=None)


class RealtimeMarketTradePayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    trade_id: str = Field(default="")
    market_id: str = Field(default="")
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")
    taker_side: OrderSides | None = Field(default=None)
    event_id: str | None = Field(default=None)


class RealtimeMarketBookPayloadBidsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    price_atoms: str = Field(default="")
    price: str = Field(default="")
    size_atoms: str = Field(default="")
    size: str = Field(default="")


class RealtimeMarketBookPayloadAsksItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    price_atoms: str = Field(default="")
    price: str = Field(default="")
    size_atoms: str = Field(default="")
    size: str = Field(default="")


class RealtimeMarketBookPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    snapshot_sequence: int = Field(default=0)
    bids: list[RealtimeMarketBookPayloadBidsItem] = Field(default_factory=list)
    asks: list[RealtimeMarketBookPayloadAsksItem] = Field(default_factory=list)


class RealtimeMarketTickerPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    last_trade_id: str = Field(default="")
    last_price_atoms: str = Field(default="")
    last_size_atoms: str = Field(default="")
    volume24h_quote_atoms: str | None = Field(default=None)
    open_interest_base_atoms: str | None = Field(default=None)
    open_interest_quote_atoms: str | None = Field(default=None)
    change24h_bps: str | None = Field(default=None)
    high24h_atoms: str | None = Field(default=None)
    low24h_atoms: str | None = Field(default=None)
    predicted_funding_rate_bps: str | None = Field(default=None)


class RealtimeMarketPricePayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    market_id: str = Field(default="")
    epoch: int = Field(default=0)
    received_at_epoch_ms: int = Field(default=0)
    index_price_atoms: str = Field(default="")
    mark_price_atoms: str = Field(default="")
    primary_price_atoms: str = Field(default="")
    comparator_price_atoms: str = Field(default="")
    primary_provider: str = Field(default="")
    comparator_provider: str = Field(default="")
    confidence_bps: int = Field(default=0)
    mark_as_of_epoch_ms: int | None = Field(default=None)


class RealtimeMarketFundingPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    checkpoint_sequence: int = Field(default=0)
    funding_time_epoch_ms: int = Field(default=0)
    next_funding_time_epoch_ms: int = Field(default=0)
    funding_interval_ms: int = Field(default=0)
    status: str = Field(default="")
    funding_rate_bps: str = Field(default="")
    premium_bps: str = Field(default="")
    twap_premium_bps: str | None = Field(default=None)
    funding_payment_per_base_atoms: str | None = Field(default=None)
    cumulative_funding_index_atoms: str | None = Field(default=None)


class RealtimeMarketStatusPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    status: str = Field(default="")
    reason: str | None = Field(default=None)


class RealtimeMarketCandlePayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    series: MarketDataCandleSeries | None = Field(default=None)
    timeframe: str = Field(default="")
    bucket_start_epoch_ms: int = Field(default=0)
    open: str = Field(default="")
    high: str = Field(default="")
    low: str = Field(default="")
    close: str = Field(default="")
    volume: str = Field(default="")
    source: str = Field(default="")
    trade_count: int | None = Field(default=None)
    orderbook_mid_price_open: str | None = Field(default=None)
    orderbook_mid_price_close: str | None = Field(default=None)


class RealtimeAccountOrderPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    order_id: str = Field(default="")
    account_id: str = Field(default="")
    market_id: str = Field(default="")
    command_type: str = Field(default="")
    cancel_reason: str | None = Field(default=None)
    side: OrderSides | None = Field(default=None)
    price_atoms: str | None = Field(default=None)
    quantity_atoms: str | None = Field(default=None)
    remaining_quantity_atoms: str | None = Field(default=None)
    status: str | None = Field(default=None)
    origin: str | None = Field(default=None)
    filled_quantity_atoms: str | None = Field(default=None)
    order_type: str | None = Field(default=None)
    post_only: bool | None = Field(default=None)
    reduce_only: bool | None = Field(default=None)
    event_type: str | None = Field(default=None)
    time_in_force: str | None = Field(default=None)
    client_order_id: str | None = Field(default=None)


class RealtimeAccountFillPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    trade_id: str = Field(default="")
    account_id: str = Field(default="")
    market_id: str = Field(default="")
    role: str = Field(default="")
    fee_paid_atoms: str = Field(default="")
    fee_role: str = Field(default="")
    side: OrderSides | None = Field(default=None)
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")
    order_id: str = Field(default="")
    origin: str | None = Field(default=None)


class RealtimeAccountPositionPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    account_root_hash: str | None = Field(default=None)
    journal_sequence: int = Field(default=0)
    market_id: str | None = Field(default=None)
    signed_base_atoms: str | None = Field(default=None)
    entry_notional_atoms: str | None = Field(default=None)
    entry_price_atoms: str | None = Field(default=None)
    mark_price_atoms: str | None = Field(default=None)
    unrealized_pnl_atoms: str | None = Field(default=None)
    realized_pnl_delta_atoms: str | None = Field(default=None)
    risk_evidence: str | None = Field(default=None)
    closed: bool | None = Field(default=None)
    market_data_sequence: int | None = Field(default=None)
    adl_indicator: int | None = Field(default=None)
    liquidation_price_atoms: str | None = Field(default=None)
    maintenance_requirement_atoms: str | None = Field(default=None)
    leverage: str | None = Field(default=None)


class RealtimeAccountPnlPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    market_id: str = Field(default="")
    journal_sequence: int = Field(default=0)
    signed_base_atoms: str = Field(default="")
    entry_notional_atoms: str = Field(default="")
    entry_price_atoms: str = Field(default="")
    mark_price_atoms: str = Field(default="")
    unrealized_pnl_atoms: str = Field(default="")
    realized_pnl_atoms: str = Field(default="")
    realized_pnl_delta_atoms: str = Field(default="")
    market_data_sequence: int | None = Field(default=None)


class RealtimeAccountMarginPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    account_root_hash: str = Field(default="")
    journal_sequence: int = Field(default=0)
    cash_balance_atoms: str = Field(default="")
    equity_atoms: str = Field(default="")
    available_for_orders_atoms: str = Field(default="")
    market_data_sequence: int | None = Field(default=None)
    maintenance_requirement_atoms: str | None = Field(default=None)
    margin_health_bps: str | None = Field(default=None)
    liquidation_candidate: bool | None = Field(default=None)
    bad_debt_atoms: str | None = Field(default=None)
    unrealized_pnl_atoms: str | None = Field(default=None)
    cash_journal_sequence: int = Field(default=0)
    initial_margin_atoms: str | None = Field(default=None)
    position_initial_margin_atoms: str | None = Field(default=None)
    order_reserve_atoms: str | None = Field(default=None)


class RealtimeAccountBalancePayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    asset: str = Field(default="")
    change_atoms: str | None = Field(default=None)
    source: str | None = Field(default=None)
    sequence: int = Field(default=0)
    cash_atoms: str | None = Field(default=None)
    journal_source: str = Field(default="")
    total_atoms: str | None = Field(default=None)
    locked_atoms: str | None = Field(default=None)
    held_atoms: str | None = Field(default=None)
    free_atoms: str | None = Field(default=None)
    mark_revision: str | None = Field(default=None)


class RealtimeAccountWithdrawalPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    withdrawal_id: str = Field(default="")
    account_id: str = Field(default="")
    asset: str = Field(default="")
    amount_atoms: str = Field(default="")
    status: str = Field(default="")
    reason_code: str | None = Field(default=None)
    public_status: str | None = Field(default=None)
    route: str | None = Field(default=None)


class RealtimeAccountReconciliationPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    classification: str = Field(default="")
    withdrawals_blocked: bool = Field(default=False)
    reason_codes: list[str] = Field(default_factory=list)
    severity: str | None = Field(default=None)


class RealtimeAccountAlertPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: str = Field(default="")
    severity: str = Field(default="")
    message: str = Field(default="")
    account_id: str = Field(default="")
    market_id: str | None = Field(default=None)


class RealtimeAdminMarketsPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class RealtimeAdminBotsPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class RealtimeAdminCommandsPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    environment: str = Field(default="")
    command_id: str = Field(default="")
    command_type: str = Field(default="")
    audit_event_id: str = Field(default="")
    event_type: str = Field(default="")
    command_status: str | None = Field(default=None)


class RealtimeAdminContractsPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    kind: str = Field(default="")
    environment: str = Field(default="")
    movement_id: str = Field(default="")


class RealtimeAccountDurabilityPayloadNativeCommitment(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    committed_through_ordinal: int = Field(default=0)
    covering_group_digest: str = Field(default="")
    storage_chain_digest: str = Field(default="")


class RealtimeAccountDurabilityPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    stage: str = Field(default="")
    source: str = Field(default="")
    saved_through_sequence: int = Field(default=0)
    durable_at_epoch_ms: int = Field(default=0)
    native_commitment: RealtimeAccountDurabilityPayloadNativeCommitment | None = Field(
        default=None
    )


class RealtimeAccountEarningsPayloadAcknowledgedShortfall(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    journal_sequences: list[int] = Field(default_factory=list)
    reason: str = Field(default="")


class RealtimeAccountEarningsPayloadHold(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    status: str = Field(default="")
    reason: str = Field(default="")


class RealtimeAccountEarningsPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    affiliate_id: str | None = Field(default=None)
    settlement_id: str = Field(default="")
    fee_asset: str = Field(default="")
    period_start_epoch_ms: int = Field(default=0)
    period_end_epoch_ms: int = Field(default=0)
    settled_fee_atoms: str | None = Field(default=None)
    source: str | None = Field(default=None)
    through_journal_sequence: int | None = Field(default=None)
    fill_count: int | None = Field(default=None)
    settled_at_epoch_ms: int | None = Field(default=None)
    acknowledged_shortfall: (
        RealtimeAccountEarningsPayloadAcknowledgedShortfall | None
    ) = Field(default=None)
    program: str | None = Field(default=None)
    base_atoms: str | None = Field(default=None)
    share_bps: int | None = Field(default=None)
    payable_atoms: str | None = Field(default=None)
    paid: bool | None = Field(default=None)
    payout_stage: str | None = Field(default=None)
    hold: RealtimeAccountEarningsPayloadHold | None = Field(default=None)


class RealtimeAccountAgentPayloadSignal(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str = Field(default="")
    bar_index: int = Field(default=0)
    action: str = Field(default="")
    side: str | None = Field(default=None)
    qty: float | None = Field(default=None)
    from_entry: str | None = Field(default=None)
    stop: float | None = Field(default=None)
    limit: float | None = Field(default=None)
    profit: float | None = Field(default=None)
    loss: float | None = Field(default=None)


class RealtimeAccountAgentPayloadSkill(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    skill_id: str = Field(default="")
    verdict: str = Field(default="")
    reason: str = Field(default="")
    requested_size_atoms: str | None = Field(default=None)
    size_atoms: str | None = Field(default=None)


class RealtimeAccountAgentPayloadModel(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    model_id: str = Field(default="")
    version: str = Field(default="")


class RealtimeAccountAgentPayloadFill(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    intent_id: str = Field(default="")
    side: OrderSides | None = Field(default=None)
    role: str = Field(default="")
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")
    source_ref: str = Field(default="")


class RealtimeAccountAgentPayloadLedger(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    position_base_atoms: str = Field(default="")
    cash_quote_atoms: str = Field(default="")
    fees_quote_atoms: str = Field(default="")
    fill_count: int = Field(default=0)
    mark_price_atoms: str = Field(default="")
    equity_quote_atoms: str = Field(default="")


class RealtimeAccountAgentPayloadGateModel(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    model_id: str = Field(default="")
    version: str = Field(default="")


class RealtimeAccountAgentPayloadGate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    verdict: str = Field(default="")
    probability: float = Field(default=0.0)
    threshold: float = Field(default=0.0)
    model: RealtimeAccountAgentPayloadGateModel | None = Field(default=None)


class RealtimeAccountAgentPayloadFunding(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    transfer_id: str = Field(default="")
    status: str = Field(default="")
    agent_account_id: str = Field(default="")
    agent_trader_account_id: str = Field(default="")
    direction: str | None = Field(default=None)
    asset: str = Field(default="")
    amount_atoms: str = Field(default="")
    journal_record_ordinal: int = Field(default=0)
    journal_record_digest: str = Field(default="")
    refusal_reason: str | None = Field(default=None)


class RealtimeAccountAgentPayloadChatMessageModel(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    model_id: str = Field(default="")
    version: str = Field(default="")


class RealtimeAccountAgentPayloadChatMessage(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    message_id: str = Field(default="")
    request_id: str = Field(default="")
    text: str = Field(default="")
    reply: str = Field(default="")
    status: str = Field(default="")
    created_at_epoch_ms: int = Field(default=0)
    completed_at_epoch_ms: int = Field(default=0)
    model: RealtimeAccountAgentPayloadChatMessageModel | None = Field(default=None)


class RealtimeAccountAgentPayloadExitPrices(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    entry_price_atoms: str = Field(default="")
    mark_price_atoms: str = Field(default="")


class RealtimeAccountAgentPayloadLiveFill(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    trade_id: str = Field(default="")
    order_id: str = Field(default="")
    side: OrderSides | None = Field(default=None)
    role: str = Field(default="")
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")
    origin: str | None = Field(default=None)


class RealtimeAccountAgentPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    deployment_id: str | None = Field(default=None)
    action_id: str | None = Field(default=None)
    kind: str = Field(default="")
    outcome: str | None = Field(default=None)
    mode: str | None = Field(default=None)
    recorded_at_epoch_ms: int = Field(default=0)
    market_id: str | None = Field(default=None)
    bar_time: int | None = Field(default=None)
    signal: RealtimeAccountAgentPayloadSignal | None = Field(default=None)
    decision_reason: str | None = Field(default=None)
    skill: RealtimeAccountAgentPayloadSkill | None = Field(default=None)
    selected_market_ids: list[str] = Field(default_factory=list)
    selection_reason: str | None = Field(default=None)
    model: RealtimeAccountAgentPayloadModel | None = Field(default=None)
    state: str | None = Field(default=None)
    fill: RealtimeAccountAgentPayloadFill | None = Field(default=None)
    ledger: RealtimeAccountAgentPayloadLedger | None = Field(default=None)
    reason: str | None = Field(default=None)
    gate: RealtimeAccountAgentPayloadGate | None = Field(default=None)
    change: str | None = Field(default=None)
    display_name: str | None = Field(default=None)
    state_version: int | None = Field(default=None)
    funding: RealtimeAccountAgentPayloadFunding | None = Field(default=None)
    chat_message: RealtimeAccountAgentPayloadChatMessage | None = Field(default=None)
    intent_id: str | None = Field(default=None)
    decision_intent_id: str | None = Field(default=None)
    client_order_id: str | None = Field(default=None)
    order_id: str | None = Field(default=None)
    exit_prices: RealtimeAccountAgentPayloadExitPrices | None = Field(default=None)
    live_fill: RealtimeAccountAgentPayloadLiveFill | None = Field(default=None)
    strategy_version: str | None = Field(default=None)
    reasoning: str | None = Field(default=None)


class RealtimeAccountDepositPayloadConversion(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    status: str = Field(default="")
    reason: str = Field(default="")


class RealtimeAccountDepositPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    deposit_id: str | None = Field(default=None)
    step: str | None = Field(default=None)
    amount: str | None = Field(default=None)
    ethereum_tx_hash: str | None = Field(default=None)
    attestation_id: str | None = Field(default=None)
    seen_at_epoch_ms: int | None = Field(default=None)
    expected_attestation_at_epoch_ms: int | None = Field(default=None)
    account_id: str = Field(default="")
    conversion: RealtimeAccountDepositPayloadConversion | None = Field(default=None)
    instruction_id: str | None = Field(default=None)
    amount_atoms: str | None = Field(default=None)
    sender: str | None = Field(default=None)
    expires_at: str | None = Field(default=None)
    kind: str | None = Field(default=None)
    status: str | None = Field(default=None)
    acceptance_update_id: str | None = Field(default=None)
    deposit_receipt_id: str | None = Field(default=None)
    journal_digest: str | None = Field(default=None)
    lifecycle_revision: int | None = Field(default=None)
    route: str | None = Field(default=None)
    credited_at_epoch_ms: int | None = Field(default=None)
    funding_intent_id: str | None = Field(default=None)
    asset: str | None = Field(default=None)
    decimals: int | None = Field(default=None)


class RealtimeMarketsPricesPayloadItemsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    journal_sequence: int = Field(default=0)
    epoch: int = Field(default=0)
    received_at_epoch_ms: int = Field(default=0)
    index_price_atoms: str = Field(default="")
    mark_price_atoms: str = Field(default="")


class RealtimeMarketsPricesPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    kind: str = Field(default="")
    window_ms: float = Field(default=0.0)
    items: list[RealtimeMarketsPricesPayloadItemsItem] = Field(default_factory=list)


class RealtimeSystemStatusPayloadActionsOrders(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsCancels(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsDeposit(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsWithdraw(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsAgentFund(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsAgentMoneyBack(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActionsAgentActions(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    available: bool = Field(default=False)
    reason: str = Field(default="")
    message: str = Field(default="")


class RealtimeSystemStatusPayloadActions(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    orders: RealtimeSystemStatusPayloadActionsOrders | None = Field(default=None)
    cancels: RealtimeSystemStatusPayloadActionsCancels | None = Field(default=None)
    deposit: RealtimeSystemStatusPayloadActionsDeposit | None = Field(default=None)
    withdraw: RealtimeSystemStatusPayloadActionsWithdraw | None = Field(default=None)
    agent_fund: RealtimeSystemStatusPayloadActionsAgentFund | None = Field(default=None)
    agent_money_back: RealtimeSystemStatusPayloadActionsAgentMoneyBack | None = Field(
        default=None
    )
    agent_actions: RealtimeSystemStatusPayloadActionsAgentActions | None = Field(
        default=None
    )


class RealtimeSystemStatusPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    state: str = Field(default="")
    changed_at_epoch_ms: int = Field(default=0)
    actions: RealtimeSystemStatusPayloadActions | None = Field(default=None)
    kind: str = Field(default="")


class AccountPerformanceSnapshotAccount(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    realized_pnl_atoms: str = Field(default="")
    unrealized_pnl_atoms: str = Field(default="")
    fees_paid_atoms: str = Field(default="")
    funding_paid_atoms: str = Field(default="")
    net_pnl_atoms: str = Field(default="")


class AccountPerformanceSnapshotMarketsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    realized_pnl_atoms: str = Field(default="")
    unrealized_pnl_atoms: str = Field(default="")
    fees_paid_atoms: str = Field(default="")
    funding_paid_atoms: str = Field(default="")
    net_pnl_atoms: str = Field(default="")
    market_id: str = Field(default="")


class AccountPerformanceSnapshot(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    account_id: str = Field(default="")
    episode_cursor_ordinal: int = Field(default=0)
    journal_sequence: int = Field(default=0)
    market_data_sequence: int = Field(default=0)
    funding_sequence: int = Field(default=0)
    account: AccountPerformanceSnapshotAccount | None = Field(default=None)
    markets: list[AccountPerformanceSnapshotMarketsItem] = Field(default_factory=list)


class FeeShareOfferEventOffer(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str = Field(default="")
    amount_atoms: str = Field(default="")
    asset: str = Field(default="")
    state: str = Field(default="")
    expires_at_epoch_ms: int = Field(default=0)


class FeeShareOfferEvent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    offer: FeeShareOfferEventOffer | None = Field(default=None)


class SquidTransferObservation(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    route_id: str = Field(default="")
    quote_id: str = Field(default="")
    transaction_id: str = Field(default="")
    from_chain_id: str = Field(default="")
    to_chain_id: str = Field(default="")
    status: str = Field(default="")
    destination_transaction_id: str = Field(default="")
    observed_at_epoch_ms: int = Field(default=0)
    revision: int = Field(default=0)


class RealtimeXreserveBridgeStatePayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str = Field(default="")
    account_id: str = Field(default="")
    bridge_state: str = Field(default="")
    observed_at_epoch_ms: int = Field(default=0)


class RealtimeAccountSettlementPayloadPendingAmountsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    asset: str = Field(default="")
    delta_atoms: str = Field(default="")


class RealtimeAccountSettlementPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    account_id: str = Field(default="")
    batch_id: str = Field(default="")
    state: str = Field(default="")
    settled_through_sequence: int = Field(default=0)
    last_fill_sequence: int = Field(default=0)
    pending_amounts: list[RealtimeAccountSettlementPayloadPendingAmountsItem] = Field(
        default_factory=list
    )
    next_batch_cut_at_epoch_ms: int = Field(default=0)


class RealtimeMarketOrderbookPayloadInfoBidsItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")


class RealtimeMarketOrderbookPayloadInfoAsksItem(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    price_atoms: str = Field(default="")
    size_atoms: str = Field(default="")


class RealtimeMarketOrderbookPayloadInfo(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    market_id: str = Field(default="")
    bids: list[RealtimeMarketOrderbookPayloadInfoBidsItem] = Field(default_factory=list)
    asks: list[RealtimeMarketOrderbookPayloadInfoAsksItem] = Field(default_factory=list)


class RealtimeMarketOrderbookPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str = Field(default="")
    type: str = Field(default="")
    bids: list[list[str]] = Field(default_factory=list)
    asks: list[list[str]] = Field(default_factory=list)
    timestamp: int = Field(default=0)
    datetime: str = Field(default="")
    nonce: int = Field(default=0)
    previous_nonce: int = Field(default=0)
    checksum: int = Field(default=0)
    info: RealtimeMarketOrderbookPayloadInfo | None = Field(default=None)


class RealtimePreIpoCampaignPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pre_ipo_campaign_id: str = Field(default="")
    total_committed_atoms: str = Field(default="")
    participant_count: int = Field(default=0)
    oversubscription_ratio_bps: str = Field(default="")
    status: str = Field(default="")


class RealtimePreIpoAllocationPayload(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pre_ipo_campaign_id: str = Field(default="")
    committed_usdcx_atoms: str = Field(default="")
    accepted_usdcx_atoms: str = Field(default="")
    allocated_token_atoms: str = Field(default="")
    refund_usdcx_atoms: str = Field(default="")
    purchase_fee_atoms: str = Field(default="")
    status: str = Field(default="")
    final: bool = Field(default=False)


AccountPerformanceSnapshot.model_rebuild()
AccountPerformanceSnapshotAccount.model_rebuild()
AccountPerformanceSnapshotMarketsItem.model_rebuild()
FeeShareOfferEvent.model_rebuild()
FeeShareOfferEventOffer.model_rebuild()
RealtimeAccountAgentPayload.model_rebuild()
RealtimeAccountAgentPayloadChatMessage.model_rebuild()
RealtimeAccountAgentPayloadChatMessageModel.model_rebuild()
RealtimeAccountAgentPayloadExitPrices.model_rebuild()
RealtimeAccountAgentPayloadFill.model_rebuild()
RealtimeAccountAgentPayloadFunding.model_rebuild()
RealtimeAccountAgentPayloadGate.model_rebuild()
RealtimeAccountAgentPayloadGateModel.model_rebuild()
RealtimeAccountAgentPayloadLedger.model_rebuild()
RealtimeAccountAgentPayloadLiveFill.model_rebuild()
RealtimeAccountAgentPayloadModel.model_rebuild()
RealtimeAccountAgentPayloadSignal.model_rebuild()
RealtimeAccountAgentPayloadSkill.model_rebuild()
RealtimeAccountAlertPayload.model_rebuild()
RealtimeAccountBalancePayload.model_rebuild()
RealtimeAccountDepositPayload.model_rebuild()
RealtimeAccountDepositPayloadConversion.model_rebuild()
RealtimeAccountDurabilityPayload.model_rebuild()
RealtimeAccountDurabilityPayloadNativeCommitment.model_rebuild()
RealtimeAccountEarningsPayload.model_rebuild()
RealtimeAccountEarningsPayloadAcknowledgedShortfall.model_rebuild()
RealtimeAccountEarningsPayloadHold.model_rebuild()
RealtimeAccountFillPayload.model_rebuild()
RealtimeAccountMarginPayload.model_rebuild()
RealtimeAccountOrderPayload.model_rebuild()
RealtimeAccountPnlPayload.model_rebuild()
RealtimeAccountPositionPayload.model_rebuild()
RealtimeAccountReconciliationPayload.model_rebuild()
RealtimeAccountSettlementPayload.model_rebuild()
RealtimeAccountSettlementPayloadPendingAmountsItem.model_rebuild()
RealtimeAccountWithdrawalPayload.model_rebuild()
RealtimeAdminBotsPayload.model_rebuild()
RealtimeAdminCommandsPayload.model_rebuild()
RealtimeAdminContractsPayload.model_rebuild()
RealtimeAdminMarketsPayload.model_rebuild()
RealtimeMarketBookPayload.model_rebuild()
RealtimeMarketBookPayloadAsksItem.model_rebuild()
RealtimeMarketBookPayloadBidsItem.model_rebuild()
RealtimeMarketCandlePayload.model_rebuild()
RealtimeMarketFundingPayload.model_rebuild()
RealtimeMarketOrderbookPayload.model_rebuild()
RealtimeMarketOrderbookPayloadInfo.model_rebuild()
RealtimeMarketOrderbookPayloadInfoAsksItem.model_rebuild()
RealtimeMarketOrderbookPayloadInfoBidsItem.model_rebuild()
RealtimeMarketPricePayload.model_rebuild()
RealtimeMarketStatusPayload.model_rebuild()
RealtimeMarketTickerPayload.model_rebuild()
RealtimeMarketTradePayload.model_rebuild()
RealtimeMarketsPricesPayload.model_rebuild()
RealtimeMarketsPricesPayloadItemsItem.model_rebuild()
RealtimePreIpoAllocationPayload.model_rebuild()
RealtimePreIpoCampaignPayload.model_rebuild()
RealtimeStreamDataMessage.model_rebuild()
RealtimeStreamDataMessageCheckpoint.model_rebuild()
RealtimeStreamError.model_rebuild()
RealtimeStreamHeartbeat.model_rebuild()
RealtimeStreamHeartbeatSubscriptionsItem.model_rebuild()
RealtimeStreamHeartbeatSubscriptionsItemCheckpoint.model_rebuild()
RealtimeStreamServerMessage.model_rebuild()
RealtimeStreamSubscribeAccepted.model_rebuild()
RealtimeStreamSubscribeAcceptedAccountSnapshot.model_rebuild()
RealtimeStreamSubscribeAcceptedReplay.model_rebuild()
RealtimeStreamSubscribeAcceptedReplayPositionSnapshotItem.model_rebuild()
RealtimeStreamSubscribeAcceptedReplaySnapshotItem.model_rebuild()
RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItem.model_rebuild()
RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemCheckpoint.model_rebuild()
RealtimeStreamSubscribeAcceptedReplayTradeSnapshotItemPayload.model_rebuild()
RealtimeStreamSubscribeRequest.model_rebuild()
RealtimeSystemStatusPayload.model_rebuild()
RealtimeSystemStatusPayloadActions.model_rebuild()
RealtimeSystemStatusPayloadActionsAgentActions.model_rebuild()
RealtimeSystemStatusPayloadActionsAgentFund.model_rebuild()
RealtimeSystemStatusPayloadActionsAgentMoneyBack.model_rebuild()
RealtimeSystemStatusPayloadActionsCancels.model_rebuild()
RealtimeSystemStatusPayloadActionsDeposit.model_rebuild()
RealtimeSystemStatusPayloadActionsOrders.model_rebuild()
RealtimeSystemStatusPayloadActionsWithdraw.model_rebuild()
RealtimeXreserveBridgeStatePayload.model_rebuild()
SquidTransferObservation.model_rebuild()
TraderWsAuthError.model_rebuild()
TraderWsAuthExpiring.model_rebuild()
TraderWsAuthOk.model_rebuild()
TraderWsAuthRequest.model_rebuild()
TraderWsPrivateSubscriptionsDropped.model_rebuild()
