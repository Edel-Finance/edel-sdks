"""Auto-generated Pydantic v2 models from contracts/external-rest.openapi.json.

Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.
"""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ExternalRestError(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    featureFlag: str | None = None
    orderOutcome: Literal["not_submitted", "unknown"] | None = None
    clientOrderIds: list[str] | None = None
    reconciliation: str | None = None
    version: str
    requestId: str
    code: Literal[
        "promo_code_unknown",
        "promo_code_expired",
        "promo_code_exhausted",
        "account_not_eligible",
        "promo_code_already_redeemed",
        "invalid_request",
        "unauthorized",
        "forbidden",
        "not_found",
        "idempotency_key_required",
        "rate_limited",
        "operation_not_available",
        "feature_disabled",
        "kyc_required",
        "command_rejected",
        "xreserve_bridge_not_ready",
        "snapshot_unavailable",
        "service_degraded",
        "order_intake_stopped",
        "account_intake_stopped",
        "withdrawal_intake_stopped",
        "deposit_intake_stopped",
        "channel_disabled",
        "access_blocked",
        "access_not_allowlisted",
        "canton_offline",
        "dependency_unavailable",
        "account_legacy_excluded",
        "bot_fence_stale",
        "api_key_already_rotated",
        "passkey_registration_required",
        "passkey_rejected",
        "account_exists_sign_in",
        "registration_in_progress_recover",
        "malformed_command",
        "malformed_order_command",
        "unsupported_order_command",
        "duplicate_order_command",
        "idempotency_key_conflict",
        "unknown_market",
        "unknown_order",
        "invalid_account",
        "invalid_side",
        "invalid_order_id",
        "invalid_order_type",
        "market_order_unavailable",
        "invalid_price",
        "invalid_quantity",
        "invalid_leverage",
        "invalid_slippage",
        "market_halted",
        "duplicate_order_id",
        "market_not_open",
        "market_session_closed",
        "market_pre_close_cutoff",
        "reduce_only_required",
        "reduce_only_position_unavailable",
        "self_trade_prevented",
        "post_only_would_cross",
        "max_matches_exceeded",
        "risk_reserve_unavailable",
        "invalid_status_transition",
        "sequencer_rejected",
        "unknown_margin_account",
        "invalid_order_size",
        "withdrawals_blocked",
        "liquidation_candidate",
        "bad_debt",
        "insufficient_margin",
        "leverage_exceeds_market_max",
        "reserve_id_conflict",
        "unknown_reserve",
        "mark_unavailable",
        "insufficient_liquidity",
        "invalid_preview_request",
        "order_rejected_unmapped",
        "order_notional_below_minimum",
        "sub_account_external_transfer_refused",
    ]
    safeMessage: str
    retryable: bool
    recoveryActions: list[
        Literal[
            "none",
            "retry_after",
            "observe_status",
            "refresh_snapshot",
            "resubscribe_stream",
            "wait_for_projector",
            "wait_for_operator_recovery",
            "contact_support",
            "request_approval",
            "rerun_dry_run",
            "do_not_retry",
        ]
    ]
    realtimeTicketFailure: (
        Literal[
            "invalid", "replayed", "replaced", "expired", "revoked", "store_unavailable"
        ]
        | None
    ) = None
    apiKeyRejection: (
        Literal[
            "malformed",
            "unknown",
            "expired",
            "revoked",
            "principal_unavailable",
            "store_unavailable",
            "scope_insufficient",
            "passkey_required",
            "environment_forbidden",
            "principal_mismatch",
            "bot_fence_invalid",
            "bot_fence_stale",
            "already_rotated",
        ]
        | None
    ) = None
    agentRefusal: (
        Literal[
            "agents_not_admitted_in_environment",
            "agent_mode_not_admitted",
            "agent_limit_reached",
            "agent_deployment_not_found",
            "agent_deployment_transition_refused",
            "agent_deployment_stopping",
            "agent_deployment_deleting",
            "agent_deployment_has_open_exposure",
            "agent_position_close_unavailable",
            "agent_position_close_outcome_unknown",
            "agent_position_close_refused",
            "agent_position_close_partial",
            "agent_position_close_pause_pending",
            "agent_balance_return_unavailable",
            "agent_trading_disabled",
            "strategy_source_invalid",
            "market_book_missing",
            "skill_kill_switch_engaged",
            "skill_market_closed",
            "skill_market_session_unknown",
            "skill_reduce_only_drawdown",
            "skill_reduce_only_daily_loss",
            "skill_wallet_unknown",
            "skill_averaging_down",
            "skill_entry_price_unknown",
            "skill_edge_below_costs",
            "skill_price_unknown",
            "skill_size_capped",
            "skill_size_below_minimum",
            "skill_liquidation_too_close",
            "skill_margin_unknown",
            "paper_intent_size",
            "paper_intent_market_price",
            "paper_intent_market_time_in_force",
            "paper_intent_limit_price",
            "paper_stop_not_simulated",
            "market_not_listed",
            "agent_deployment_account_missing",
            "agent_deployment_funding_missing",
            "agent_account_already_bound",
            "market_selection_unavailable",
            "market_selection_undecided",
            "market_stream_refused",
            "pine_author_unavailable",
            "pine_draft_in_flight",
            "pine_draft_rate_limited",
            "backtest_window_invalid",
            "backtest_initial_capital_invalid",
            "backtest_candles_unavailable",
            "backtest_simulation_refused",
            "backtest_timed_out",
            "backtest_capacity_exhausted",
            "backtest_in_flight",
            "backtest_rate_limited",
            "model_not_admitted",
            "model_consent_required",
            "agent_account_not_found",
            "agent_account_not_fundable",
            "agent_test_funding_not_offered",
            "agent_test_funding_amount_invalid",
            "agent_test_funding_treasury_floor",
            "agent_test_funding_daily_cap_reached",
            "agent_test_funding_daily_capacity_reached",
            "agent_test_funding_idempotency_conflict",
            "agent_test_funding_in_flight",
            "agent_test_funding_pending",
            "agent_test_funding_released",
            "agent_test_funding_outcome_unknown",
            "agent_test_funding_balance_insufficient",
            "agent_test_funding_balance_unavailable",
            "agent_funding_owner_balance_only",
            "agent_live_key_unavailable",
            "agent_live_order_shape_unsupported",
            "agent_live_order_too_large",
            "order_notional_below_minimum",
            "agent_live_equity_unavailable",
            "agent_live_open_order_limit",
            "agent_live_open_orders_unavailable",
            "agent_live_order_rate_limit",
            "agent_live_reduce_only",
            "agent_live_funding_unavailable",
            "agent_live_view_unavailable",
            "agent_fees_unpaid",
            "agent_live_idempotency_key_required",
            "agent_account_owner_ineligible",
            "agent_account_identity_pending",
            "agent_live_idempotency_conflict",
            "agent_venue_capacity_reached",
            "agent_deposit_funding_pending",
            "agent_funding_amount_invalid",
            "agent_funding_owner_party_missing",
            "agent_funding_idempotency_conflict",
            "agent_funding_not_found",
            "agent_funding_expired",
            "owner_signature_invalid",
            "transfer_eligibility_insufficient",
            "transfer_blocked",
            "venue_halted",
            "account_unavailable",
            "account_transfer_unavailable",
            "engine_view_unavailable",
            "account_transfer_not_enabled",
            "account_transfer_outcome_unknown",
            "agent_fill_not_found",
            "strategy_order_id_invalid",
            "agent_live_venue_unavailable",
        ]
        | None
    ) = None
    rejectionGuard: (
        Literal[
            "custodial_signer_environment_not_service_held",
            "custodial_signer_owner_approval_missing",
            "custodial_signer_kind_not_allowed",
            "custodial_signer_prepared_transaction_refused",
            "custodial_signer_not_service_held",
            "custodial_signer_binding_mismatch",
            "custodial_signer_signature_invalid",
            "custodial_signer_deposit_over_cap",
            "custodial_signer_payout_not_consented",
            "custodial_signer_signature_outcome_unknown",
            "access_not_allowlisted",
            "amount_atoms_invalid",
            "command_act_as_invalid",
            "command_field_required",
            "command_value_missing",
            "completion_synchronizer_mismatch",
            "deposit_field_required",
            "deposit_integer_invalid",
            "deposit_timestamp_invalid",
            "hashing_scheme_unspecified",
            "ledger_node_id_invalid",
            "ledger_offset_invalid",
            "rejection_completion_status",
            "signature_failure_reason_invalid",
            "signature_field_hex",
            "signature_field_required",
            "submission_id_mismatch",
            "successful_completion_evidence",
            "consumed_replay_evidence",
            "delegated_signing_key_binding",
            "deposit_asset_unsupported",
            "deposit_amount_invalid",
            "deposit_amount_rail_unsupported",
            "deposit_amount_scale_exceeded",
            "conversion_holding_unknown",
            "conversion_amount_mismatch",
            "conversion_step_not_due",
            "deposit_missing",
            "deposit_owner_binding",
            "deposit_scope",
            "dfns_confirmation_environment",
            "funding_intent",
            "funding_intent_advance",
            "funding_intent_already_bound",
            "funding_intent_cancelled",
            "funding_intent_consumed_without_deposit",
            "funding_intent_missing",
            "intent_asset_unsupported",
            "intent_owner_binding",
            "local_confirmation_environment",
            "owner_intent_scope",
            "owner_kind_unsupported",
            "arrival_deposit_delegated_only",
            "planned_command_identities",
            "request_owner_binding",
            "local_authority_party_missing",
            "local_confirmation_deposit_status",
            "local_operator_replay_mismatch",
            "local_recovery_step_mismatch",
            "local_signer_failed",
            "local_signing_key_mismatch",
            "local_wallet_binding",
            "operator_step_expected",
            "owner_step_expected",
            "owner_submission_command_binding",
            "planned_command_missing",
            "planned_command_not_unique",
            "post_offer_step_expected",
            "reconciliation_signature_scope",
            "signature_completion_action",
            "signature_hex_missing",
            "signing_step_ahead_of_deposit",
            "treasury_execution_restore",
            "treasury_offer_contract_missing",
            "unknown_command_candidates",
            "completion_read_refused",
            "completion_correlation",
            "completion_not_unique",
            "completion_transaction_correlation",
            "interactive_act_as_missing",
            "interactive_transaction_correlation",
            "reconcile_binding_mismatch",
            "rejected_completion_has_update",
            "standard_submission_correlation",
            "standard_submission_response_invalid",
            "successful_completion_update_missing",
            "unrecoverable_command_evidence",
            "executed_evidence_correlation",
            "executed_evidence_replay",
            "executed_evidence_rows",
            "executed_evidence_signature_status",
            "execute_permit_rows",
            "execute_permit_signature_status",
            "ledger_rejection_correlation",
            "ledger_rejection_replay",
            "ledger_rejection_rows",
            "ledger_rejection_signature_status",
            "preparation_lock_busy",
            "reconciliation_signature_state",
            "signature_identity_binding",
            "signature_identity_missing",
            "signature_permitted_command",
            "signature_preparable_state",
            "signature_preparation_replay",
            "signature_record_identity",
            "signature_record_missing",
            "signature_record_shape",
            "signature_replay",
            "signature_row_count",
            "signature_scope_environment",
            "signature_scope_fingerprint",
            "signature_session_consistency",
            "canton_command_identity",
            "command_completion_evidence",
            "command_confirm_rows",
            "command_confirm_state",
            "command_evidence_replay",
            "command_permit_rows",
            "command_permit_state",
            "command_predecessors_unconfirmed",
            "owner_signature_session_open",
            "command_release_evidence",
            "command_release_replay",
            "command_release_rows",
            "command_release_state",
            "signature_restart_state",
            "existing_receipt_replay",
            "existing_receipt_rows",
            "existing_receipt_state",
            "local_replay_command_state",
            "local_replay_fence_rows",
            "local_replay_fence_state",
            "local_replay_step",
            "persisted_permit_mismatch",
            "treasury_offer_command_identity",
            "treasury_offer_confirm_rows",
            "treasury_offer_confirm_state",
            "treasury_offer_evidence_replay",
            "treasury_offer_permit_rows",
            "treasury_offer_permit_state",
            "treasury_offer_reject_rows",
            "treasury_offer_reject_state",
            "treasury_offer_rejection_replay",
            "treasury_offer_submission_id",
            "treasury_input_amount_mismatch",
            "treasury_input_release_rows",
            "treasury_input_release_state",
            "treasury_input_reservation_mismatch",
            "treasury_input_reservation_rows",
            "treasury_input_reservation_state",
        ]
        | None
    ) = None
    withdrawalFailure: (
        Literal[
            "requested",
            "margin_reserved",
            "authorized",
            "submitted",
            "settled",
            "rejected",
            "expired",
            "failed",
            "invalid_transition",
            "authorization_setup_failed",
            "margin_blocked",
            "co_sign_incomplete",
            "co_sign_self_approval",
            "ttl_expired",
            "canton_submission_failed",
            "withdrawal_intake_stopped",
            "withdrawal_payout_prepare_failed",
            "withdrawal_payout_dfns_signature_failed",
            "withdrawal_payout_canton_submit_refused",
            "withdrawal_payout_ledger_time_expired",
            "asset_unsupported",
            "withdrawal_amount_invalid",
            "withdrawal_amount_scale_exceeded",
            "withdrawal_authorization_binding_mismatch",
            "withdrawal_capability_unavailable",
            "withdrawal_checkpoint_unavailable",
            "withdrawal_destination_not_owned",
            "withdrawal_not_found",
            "withdrawal_operators_missing",
            "withdrawal_operators_not_distinct",
            "withdrawal_owner_party_invalid",
            "withdrawal_owner_unavailable",
            "withdrawal_request_invalid",
            "withdrawal_request_ended",
            "withdrawal_reservation_release_failed",
            "withdrawal_unavailable",
            "withdrawal_submission_unavailable",
            "withdrawal_enqueue_failed",
            "withdrawal_publish_failed",
            "feature_disabled",
        ]
        | None
    ) = None
    feeShareAcceptRefusal: (
        Literal[
            "challenge_missing",
            "challenge_expired",
            "challenge_mismatch",
            "payee_not_owner",
            "offer_already_accepted",
            "offer_expired",
        ]
        | None
    ) = None
    dependency: Literal["dfns", "engine", "squid", "ethereum_rpc"] | None = None
    squidRouteRefusal: (
        Literal[
            "route_not_found",
            "route_expired",
            "route_bound_to_other_transaction",
            "transaction_bound_to_other_route",
            "source_transaction_not_found",
            "source_transaction_unverified",
            "source_token_unsupported",
            "unlimited_allowance_refused",
            "provider_route_refused",
            "slippage_exceeded",
            "widget_hook_refused",
            "widget_destination_refused",
            "widget_recipient_preapproval_required",
            "account_request_bound",
            "global_request_bound",
        ]
        | None
    ) = None
    positionSnapshotRefusal: Literal["position_projection_behind_live"] | None = None
    setupKeyRefusal: Literal["setup_key_refused"] | None = None
    occurredAtEpochMs: int


class PublicServiceStatus(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    service: str
    status: Literal["starting", "ready", "degraded", "unavailable"]


class ExternalAffiliateAvailabilityResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    enabled: bool
    policyVersion: str


class ReferralCodeCheckResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    status: Literal["valid", "unknown", "disabled"]


class EffectiveFeatureFlagsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    environment: Literal["local", "development", "staging", "production"]
    flags: list[dict[str, Any]]


class SystemStatus(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    state: Literal[
        "normal", "order_intake_stopped", "money_moves_paused", "engine_unavailable"
    ]
    changedAtEpochMs: int
    actions: dict[str, Any]


ExternalPlaceOrderRequest = dict[str, Any]


class ExternalOrderResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    orderId: str
    accountId: str
    marketId: str
    status: Literal["open", "partially_filled", "filled", "canceled", "replaced"]
    lastSequence: int
    idempotencyKey: str
    cancelReason: (
        Literal[
            "margin_unbacked",
            "risk_evidence_incomplete",
            "market_session_closed",
            "reduce_only_position_unavailable",
            "price_protection",
        ]
        | None
    ) = None
    quantity: str | None = None
    filledQuantity: str | None = None
    side: Literal["buy", "sell"] | None = None
    orderType: Literal["limit", "market"] | None = None
    price: str | None = None
    priceAtoms: str | None = None
    quantityAtoms: str | None = None
    filledQuantityAtoms: str | None = None
    createdJournalSequence: int | None = None
    updatedJournalSequence: int | None = None


class ExternalBatchLimitOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    orders: list[dict[str, Any]]


class ExternalBatchLimitOrderResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    outcomes: list[dict[str, Any]]


class ExternalBatchCancelOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    orders: list[dict[str, Any]]


class ExternalBatchCancelOrderResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    outcomes: list[dict[str, Any]]


ExternalOrderPreviewRequest = dict[str, Any]


class ExternalOrderPreviewResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    marketId: str
    side: Literal["buy", "sell"]
    orderType: Literal["limit", "market"]
    quantityAtoms: str
    quantity: str
    notionalAtoms: str
    notional: str
    estimatedEntryPriceAtoms: str
    estimatedEntryPrice: str
    estimatedSlippageBps: int
    wouldExceedMaxSlippage: bool
    requiredMarginAtoms: str
    requiredMargin: str
    estimatedFeeAtoms: str
    estimatedFee: str
    feeRole: Literal["maker", "taker"]
    estimatedLiquidationPriceAtoms: str
    estimatedLiquidationPrice: str
    maintenanceMarginBps: int
    availableForOrdersAtoms: str
    availableForOrders: str
    sufficient: bool
    asOf: dict[str, Any]


class ExternalOrderSnapshotResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    orderId: str
    accountId: str
    marketId: str
    status: Literal["open", "partially_filled", "filled", "canceled", "replaced"]
    lastSequence: int
    idempotencyKey: str
    cancelReason: (
        Literal[
            "margin_unbacked",
            "risk_evidence_incomplete",
            "market_session_closed",
            "reduce_only_position_unavailable",
            "price_protection",
        ]
        | None
    ) = None
    quantity: str | None = None
    filledQuantity: str
    side: Literal["buy", "sell"] | None = None
    orderType: Literal["limit", "market"] | None = None
    price: str | None = None
    priceAtoms: str | None = None
    quantityAtoms: str | None = None
    filledQuantityAtoms: str
    createdJournalSequence: int | None = None
    updatedJournalSequence: int | None = None
    clientOrderId: str | None
    createdAtEpochMs: int
    updatedAtEpochMs: int


class PublicCancelOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    marketId: str


class PublicReplaceOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    marketId: str
    priceAtoms: str
    quantityAtoms: str


class ExternalWithdrawalRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    asset: str
    amount: str
    destination: str


class ExternalWithdrawalResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    withdrawalId: str
    accountId: str
    asset: str
    amount: str
    status: Literal[
        "requested", "reserved", "authorized", "submitted", "blocked", "paid"
    ]
    lastSequence: int
    idempotencyKey: str | None = None


class ExternalWithdrawalAuthorizationConsumeRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    authorizationId: str
    nonce: str


class ExternalWithdrawalDetailV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: Literal["external-withdrawal/v1"]
    withdrawalId: str
    accountId: str
    asset: str
    amount: str
    status: Literal[
        "requested", "reserved", "authorized", "submitted", "blocked", "paid"
    ]
    lastSequence: int
    idempotencyKey: str | None = None
    destinationPartyId: str | None = None
    receiveAmount: str | None = None
    payoutAmount: str | None = None
    fee: dict[str, Any] | None = None
    squidSwap: dict[str, Any] | None = None
    spotConvert: dict[str, Any] | None = None
    info: dict[str, Any] | None = None


class CcxtV2ErrorResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: Literal[
        "AccountNotEnabled",
        "ArgumentsRequired",
        "AuthenticationError",
        "BadRequest",
        "BadSymbol",
        "DuplicateOrderId",
        "ExchangeError",
        "ExchangeNotAvailable",
        "InsufficientFunds",
        "InvalidOrder",
        "MarketClosed",
        "NotSupported",
        "OrderNotFound",
        "OrderImmediatelyFillable",
        "PermissionDenied",
        "RateLimitExceeded",
    ]
    message: str
    code: Literal[
        "promo_code_unknown",
        "promo_code_expired",
        "promo_code_exhausted",
        "account_not_eligible",
        "promo_code_already_redeemed",
        "invalid_request",
        "unauthorized",
        "forbidden",
        "not_found",
        "idempotency_key_required",
        "rate_limited",
        "operation_not_available",
        "feature_disabled",
        "kyc_required",
        "command_rejected",
        "xreserve_bridge_not_ready",
        "snapshot_unavailable",
        "service_degraded",
        "order_intake_stopped",
        "account_intake_stopped",
        "withdrawal_intake_stopped",
        "deposit_intake_stopped",
        "channel_disabled",
        "access_blocked",
        "access_not_allowlisted",
        "canton_offline",
        "dependency_unavailable",
        "account_legacy_excluded",
        "bot_fence_stale",
        "api_key_already_rotated",
        "passkey_registration_required",
        "passkey_rejected",
        "account_exists_sign_in",
        "registration_in_progress_recover",
        "malformed_command",
        "malformed_order_command",
        "unsupported_order_command",
        "duplicate_order_command",
        "idempotency_key_conflict",
        "unknown_market",
        "unknown_order",
        "invalid_account",
        "invalid_side",
        "invalid_order_id",
        "invalid_order_type",
        "market_order_unavailable",
        "invalid_price",
        "invalid_quantity",
        "invalid_leverage",
        "invalid_slippage",
        "market_halted",
        "duplicate_order_id",
        "market_not_open",
        "market_session_closed",
        "market_pre_close_cutoff",
        "reduce_only_required",
        "reduce_only_position_unavailable",
        "self_trade_prevented",
        "post_only_would_cross",
        "max_matches_exceeded",
        "insufficient_balance",
        "reduce_only_not_supported",
        "spot_disabled",
        "iceberg_not_supported",
        "invalid_iceberg_quantity",
        "risk_reserve_unavailable",
        "invalid_status_transition",
        "sequencer_rejected",
        "unknown_margin_account",
        "invalid_order_size",
        "withdrawals_blocked",
        "liquidation_candidate",
        "bad_debt",
        "insufficient_margin",
        "leverage_exceeds_market_max",
        "reserve_id_conflict",
        "unknown_reserve",
        "mark_unavailable",
        "insufficient_liquidity",
        "invalid_preview_request",
        "agents_spot_disabled",
        "agents_perps_disabled",
        "order_rejected_unmapped",
        "order_notional_below_minimum",
        "gtd_expire_time_in_past",
        "listing_request_requester_not_owned",
        "listing_request_requester_kind_unsupported",
        "listing_request_pending_exists",
        "listing_request_market_exists",
        "listing_request_issuer_unknown",
        "spot_quote_not_venue_settlement_asset",
        "listing_request_asset_exists",
        "listing_request_limits_out_of_range",
        "listing_request_market_shape_invalid",
        "listing_request_account_pending_limit",
        "listing_requests_not_accepted",
        "listing_request_logo_missing",
        "listing_request_deposit_not_confirmed",
        "listing_request_deposit_accept_pending",
        "listing_request_deposit_closed",
        "listing_request_logo_closed",
        "organization_not_found",
        "organization_permission_required",
        "organization_role_required",
        "partner_organization_required",
        "organization_key_required",
        "organization_key_malformed",
        "organization_key_unknown",
        "organization_key_revoked",
        "organization_key_store_unavailable",
        "organization_member_not_found",
        "organization_member_role_fixed",
        "organization_member_changed",
        "organization_owner_protected",
        "organization_last_owner",
        "sub_account_key_scope_refused",
        "sub_account_mother_not_configured",
        "sub_account_mother_ambiguous",
        "sub_account_parent_mismatch",
        "sub_account_parent_not_linked",
        "sub_account_parent_conflict",
        "sub_account_parent_without_party",
        "sub_account_limit_reached",
        "sub_account_name_taken",
        "sub_account_parent_linked_elsewhere",
        "sub_account_not_found",
        "sub_account_not_empty",
        "sub_account_holds_positions",
        "sub_account_holds_tokens",
        "sub_account_exposure_unavailable",
        "sub_account_external_transfer_refused",
        "engine_account_capacity_exceeded",
        "sub_account_transfer_pair_refused",
        "sub_account_transfer_asset_refused",
        "transfer_eligibility_insufficient",
        "transfer_blocked",
        "venue_halted",
        "account_unavailable",
        "recipient_not_found",
        "self_transfer_not_allowed",
        "recipient_closed",
        "sender_restricted",
        "internal_transfer_asset_refused",
        "organization_funding_decimals_conflict",
        "organization_funding_currency_reserved",
        "organization_funding_currency_ambiguous",
        "twap_duration_out_of_range",
        "twap_size_below_minimum",
        "twap_slice_below_lot",
        "parent_order_limit_reached",
        "market_product_mismatch",
        "product_history_scan_bound",
        "ioc_post_only_conflict",
        "ioc_iceberg_conflict",
        "limit_ioc_not_served_on_perps",
        "fok_post_only_conflict",
        "fok_iceberg_conflict",
        "limit_fok_not_served_on_perps",
        "gtd_expire_time_required",
        "expire_time_not_allowed",
        "limit_gtd_not_served_on_perps",
        "insufficient_orderbook_liquidity",
        "withdrawal_amount_below_fee",
        "spot_convert_market_unavailable",
        "spot_convert_invalid_lot_size",
        "spot_convert_below_min_notional",
        "spot_convert_sell_unfilled",
        "spot_convert_squid_failed_usdcx_kept",
        "pre_ipo_campaign_not_found",
        "pre_ipo_campaign_closed",
        "pre_ipo_account_forbidden",
        "pre_ipo_account_cap_exceeded",
        "pre_ipo_hard_cap_exceeded",
        "pre_ipo_idempotency_conflict",
        "pre_ipo_transfer_refused",
        "pre_ipo_invalid_amount",
        "pre_ipo_invalid_request",
        "pre_ipo_unavailable",
    ]
    retryable: bool
    timestamp: int
    datetime: str
    info: dict[str, Any]


WithdrawalKeyAddRequest = dict[str, Any]

WithdrawalKeyAddResponse = dict[str, Any]


class FeeShareOffersResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    offers: list[dict[str, Any]]


FeeShareAcceptRequest = dict[str, Any]


class FeeShareAcceptResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    status: Literal[
        "status", "owner_signature_required", "signing_required", "submitted"
    ]
    offer: dict[str, Any]
    challenge: dict[str, Any] | None = None


DfnsWithdrawalConfirmRequest = dict[str, Any]

DfnsWithdrawalConfirmResponse = dict[str, Any]


class WithdrawalPartyTransferRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    withdrawalId: str
    receiverPartyId: str | None = None
    squidSwap: dict[str, Any] | None = None


class ExternalAuthCapabilitiesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    passkeyLogin: Literal["available", "dfns_not_configured"]
    delegatedRegistration: Literal["dfns_not_configured", "product_identity_required"]
    emailOtp: str
    credentialRecovery: str
    socialRegistrationProviders: list[Literal["google"]]
    socialLoginProviders: list[Literal["google"]]
    registrationSetupKey: str | None = None


class ExternalAuthSocialRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    idToken: str


class ExternalAuthRegisterInitResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    user: dict[str, Any]
    temporaryAuthenticationToken: str
    challenge: str


class ExternalAuthLoginCompleteResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    token: str
    walletState: Literal["wallet_ready", "wallet_pending_org_config"]


class ExternalAuthRegisterCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    temporaryAuthenticationToken: str
    firstFactorCredential: dict[str, Any]
    secondFactorCredential: dict[str, Any] | None = None
    referralCode: str | None = None
    socialIdentity: dict[str, Any]


class ExternalAuthRegisterCompleteResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    walletState: Literal["wallet_ready", "wallet_pending_org_config"]
    credential: dict[str, Any]
    user: dict[str, Any]


class ExternalAuthLoginInitRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    username: str


class ExternalAuthLoginInitResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    challenge: str
    challengeIdentifier: str
    allowCredentials: dict[str, Any]
    userVerification: Literal["required", "preferred", "discouraged"]
    safeMessage: str | None = None


class ExternalAuthLoginCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    challengeIdentifier: str
    firstFactor: dict[str, Any]


class ExternalAuthSocialLoginRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    idToken: str
    referralCode: str | None = None


class ExternalAuthMappingRecoveryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str


class ExternalAuthAppHandoffRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    codeChallenge: str
    codeChallengeMethod: str
    redirectUri: str
    walletState: Literal["wallet_ready", "wallet_pending_org_config"]


class ExternalAuthAppHandoffResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    code: str
    expiresInSeconds: int


class ExternalAuthAppHandoffExchangeRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: str
    codeVerifier: str
    redirectUri: str


class ExternalAuthSessionRenewalResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    token: str
    expiresAtEpochMs: int
    renewableUntilEpochMs: int


class RealtimeTicketResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    ticket: str
    accountId: str
    expiresAt: int


class RealtimeTicketRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    ticket: str


class ExternalMarketCatalogResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    markets: list[dict[str, Any]]
    snapshotSequence: int
    readModelDigest: str


class FeeLadderResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    tiers: list[dict[str, Any]]


class ExternalLeaderboardResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    windowKind: Literal["daily", "weekly", "monthly", "all_time"]
    metricKind: Literal["projected_realized_pnl"]
    provenance: Literal["off_chain_position_projection"]
    boardVersion: str
    markEpochMs: int
    throughJournalSequence: int
    periodStartEpochMs: int
    periodEndEpochMs: int
    participantKinds: list[Literal["human", "bot", "agent"]]
    scoreHistogram: list[dict[str, Any]]
    entries: list[dict[str, Any]]
    nextCursor: str | None


class ExternalMarketSnapshotResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    marketId: str
    status: Literal[
        "draft", "backfilling", "open", "paused", "halted", "cancel_only", "reduce_only"
    ]
    market: dict[str, Any]
    marketSession: dict[str, Any] | None
    snapshotSequence: int
    readModelDigest: str
    resync: dict[str, Any]


class ExternalMarketStatsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    marketId: str
    volume24hQuoteAtoms: str
    volume24hQuote: str
    openInterestBaseAtoms: str
    openInterestBase: str
    openInterestQuoteAtoms: str
    openInterestQuote: str
    fundingRateBps: str
    predictedFundingRateBps: str
    nextFundingTimeEpochMs: int | None
    fundingIntervalMs: int
    marketData: dict[str, Any]
    lastPriceAtoms: str
    lastPrice: str
    change24hBps: str
    high24hAtoms: str
    high24h: str
    low24hAtoms: str
    low24h: str


class ExternalBookSnapshotResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    marketId: str
    snapshotSequence: int
    readModelDigest: str
    bids: list[dict[str, Any]]
    asks: list[dict[str, Any]]
    checksum: str
    resync: dict[str, Any]


class ExternalCandlesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    marketId: str
    series: Literal["trade", "index", "mark"]
    timeframe: Literal[
        "1m",
        "3m",
        "5m",
        "15m",
        "30m",
        "1h",
        "2h",
        "4h",
        "8h",
        "12h",
        "1d",
        "3d",
        "1w",
        "1M",
    ]
    fromEpochMs: int
    toEpochMs: int
    snapshotSequence: int
    candles: list[dict[str, Any]]
    gaps: list[dict[str, Any]]
    resync: dict[str, Any]


class MarketDataCandidateMarketsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    markets: list[dict[str, Any]]
    snapshotId: str
    nextCursor: str | None
    unavailableProviders: list[dict[str, Any]]


class ExternalAccountSnapshotResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    consentState: (
        Literal["absent", "pending", "active", "revoked", "package_unavailable"] | None
    ) = None
    state: Literal["account_never_funded"] | None = None
    version: str
    accountId: str
    asset: str
    snapshotSequence: int
    readModelDigest: str
    marginMode: Literal["isolated", "cross"]
    cashBalanceAtoms: str
    cashBalance: str
    collateralBalance: dict[str, Any] | None = None
    withdrawalReservedAtoms: str | None = None
    withdrawalReserved: str | None = None
    equityAtoms: str
    equity: str
    availableForOrdersAtoms: str
    availableForOrders: str
    initialMarginAtoms: str | None = None
    initialMargin: str | None = None
    positionInitialMarginAtoms: str | None = None
    positionInitialMargin: str | None = None
    orderReserveAtoms: str | None = None
    orderReserve: str | None = None
    riskEvidence: dict[str, Any] | None = None
    liquidationCandidate: bool | None = None
    maintenanceRequirementAtoms: str | None = None
    marginHealthBps: str | None = None
    badDebtAtoms: str | None = None
    positions: list[dict[str, Any]] | None = None
    spotHoldings: list[dict[str, Any]] | None = None
    spotHoldingsValueAtoms: str | None = None
    spotHoldingsValue: str | None = None
    totalAccountValueAtoms: str | None = None
    totalAccountValue: str | None = None
    unpricedAssets: list[str] | None = None
    resync: dict[str, Any]


class ExternalPositionSnapshotResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    snapshotSequence: int
    readModelDigest: str
    freshness: dict[str, Any] | None = None
    positions: list[dict[str, Any]]
    resync: dict[str, Any]


class ExternalPositionHistoryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    marketId: str | None = None
    status: Literal["open", "closed", "liquidated"] | None = None
    episodes: list[dict[str, Any]]
    nextCursor: str | None
    freshness: dict[str, Any]


class ExternalTransferHistoryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    kind: (
        Literal[
            "deposit",
            "withdrawal",
            "agent_fund",
            "agent_withdraw",
            "agent_delete_refund",
            "spot_token_credit",
            "transfer_in",
            "transfer_out",
        ]
        | None
    ) = None
    transfers: list[dict[str, Any]]
    nextCursor: str | None
    freshness: dict[str, Any]


class ExternalPortfolioHistoryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    asset: str
    method: str
    range: Literal["1d", "7d", "14d", "30d", "3m", "6m", "1y"]
    fromEpochMs: int
    toEpochMs: int
    bucketMs: int
    points: list[dict[str, Any]]
    freshness: dict[str, Any]


class TreasuryCreditsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    credits: list[dict[str, Any]]
    nextCursor: str | None


class FeeShareEarningsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    earnings: list[dict[str, Any]]
    nextCursor: str | None


class ExternalAffiliateEarningsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    affiliateId: str | None
    settlements: list[dict[str, Any]]
    nextCursor: str | None


class AffiliateApplicationInput(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: str
    channel: str
    expectedVolume: str
    contact: str


class AffiliateApplicationResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    status: Literal["not_applied", "pending", "approved", "rejected", "legacy_review"]
    application: dict[str, Any] | None
    submittedAtEpochMs: int | None
    revision: int
    shareBps: int | None
    effectiveAtEpochMs: int | None


class ReferralProfile(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    code: str
    link: str
    referredCount: int
    referralsTotal: int
    referralsQualified: int
    referredBy: dict[str, Any]
    earningsByPeriod: list[dict[str, Any]]


class ReferralClaimRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    referralCode: str


ReferralClaimResponse = dict[str, Any]


class PromoCodeGrantResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    grant: dict[str, Any] | None


class RedeemPromoCodeRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: str


class PromoCodeRedemption(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: str
    accountId: str
    revision: int
    shareBps: int
    perAccountCapAtoms: str
    redemptionJournalSequence: int
    redeemedAtEpochMs: int
    windowEndEpochMs: int


class AccountFeeTierResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    assignment: dict[str, Any] | None
    kind: Literal["standard", "internal_liquidity", "vip", "market_maker"]
    markets: list[dict[str, Any]]
    level: int | None
    name: str
    trailing30DayNotionalUsdAtoms: str | None
    trailing30DayNotionalUsd: str | None
    notionalAsOfEpochMs: int | None
    nextTier: dict[str, Any] | None


class ActiveCampaignsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    campaigns: list[dict[str, Any]]


class AccountCampaignEarningsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    earnings: list[dict[str, Any]]


ExternalAffiliateProfileResponse = dict[str, Any]


class ExternalKycStatusResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    required: bool
    providerAvailability: str
    state: dict[str, Any]


class ExternalTermsAcceptanceResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    currentTermsVersion: Literal["edel-markets-legal/v1"]
    acceptance: dict[str, Any] | None


class AcceptTermsRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    termsVersion: str


class ExternalAccountFillHistoryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    marketId: str | None = None
    fills: list[dict[str, Any]]
    nextCursor: str | None
    freshness: dict[str, Any]


class ExternalAccountOrderHistoryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    commandOutcomes: list[dict[str, Any]] | None = None
    accountId: str
    marketId: str | None = None
    status: (
        Literal["open", "partially_filled", "filled", "canceled", "replaced"] | None
    ) = None
    orders: list[dict[str, Any]]
    nextCursor: str | None
    freshness: dict[str, Any]


class ExternalOpenOrdersResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    marketId: str | None = None
    orders: list[dict[str, Any]]
    openOrderCount: int
    truncated: bool
    snapshotSequence: int
    resync: dict[str, Any]


class CcxtV2VenueTradingFees(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class CcxtV2CurrenciesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class CcxtV2DepositWithdrawFeesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class ListingRequestCreate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    instrumentAdmin: str
    instrumentId: str
    code: str
    name: str
    decimals: int
    logoUrl: str
    category: Literal["crypto", "equities", "commodities", "fx", "indices", "memes"]
    quoteAsset: str
    tickSizeAtoms: str
    lotSizeAtoms: str
    minPrice: str
    maxPrice: str
    minQuantity: str
    maxQuantity: str
    minNotionalAtoms: str
    listingPriceAtoms: str
    makerReferencePriceAtoms: str
    noSecurityClaim: bool


class ListingRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    requester: dict[str, Any]
    marketId: str
    status: Literal["pending", "approved", "refused", "failed"]
    request: dict[str, Any]
    partnerLogoUrl: str
    storedLogoUrl: str | None
    timestamp: int
    datetime: str
    decidedAt: str | None
    refusalReason: str | None


ListingRequestList = list[dict[str, Any]]


class ListingRequestDeposit(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    instructions: dict[str, Any]
    state: dict[str, Any]
    arrivals: list[dict[str, Any]]
    depositConfirmedAt: str | None


class Organization(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    name: str
    slug: str
    logoUrl: str
    activeSubAccountCount: int
    activeSubAccountLimit: int
    state: Literal["active", "suspended"]
    motherAccountId: str | None
    motherAccountPartyId: str | None = None
    motherAccountUnavailableReason: Literal[
        "sub_account_mother_not_configured",
        "sub_account_mother_ambiguous",
        "sub_account_parent_not_linked",
        "sub_account_parent_without_party",
        "sub_account_parent_linked_elsewhere",
    ]
    visiblePages: dict[str, Any]
    timestamp: int
    datetime: str
    info: dict[str, Any]


class OrganizationKeyCurrent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    organizationId: str
    trade: bool
    subAccountId: str | None = None
    accountIds: list[str]
    permissions: dict[str, Any]


OrganizationMemberList = list[dict[str, Any]]


class OrganizationMemberPermissionsUpdate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    visiblePages: dict[str, Any]


class OrganizationMember(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    email: str
    role: Literal["owner", "admin", "member"]
    permissions: dict[str, Any]
    visiblePages: dict[str, Any]
    canWrite: bool
    timestamp: int
    datetime: str
    info: dict[str, Any]


class OrganizationListingOptions(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    settlementAsset: dict[str, Any]
    products: dict[str, Any]
    unknownTokenDecimalsDefault: float
    spotDefaultsByCategory: dict[str, dict[str, Any]]
    instruments: list[dict[str, Any]]
    registrars: list[dict[str, Any]]
    identityStatus: Literal["resolved", "ambiguous", "unresolved"]
    identityUnresolvedReason: str | None


class OrganizationListingRequestCreate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    instrumentAdmin: str
    instrumentId: str
    code: str
    name: str
    decimals: int
    logoUrl: str
    category: Literal["crypto", "equities", "commodities", "fx", "indices", "memes"]
    quoteAsset: str
    tickSizeAtoms: str
    lotSizeAtoms: str
    minPrice: str
    maxPrice: str
    minQuantity: str
    maxQuantity: str
    minNotionalAtoms: str
    listingPriceAtoms: str
    makerReferencePriceAtoms: str
    noSecurityClaim: bool
    depositClaim: dict[str, Any] | None = None


class OrganizationRegistrarInstrumentsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    registrarParty: str
    adminId: str
    registryBaseUrl: str
    supportedApis: dict[str, int]
    instruments: list[dict[str, Any]]
    nextPageToken: str | None


class PartnerSessionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    idToken: str
    nonce: str


class PartnerSessionCreated(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    token: str
    expiresAt: str
    partnerUserId: str
    email: str
    memberships: list[dict[str, Any]]


class PartnerSessionErrorResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: Literal[
        "AccountNotEnabled",
        "ArgumentsRequired",
        "AuthenticationError",
        "BadRequest",
        "BadSymbol",
        "DuplicateOrderId",
        "ExchangeError",
        "ExchangeNotAvailable",
        "InsufficientFunds",
        "InvalidOrder",
        "MarketClosed",
        "NotSupported",
        "OrderNotFound",
        "OrderImmediatelyFillable",
        "PermissionDenied",
        "RateLimitExceeded",
    ]
    message: str
    code: Literal[
        "promo_code_unknown",
        "promo_code_expired",
        "promo_code_exhausted",
        "account_not_eligible",
        "promo_code_already_redeemed",
        "invalid_request",
        "unauthorized",
        "forbidden",
        "not_found",
        "idempotency_key_required",
        "rate_limited",
        "operation_not_available",
        "feature_disabled",
        "kyc_required",
        "command_rejected",
        "xreserve_bridge_not_ready",
        "snapshot_unavailable",
        "service_degraded",
        "order_intake_stopped",
        "account_intake_stopped",
        "withdrawal_intake_stopped",
        "deposit_intake_stopped",
        "channel_disabled",
        "access_blocked",
        "access_not_allowlisted",
        "canton_offline",
        "dependency_unavailable",
        "account_legacy_excluded",
        "bot_fence_stale",
        "api_key_already_rotated",
        "passkey_registration_required",
        "passkey_rejected",
        "account_exists_sign_in",
        "registration_in_progress_recover",
        "malformed_command",
        "malformed_order_command",
        "unsupported_order_command",
        "duplicate_order_command",
        "idempotency_key_conflict",
        "unknown_market",
        "unknown_order",
        "invalid_account",
        "invalid_side",
        "invalid_order_id",
        "invalid_order_type",
        "market_order_unavailable",
        "invalid_price",
        "invalid_quantity",
        "invalid_leverage",
        "invalid_slippage",
        "market_halted",
        "duplicate_order_id",
        "market_not_open",
        "market_session_closed",
        "market_pre_close_cutoff",
        "reduce_only_required",
        "reduce_only_position_unavailable",
        "self_trade_prevented",
        "post_only_would_cross",
        "max_matches_exceeded",
        "insufficient_balance",
        "reduce_only_not_supported",
        "spot_disabled",
        "iceberg_not_supported",
        "invalid_iceberg_quantity",
        "risk_reserve_unavailable",
        "invalid_status_transition",
        "sequencer_rejected",
        "unknown_margin_account",
        "invalid_order_size",
        "withdrawals_blocked",
        "liquidation_candidate",
        "bad_debt",
        "insufficient_margin",
        "leverage_exceeds_market_max",
        "reserve_id_conflict",
        "unknown_reserve",
        "mark_unavailable",
        "insufficient_liquidity",
        "invalid_preview_request",
        "agents_spot_disabled",
        "agents_perps_disabled",
        "order_rejected_unmapped",
        "order_notional_below_minimum",
        "gtd_expire_time_in_past",
        "listing_request_requester_not_owned",
        "listing_request_requester_kind_unsupported",
        "listing_request_pending_exists",
        "listing_request_market_exists",
        "listing_request_issuer_unknown",
        "spot_quote_not_venue_settlement_asset",
        "listing_request_asset_exists",
        "listing_request_limits_out_of_range",
        "listing_request_market_shape_invalid",
        "listing_request_account_pending_limit",
        "listing_requests_not_accepted",
        "listing_request_logo_missing",
        "listing_request_deposit_not_confirmed",
        "listing_request_deposit_accept_pending",
        "listing_request_deposit_closed",
        "listing_request_logo_closed",
        "organization_not_found",
        "organization_permission_required",
        "organization_role_required",
        "partner_organization_required",
        "organization_key_required",
        "organization_key_malformed",
        "organization_key_unknown",
        "organization_key_revoked",
        "organization_key_store_unavailable",
        "organization_member_not_found",
        "organization_member_role_fixed",
        "organization_member_changed",
        "organization_owner_protected",
        "organization_last_owner",
        "sub_account_key_scope_refused",
        "sub_account_mother_not_configured",
        "sub_account_mother_ambiguous",
        "sub_account_parent_mismatch",
        "sub_account_parent_not_linked",
        "sub_account_parent_conflict",
        "sub_account_parent_without_party",
        "sub_account_limit_reached",
        "sub_account_name_taken",
        "sub_account_parent_linked_elsewhere",
        "sub_account_not_found",
        "sub_account_not_empty",
        "sub_account_holds_positions",
        "sub_account_holds_tokens",
        "sub_account_exposure_unavailable",
        "sub_account_external_transfer_refused",
        "engine_account_capacity_exceeded",
        "sub_account_transfer_pair_refused",
        "sub_account_transfer_asset_refused",
        "transfer_eligibility_insufficient",
        "transfer_blocked",
        "venue_halted",
        "account_unavailable",
        "recipient_not_found",
        "self_transfer_not_allowed",
        "recipient_closed",
        "sender_restricted",
        "internal_transfer_asset_refused",
        "organization_funding_decimals_conflict",
        "organization_funding_currency_reserved",
        "organization_funding_currency_ambiguous",
        "twap_duration_out_of_range",
        "twap_size_below_minimum",
        "twap_slice_below_lot",
        "parent_order_limit_reached",
        "market_product_mismatch",
        "product_history_scan_bound",
        "ioc_post_only_conflict",
        "ioc_iceberg_conflict",
        "limit_ioc_not_served_on_perps",
        "fok_post_only_conflict",
        "fok_iceberg_conflict",
        "limit_fok_not_served_on_perps",
        "gtd_expire_time_required",
        "expire_time_not_allowed",
        "limit_gtd_not_served_on_perps",
        "insufficient_orderbook_liquidity",
        "withdrawal_amount_below_fee",
        "spot_convert_market_unavailable",
        "spot_convert_invalid_lot_size",
        "spot_convert_below_min_notional",
        "spot_convert_sell_unfilled",
        "spot_convert_squid_failed_usdcx_kept",
        "partner_session_required",
        "partner_session_invalid",
        "partner_session_expired",
        "partner_session_revoked",
        "partner_session_store_unavailable",
        "partner_access_assertion_invalid",
        "partner_access_unavailable",
        "partner_not_invited",
        "partner_identity_invalid",
        "partner_identity_unavailable",
    ]
    retryable: bool
    timestamp: int
    datetime: str
    info: dict[str, Any]


PartnerOrganizationList = list[dict[str, Any]]


class PartnerWaitlistCreateRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    email: str
    organizationName: str
    contactName: str
    notes: str | None = None


class PartnerWaitlistRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    requestId: str
    email: str
    organizationName: str
    contactName: str
    notes: str | None
    status: Literal["pending", "approved", "rejected"]
    organizationId: str | None
    invitationId: str | None
    createdAtEpochMs: int
    reviewedAtEpochMs: int | None


class OrganizationMarketAnalytics(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    organizationId: str
    timestamp: int
    markets: list[dict[str, Any]]
    unavailable: list[Any]


class OrganizationFunding(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    free: dict[str, str]
    used: dict[str, str]
    total: dict[str, str]
    timestamp: int
    datetime: str
    info: dict[str, Any]


class OrganizationFeeTier(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    organizationId: str
    motherAccountId: str | None
    activeSubAccountCount: int
    inheritsToSubAccounts: bool
    tier: dict[str, Any] | None
    kind: Literal["standard", "internal_liquidity", "vip", "market_maker"]
    level: int | None
    name: str
    makerTenthBps: int
    takerTenthBps: int
    benefits: list[str]
    trailing30DayNotionalUsdAtoms: str | None
    trailing30DayNotionalUsd: str | None
    notionalAsOfEpochMs: int | None
    nextTier: dict[str, Any] | None
    ladder: list[dict[str, Any]]


class OrganizationKeyErrorResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: Literal[
        "AccountNotEnabled",
        "ArgumentsRequired",
        "AuthenticationError",
        "BadRequest",
        "BadSymbol",
        "DuplicateOrderId",
        "ExchangeError",
        "ExchangeNotAvailable",
        "InsufficientFunds",
        "InvalidOrder",
        "MarketClosed",
        "NotSupported",
        "OrderNotFound",
        "OrderImmediatelyFillable",
        "PermissionDenied",
        "RateLimitExceeded",
    ]
    message: str
    code: Literal[
        "promo_code_unknown",
        "promo_code_expired",
        "promo_code_exhausted",
        "account_not_eligible",
        "promo_code_already_redeemed",
        "invalid_request",
        "unauthorized",
        "forbidden",
        "not_found",
        "idempotency_key_required",
        "rate_limited",
        "operation_not_available",
        "feature_disabled",
        "kyc_required",
        "command_rejected",
        "xreserve_bridge_not_ready",
        "snapshot_unavailable",
        "service_degraded",
        "order_intake_stopped",
        "account_intake_stopped",
        "withdrawal_intake_stopped",
        "deposit_intake_stopped",
        "channel_disabled",
        "access_blocked",
        "access_not_allowlisted",
        "canton_offline",
        "dependency_unavailable",
        "account_legacy_excluded",
        "bot_fence_stale",
        "api_key_already_rotated",
        "passkey_registration_required",
        "passkey_rejected",
        "account_exists_sign_in",
        "registration_in_progress_recover",
        "malformed_command",
        "malformed_order_command",
        "unsupported_order_command",
        "duplicate_order_command",
        "idempotency_key_conflict",
        "unknown_market",
        "unknown_order",
        "invalid_account",
        "invalid_side",
        "invalid_order_id",
        "invalid_order_type",
        "market_order_unavailable",
        "invalid_price",
        "invalid_quantity",
        "invalid_leverage",
        "invalid_slippage",
        "market_halted",
        "duplicate_order_id",
        "market_not_open",
        "market_session_closed",
        "market_pre_close_cutoff",
        "reduce_only_required",
        "reduce_only_position_unavailable",
        "self_trade_prevented",
        "post_only_would_cross",
        "max_matches_exceeded",
        "insufficient_balance",
        "reduce_only_not_supported",
        "spot_disabled",
        "iceberg_not_supported",
        "invalid_iceberg_quantity",
        "risk_reserve_unavailable",
        "invalid_status_transition",
        "sequencer_rejected",
        "unknown_margin_account",
        "invalid_order_size",
        "withdrawals_blocked",
        "liquidation_candidate",
        "bad_debt",
        "insufficient_margin",
        "leverage_exceeds_market_max",
        "reserve_id_conflict",
        "unknown_reserve",
        "mark_unavailable",
        "insufficient_liquidity",
        "invalid_preview_request",
        "agents_spot_disabled",
        "agents_perps_disabled",
        "order_rejected_unmapped",
        "order_notional_below_minimum",
        "gtd_expire_time_in_past",
        "listing_request_requester_not_owned",
        "listing_request_requester_kind_unsupported",
        "listing_request_pending_exists",
        "listing_request_market_exists",
        "listing_request_issuer_unknown",
        "spot_quote_not_venue_settlement_asset",
        "listing_request_asset_exists",
        "listing_request_limits_out_of_range",
        "listing_request_market_shape_invalid",
        "listing_request_account_pending_limit",
        "listing_requests_not_accepted",
        "listing_request_logo_missing",
        "listing_request_deposit_not_confirmed",
        "listing_request_deposit_accept_pending",
        "listing_request_deposit_closed",
        "listing_request_logo_closed",
        "organization_not_found",
        "organization_permission_required",
        "organization_role_required",
        "partner_organization_required",
        "organization_key_required",
        "organization_key_malformed",
        "organization_key_unknown",
        "organization_key_revoked",
        "organization_key_store_unavailable",
        "organization_member_not_found",
        "organization_member_role_fixed",
        "organization_member_changed",
        "organization_owner_protected",
        "organization_last_owner",
        "sub_account_key_scope_refused",
        "sub_account_mother_not_configured",
        "sub_account_mother_ambiguous",
        "sub_account_parent_mismatch",
        "sub_account_parent_not_linked",
        "sub_account_parent_conflict",
        "sub_account_parent_without_party",
        "sub_account_limit_reached",
        "sub_account_name_taken",
        "sub_account_parent_linked_elsewhere",
        "sub_account_not_found",
        "sub_account_not_empty",
        "sub_account_holds_positions",
        "sub_account_holds_tokens",
        "sub_account_exposure_unavailable",
        "sub_account_external_transfer_refused",
        "engine_account_capacity_exceeded",
        "sub_account_transfer_pair_refused",
        "sub_account_transfer_asset_refused",
        "transfer_eligibility_insufficient",
        "transfer_blocked",
        "venue_halted",
        "account_unavailable",
        "recipient_not_found",
        "self_transfer_not_allowed",
        "recipient_closed",
        "sender_restricted",
        "internal_transfer_asset_refused",
        "organization_funding_decimals_conflict",
        "organization_funding_currency_reserved",
        "organization_funding_currency_ambiguous",
        "twap_duration_out_of_range",
        "twap_size_below_minimum",
        "twap_slice_below_lot",
        "parent_order_limit_reached",
        "market_product_mismatch",
        "product_history_scan_bound",
        "ioc_post_only_conflict",
        "ioc_iceberg_conflict",
        "limit_ioc_not_served_on_perps",
        "fok_post_only_conflict",
        "fok_iceberg_conflict",
        "limit_fok_not_served_on_perps",
        "gtd_expire_time_required",
        "expire_time_not_allowed",
        "limit_gtd_not_served_on_perps",
        "insufficient_orderbook_liquidity",
        "withdrawal_amount_below_fee",
        "spot_convert_market_unavailable",
        "spot_convert_invalid_lot_size",
        "spot_convert_below_min_notional",
        "spot_convert_sell_unfilled",
        "spot_convert_squid_failed_usdcx_kept",
        "partner_session_required",
        "partner_session_invalid",
        "partner_session_expired",
        "partner_session_revoked",
        "partner_session_store_unavailable",
        "partner_access_assertion_invalid",
        "partner_access_unavailable",
        "partner_not_invited",
        "partner_identity_invalid",
        "partner_identity_unavailable",
        "organization_key_not_found",
        "organization_key_not_active",
        "organization_key_limit_reached",
        "organization_key_name_taken",
        "organization_key_scope_exceeds_maker",
    ]
    retryable: bool
    timestamp: int
    datetime: str
    info: dict[str, Any]


class OrganizationAffiliate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    organizationId: str
    motherAccountId: str | None
    enrolled: bool
    applicationStatus: Literal[
        "not_applied", "pending", "approved", "rejected", "legacy_review"
    ]
    affiliateId: str | None
    referralCode: str | None
    signupUrl: str | None
    shareBps: int | None
    referralsTotal: int
    referralsQualified: int
    earnings: list[dict[str, Any]]


OrganizationMotherOnboardingInit = dict[str, Any]


class OrganizationMotherOnboardingCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    dfnsUserId: str
    temporaryAuthenticationToken: str
    firstFactorCredential: dict[str, Any]
    secondFactorCredential: dict[str, Any] | None = None


OrganizationMotherOnboardingComplete = dict[str, Any]


class OrganizationMotherOnboardingPartyCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    dfnsUserId: str
    dfnsBearerToken: str
    approvals: list[Any]


class OrganizationMotherOnboardingActive(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    status: Literal["active"]
    organizationId: str
    motherAccountId: str
    motherAccountPartyId: str | None
    dfnsUserId: str | None = None
    alreadyProvisioned: bool
    depositAddress: dict[str, Any] | None = None


class AccountDepositAddressResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    custodyPartyId: str
    memo: str
    supportedAssets: list[dict[str, Any]]
    feeUsd: Literal["0"]
    routing: Literal["direct_custody_memo"]


class ExternalTransferHistoryV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: Literal["external-transfer-history/v1"]
    accountId: str
    kind: (
        Literal[
            "deposit",
            "withdrawal",
            "agent_fund",
            "agent_withdraw",
            "agent_delete_refund",
            "spot_token_credit",
            "transfer_in",
            "transfer_out",
        ]
        | None
    ) = None
    transfers: list[dict[str, Any]]
    nextCursor: str | None
    freshness: dict[str, Any]


class SquidWidgetSessionResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    apiUrl: str
    expiresAtEpochMs: int
    partyId: str
    custodyMode: Literal["omnibus", "personal"] | None = None


class SquidQuoteV2Request(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    fromChain: str
    fromToken: str | None = None
    fromAmount: str | None = None
    fromAddress: str | None = None
    refundAddress: str | None = None
    toChain: str | None = None
    toToken: str | None = None
    toAddress: str | None = None
    slippage: float | None = None
    sourceAsset: str | None = None
    sourceAmountAtoms: str | None = None
    sellSlippageBps: int | None = None


class SquidQuoteV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    toAmount: str
    toAmountMin: str | None = None
    fromAmount: str | None = None
    fromToken: str | None = None
    toToken: str | None = None
    toChain: str | None = None
    exchangeRate: str | None = None
    estimatedRouteDurationSeconds: float | None = None
    priceImpact: str | None = None
    slippage: float | None = None
    quoteId: str | None = None
    feeCosts: list[dict[str, Any]] | None = None
    edelWithdrawalFeeAtoms: str | None = None
    spotSellLeg: dict[str, Any] | None = None


class OrganizationMotherWithdrawalRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    asset: str
    amount: str
    destination: str | None = None
    destinationPartyId: str | None = None
    squidSwap: dict[str, Any] | None = None


class ExternalWithdrawalV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: Literal["external-withdrawal/v1"]
    withdrawalId: str
    accountId: str
    asset: str
    amount: str
    status: Literal[
        "requested", "reserved", "authorized", "submitted", "blocked", "paid"
    ]
    lastSequence: int
    idempotencyKey: str | None = None
    destinationPartyId: str | None = None
    receiveAmount: str | None = None
    payoutAmount: str | None = None
    fee: dict[str, Any] | None = None
    squidSwap: dict[str, Any] | None = None
    spotConvert: dict[str, Any] | None = None


class OrganizationMotherLinkCandidates(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    organizationId: str
    motherAccountId: str | None
    motherAccountPartyId: str | None
    candidates: list[dict[str, Any]]


class OrganizationMotherLinkRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str


OrganizationDepositList = list[dict[str, Any]]


class ListingRequestLogoReplace(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    logoUrl: str
    reason: str


class ListingRequestLogoChange(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    requestId: str
    state: Literal["applied", "waiting_operator"]
    actor: dict[str, Any]
    previousLogoUrl: str
    logoUrl: str
    reason: str
    timestamp: int
    datetime: str


OrganizationKeyList = list[dict[str, Any]]


class OrganizationKeyCreate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: str
    subAccountId: str | None = None
    permissions: dict[str, Any] | None = None
    scope: Literal["read", "read_write"] | None = None
    trade: bool | None = None


class OrganizationKeyCreated(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    name: str
    scope: Literal["read", "read_write"]
    permissions: dict[str, Any]
    prefix: str
    subAccountId: str | None = None
    createdAt: str
    lastUsedAt: str | None
    revokedAt: str | None
    secret: str


class OrganizationKey(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    name: str
    scope: Literal["read", "read_write"]
    permissions: dict[str, Any]
    prefix: str
    subAccountId: str | None = None
    createdAt: str
    lastUsedAt: str | None
    revokedAt: str | None


class OrganizationSubAccountCreate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    parentAccountId: str | None = None
    name: str | None = None


class OrganizationSubAccount(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    name: str | None
    parentAccountId: str
    timestamp: int
    datetime: str
    info: dict[str, Any]


OrganizationSubAccountList = list[dict[str, Any]]


class OrganizationMotherBalance(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    free: dict[str, float]
    used: dict[str, float | None]
    total: dict[str, float]
    info: dict[str, Any]


CcxtV2TradesResponse = list[dict[str, Any]]

CcxtV2OrdersResponse = list[dict[str, Any]]


class OrganizationSubAccountUpdate(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: str | None


class OrganizationSubAccountClosePreview(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    parentAccountId: str
    state: Literal["active", "closing", "deleted"]
    openSpotOrdersCount: int
    openPerpOrdersCount: int
    armedOrdersCount: int
    openOrdersCount: int
    openPositionsCount: int
    activeKeysCount: int
    freeBalance: str
    estimatedReturnAmount: str
    collateralAsset: str
    perpPositions: list[dict[str, Any]]
    spotTokens: list[dict[str, Any]]
    pendingStep: (
        Literal[
            "cancel_orders",
            "reconcile_settlement",
            "close_positions",
            "return_balance",
            "unlink",
        ]
        | None
    ) = None
    progress: dict[str, Any] | None = None
    returnedAmount: str | None = None
    returnedAsset: str | None = None
    transferId: str | None = None
    transferIds: list[str] | None = None


OrganizationSubAccountCloseResult = dict[str, Any]


class OrganizationSubAccountTransferRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: str
    amount: str | float
    fromAccount: str
    toAccount: str


class OrganizationSubAccountTransfer(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    timestamp: int
    datetime: str
    currency: str
    amount: str
    fromAccount: str
    toAccount: str
    status: Literal["ok", "pending", "failed"]
    balanceBefore: str | None = None
    balanceAfter: str | None = None
    fromBalanceBefore: str | None = None
    fromBalanceAfter: str | None = None
    toBalanceBefore: str | None = None
    toBalanceAfter: str | None = None
    info: dict[str, Any]


OrganizationSubAccountTransferList = list[dict[str, Any]]


class InternalUserTransferChallengeRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    recipient: str
    asset: str
    amount: str | float | None = None
    amountAtoms: str | None = None
    idempotencyKey: str | None = None
    memo: str | None = None


class InternalUserTransferChallenge(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    challenge: str
    challengeIdentifier: str
    allowCredentials: dict[str, Any]
    userVerification: Literal["required", "preferred", "discouraged"]


class InternalUserTransferRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    recipient: str
    asset: str
    amount: str | float | None = None
    amountAtoms: str | None = None
    idempotencyKey: str | None = None
    memo: str | None = None
    approval: dict[str, Any] | None = None


class InternalUserTransferReceipt(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    transferId: str
    status: Literal["completed", "pending"]
    asset: str
    amount: str
    amountAtoms: str
    fee: Literal["0"]
    senderAccountId: str
    recipientAccountId: str
    memo: str | None
    createdAt: str


class InternalUserTransferRecipient(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    displayLabel: str
    eligible: bool


class InternalUserTransferList(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    transfers: list[dict[str, Any]]


class InternalTransferContactsList(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    saved: list[dict[str, Any]]
    recent: list[dict[str, Any]]


class SaveInternalTransferContactRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    recipientEmail: str
    nickname: str | None = None


class SaveInternalTransferContactResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    contact: dict[str, Any]


class DeleteInternalTransferContactRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    recipientEmail: str


class DeleteInternalTransferContactResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    ok: bool


OrganizationInvitationCreate = dict[str, Any]


class OrganizationInvitation(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    organizationId: str
    email: str
    role: Literal["owner", "admin", "member"]
    permissions: dict[str, Any]
    visiblePages: dict[str, Any]
    state: Literal["open", "accepted", "withdrawn", "expired"]
    expiresAt: str
    timestamp: int
    datetime: str
    info: dict[str, Any]


class OrganizationInvitationErrorResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    name: Literal[
        "AccountNotEnabled",
        "ArgumentsRequired",
        "AuthenticationError",
        "BadRequest",
        "BadSymbol",
        "DuplicateOrderId",
        "ExchangeError",
        "ExchangeNotAvailable",
        "InsufficientFunds",
        "InvalidOrder",
        "MarketClosed",
        "NotSupported",
        "OrderNotFound",
        "OrderImmediatelyFillable",
        "PermissionDenied",
        "RateLimitExceeded",
    ]
    message: str
    code: Literal[
        "promo_code_unknown",
        "promo_code_expired",
        "promo_code_exhausted",
        "account_not_eligible",
        "promo_code_already_redeemed",
        "invalid_request",
        "unauthorized",
        "forbidden",
        "not_found",
        "idempotency_key_required",
        "rate_limited",
        "operation_not_available",
        "feature_disabled",
        "kyc_required",
        "command_rejected",
        "xreserve_bridge_not_ready",
        "snapshot_unavailable",
        "service_degraded",
        "order_intake_stopped",
        "account_intake_stopped",
        "withdrawal_intake_stopped",
        "deposit_intake_stopped",
        "channel_disabled",
        "access_blocked",
        "access_not_allowlisted",
        "canton_offline",
        "dependency_unavailable",
        "account_legacy_excluded",
        "bot_fence_stale",
        "api_key_already_rotated",
        "passkey_registration_required",
        "passkey_rejected",
        "account_exists_sign_in",
        "registration_in_progress_recover",
        "malformed_command",
        "malformed_order_command",
        "unsupported_order_command",
        "duplicate_order_command",
        "idempotency_key_conflict",
        "unknown_market",
        "unknown_order",
        "invalid_account",
        "invalid_side",
        "invalid_order_id",
        "invalid_order_type",
        "market_order_unavailable",
        "invalid_price",
        "invalid_quantity",
        "invalid_leverage",
        "invalid_slippage",
        "market_halted",
        "duplicate_order_id",
        "market_not_open",
        "market_session_closed",
        "market_pre_close_cutoff",
        "reduce_only_required",
        "reduce_only_position_unavailable",
        "self_trade_prevented",
        "post_only_would_cross",
        "max_matches_exceeded",
        "insufficient_balance",
        "reduce_only_not_supported",
        "spot_disabled",
        "iceberg_not_supported",
        "invalid_iceberg_quantity",
        "risk_reserve_unavailable",
        "invalid_status_transition",
        "sequencer_rejected",
        "unknown_margin_account",
        "invalid_order_size",
        "withdrawals_blocked",
        "liquidation_candidate",
        "bad_debt",
        "insufficient_margin",
        "leverage_exceeds_market_max",
        "reserve_id_conflict",
        "unknown_reserve",
        "mark_unavailable",
        "insufficient_liquidity",
        "invalid_preview_request",
        "agents_spot_disabled",
        "agents_perps_disabled",
        "order_rejected_unmapped",
        "order_notional_below_minimum",
        "gtd_expire_time_in_past",
        "listing_request_requester_not_owned",
        "listing_request_requester_kind_unsupported",
        "listing_request_pending_exists",
        "listing_request_market_exists",
        "listing_request_issuer_unknown",
        "spot_quote_not_venue_settlement_asset",
        "listing_request_asset_exists",
        "listing_request_limits_out_of_range",
        "listing_request_market_shape_invalid",
        "listing_request_account_pending_limit",
        "listing_requests_not_accepted",
        "listing_request_logo_missing",
        "listing_request_deposit_not_confirmed",
        "listing_request_deposit_accept_pending",
        "listing_request_deposit_closed",
        "listing_request_logo_closed",
        "organization_not_found",
        "organization_permission_required",
        "organization_role_required",
        "partner_organization_required",
        "organization_key_required",
        "organization_key_malformed",
        "organization_key_unknown",
        "organization_key_revoked",
        "organization_key_store_unavailable",
        "organization_member_not_found",
        "organization_member_role_fixed",
        "organization_member_changed",
        "organization_owner_protected",
        "organization_last_owner",
        "sub_account_key_scope_refused",
        "sub_account_mother_not_configured",
        "sub_account_mother_ambiguous",
        "sub_account_parent_mismatch",
        "sub_account_parent_not_linked",
        "sub_account_parent_conflict",
        "sub_account_parent_without_party",
        "sub_account_limit_reached",
        "sub_account_name_taken",
        "sub_account_parent_linked_elsewhere",
        "sub_account_not_found",
        "sub_account_not_empty",
        "sub_account_holds_positions",
        "sub_account_holds_tokens",
        "sub_account_exposure_unavailable",
        "sub_account_external_transfer_refused",
        "engine_account_capacity_exceeded",
        "sub_account_transfer_pair_refused",
        "sub_account_transfer_asset_refused",
        "transfer_eligibility_insufficient",
        "transfer_blocked",
        "venue_halted",
        "account_unavailable",
        "recipient_not_found",
        "self_transfer_not_allowed",
        "recipient_closed",
        "sender_restricted",
        "internal_transfer_asset_refused",
        "organization_funding_decimals_conflict",
        "organization_funding_currency_reserved",
        "organization_funding_currency_ambiguous",
        "twap_duration_out_of_range",
        "twap_size_below_minimum",
        "twap_slice_below_lot",
        "parent_order_limit_reached",
        "market_product_mismatch",
        "product_history_scan_bound",
        "ioc_post_only_conflict",
        "ioc_iceberg_conflict",
        "limit_ioc_not_served_on_perps",
        "fok_post_only_conflict",
        "fok_iceberg_conflict",
        "limit_fok_not_served_on_perps",
        "gtd_expire_time_required",
        "expire_time_not_allowed",
        "limit_gtd_not_served_on_perps",
        "insufficient_orderbook_liquidity",
        "withdrawal_amount_below_fee",
        "spot_convert_market_unavailable",
        "spot_convert_invalid_lot_size",
        "spot_convert_below_min_notional",
        "spot_convert_sell_unfilled",
        "spot_convert_squid_failed_usdcx_kept",
        "partner_session_required",
        "partner_session_invalid",
        "partner_session_expired",
        "partner_session_revoked",
        "partner_session_store_unavailable",
        "partner_access_assertion_invalid",
        "partner_access_unavailable",
        "partner_not_invited",
        "partner_identity_invalid",
        "partner_identity_unavailable",
        "organization_member_exists",
        "organization_invitation_open_exists",
        "organization_owner_exists",
        "organization_invitation_not_found",
        "organization_invitation_not_open",
    ]
    retryable: bool
    timestamp: int
    datetime: str
    info: dict[str, Any]


OrganizationInvitationList = list[dict[str, Any]]

CcxtV2MarketsResponse = list[dict[str, Any]]

CcxtV2UpcomingMarketsResponse = list[dict[str, Any]]

CcxtV2MarketStatsResponse = dict[str, Any]


class CcxtV2FundingRatesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class CcxtV2TickersResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class CcxtV2VenueTotalsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    timestamp: int
    datetime: str
    readState: Literal["complete", "partial"]
    unreadSymbols: list[str]
    totals: list[dict[str, Any]]


CcxtV2OhlcvResponse = list[list[Any]]

CcxtV2PublicTradesResponse = list[dict[str, Any]]


class CcxtV2OrderBookResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str
    bids: list[list[Any]]
    asks: list[list[Any]]
    nonce: int
    info: dict[str, Any]
    timestamp: int | None = None
    datetime: str | None = None


CcxtV2BalanceResponse = dict[str, dict[str, Any]]

CcxtV2PositionsResponse = list[dict[str, Any]]

CcxtV2CreateOrdersRequest = list[dict[str, Any]]

CcxtV2CreateOrdersResponse = list[dict[str, Any]]

CcxtV2CreateOrderRequest = dict[str, Any]

CcxtV2Order = dict[str, Any]


class CcxtV2CreateTwapOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str
    side: Literal["buy", "sell"]
    amount: float
    duration: int
    params: dict[str, Any] | None = None


class CcxtV2TwapOrder(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    id: str
    clientOrderId: str | None
    symbol: str
    timestamp: int
    datetime: str
    lastTradeTimestamp: Any
    lastUpdateTimestamp: int
    status: Literal["open", "closed", "canceled", "expired", "rejected"]
    side: Literal["buy", "sell"]
    type: Literal["twap"]
    price: float | None
    average: float | None = None
    amount: float
    filled: float
    remaining: float
    cost: float
    postOnly: bool
    reduceOnly: bool
    trades: list[dict[str, Any]]
    fee: Any
    info: dict[str, Any]


class CcxtV2CancelOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str
    params: dict[str, Any] | None = None


class CcxtV2CancelOrdersRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    ids: list[str]
    symbol: str
    params: dict[str, Any] | None = None


CcxtV2CancelOrdersResponse = list[dict[str, Any]]


class CcxtV2CancelAllOrdersRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str
    params: dict[str, Any] | None = None


CcxtV2CancelAllOrdersResponse = list[dict[str, Any]]


class PartySetupRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    approval: dict[str, Any] | None = None
    transferPreapproval: bool | None = None


class PartySetupResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    consentState: Literal[
        "absent", "pending", "active", "revoked", "package_unavailable"
    ]
    challenge: dict[str, Any] | None = None
    failure: dict[str, Any] | None = None


DfnsPartyOnboardingInitResponse = dict[str, Any]

DfnsPartyOnboardingStatusResponse = dict[str, Any]


class SquidQuoteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    fromChain: str
    fromToken: str | None = None
    fromAmount: str
    fromAddress: str | None = None
    refundAddress: str | None = None
    toChain: str | None = None
    toToken: str | None = None
    toAddress: str | None = None
    slippage: float | None = None


class SquidQuoteResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    toAmount: str
    toAmountMin: str | None = None
    fromAmount: str | None = None
    fromToken: str | None = None
    toToken: str | None = None
    toChain: str | None = None
    exchangeRate: str | None = None
    estimatedRouteDurationSeconds: float | None = None
    priceImpact: str | None = None
    slippage: float | None = None
    quoteId: str | None = None
    feeCosts: list[dict[str, Any]] | None = None


XreserveDepositResponse = dict[str, Any]


class XreserveMintRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    attestationId: str
    approval: dict[str, Any] | None = None


XreserveMintResponse = dict[str, Any]

DepositDelegationStatus = dict[str, Any]


class DepositDelegationRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    approval: dict[str, Any] | None = None


class DepositDelegationResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    state: Literal["active", "missing", "expired", "factory_rotated"]
    challenge: dict[str, Any] | None = None
    failure: dict[str, Any] | None = None


class DfnsPartyOnboardingCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    approvals: list[Any]


class DfnsPartyOnboardingCompleteResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    partyId: str
    status: str


class LocalSigningWalletResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    environment: Literal["local", "development"]
    accountId: str
    partyId: str
    ownerKind: str
    status: str


class FaucetGrantResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    asset: Literal["USD.E", "USDCx"]
    amountAtoms: str
    fundingIntentId: str
    status: Literal["available", "deposit_bound", "consumed", "cancelled"]
    replayed: bool
    spotTokenGrantError: str | None = None
    spotTokens: list[dict[str, Any]] | None = None


class InboundUsdcxDepositsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    offers: list[dict[str, Any]]


class LocalSigningDepositDiscoveryResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    environment: Literal["local", "development", "staging", "production"]
    accountId: str
    intents: list[dict[str, Any]]
    spotTokens: list[dict[str, Any]] | None = None


LocalSigningDepositPrepareRequest = dict[str, Any]

LocalSigningDepositPrepareResponse = dict[str, Any]

LocalSigningDepositConfirmBody = dict[str, Any]

LocalSigningDepositConfirmAnswer = dict[str, Any]


class ExternalAccountMarketFavoritesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    favorites: list[dict[str, Any]]


class ExternalMarketFavoriteResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    marketId: str
    favorite: bool


class AgentConnectStartRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    clientName: str
    clientVersion: str | None = None
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    lifetimeSeconds: int | None = None


class AgentConnectStartResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    connectCode: str
    userCode: str
    verificationUrl: str
    expiresInSeconds: int
    intervalSeconds: int
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    keyLifetimeSeconds: int


class AgentConnectCompleteRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    connectCode: str


AgentConnectCompleteResponse = dict[str, Any]


class AgentConnectGrantResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    userCode: str
    clientName: str
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    keyLifetimeSeconds: int


class AgentConnectApproveRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    userCode: str
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    keyLifetimeSeconds: int | None = None


class AgentConnectApproveResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    clientName: str
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    keyLifetimeSeconds: int
    approvedAtEpochMs: int
    redirectUrl: str | None = None


class ApiKeySummary(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    keyId: str
    accountId: str
    principalKind: Literal["agent", "bot", "test_client"]
    displayPrefix: str
    scopes: list[Literal["read", "trade", "agents", "funding"]]
    state: Literal["active", "expired", "revoked"]
    createdAtEpochMs: int
    expiresAtEpochMs: int
    revokedAtEpochMs: int | None
    lastUsedAtEpochMs: int | None


class ApiKeyListResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    keys: list[dict[str, Any]]


class ApiKeyRevokeResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    key: dict[str, Any]


class AccountProfileResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    accountIds: list[str]
    environment: Literal["local", "development", "staging", "production"]
    email: dict[str, Any] | None
    signInProviders: list[dict[str, Any]] | None
    passkeys: dict[str, Any] | None
    kyc: dict[str, Any] | None
    party: dict[str, Any] | None
    apiKeys: dict[str, Any] | None
    agentAccounts: list[dict[str, Any]] | None
    keyCustody: Literal["service_held", "delegated"]
    unavailable: list[dict[str, Any]]


class AccountPasskeysResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    relyingPartyId: str
    passkeys: list[dict[str, Any]]


AccountPasskeyAddRequest = dict[str, Any]

AccountPasskeyAddResponse = dict[str, Any]

AccountPasskeyCodeRequest = dict[str, Any]

AccountPasskeyCodeResponse = dict[str, Any]

AccountSetupKeyAddRequest = dict[str, Any]

AccountSetupKeyAddResponse = dict[str, Any]

DepositKeyAddRequest = dict[str, Any]

DepositKeyAddResponse = dict[str, Any]

AccountSetupKeyDeactivateRequest = dict[str, Any]

AccountSetupKeyDeactivateResponse = dict[str, Any]


class CreateAgentDeploymentRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    strategySource: Literal["strategy_lab"]
    strategyCode: str
    marketId: str | None = None
    marketSelection: dict[str, Any] | None = None
    agentAccountId: str | None = None
    modelChoice: dict[str, Any] | None = None
    mode: Literal["paper", "live"]
    parameters: dict[str, Any]


class AgentDeploymentResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    deployment: dict[str, Any]


class AgentDeploymentListResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    deployments: list[dict[str, Any]]
    agentLimit: dict[str, Any]


class TranslateAgentPineRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    text: str
    strategyId: str | None = None
    modelId: str | None = None


class AgentPineTranslation(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pine: str | None
    valid: bool
    errors: list[str]
    refusalReason: (
        Literal[
            "grid_orders",
            "dca_schedule",
            "twap_execution",
            "position_state",
            "unsupported_builtin",
            "multi_timeframe",
            "multi_symbol",
            "time_filter",
            "outside_subset",
        ]
        | None
    ) = None
    model: dict[str, Any] | None = None


class AgentBacktestRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    strategyCode: str
    marketId: str
    timeframe: Literal[
        "1m", "3m", "5m", "15m", "30m", "1h", "2h", "4h", "8h", "12h", "1d", "3d", "1w"
    ]
    initialCapital: str | None = None
    series: Literal["trade", "index"] | None = None
    fromEpochMs: int
    toEpochMs: int
    horizonTrades: int | None = None
    seed: int | None = None
    feeBps: float | None = None
    slippageBps: float | None = None


class AgentBacktestResult(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    marketId: str
    pnlAsset: str
    timeframe: Literal[
        "1m", "3m", "5m", "15m", "30m", "1h", "2h", "4h", "8h", "12h", "1d", "3d", "1w"
    ]
    series: str
    seriesLabel: Literal["trade price series", "index price series"]
    seriesNote: str
    window: dict[str, Any]
    barCount: int
    initialCapital: float
    feeBps: float
    slippageBps: float
    assumptions: dict[str, Any]
    summary: dict[str, Any]
    probability: dict[str, Any]
    chart: dict[str, Any]


class AgentPositionCloseResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    deploymentId: str
    closes: list[dict[str, Any]]


class SetAgentModelRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    modelId: str | None
    fallbackModelId: str | None = None
    acceptThirdParty: bool | None = None


class RenameAgentRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    displayName: str


class AgentChatRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    requestId: str
    presetId: Literal[
        "market", "strategy", "last_trade", "position_pnl", "risk_limits", "next_trade"
    ]


class AgentChatResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    message: dict[str, Any]


class AgentChatListResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    messages: list[dict[str, Any]]
    nextBeforeMessageId: str | None


class AgentChatPresetListResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    presets: list[dict[str, Any]]


class SupportConversationListResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    conversations: list[dict[str, Any]]


class SupportCreateConversationRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    pass


class SupportConversationResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    conversation: dict[str, Any]


class SupportConversationDetailResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    conversation: dict[str, Any]
    messages: list[dict[str, Any]]


class SupportSendMessageRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    clientMessageId: str
    text: str


class SupportMessageDeltaEvent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    text: str


class SupportMessageDoneEvent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    message: dict[str, Any]


class SupportConversationEscalatedEvent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    conversation: dict[str, Any]


class SupportStreamErrorEvent(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    code: Literal["rate_limited", "unavailable", "refused"]


class AgentActionsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    deployment: dict[str, Any]
    actions: list[dict[str, Any]]
    paperPnl: dict[str, Any] | None
    paperPnlByMarket: list[dict[str, Any]]
    nextAfterActionId: str | None


class AgentFillDecisionResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    deploymentId: str
    marketId: str
    fill: dict[str, Any]
    basis: Literal[
        "strategy_signal",
        "skill_exit",
        "owner_close",
        "venue_order",
        "not_linked",
        "decision_mismatch",
        "decision_malformed",
    ]
    explanation: str
    decision: dict[str, Any] | None


class AgentSkillsResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    deploymentId: str
    skills: list[dict[str, Any]]
    config: dict[str, Any]
    paperWalletQuoteUnits: int | None


class AgentStrategyResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    deploymentId: str
    strategySource: Literal["strategy_lab"]
    strategyCode: str
    strategyVersion: str


class AgentModelFeesResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    deploymentId: str
    accruedFeeMicroUsd: str
    unpaidFeeMicroUsd: str
    meteredCallCount: int
    lastAccruedAtEpochMs: int | None
    wallet: dict[str, Any]
    payable: bool | None
    pauseReason: Literal["owner_request", "fees_unpaid", "trading_flag"]
    priceMarkupBps: float
    collection: str
    settlements: dict[str, Any] | None = None


class AccountPerformanceSnapshot(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    accountId: str
    episodeCursorOrdinal: int
    journalSequence: int
    marketDataSequence: int
    fundingSequence: int
    account: dict[str, Any]
    markets: list[dict[str, Any]]


class OwnerAgentTestFundingRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    amount: str


class OwnerAgentTestFundingResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    fundingKind: str
    status: str
    replayed: bool
    agentAccountId: str
    environment: Literal["local", "development", "staging"]
    asset: Literal["USD.E", "USDCx"]
    decimals: int
    amount: str
    amountAtoms: str
    fundingId: str
    depositId: str
    ledgerEventId: str
    ledgerOffset: str
    resultingBalance: str
    resultingBalanceAtoms: str
    dailyLimitAtoms: str | None
    dailyRemainingAtoms: str | None
    dailyResetAtEpochMs: int | None


class AgentFundingPrepareRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    amount: str


class AgentFundingPrepareResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    funding: dict[str, Any]
    challenge: dict[str, Any] | None


AgentFundingConfirmRequest = dict[str, Any]


class AgentFundingConfirmResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    status: Literal[
        "approval_required",
        "owner_signature_required",
        "prepared",
        "submitted",
        "credited",
        "settled",
        "refused",
        "expired",
    ]
    funding: dict[str, Any]
    challenge: dict[str, Any] | None = None


class AgentReturnRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    amount: str


class AgentAutoMarketSelectionResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    auto: dict[str, Any]
    maxMarkets: int


class AgentStrategyCatalogResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    strategies: list[dict[str, Any]]


class AgentMoneyEstimateCatalog(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    marketId: str
    generatedAtEpochMs: int | None
    estimates: list[dict[str, Any]]


AgentMoneyScenarioRequest = dict[str, Any]


class AgentMoneyScenarioResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: str
    status: Literal["estimated", "unavailable"]
    reason: Literal[
        "history_unavailable",
        "market_data_stale",
        "book_depth_unavailable",
        "funding_unavailable",
        "target_unreachable",
        "invalid_input",
    ]
    message: str | None
    marketId: str
    strategyId: str
    mode: Literal["deposit", "target_profit"]
    days: int
    depositUsd: str | None
    targetProfitUsd: str | None
    estimatedNetProfitUsd: str | None
    rangeUsd: dict[str, Any] | None
    basis: dict[str, Any] | None
    label: str


class AgentModelCatalogResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    costBasis: str
    entryGate: dict[str, Any]
    ownerFunding: dict[str, Any]
    models: list[dict[str, Any]]
    listings: list[dict[str, Any]]
    harnesses: list[dict[str, Any]]


VenueCollateralRead = dict[str, Any]


class DepositCapabilitiesRead(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    faucet: dict[str, Any]
    cantonWallet: dict[str, Any]
    xreserve: dict[str, Any]
    squid: dict[str, Any]


class SquidHandoffRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    fromChain: str
    fromToken: str
    fromAmount: str
    fromAddress: str
    refundAddress: str


SquidHandoffResponse = dict[str, Any]


class SquidRouteReadResponse(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    handoff: dict[str, Any]
    observation: dict[str, Any] | None


class SquidSubmitRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    transactionId: str


class SquidTransferObservation(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    routeId: str
    quoteId: str
    transactionId: str
    fromChainId: str
    toChainId: str
    status: Literal[
        "submitted",
        "ongoing",
        "success",
        "partial_success",
        "needs_gas",
        "not_found",
        "refund",
        "expired",
        "unverifiable",
    ]
    destinationTransactionId: str | None
    observedAtEpochMs: int
    revision: int


CcxtV2SpotCreateOrderRequest = dict[str, Any]

CcxtV2SpotCreateOrdersRequest = list[dict[str, Any]]


class CcxtV2EditOrderRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    symbol: str
    type: Literal["limit"]
    side: Literal["buy", "sell"]
    amount: float
    price: float
    params: dict[str, Any] | None = None


CcxtV2EditOrdersRequest = list[dict[str, Any]]

CcxtV2EditOrdersResponse = list[dict[str, Any]]


class MintRealtimeTicketRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str | None = None
    params: dict[str, Any] | None = None


class ExternalLeaderboardV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: Literal["external-leaderboard/v1"]
    windowKind: Literal["daily", "weekly", "monthly", "all_time"]
    metricKind: Literal["projected_realized_pnl"]
    provenance: Literal["off_chain_position_projection"]
    boardVersion: str
    markEpochMs: int
    throughJournalSequence: int
    periodStartEpochMs: int
    periodEndEpochMs: int
    participantKinds: list[Literal["human", "bot", "agent"]]
    scoreHistogram: list[dict[str, Any]]
    entries: list[dict[str, Any]]
    nextCursor: str | None
    product: Literal["all", "perps", "spot"] | None = None


class ExternalOrderPreviewV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    version: Literal["external-order-preview/v1"]
    accountId: str
    marketId: str
    side: Literal["buy", "sell"]
    orderType: Literal["limit", "market"]
    quantityAtoms: str
    quantity: str
    notionalAtoms: str
    notional: str
    estimatedEntryPriceAtoms: str
    estimatedEntryPrice: str
    estimatedSlippageBps: int
    wouldExceedMaxSlippage: bool
    requiredMarginAtoms: str
    requiredMargin: str
    estimatedFeeAtoms: str
    estimatedFee: str
    tradingFeeAtoms: str | None = None
    tradingFee: str | None = None
    settlementFeeAtoms: str | None = None
    settlementFee: str | None = None
    feeRole: Literal["maker", "taker"]
    estimatedLiquidationPriceAtoms: str
    estimatedLiquidationPrice: str
    maintenanceMarginBps: int
    availableForOrdersAtoms: str
    availableForOrders: str
    sufficient: bool
    asOf: dict[str, Any]


class FeeLadderV2Response(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    tiers: list[dict[str, Any]]
    settlementNetworkFee: dict[str, Any] | None = None


class ExternalWithdrawalV2Request(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str
    asset: str
    amount: str
    destination: str | None = None
    destinationPartyId: str | None = None
    squidSwap: dict[str, Any] | None = None


DfnsWithdrawalConfirmV2Response = dict[str, Any]


class WithdrawalPartyTransferV2Request(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    withdrawalId: str
    receiverPartyId: str | None = None
    squidSwap: dict[str, Any] | None = None


PreIpoCampaigns = list[dict[str, Any]]


class PreIpoCampaign(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    preIpoCampaignId: str
    totalCommittedAtoms: str
    participantCount: int
    oversubscriptionRatioBps: str
    status: Literal[
        "scheduled",
        "open",
        "closing",
        "settling",
        "settled_launched",
        "cancelled_refunding",
        "cancelled_refunded",
    ]
    baseAsset: str
    quoteAsset: Literal["USDCx"]
    baseDecimals: int
    offeringPriceAtoms: str
    totalTokensAtoms: str
    raiseGoalAtoms: str
    softCapAtoms: str
    minDepositAtoms: str
    maxDepositPerAccountAtoms: str | None
    allocationMode: Literal["pro_rata_oversubscribed", "hard_cap_fcfs"]
    purchaseFeeBps: int
    startAt: str
    endAt: str
    launchedMarketId: str | None
    launchMarketConfig: dict[str, Any]


class PreIpoDepositRequest(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    accountId: str | None = None
    amountAtoms: str


class PreIpoDepositReceipt(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    preIpoCampaignId: str
    subscriptionId: str
    amountAtoms: str
    status: Literal["committed", "pending"]
    engineTransferId: str


PreIpoAllocations = list[dict[str, Any]]


class ReferralSummary(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)
    tradingFeeRewards: dict[str, Any]
    preIpoInvestmentRewards: dict[str, Any]


ReferralAccruals = list[dict[str, Any]]

OPENAPI_OPERATIONS: dict[str, tuple[str, str]] = {
    "getServiceHealth": ("GET", "/health"),
    "getServiceReadiness": ("GET", "/ready"),
    "getOpenApiDocument": ("GET", "/openapi.json"),
    "getAffiliateAvailability": ("GET", "/v1/affiliate/availability"),
    "getReferralCodeStatus": ("GET", "/v1/affiliate/referral-codes/{code}"),
    "getFeatureFlags": ("GET", "/v1/feature-flags"),
    "getSystemStatus": ("GET", "/v1/system/status"),
    "placeOrder": ("POST", "/v1/orders"),
    "placeOrderBatch": ("POST", "/v1/orders/batch"),
    "cancelOrderBatch": ("POST", "/v1/orders/batch/cancel"),
    "previewOrder": ("POST", "/v1/orders/preview"),
    "getOrder": ("GET", "/v1/orders/{orderId}"),
    "cancelOrder": ("POST", "/v1/orders/{orderId}/cancel"),
    "replaceOrder": ("POST", "/v1/orders/{orderId}/replace"),
    "createWithdrawal": ("POST", "/v1/withdrawals"),
    "getWithdrawal": ("GET", "/v1/withdrawals/{withdrawalId}"),
    "authorizeWithdrawal": ("POST", "/v1/withdrawals/{withdrawalId}/authorize"),
    "cancelWithdrawal": ("POST", "/v2/withdrawals/{withdrawalId}/cancel"),
    "addWithdrawalKey": ("POST", "/v1/withdrawals/{withdrawalId}/key"),
    "listFeeShareOffers": ("GET", "/v1/accounts/{accountId}/fee-share-offers"),
    "acceptFeeShareOffer": (
        "POST",
        "/v1/accounts/{accountId}/fee-share-offers/{offerId}/accept",
    ),
    "confirmDfnsWithdrawal": ("POST", "/v1/withdrawals/{withdrawalId}/confirm"),
    "requestWithdrawalPartyTransfer": (
        "POST",
        "/v1/withdrawals/{withdrawalId}/party-transfer",
    ),
    "getAuthCapabilities": ("GET", "/v1/auth/capabilities"),
    "initiateSocialAuthRegistration": ("POST", "/v1/auth/social/register"),
    "recoverSocialAuthRegistration": ("POST", "/v1/auth/social/register/recover"),
    "completeAuthRegistration": ("POST", "/v1/auth/register/complete"),
    "initiateAuthLogin": ("POST", "/v1/auth/login/init"),
    "completeAuthLogin": ("POST", "/v1/auth/login/complete"),
    "completeSocialAuthLogin": ("POST", "/v1/auth/social/login"),
    "recoverAuthMapping": ("POST", "/v1/auth/mapping/recover"),
    "createAppSessionHandoff": ("POST", "/v1/auth/app-handoff"),
    "exchangeAppSessionHandoff": ("POST", "/v1/auth/app-handoff/exchange"),
    "renewAuthSession": ("POST", "/v1/auth/session/renew"),
    "mintRealtimeTicket": ("POST", "/v1/realtime/ticket"),
    "rotateRealtimeTicket": ("PUT", "/v1/realtime/ticket"),
    "revokeRealtimeTicketFamily": ("DELETE", "/v1/realtime/ticket"),
    "listMarkets": ("GET", "/v1/markets"),
    "getFeeLadder": ("GET", "/v1/fee-tiers"),
    "getLeaderboard": ("GET", "/v1/leaderboard"),
    "getMarketSnapshot": ("GET", "/v1/markets/{marketId}"),
    "getMarketStats": ("GET", "/v1/markets/{marketId}/stats"),
    "getMarketBook": ("GET", "/v1/markets/{marketId}/book"),
    "getMarketCandles": ("GET", "/v1/markets/{marketId}/candles"),
    "listMarketDataCandidateMarkets": ("GET", "/v1/market-data/candidate-markets"),
    "getAccountSnapshot": ("GET", "/v1/accounts/{accountId}"),
    "getAccountPositions": ("GET", "/v1/accounts/{accountId}/positions"),
    "getAccountPositionHistory": ("GET", "/v1/accounts/{accountId}/positions/history"),
    "getAccountTransferHistory": ("GET", "/v1/accounts/{accountId}/transfers"),
    "getAccountPortfolioHistory": ("GET", "/v1/accounts/{accountId}/portfolio/history"),
    "getAccountTreasuryCredits": ("GET", "/v1/accounts/{accountId}/treasury-credits"),
    "getAccountFeeShare": ("GET", "/v1/accounts/{accountId}/fee-share"),
    "getAccountAffiliateEarnings": (
        "GET",
        "/v1/accounts/{accountId}/affiliate/earnings",
    ),
    "getAffiliateApplication": (
        "GET",
        "/v1/accounts/{accountId}/affiliate/application",
    ),
    "applyAffiliate": ("POST", "/v1/accounts/{accountId}/affiliate/application"),
    "getReferralProfile": ("GET", "/v1/accounts/{accountId}/referral/profile"),
    "claimAccountReferral": ("POST", "/v1/accounts/{accountId}/referral/claim"),
    "getAccountPromoCode": ("GET", "/v1/accounts/{accountId}/promo-code"),
    "redeemAccountPromoCode": ("POST", "/v1/accounts/{accountId}/promo-code"),
    "getAccountFeeTier": ("GET", "/v1/accounts/{accountId}/fee-tier"),
    "getActiveCampaigns": ("GET", "/v1/accounts/{accountId}/campaigns"),
    "getAccountCampaignEarnings": ("GET", "/v1/accounts/{accountId}/campaign-earnings"),
    "registerAccountAffiliate": (
        "POST",
        "/v1/accounts/{accountId}/affiliate/registration",
    ),
    "getAccountKycStatus": ("GET", "/v1/accounts/{accountId}/kyc"),
    "skipAccountKyc": ("POST", "/v1/accounts/{accountId}/kyc/skip"),
    "getAccountTermsAcceptance": ("GET", "/v1/accounts/{accountId}/terms"),
    "acceptAccountTerms": ("POST", "/v1/accounts/{accountId}/terms/accept"),
    "getAccountAffiliateProfile": ("GET", "/v1/accounts/{accountId}/affiliate/profile"),
    "getAccountFillHistory": ("GET", "/v1/accounts/{accountId}/fills"),
    "getAccountOrderHistory": ("GET", "/v1/accounts/{accountId}/orders"),
    "getAccountOpenOrders": ("GET", "/v1/accounts/{accountId}/orders/open"),
    "ccxtV2FetchTradingFees": ("GET", "/v2/trading-fees"),
    "ccxtV2FetchCurrencies": ("GET", "/v2/currencies"),
    "ccxtV2FetchDepositWithdrawFees": ("GET", "/v2/fees/withdrawals"),
    "listListingRequests": ("GET", "/v2/accounts/{accountId}/listing-requests"),
    "createListingRequest": ("POST", "/v2/accounts/{accountId}/listing-requests"),
    "getListingRequestDeposit": (
        "GET",
        "/v2/accounts/{accountId}/listing-requests/{requestId}/deposit",
    ),
    "confirmListingRequestDeposit": (
        "POST",
        "/v2/accounts/{accountId}/listing-requests/{requestId}/deposit/confirm",
    ),
    "getOrganization": ("GET", "/v2/organizations/{organizationId}"),
    "getCurrentOrganizationKey": ("GET", "/v2/organization-key"),
    "listOrganizationMembers": ("GET", "/v2/organizations/{organizationId}/members"),
    "updateOrganizationMemberPermissions": (
        "PATCH",
        "/v2/organizations/{organizationId}/members/{memberId}/permissions",
    ),
    "getOrganizationListingOptions": (
        "GET",
        "/v2/organizations/{organizationId}/listing-options",
    ),
    "listOrganizationListingRequests": (
        "GET",
        "/v2/organizations/{organizationId}/listing-requests",
    ),
    "createOrganizationListingRequest": (
        "POST",
        "/v2/organizations/{organizationId}/listing-requests",
    ),
    "listOrganizationListingRegistrarInstruments": (
        "GET",
        "/v2/organizations/{organizationId}/listing-requests/registrar-instruments",
    ),
    "createPartnerSession": ("POST", "/v2/partner/sessions"),
    "deletePartnerSession": ("DELETE", "/v2/partner/sessions/current"),
    "listPartnerOrganizations": ("GET", "/v2/partner/organizations"),
    "createPartnerWaitlistRequest": ("POST", "/v2/partner/waitlist"),
    "getOrganizationMarketAnalytics": (
        "GET",
        "/v2/organizations/{organizationId}/market-analytics",
    ),
    "getOrganizationListingRequestDeposit": (
        "GET",
        "/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit",
    ),
    "confirmOrganizationListingRequestDeposit": (
        "POST",
        "/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit/confirm",
    ),
    "getOrganizationFunding": ("GET", "/v2/organizations/{organizationId}/funding"),
    "getOrganizationFeeTier": ("GET", "/v2/organizations/{organizationId}/fee-tier"),
    "getOrganizationAffiliates": (
        "GET",
        "/v2/organizations/{organizationId}/affiliates",
    ),
    "initiateOrganizationMotherOnboarding": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/onboarding/init",
    ),
    "completeOrganizationMotherOnboarding": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/onboarding/complete",
    ),
    "completeOrganizationMotherPartyOnboarding": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/onboarding/party/complete",
    ),
    "getOrganizationMotherDepositAddress": (
        "GET",
        "/v2/organizations/{organizationId}/mother-account/deposit-address",
    ),
    "getOrganizationMotherTransfers": (
        "GET",
        "/v2/organizations/{organizationId}/mother-account/transfers",
    ),
    "createOrganizationMotherSquidWidgetSession": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/squid-widget-session",
    ),
    "quoteOrganizationMotherSquid": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/squid-quote",
    ),
    "createOrganizationMotherWithdrawal": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/withdrawals",
    ),
    "getOrganizationMotherWithdrawal": (
        "GET",
        "/v2/organizations/{organizationId}/mother-account/withdrawals/{withdrawalId}",
    ),
    "listOrganizationMotherLinkCandidates": (
        "GET",
        "/v2/organizations/{organizationId}/mother-account/link-candidates",
    ),
    "linkOrganizationMotherAccount": (
        "POST",
        "/v2/organizations/{organizationId}/mother-account/link",
    ),
    "listOrganizationDeposits": ("GET", "/v2/organizations/{organizationId}/deposits"),
    "replaceOrganizationListingRequestLogo": (
        "PUT",
        "/v2/organizations/{organizationId}/listing-requests/{requestId}/logo",
    ),
    "listOrganizationKeys": ("GET", "/v2/organizations/{organizationId}/keys"),
    "createOrganizationKey": ("POST", "/v2/organizations/{organizationId}/keys"),
    "revokeOrganizationKey": (
        "POST",
        "/v2/organizations/{organizationId}/keys/{keyId}/revoke",
    ),
    "listOrganizationSubAccounts": (
        "GET",
        "/v2/organizations/{organizationId}/sub-accounts",
    ),
    "createOrganizationSubAccount": (
        "POST",
        "/v2/organizations/{organizationId}/sub-accounts",
    ),
    "getOrganizationMotherBalance": (
        "GET",
        "/v2/organizations/{organizationId}/mother-balance",
    ),
    "getOrganizationSubAccountBalance": (
        "GET",
        "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/balance",
    ),
    "listOrganizationSubAccountTrades": (
        "GET",
        "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/trades",
    ),
    "listOrganizationSubAccountOrders": (
        "GET",
        "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/orders",
    ),
    "updateOrganizationSubAccount": (
        "PATCH",
        "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}",
    ),
    "deleteOrganizationSubAccount": (
        "DELETE",
        "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}",
    ),
    "previewOrganizationSubAccountClose": (
        "GET",
        "/v2/organizations/{organizationId}/sub-accounts/{accountId}/close",
    ),
    "closeOrganizationSubAccount": (
        "POST",
        "/v2/organizations/{organizationId}/sub-accounts/{accountId}/close",
    ),
    "fetchTransfers": ("GET", "/v2/organizations/{organizationId}/transfers"),
    "transfer": ("POST", "/v2/organizations/{organizationId}/transfers"),
    "createInternalUserTransferChallenge": (
        "POST",
        "/v2/accounts/{accountId}/internal-transfers/challenge",
    ),
    "listInternalUserTransfers": ("GET", "/v2/accounts/{accountId}/internal-transfers"),
    "createInternalUserTransfer": (
        "POST",
        "/v2/accounts/{accountId}/internal-transfers",
    ),
    "lookupInternalUserTransferRecipient": (
        "GET",
        "/v2/accounts/{accountId}/internal-transfers/recipient",
    ),
    "listInternalTransferContacts": (
        "GET",
        "/v2/accounts/{accountId}/internal-transfers/contacts",
    ),
    "saveInternalTransferContact": (
        "PUT",
        "/v2/accounts/{accountId}/internal-transfers/contacts",
    ),
    "deleteInternalTransferContact": (
        "DELETE",
        "/v2/accounts/{accountId}/internal-transfers/contacts",
    ),
    "listOrganizationInvitations": (
        "GET",
        "/v2/organizations/{organizationId}/invitations",
    ),
    "createOrganizationInvitation": (
        "POST",
        "/v2/organizations/{organizationId}/invitations",
    ),
    "withdrawOrganizationInvitation": (
        "POST",
        "/v2/organizations/{organizationId}/invitations/{invitationId}/withdraw",
    ),
    "ccxtV2FetchMarkets": ("GET", "/v2/markets"),
    "listUpcomingMarkets": ("GET", "/v2/markets/upcoming"),
    "ccxtV2FetchTickerAndFundingRate": ("GET", "/v2/markets/{symbol}/stats"),
    "ccxtV2FetchFundingRates": ("GET", "/v2/funding-rates"),
    "ccxtV2FetchTickers": ("GET", "/v2/tickers"),
    "getVenueTotals": ("GET", "/v2/venue/totals"),
    "ccxtV2FetchOhlcv": ("GET", "/v2/markets/{symbol}/candles"),
    "ccxtV2FetchTrades": ("GET", "/v2/markets/{symbol}/trades"),
    "ccxtV2FetchOrderBook": ("GET", "/v2/markets/{symbol}/book"),
    "ccxtV2FetchBalance": ("GET", "/v2/accounts/{accountId}"),
    "ccxtV2FetchPositions": ("GET", "/v2/accounts/{accountId}/positions"),
    "ccxtV2CreateOrders": ("POST", "/v2/orders"),
    "ccxtV2CreateOrder": ("POST", "/v2/order"),
    "ccxtV2CreateTwapOrder": ("POST", "/v2/twap-orders"),
    "ccxtV2CancelOrder": ("POST", "/v2/orders/{orderId}/cancel"),
    "ccxtV2CancelOrders": ("POST", "/v2/orders/cancel"),
    "ccxtV2CancelAllOrders": ("POST", "/v2/orders/cancel-all"),
    "ccxtV2FetchOrder": ("GET", "/v2/orders/{orderId}"),
    "ccxtV2FetchOrders": ("GET", "/v2/accounts/{accountId}/orders"),
    "ccxtV2FetchOpenOrders": ("GET", "/v2/accounts/{accountId}/orders/open"),
    "ccxtV2FetchMyTrades": ("GET", "/v2/accounts/{accountId}/fills"),
    "ensureAccountReceiverConsent": ("POST", "/v1/accounts/{accountId}/party/consent"),
    "getAccountPartyOnboarding": ("GET", "/v1/accounts/{accountId}/party"),
    "initAccountPartyOnboarding": ("POST", "/v1/accounts/{accountId}/party"),
    "quoteAccountSquidDeposit": ("POST", "/v1/accounts/{accountId}/squid-quote"),
    "createAccountSquidWidgetSession": (
        "POST",
        "/v1/accounts/{accountId}/squid-widget-session",
    ),
    "getAccountXreserveDeposit": ("GET", "/v1/accounts/{accountId}/xreserve-deposit"),
    "mintAccountXreserveDeposit": (
        "POST",
        "/v1/accounts/{accountId}/xreserve-deposit/mint",
    ),
    "getAccountDepositDelegation": (
        "GET",
        "/v1/accounts/{accountId}/deposit-delegation",
    ),
    "enableAccountDepositDelegation": (
        "POST",
        "/v1/accounts/{accountId}/deposit-delegation",
    ),
    "revokeAccountDepositDelegation": (
        "POST",
        "/v1/accounts/{accountId}/deposit-delegation/revoke",
    ),
    "completeAccountPartyOnboarding": (
        "POST",
        "/v1/accounts/{accountId}/party/complete",
    ),
    "createLocalSigningWallet": (
        "POST",
        "/v1/accounts/{accountId}/local-signing-wallet",
    ),
    "requestAccountFaucetGrant": ("POST", "/v1/accounts/{accountId}/faucet-grant"),
    "listInboundDeposits": ("GET", "/v1/accounts/{accountId}/deposits/inbound"),
    "listLocalSigningFundingIntents": (
        "GET",
        "/v1/accounts/{accountId}/local-signing-funding-intents",
    ),
    "prepareLocalSigningDeposit": ("POST", "/v1/accounts/{accountId}/deposits"),
    "confirmLocalSigningDeposit": ("POST", "/v1/accounts/{accountId}/deposits/confirm"),
    "listAccountMarketFavorites": ("GET", "/v1/accounts/{accountId}/favorites"),
    "putAccountMarketFavorite": (
        "PUT",
        "/v1/accounts/{accountId}/favorites/{marketId}",
    ),
    "deleteAccountMarketFavorite": (
        "DELETE",
        "/v1/accounts/{accountId}/favorites/{marketId}",
    ),
    "startAgentConnect": ("POST", "/v1/agent-connect/start"),
    "completeAgentConnect": ("POST", "/v1/agent-connect/complete"),
    "getAgentConnectGrant": (
        "GET",
        "/v1/accounts/{accountId}/agent-connect/{userCode}",
    ),
    "approveAgentConnect": ("POST", "/v1/accounts/{accountId}/agent-connect/approve"),
    "getCurrentApiKey": ("GET", "/v1/api-keys/current"),
    "listApiKeys": ("GET", "/v1/accounts/{accountId}/api-keys"),
    "revokeApiKey": ("DELETE", "/v1/accounts/{accountId}/api-keys/{keyId}"),
    "getAccountProfile": ("GET", "/v1/me"),
    "listAccountPasskeys": ("GET", "/v1/accounts/{accountId}/passkeys"),
    "addAccountPasskey": ("POST", "/v1/accounts/{accountId}/passkeys"),
    "createAccountPasskeyCode": ("POST", "/v1/accounts/{accountId}/passkeys/code"),
    "addAccountSetupKey": ("POST", "/v1/accounts/{accountId}/passkeys/setup-key"),
    "addAccountDepositKey": ("POST", "/v1/accounts/{accountId}/xreserve-deposit/key"),
    "deactivateAccountSetupKey": (
        "POST",
        "/v1/accounts/{accountId}/passkeys/setup-key/deactivate",
    ),
    "listAgentDeployments": ("GET", "/v1/accounts/{accountId}/agents"),
    "createAgentDeployment": ("POST", "/v1/accounts/{accountId}/agents"),
    "translateAgentPine": ("POST", "/v1/accounts/{accountId}/agents/pine"),
    "backtestAgentStrategy": ("POST", "/v1/accounts/{accountId}/agents/backtest"),
    "pauseAgentDeployment": (
        "POST",
        "/v1/accounts/{accountId}/agents/{deploymentId}/pause",
    ),
    "resumeAgentDeployment": (
        "POST",
        "/v1/accounts/{accountId}/agents/{deploymentId}/resume",
    ),
    "activateAgentDeployment": (
        "POST",
        "/v1/accounts/{accountId}/agents/{deploymentId}/activate",
    ),
    "closeAgentPosition": (
        "POST",
        "/v1/accounts/{accountId}/agents/{deploymentId}/close-position",
    ),
    "setAgentModel": ("PUT", "/v1/accounts/{accountId}/agents/{deploymentId}/model"),
    "deleteAgentDeployment": (
        "DELETE",
        "/v1/accounts/{accountId}/agents/{deploymentId}",
    ),
    "renameAgentDeployment": (
        "PUT",
        "/v1/accounts/{accountId}/agents/{deploymentId}/name",
    ),
    "listAgentChat": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/chat"),
    "sendAgentChat": ("POST", "/v1/accounts/{accountId}/agents/{deploymentId}/chat"),
    "listAgentChatPresets": ("GET", "/v1/agents/chat-presets"),
    "listSupportConversations": ("GET", "/v1/support/conversations"),
    "createSupportConversation": ("POST", "/v1/support/conversations"),
    "getSupportConversation": ("GET", "/v1/support/conversations/{conversationId}"),
    "sendSupportMessage": (
        "POST",
        "/v1/support/conversations/{conversationId}/messages",
    ),
    "listAgentActions": (
        "GET",
        "/v1/accounts/{accountId}/agents/{deploymentId}/actions",
    ),
    "getAgentFillDecision": (
        "GET",
        "/v1/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision",
    ),
    "getAgentSkills": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/skills"),
    "getAgentStrategy": (
        "GET",
        "/v1/accounts/{accountId}/agents/{deploymentId}/strategy",
    ),
    "mintAgentRealtimeTicket": (
        "POST",
        "/v1/accounts/{accountId}/agents/{deploymentId}/realtime-ticket",
    ),
    "getAgentWallet": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/wallet"),
    "getAgentModelFees": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/fees"),
    "getAgentPerformance": (
        "GET",
        "/v1/accounts/{accountId}/agents/{deploymentId}/performance",
    ),
    "getAgentPositions": (
        "GET",
        "/v1/accounts/{accountId}/agents/{deploymentId}/positions",
    ),
    "getAgentOrders": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/orders"),
    "getAgentFills": ("GET", "/v1/accounts/{accountId}/agents/{deploymentId}/fills"),
    "fundOwnAgentWithTestCollateral": (
        "POST",
        "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding",
    ),
    "prepareAgentFunding": (
        "POST",
        "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings",
    ),
    "confirmAgentFunding": (
        "POST",
        "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm",
    ),
    "returnAgentFunds": (
        "POST",
        "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/returns",
    ),
    "getAgentAutoMarketSelection": ("GET", "/v1/agents/market-selection"),
    "listAgentStrategies": ("GET", "/v1/agents/strategies"),
    "listAgentMoneyEstimates": ("GET", "/v1/agents/strategy-estimates"),
    "calculateAgentMoneyScenario": ("POST", "/v1/agents/strategy-estimate-scenarios"),
    "listAgentModels": ("GET", "/v1/agents/models"),
    "getVenueCollateral": ("GET", "/v2/venue/collateral"),
    "getDepositCapabilities": ("GET", "/v2/accounts/{accountId}/deposit-capabilities"),
    "getAccountDepositAddress": ("GET", "/v2/accounts/{accountId}/deposit-address"),
    "createAccountSquidRoute": ("POST", "/v1/accounts/{accountId}/squid-route"),
    "getAccountSquidRoute": ("GET", "/v1/accounts/{accountId}/squid-route/{routeId}"),
    "submitAccountSquidTransaction": (
        "POST",
        "/v1/accounts/{accountId}/squid-route/{routeId}/transaction",
    ),
    "ccxtV2FetchMarketsSpot": ("GET", "/v2/spot/markets"),
    "ccxtV2FetchMarketsPerps": ("GET", "/v2/perps/markets"),
    "ccxtV2FetchTickerAndFundingRateSpot": ("GET", "/v2/spot/markets/{symbol}/stats"),
    "ccxtV2FetchTickerAndFundingRatePerps": ("GET", "/v2/perps/markets/{symbol}/stats"),
    "ccxtV2FetchTickersSpot": ("GET", "/v2/spot/tickers"),
    "ccxtV2FetchTickersPerps": ("GET", "/v2/perps/tickers"),
    "ccxtV2FetchOhlcvSpot": ("GET", "/v2/spot/markets/{symbol}/candles"),
    "ccxtV2FetchOhlcvPerps": ("GET", "/v2/perps/markets/{symbol}/candles"),
    "ccxtV2FetchTradesSpot": ("GET", "/v2/spot/markets/{symbol}/trades"),
    "ccxtV2FetchTradesPerps": ("GET", "/v2/perps/markets/{symbol}/trades"),
    "ccxtV2FetchOrderBookSpot": ("GET", "/v2/spot/markets/{symbol}/book"),
    "ccxtV2FetchOrderBookPerps": ("GET", "/v2/perps/markets/{symbol}/book"),
    "ccxtV2FetchTradingFeesSpot": ("GET", "/v2/spot/trading-fees"),
    "ccxtV2FetchTradingFeesPerps": ("GET", "/v2/perps/trading-fees"),
    "ccxtV2FetchFundingRatesPerps": ("GET", "/v2/perps/funding-rates"),
    "ccxtV2FetchPositionsPerps": ("GET", "/v2/perps/accounts/{accountId}/positions"),
    "ccxtV2CreateOrderSpot": ("POST", "/v2/spot/order"),
    "ccxtV2CreateOrderPerps": ("POST", "/v2/perps/order"),
    "ccxtV2CreateOrdersSpot": ("POST", "/v2/spot/orders"),
    "ccxtV2CreateOrdersPerps": ("POST", "/v2/perps/orders"),
    "ccxtV2CreateTwapOrderSpot": ("POST", "/v2/spot/twap-orders"),
    "ccxtV2CancelOrderSpot": ("POST", "/v2/spot/orders/{orderId}/cancel"),
    "ccxtV2CancelOrderPerps": ("POST", "/v2/perps/orders/{orderId}/cancel"),
    "ccxtV2CancelOrdersSpot": ("POST", "/v2/spot/orders/cancel"),
    "ccxtV2CancelOrdersPerps": ("POST", "/v2/perps/orders/cancel"),
    "ccxtV2CancelAllOrdersSpot": ("POST", "/v2/spot/orders/cancel-all"),
    "ccxtV2CancelAllOrdersPerps": ("POST", "/v2/perps/orders/cancel-all"),
    "ccxtV2FetchOrderSpot": ("GET", "/v2/spot/orders/{orderId}"),
    "ccxtV2FetchOrderPerps": ("GET", "/v2/perps/orders/{orderId}"),
    "ccxtV2FetchOrdersSpot": ("GET", "/v2/spot/accounts/{accountId}/orders"),
    "ccxtV2FetchOrdersPerps": ("GET", "/v2/perps/accounts/{accountId}/orders"),
    "ccxtV2FetchOpenOrdersSpot": ("GET", "/v2/spot/accounts/{accountId}/orders/open"),
    "ccxtV2FetchOpenOrdersPerps": ("GET", "/v2/perps/accounts/{accountId}/orders/open"),
    "ccxtV2FetchMyTradesSpot": ("GET", "/v2/spot/accounts/{accountId}/fills"),
    "ccxtV2FetchMyTradesPerps": ("GET", "/v2/perps/accounts/{accountId}/fills"),
    "ccxtV2EditOrderSpot": ("POST", "/v2/spot/orders/{orderId}/edit"),
    "ccxtV2EditOrderPerps": ("POST", "/v2/perps/orders/{orderId}/edit"),
    "ccxtV2EditOrdersSpot": ("POST", "/v2/spot/orders/edit"),
    "ccxtV2EditOrdersPerps": ("POST", "/v2/perps/orders/edit"),
    "getSystemStatusV2": ("GET", "/v2/system/status"),
    "getFeatureFlagsV2": ("GET", "/v2/feature-flags"),
    "mintRealtimeTicketV2": ("POST", "/v2/realtime/ticket"),
    "rotateRealtimeTicketV2": ("PUT", "/v2/realtime/ticket"),
    "revokeRealtimeTicketFamilyV2": ("DELETE", "/v2/realtime/ticket"),
    "getLeaderboardV2": ("GET", "/v2/leaderboard"),
    "startAgentConnectV2": ("POST", "/v2/agent-connect/start"),
    "completeAgentConnectV2": ("POST", "/v2/agent-connect/complete"),
    "getAgentConnectGrantV2": (
        "GET",
        "/v2/accounts/{accountId}/agent-connect/{userCode}",
    ),
    "approveAgentConnectV2": ("POST", "/v2/accounts/{accountId}/agent-connect/approve"),
    "listAgentChatPresetsV2": ("GET", "/v2/agents/chat-presets"),
    "getAgentAutoMarketSelectionV2": ("GET", "/v2/agents/market-selection"),
    "listAgentStrategiesV2": ("GET", "/v2/agents/strategies"),
    "listAgentMoneyEstimatesV2": ("GET", "/v2/agents/strategy-estimates"),
    "calculateAgentMoneyScenarioV2": ("POST", "/v2/agents/strategy-estimate-scenarios"),
    "listAgentModelsV2": ("GET", "/v2/agents/models"),
    "listAgentDeploymentsV2": ("GET", "/v2/accounts/{accountId}/agents"),
    "createAgentDeploymentV2": ("POST", "/v2/accounts/{accountId}/agents"),
    "listAgentChatV2": ("GET", "/v2/accounts/{accountId}/agents/{deploymentId}/chat"),
    "sendAgentChatV2": ("POST", "/v2/accounts/{accountId}/agents/{deploymentId}/chat"),
    "listAgentActionsV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/actions",
    ),
    "getAgentFillDecisionV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision",
    ),
    "getAgentSkillsV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/skills",
    ),
    "getAgentStrategyV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/strategy",
    ),
    "getAgentWalletV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/wallet",
    ),
    "getAgentModelFeesV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/fees",
    ),
    "getAgentPerformanceV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/performance",
    ),
    "getAgentPositionsV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/positions",
    ),
    "getAgentOrdersV2": (
        "GET",
        "/v2/accounts/{accountId}/agents/{deploymentId}/orders",
    ),
    "getAgentFillsV2": ("GET", "/v2/accounts/{accountId}/agents/{deploymentId}/fills"),
    "mintAgentRealtimeTicketV2": (
        "POST",
        "/v2/accounts/{accountId}/agents/{deploymentId}/realtime-ticket",
    ),
    "translateAgentPineV2": ("POST", "/v2/accounts/{accountId}/agents/pine"),
    "backtestAgentStrategyV2": ("POST", "/v2/accounts/{accountId}/agents/backtest"),
    "pauseAgentDeploymentV2": (
        "POST",
        "/v2/accounts/{accountId}/agents/{deploymentId}/pause",
    ),
    "resumeAgentDeploymentV2": (
        "POST",
        "/v2/accounts/{accountId}/agents/{deploymentId}/resume",
    ),
    "activateAgentDeploymentV2": (
        "POST",
        "/v2/accounts/{accountId}/agents/{deploymentId}/activate",
    ),
    "closeAgentPositionV2": (
        "POST",
        "/v2/accounts/{accountId}/agents/{deploymentId}/close-position",
    ),
    "setAgentModelV2": ("PUT", "/v2/accounts/{accountId}/agents/{deploymentId}/model"),
    "deleteAgentDeploymentV2": (
        "DELETE",
        "/v2/accounts/{accountId}/agents/{deploymentId}",
    ),
    "renameAgentDeploymentV2": (
        "PUT",
        "/v2/accounts/{accountId}/agents/{deploymentId}/name",
    ),
    "fundOwnAgentWithTestCollateralV2": (
        "POST",
        "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding",
    ),
    "prepareAgentFundingV2": (
        "POST",
        "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings",
    ),
    "confirmAgentFundingV2": (
        "POST",
        "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm",
    ),
    "returnAgentFundsV2": (
        "POST",
        "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/returns",
    ),
    "previewOrderV2": ("POST", "/v2/orders/preview"),
    "getMarketSnapshotV2": ("GET", "/v2/markets/{marketId}"),
    "listMarketDataCandidateMarketsV2": ("GET", "/v2/market-data/candidate-markets"),
    "getFeeLadderV2": ("GET", "/v2/fee-tiers"),
    "getAccountFeeTierV2": ("GET", "/v2/accounts/{accountId}/fee-tier"),
    "getAccountPositionHistoryV2": (
        "GET",
        "/v2/accounts/{accountId}/positions/history",
    ),
    "getAccountTransferHistoryV2": ("GET", "/v2/accounts/{accountId}/transfers"),
    "getAccountPortfolioHistoryV2": (
        "GET",
        "/v2/accounts/{accountId}/portfolio/history",
    ),
    "getAccountTreasuryCreditsV2": ("GET", "/v2/accounts/{accountId}/treasury-credits"),
    "createWithdrawalV2": ("POST", "/v2/withdrawals"),
    "getWithdrawalV2": ("GET", "/v2/withdrawals/{withdrawalId}"),
    "authorizeWithdrawalV2": ("POST", "/v2/withdrawals/{withdrawalId}/authorize"),
    "addWithdrawalKeyV2": ("POST", "/v2/withdrawals/{withdrawalId}/key"),
    "confirmDfnsWithdrawalV2": ("POST", "/v2/withdrawals/{withdrawalId}/confirm"),
    "requestWithdrawalPartyTransferV2": (
        "POST",
        "/v2/withdrawals/{withdrawalId}/party-transfer",
    ),
    "listInboundDepositsV2": ("GET", "/v2/accounts/{accountId}/deposits/inbound"),
    "requestAccountFaucetGrantV2": ("POST", "/v2/accounts/{accountId}/faucet-grant"),
    "ensureAccountReceiverConsentV2": (
        "POST",
        "/v2/accounts/{accountId}/party/consent",
    ),
    "getAccountPartyOnboardingV2": ("GET", "/v2/accounts/{accountId}/party"),
    "initAccountPartyOnboardingV2": ("POST", "/v2/accounts/{accountId}/party"),
    "completeAccountPartyOnboardingV2": (
        "POST",
        "/v2/accounts/{accountId}/party/complete",
    ),
    "getAccountXreserveDepositV2": ("GET", "/v2/accounts/{accountId}/xreserve-deposit"),
    "mintAccountXreserveDepositV2": (
        "POST",
        "/v2/accounts/{accountId}/xreserve-deposit/mint",
    ),
    "addAccountDepositKeyV2": ("POST", "/v2/accounts/{accountId}/xreserve-deposit/key"),
    "getAccountDepositDelegationV2": (
        "GET",
        "/v2/accounts/{accountId}/deposit-delegation",
    ),
    "enableAccountDepositDelegationV2": (
        "POST",
        "/v2/accounts/{accountId}/deposit-delegation",
    ),
    "revokeAccountDepositDelegationV2": (
        "POST",
        "/v2/accounts/{accountId}/deposit-delegation/revoke",
    ),
    "createLocalSigningWalletV2": (
        "POST",
        "/v2/accounts/{accountId}/local-signing-wallet",
    ),
    "listLocalSigningFundingIntentsV2": (
        "GET",
        "/v2/accounts/{accountId}/local-signing-funding-intents",
    ),
    "prepareLocalSigningDepositV2": ("POST", "/v2/accounts/{accountId}/deposits"),
    "confirmLocalSigningDepositV2": (
        "POST",
        "/v2/accounts/{accountId}/deposits/confirm",
    ),
    "quoteAccountSquidDepositV2": ("POST", "/v2/accounts/{accountId}/squid-quote"),
    "createAccountSquidWidgetSessionV2": (
        "POST",
        "/v2/accounts/{accountId}/squid-widget-session",
    ),
    "createAccountSquidRouteV2": ("POST", "/v2/accounts/{accountId}/squid-route"),
    "getAccountSquidRouteV2": ("GET", "/v2/accounts/{accountId}/squid-route/{routeId}"),
    "submitAccountSquidTransactionV2": (
        "POST",
        "/v2/accounts/{accountId}/squid-route/{routeId}/transaction",
    ),
    "getAffiliateAvailabilityV2": ("GET", "/v2/affiliate/availability"),
    "getReferralCodeStatusV2": ("GET", "/v2/affiliate/referral-codes/{code}"),
    "listFeeShareOffersV2": ("GET", "/v2/accounts/{accountId}/fee-share-offers"),
    "acceptFeeShareOfferV2": (
        "POST",
        "/v2/accounts/{accountId}/fee-share-offers/{offerId}/accept",
    ),
    "getAccountFeeShareV2": ("GET", "/v2/accounts/{accountId}/fee-share"),
    "getAccountAffiliateEarningsV2": (
        "GET",
        "/v2/accounts/{accountId}/affiliate/earnings",
    ),
    "getAffiliateApplicationV2": (
        "GET",
        "/v2/accounts/{accountId}/affiliate/application",
    ),
    "applyAffiliateV2": ("POST", "/v2/accounts/{accountId}/affiliate/application"),
    "getReferralProfileV2": ("GET", "/v2/accounts/{accountId}/referral/profile"),
    "claimAccountReferralV2": ("POST", "/v2/accounts/{accountId}/referral/claim"),
    "getAccountPromoCodeV2": ("GET", "/v2/accounts/{accountId}/promo-code"),
    "redeemAccountPromoCodeV2": ("POST", "/v2/accounts/{accountId}/promo-code"),
    "getActiveCampaignsV2": ("GET", "/v2/accounts/{accountId}/campaigns"),
    "getAccountCampaignEarningsV2": (
        "GET",
        "/v2/accounts/{accountId}/campaign-earnings",
    ),
    "registerAccountAffiliateV2": (
        "POST",
        "/v2/accounts/{accountId}/affiliate/registration",
    ),
    "getAccountAffiliateProfileV2": (
        "GET",
        "/v2/accounts/{accountId}/affiliate/profile",
    ),
    "getAccountKycStatusV2": ("GET", "/v2/accounts/{accountId}/kyc"),
    "skipAccountKycV2": ("POST", "/v2/accounts/{accountId}/kyc/skip"),
    "getAccountTermsAcceptanceV2": ("GET", "/v2/accounts/{accountId}/terms"),
    "acceptAccountTermsV2": ("POST", "/v2/accounts/{accountId}/terms/accept"),
    "listAccountMarketFavoritesV2": ("GET", "/v2/accounts/{accountId}/favorites"),
    "putAccountMarketFavoriteV2": (
        "PUT",
        "/v2/accounts/{accountId}/favorites/{marketId}",
    ),
    "deleteAccountMarketFavoriteV2": (
        "DELETE",
        "/v2/accounts/{accountId}/favorites/{marketId}",
    ),
    "getCurrentApiKeyV2": ("GET", "/v2/api-keys/current"),
    "listApiKeysV2": ("GET", "/v2/accounts/{accountId}/api-keys"),
    "revokeApiKeyV2": ("DELETE", "/v2/accounts/{accountId}/api-keys/{keyId}"),
    "getAccountProfileV2": ("GET", "/v2/me"),
    "listAccountPasskeysV2": ("GET", "/v2/accounts/{accountId}/passkeys"),
    "addAccountPasskeyV2": ("POST", "/v2/accounts/{accountId}/passkeys"),
    "createAccountPasskeyCodeV2": ("POST", "/v2/accounts/{accountId}/passkeys/code"),
    "addAccountSetupKeyV2": ("POST", "/v2/accounts/{accountId}/passkeys/setup-key"),
    "deactivateAccountSetupKeyV2": (
        "POST",
        "/v2/accounts/{accountId}/passkeys/setup-key/deactivate",
    ),
    "listSupportConversationsV2": ("GET", "/v2/support/conversations"),
    "createSupportConversationV2": ("POST", "/v2/support/conversations"),
    "getSupportConversationV2": ("GET", "/v2/support/conversations/{conversationId}"),
    "sendSupportMessageV2": (
        "POST",
        "/v2/support/conversations/{conversationId}/messages",
    ),
    "getAuthCapabilitiesV2": ("GET", "/v2/auth/capabilities"),
    "initiateSocialAuthRegistrationV2": ("POST", "/v2/auth/social/register"),
    "recoverSocialAuthRegistrationV2": ("POST", "/v2/auth/social/register/recover"),
    "completeAuthRegistrationV2": ("POST", "/v2/auth/register/complete"),
    "initiateAuthLoginV2": ("POST", "/v2/auth/login/init"),
    "completeAuthLoginV2": ("POST", "/v2/auth/login/complete"),
    "completeSocialAuthLoginV2": ("POST", "/v2/auth/social/login"),
    "recoverAuthMappingV2": ("POST", "/v2/auth/mapping/recover"),
    "createAppSessionHandoffV2": ("POST", "/v2/auth/app-handoff"),
    "exchangeAppSessionHandoffV2": ("POST", "/v2/auth/app-handoff/exchange"),
    "renewAuthSessionV2": ("POST", "/v2/auth/session/renew"),
    "listPreIpoCampaigns": ("GET", "/v2/pre-ipo/campaigns"),
    "getPreIpoCampaign": ("GET", "/v2/pre-ipo/campaigns/{preIpoCampaignId}"),
    "depositPreIpoCampaign": (
        "POST",
        "/v2/pre-ipo/campaigns/{preIpoCampaignId}/deposits",
    ),
    "getPreIpoAllocations": ("GET", "/v2/pre-ipo/allocations"),
    "getReferralSummary": ("GET", "/v2/referrals/summary"),
    "getReferralAccruals": ("GET", "/v2/referrals/accruals"),
}
