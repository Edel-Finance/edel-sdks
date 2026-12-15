"""Auto-generated OpenAPI operation bindings from contracts/external-rest.openapi.json.

Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.
"""

from __future__ import annotations

import re
import urllib.parse
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class OpenApiOperationSpec:
    operation_id: str
    method_name: str
    method: str
    path: str
    path_params: tuple[str, ...]
    has_body: bool


OPENAPI_OPERATION_SPECS: dict[str, OpenApiOperationSpec] = {
    "getServiceHealth": OpenApiOperationSpec(
        operation_id="getServiceHealth",
        method_name="get_service_health",
        method="GET",
        path="/health",
        path_params=(),
        has_body=False,
    ),
    "getServiceReadiness": OpenApiOperationSpec(
        operation_id="getServiceReadiness",
        method_name="get_service_readiness",
        method="GET",
        path="/ready",
        path_params=(),
        has_body=False,
    ),
    "getOpenApiDocument": OpenApiOperationSpec(
        operation_id="getOpenApiDocument",
        method_name="get_open_api_document",
        method="GET",
        path="/openapi.json",
        path_params=(),
        has_body=False,
    ),
    "getAffiliateAvailability": OpenApiOperationSpec(
        operation_id="getAffiliateAvailability",
        method_name="get_affiliate_availability",
        method="GET",
        path="/v1/affiliate/availability",
        path_params=(),
        has_body=False,
    ),
    "getReferralCodeStatus": OpenApiOperationSpec(
        operation_id="getReferralCodeStatus",
        method_name="get_referral_code_status",
        method="GET",
        path="/v1/affiliate/referral-codes/{code}",
        path_params=("code",),
        has_body=False,
    ),
    "getFeatureFlags": OpenApiOperationSpec(
        operation_id="getFeatureFlags",
        method_name="get_feature_flags",
        method="GET",
        path="/v1/feature-flags",
        path_params=(),
        has_body=False,
    ),
    "getSystemStatus": OpenApiOperationSpec(
        operation_id="getSystemStatus",
        method_name="get_system_status",
        method="GET",
        path="/v1/system/status",
        path_params=(),
        has_body=False,
    ),
    "placeOrder": OpenApiOperationSpec(
        operation_id="placeOrder",
        method_name="place_order",
        method="POST",
        path="/v1/orders",
        path_params=(),
        has_body=True,
    ),
    "placeOrderBatch": OpenApiOperationSpec(
        operation_id="placeOrderBatch",
        method_name="place_order_batch",
        method="POST",
        path="/v1/orders/batch",
        path_params=(),
        has_body=True,
    ),
    "cancelOrderBatch": OpenApiOperationSpec(
        operation_id="cancelOrderBatch",
        method_name="cancel_order_batch",
        method="POST",
        path="/v1/orders/batch/cancel",
        path_params=(),
        has_body=True,
    ),
    "previewOrder": OpenApiOperationSpec(
        operation_id="previewOrder",
        method_name="preview_order",
        method="POST",
        path="/v1/orders/preview",
        path_params=(),
        has_body=True,
    ),
    "getOrder": OpenApiOperationSpec(
        operation_id="getOrder",
        method_name="get_order",
        method="GET",
        path="/v1/orders/{orderId}",
        path_params=("orderId",),
        has_body=False,
    ),
    "cancelOrder": OpenApiOperationSpec(
        operation_id="cancelOrder",
        method_name="cancel_order",
        method="POST",
        path="/v1/orders/{orderId}/cancel",
        path_params=("orderId",),
        has_body=True,
    ),
    "replaceOrder": OpenApiOperationSpec(
        operation_id="replaceOrder",
        method_name="replace_order",
        method="POST",
        path="/v1/orders/{orderId}/replace",
        path_params=("orderId",),
        has_body=True,
    ),
    "createWithdrawal": OpenApiOperationSpec(
        operation_id="createWithdrawal",
        method_name="create_withdrawal",
        method="POST",
        path="/v1/withdrawals",
        path_params=(),
        has_body=True,
    ),
    "getWithdrawal": OpenApiOperationSpec(
        operation_id="getWithdrawal",
        method_name="get_withdrawal",
        method="GET",
        path="/v1/withdrawals/{withdrawalId}",
        path_params=("withdrawalId",),
        has_body=False,
    ),
    "authorizeWithdrawal": OpenApiOperationSpec(
        operation_id="authorizeWithdrawal",
        method_name="authorize_withdrawal",
        method="POST",
        path="/v1/withdrawals/{withdrawalId}/authorize",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "cancelWithdrawal": OpenApiOperationSpec(
        operation_id="cancelWithdrawal",
        method_name="cancel_withdrawal",
        method="POST",
        path="/v2/withdrawals/{withdrawalId}/cancel",
        path_params=("withdrawalId",),
        has_body=False,
    ),
    "addWithdrawalKey": OpenApiOperationSpec(
        operation_id="addWithdrawalKey",
        method_name="add_withdrawal_key",
        method="POST",
        path="/v1/withdrawals/{withdrawalId}/key",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "listFeeShareOffers": OpenApiOperationSpec(
        operation_id="listFeeShareOffers",
        method_name="list_fee_share_offers",
        method="GET",
        path="/v1/accounts/{accountId}/fee-share-offers",
        path_params=("accountId",),
        has_body=False,
    ),
    "acceptFeeShareOffer": OpenApiOperationSpec(
        operation_id="acceptFeeShareOffer",
        method_name="accept_fee_share_offer",
        method="POST",
        path="/v1/accounts/{accountId}/fee-share-offers/{offerId}/accept",
        path_params=("accountId", "offerId"),
        has_body=True,
    ),
    "confirmDfnsWithdrawal": OpenApiOperationSpec(
        operation_id="confirmDfnsWithdrawal",
        method_name="confirm_dfns_withdrawal",
        method="POST",
        path="/v1/withdrawals/{withdrawalId}/confirm",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "requestWithdrawalPartyTransfer": OpenApiOperationSpec(
        operation_id="requestWithdrawalPartyTransfer",
        method_name="request_withdrawal_party_transfer",
        method="POST",
        path="/v1/withdrawals/{withdrawalId}/party-transfer",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "getAuthCapabilities": OpenApiOperationSpec(
        operation_id="getAuthCapabilities",
        method_name="get_auth_capabilities",
        method="GET",
        path="/v1/auth/capabilities",
        path_params=(),
        has_body=False,
    ),
    "initiateSocialAuthRegistration": OpenApiOperationSpec(
        operation_id="initiateSocialAuthRegistration",
        method_name="initiate_social_auth_registration",
        method="POST",
        path="/v1/auth/social/register",
        path_params=(),
        has_body=True,
    ),
    "recoverSocialAuthRegistration": OpenApiOperationSpec(
        operation_id="recoverSocialAuthRegistration",
        method_name="recover_social_auth_registration",
        method="POST",
        path="/v1/auth/social/register/recover",
        path_params=(),
        has_body=True,
    ),
    "completeAuthRegistration": OpenApiOperationSpec(
        operation_id="completeAuthRegistration",
        method_name="complete_auth_registration",
        method="POST",
        path="/v1/auth/register/complete",
        path_params=(),
        has_body=True,
    ),
    "initiateAuthLogin": OpenApiOperationSpec(
        operation_id="initiateAuthLogin",
        method_name="initiate_auth_login",
        method="POST",
        path="/v1/auth/login/init",
        path_params=(),
        has_body=True,
    ),
    "completeAuthLogin": OpenApiOperationSpec(
        operation_id="completeAuthLogin",
        method_name="complete_auth_login",
        method="POST",
        path="/v1/auth/login/complete",
        path_params=(),
        has_body=True,
    ),
    "completeSocialAuthLogin": OpenApiOperationSpec(
        operation_id="completeSocialAuthLogin",
        method_name="complete_social_auth_login",
        method="POST",
        path="/v1/auth/social/login",
        path_params=(),
        has_body=True,
    ),
    "recoverAuthMapping": OpenApiOperationSpec(
        operation_id="recoverAuthMapping",
        method_name="recover_auth_mapping",
        method="POST",
        path="/v1/auth/mapping/recover",
        path_params=(),
        has_body=False,
    ),
    "createAppSessionHandoff": OpenApiOperationSpec(
        operation_id="createAppSessionHandoff",
        method_name="create_app_session_handoff",
        method="POST",
        path="/v1/auth/app-handoff",
        path_params=(),
        has_body=True,
    ),
    "exchangeAppSessionHandoff": OpenApiOperationSpec(
        operation_id="exchangeAppSessionHandoff",
        method_name="exchange_app_session_handoff",
        method="POST",
        path="/v1/auth/app-handoff/exchange",
        path_params=(),
        has_body=True,
    ),
    "renewAuthSession": OpenApiOperationSpec(
        operation_id="renewAuthSession",
        method_name="renew_auth_session",
        method="POST",
        path="/v1/auth/session/renew",
        path_params=(),
        has_body=False,
    ),
    "mintRealtimeTicket": OpenApiOperationSpec(
        operation_id="mintRealtimeTicket",
        method_name="mint_realtime_ticket",
        method="POST",
        path="/v1/realtime/ticket",
        path_params=(),
        has_body=False,
    ),
    "rotateRealtimeTicket": OpenApiOperationSpec(
        operation_id="rotateRealtimeTicket",
        method_name="rotate_realtime_ticket",
        method="PUT",
        path="/v1/realtime/ticket",
        path_params=(),
        has_body=True,
    ),
    "revokeRealtimeTicketFamily": OpenApiOperationSpec(
        operation_id="revokeRealtimeTicketFamily",
        method_name="revoke_realtime_ticket_family",
        method="DELETE",
        path="/v1/realtime/ticket",
        path_params=(),
        has_body=True,
    ),
    "listMarkets": OpenApiOperationSpec(
        operation_id="listMarkets",
        method_name="list_markets",
        method="GET",
        path="/v1/markets",
        path_params=(),
        has_body=False,
    ),
    "getFeeLadder": OpenApiOperationSpec(
        operation_id="getFeeLadder",
        method_name="get_fee_ladder",
        method="GET",
        path="/v1/fee-tiers",
        path_params=(),
        has_body=False,
    ),
    "getLeaderboard": OpenApiOperationSpec(
        operation_id="getLeaderboard",
        method_name="get_leaderboard",
        method="GET",
        path="/v1/leaderboard",
        path_params=(),
        has_body=False,
    ),
    "getMarketSnapshot": OpenApiOperationSpec(
        operation_id="getMarketSnapshot",
        method_name="get_market_snapshot",
        method="GET",
        path="/v1/markets/{marketId}",
        path_params=("marketId",),
        has_body=False,
    ),
    "getMarketStats": OpenApiOperationSpec(
        operation_id="getMarketStats",
        method_name="get_market_stats",
        method="GET",
        path="/v1/markets/{marketId}/stats",
        path_params=("marketId",),
        has_body=False,
    ),
    "getMarketBook": OpenApiOperationSpec(
        operation_id="getMarketBook",
        method_name="get_market_book",
        method="GET",
        path="/v1/markets/{marketId}/book",
        path_params=("marketId",),
        has_body=False,
    ),
    "getMarketCandles": OpenApiOperationSpec(
        operation_id="getMarketCandles",
        method_name="get_market_candles",
        method="GET",
        path="/v1/markets/{marketId}/candles",
        path_params=("marketId",),
        has_body=False,
    ),
    "listMarketDataCandidateMarkets": OpenApiOperationSpec(
        operation_id="listMarketDataCandidateMarkets",
        method_name="list_market_data_candidate_markets",
        method="GET",
        path="/v1/market-data/candidate-markets",
        path_params=(),
        has_body=False,
    ),
    "getAccountSnapshot": OpenApiOperationSpec(
        operation_id="getAccountSnapshot",
        method_name="get_account_snapshot",
        method="GET",
        path="/v1/accounts/{accountId}",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountPositions": OpenApiOperationSpec(
        operation_id="getAccountPositions",
        method_name="get_account_positions",
        method="GET",
        path="/v1/accounts/{accountId}/positions",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountPositionHistory": OpenApiOperationSpec(
        operation_id="getAccountPositionHistory",
        method_name="get_account_position_history",
        method="GET",
        path="/v1/accounts/{accountId}/positions/history",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTransferHistory": OpenApiOperationSpec(
        operation_id="getAccountTransferHistory",
        method_name="get_account_transfer_history",
        method="GET",
        path="/v1/accounts/{accountId}/transfers",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountPortfolioHistory": OpenApiOperationSpec(
        operation_id="getAccountPortfolioHistory",
        method_name="get_account_portfolio_history",
        method="GET",
        path="/v1/accounts/{accountId}/portfolio/history",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTreasuryCredits": OpenApiOperationSpec(
        operation_id="getAccountTreasuryCredits",
        method_name="get_account_treasury_credits",
        method="GET",
        path="/v1/accounts/{accountId}/treasury-credits",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountFeeShare": OpenApiOperationSpec(
        operation_id="getAccountFeeShare",
        method_name="get_account_fee_share",
        method="GET",
        path="/v1/accounts/{accountId}/fee-share",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountAffiliateEarnings": OpenApiOperationSpec(
        operation_id="getAccountAffiliateEarnings",
        method_name="get_account_affiliate_earnings",
        method="GET",
        path="/v1/accounts/{accountId}/affiliate/earnings",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAffiliateApplication": OpenApiOperationSpec(
        operation_id="getAffiliateApplication",
        method_name="get_affiliate_application",
        method="GET",
        path="/v1/accounts/{accountId}/affiliate/application",
        path_params=("accountId",),
        has_body=False,
    ),
    "applyAffiliate": OpenApiOperationSpec(
        operation_id="applyAffiliate",
        method_name="apply_affiliate",
        method="POST",
        path="/v1/accounts/{accountId}/affiliate/application",
        path_params=("accountId",),
        has_body=True,
    ),
    "getReferralProfile": OpenApiOperationSpec(
        operation_id="getReferralProfile",
        method_name="get_referral_profile",
        method="GET",
        path="/v1/accounts/{accountId}/referral/profile",
        path_params=("accountId",),
        has_body=False,
    ),
    "claimAccountReferral": OpenApiOperationSpec(
        operation_id="claimAccountReferral",
        method_name="claim_account_referral",
        method="POST",
        path="/v1/accounts/{accountId}/referral/claim",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountPromoCode": OpenApiOperationSpec(
        operation_id="getAccountPromoCode",
        method_name="get_account_promo_code",
        method="GET",
        path="/v1/accounts/{accountId}/promo-code",
        path_params=("accountId",),
        has_body=False,
    ),
    "redeemAccountPromoCode": OpenApiOperationSpec(
        operation_id="redeemAccountPromoCode",
        method_name="redeem_account_promo_code",
        method="POST",
        path="/v1/accounts/{accountId}/promo-code",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountFeeTier": OpenApiOperationSpec(
        operation_id="getAccountFeeTier",
        method_name="get_account_fee_tier",
        method="GET",
        path="/v1/accounts/{accountId}/fee-tier",
        path_params=("accountId",),
        has_body=False,
    ),
    "getActiveCampaigns": OpenApiOperationSpec(
        operation_id="getActiveCampaigns",
        method_name="get_active_campaigns",
        method="GET",
        path="/v1/accounts/{accountId}/campaigns",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountCampaignEarnings": OpenApiOperationSpec(
        operation_id="getAccountCampaignEarnings",
        method_name="get_account_campaign_earnings",
        method="GET",
        path="/v1/accounts/{accountId}/campaign-earnings",
        path_params=("accountId",),
        has_body=False,
    ),
    "registerAccountAffiliate": OpenApiOperationSpec(
        operation_id="registerAccountAffiliate",
        method_name="register_account_affiliate",
        method="POST",
        path="/v1/accounts/{accountId}/affiliate/registration",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountKycStatus": OpenApiOperationSpec(
        operation_id="getAccountKycStatus",
        method_name="get_account_kyc_status",
        method="GET",
        path="/v1/accounts/{accountId}/kyc",
        path_params=("accountId",),
        has_body=False,
    ),
    "skipAccountKyc": OpenApiOperationSpec(
        operation_id="skipAccountKyc",
        method_name="skip_account_kyc",
        method="POST",
        path="/v1/accounts/{accountId}/kyc/skip",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTermsAcceptance": OpenApiOperationSpec(
        operation_id="getAccountTermsAcceptance",
        method_name="get_account_terms_acceptance",
        method="GET",
        path="/v1/accounts/{accountId}/terms",
        path_params=("accountId",),
        has_body=False,
    ),
    "acceptAccountTerms": OpenApiOperationSpec(
        operation_id="acceptAccountTerms",
        method_name="accept_account_terms",
        method="POST",
        path="/v1/accounts/{accountId}/terms/accept",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountAffiliateProfile": OpenApiOperationSpec(
        operation_id="getAccountAffiliateProfile",
        method_name="get_account_affiliate_profile",
        method="GET",
        path="/v1/accounts/{accountId}/affiliate/profile",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountFillHistory": OpenApiOperationSpec(
        operation_id="getAccountFillHistory",
        method_name="get_account_fill_history",
        method="GET",
        path="/v1/accounts/{accountId}/fills",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountOrderHistory": OpenApiOperationSpec(
        operation_id="getAccountOrderHistory",
        method_name="get_account_order_history",
        method="GET",
        path="/v1/accounts/{accountId}/orders",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountOpenOrders": OpenApiOperationSpec(
        operation_id="getAccountOpenOrders",
        method_name="get_account_open_orders",
        method="GET",
        path="/v1/accounts/{accountId}/orders/open",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchTradingFees": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTradingFees",
        method_name="ccxt_v2_fetch_trading_fees",
        method="GET",
        path="/v2/trading-fees",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchCurrencies": OpenApiOperationSpec(
        operation_id="ccxtV2FetchCurrencies",
        method_name="ccxt_v2_fetch_currencies",
        method="GET",
        path="/v2/currencies",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchDepositWithdrawFees": OpenApiOperationSpec(
        operation_id="ccxtV2FetchDepositWithdrawFees",
        method_name="ccxt_v2_fetch_deposit_withdraw_fees",
        method="GET",
        path="/v2/fees/withdrawals",
        path_params=(),
        has_body=False,
    ),
    "listListingRequests": OpenApiOperationSpec(
        operation_id="listListingRequests",
        method_name="list_listing_requests",
        method="GET",
        path="/v2/accounts/{accountId}/listing-requests",
        path_params=("accountId",),
        has_body=False,
    ),
    "createListingRequest": OpenApiOperationSpec(
        operation_id="createListingRequest",
        method_name="create_listing_request",
        method="POST",
        path="/v2/accounts/{accountId}/listing-requests",
        path_params=("accountId",),
        has_body=True,
    ),
    "getListingRequestDeposit": OpenApiOperationSpec(
        operation_id="getListingRequestDeposit",
        method_name="get_listing_request_deposit",
        method="GET",
        path="/v2/accounts/{accountId}/listing-requests/{requestId}/deposit",
        path_params=("accountId", "requestId"),
        has_body=False,
    ),
    "confirmListingRequestDeposit": OpenApiOperationSpec(
        operation_id="confirmListingRequestDeposit",
        method_name="confirm_listing_request_deposit",
        method="POST",
        path="/v2/accounts/{accountId}/listing-requests/{requestId}/deposit/confirm",
        path_params=("accountId", "requestId"),
        has_body=False,
    ),
    "getOrganization": OpenApiOperationSpec(
        operation_id="getOrganization",
        method_name="get_organization",
        method="GET",
        path="/v2/organizations/{organizationId}",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getCurrentOrganizationKey": OpenApiOperationSpec(
        operation_id="getCurrentOrganizationKey",
        method_name="get_current_organization_key",
        method="GET",
        path="/v2/organization-key",
        path_params=(),
        has_body=False,
    ),
    "listOrganizationMembers": OpenApiOperationSpec(
        operation_id="listOrganizationMembers",
        method_name="list_organization_members",
        method="GET",
        path="/v2/organizations/{organizationId}/members",
        path_params=("organizationId",),
        has_body=False,
    ),
    "updateOrganizationMemberPermissions": OpenApiOperationSpec(
        operation_id="updateOrganizationMemberPermissions",
        method_name="update_organization_member_permissions",
        method="PATCH",
        path="/v2/organizations/{organizationId}/members/{memberId}/permissions",
        path_params=("organizationId", "memberId"),
        has_body=True,
    ),
    "getOrganizationListingOptions": OpenApiOperationSpec(
        operation_id="getOrganizationListingOptions",
        method_name="get_organization_listing_options",
        method="GET",
        path="/v2/organizations/{organizationId}/listing-options",
        path_params=("organizationId",),
        has_body=False,
    ),
    "listOrganizationListingRequests": OpenApiOperationSpec(
        operation_id="listOrganizationListingRequests",
        method_name="list_organization_listing_requests",
        method="GET",
        path="/v2/organizations/{organizationId}/listing-requests",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createOrganizationListingRequest": OpenApiOperationSpec(
        operation_id="createOrganizationListingRequest",
        method_name="create_organization_listing_request",
        method="POST",
        path="/v2/organizations/{organizationId}/listing-requests",
        path_params=("organizationId",),
        has_body=True,
    ),
    "listOrganizationListingRegistrarInstruments": OpenApiOperationSpec(
        operation_id="listOrganizationListingRegistrarInstruments",
        method_name="list_organization_listing_registrar_instruments",
        method="GET",
        path="/v2/organizations/{organizationId}/listing-requests/registrar-instruments",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createPartnerSession": OpenApiOperationSpec(
        operation_id="createPartnerSession",
        method_name="create_partner_session",
        method="POST",
        path="/v2/partner/sessions",
        path_params=(),
        has_body=True,
    ),
    "deletePartnerSession": OpenApiOperationSpec(
        operation_id="deletePartnerSession",
        method_name="delete_partner_session",
        method="DELETE",
        path="/v2/partner/sessions/current",
        path_params=(),
        has_body=False,
    ),
    "listPartnerOrganizations": OpenApiOperationSpec(
        operation_id="listPartnerOrganizations",
        method_name="list_partner_organizations",
        method="GET",
        path="/v2/partner/organizations",
        path_params=(),
        has_body=False,
    ),
    "createPartnerWaitlistRequest": OpenApiOperationSpec(
        operation_id="createPartnerWaitlistRequest",
        method_name="create_partner_waitlist_request",
        method="POST",
        path="/v2/partner/waitlist",
        path_params=(),
        has_body=True,
    ),
    "getOrganizationMarketAnalytics": OpenApiOperationSpec(
        operation_id="getOrganizationMarketAnalytics",
        method_name="get_organization_market_analytics",
        method="GET",
        path="/v2/organizations/{organizationId}/market-analytics",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getOrganizationListingRequestDeposit": OpenApiOperationSpec(
        operation_id="getOrganizationListingRequestDeposit",
        method_name="get_organization_listing_request_deposit",
        method="GET",
        path="/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit",
        path_params=("organizationId", "requestId"),
        has_body=False,
    ),
    "confirmOrganizationListingRequestDeposit": OpenApiOperationSpec(
        operation_id="confirmOrganizationListingRequestDeposit",
        method_name="confirm_organization_listing_request_deposit",
        method="POST",
        path="/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit/confirm",
        path_params=("organizationId", "requestId"),
        has_body=False,
    ),
    "getOrganizationFunding": OpenApiOperationSpec(
        operation_id="getOrganizationFunding",
        method_name="get_organization_funding",
        method="GET",
        path="/v2/organizations/{organizationId}/funding",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getOrganizationFeeTier": OpenApiOperationSpec(
        operation_id="getOrganizationFeeTier",
        method_name="get_organization_fee_tier",
        method="GET",
        path="/v2/organizations/{organizationId}/fee-tier",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getOrganizationAffiliates": OpenApiOperationSpec(
        operation_id="getOrganizationAffiliates",
        method_name="get_organization_affiliates",
        method="GET",
        path="/v2/organizations/{organizationId}/affiliates",
        path_params=("organizationId",),
        has_body=False,
    ),
    "initiateOrganizationMotherOnboarding": OpenApiOperationSpec(
        operation_id="initiateOrganizationMotherOnboarding",
        method_name="initiate_organization_mother_onboarding",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/onboarding/init",
        path_params=("organizationId",),
        has_body=False,
    ),
    "completeOrganizationMotherOnboarding": OpenApiOperationSpec(
        operation_id="completeOrganizationMotherOnboarding",
        method_name="complete_organization_mother_onboarding",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/onboarding/complete",
        path_params=("organizationId",),
        has_body=True,
    ),
    "completeOrganizationMotherPartyOnboarding": OpenApiOperationSpec(
        operation_id="completeOrganizationMotherPartyOnboarding",
        method_name="complete_organization_mother_party_onboarding",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/onboarding/party/complete",
        path_params=("organizationId",),
        has_body=True,
    ),
    "getOrganizationMotherDepositAddress": OpenApiOperationSpec(
        operation_id="getOrganizationMotherDepositAddress",
        method_name="get_organization_mother_deposit_address",
        method="GET",
        path="/v2/organizations/{organizationId}/mother-account/deposit-address",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getOrganizationMotherTransfers": OpenApiOperationSpec(
        operation_id="getOrganizationMotherTransfers",
        method_name="get_organization_mother_transfers",
        method="GET",
        path="/v2/organizations/{organizationId}/mother-account/transfers",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createOrganizationMotherSquidWidgetSession": OpenApiOperationSpec(
        operation_id="createOrganizationMotherSquidWidgetSession",
        method_name="create_organization_mother_squid_widget_session",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/squid-widget-session",
        path_params=("organizationId",),
        has_body=False,
    ),
    "quoteOrganizationMotherSquid": OpenApiOperationSpec(
        operation_id="quoteOrganizationMotherSquid",
        method_name="quote_organization_mother_squid",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/squid-quote",
        path_params=("organizationId",),
        has_body=True,
    ),
    "createOrganizationMotherWithdrawal": OpenApiOperationSpec(
        operation_id="createOrganizationMotherWithdrawal",
        method_name="create_organization_mother_withdrawal",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/withdrawals",
        path_params=("organizationId",),
        has_body=True,
    ),
    "getOrganizationMotherWithdrawal": OpenApiOperationSpec(
        operation_id="getOrganizationMotherWithdrawal",
        method_name="get_organization_mother_withdrawal",
        method="GET",
        path="/v2/organizations/{organizationId}/mother-account/withdrawals/{withdrawalId}",
        path_params=("organizationId", "withdrawalId"),
        has_body=False,
    ),
    "listOrganizationMotherLinkCandidates": OpenApiOperationSpec(
        operation_id="listOrganizationMotherLinkCandidates",
        method_name="list_organization_mother_link_candidates",
        method="GET",
        path="/v2/organizations/{organizationId}/mother-account/link-candidates",
        path_params=("organizationId",),
        has_body=False,
    ),
    "linkOrganizationMotherAccount": OpenApiOperationSpec(
        operation_id="linkOrganizationMotherAccount",
        method_name="link_organization_mother_account",
        method="POST",
        path="/v2/organizations/{organizationId}/mother-account/link",
        path_params=("organizationId",),
        has_body=True,
    ),
    "listOrganizationDeposits": OpenApiOperationSpec(
        operation_id="listOrganizationDeposits",
        method_name="list_organization_deposits",
        method="GET",
        path="/v2/organizations/{organizationId}/deposits",
        path_params=("organizationId",),
        has_body=False,
    ),
    "replaceOrganizationListingRequestLogo": OpenApiOperationSpec(
        operation_id="replaceOrganizationListingRequestLogo",
        method_name="replace_organization_listing_request_logo",
        method="PUT",
        path="/v2/organizations/{organizationId}/listing-requests/{requestId}/logo",
        path_params=("organizationId", "requestId"),
        has_body=True,
    ),
    "listOrganizationKeys": OpenApiOperationSpec(
        operation_id="listOrganizationKeys",
        method_name="list_organization_keys",
        method="GET",
        path="/v2/organizations/{organizationId}/keys",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createOrganizationKey": OpenApiOperationSpec(
        operation_id="createOrganizationKey",
        method_name="create_organization_key",
        method="POST",
        path="/v2/organizations/{organizationId}/keys",
        path_params=("organizationId",),
        has_body=True,
    ),
    "revokeOrganizationKey": OpenApiOperationSpec(
        operation_id="revokeOrganizationKey",
        method_name="revoke_organization_key",
        method="POST",
        path="/v2/organizations/{organizationId}/keys/{keyId}/revoke",
        path_params=("organizationId", "keyId"),
        has_body=False,
    ),
    "listOrganizationSubAccounts": OpenApiOperationSpec(
        operation_id="listOrganizationSubAccounts",
        method_name="list_organization_sub_accounts",
        method="GET",
        path="/v2/organizations/{organizationId}/sub-accounts",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createOrganizationSubAccount": OpenApiOperationSpec(
        operation_id="createOrganizationSubAccount",
        method_name="create_organization_sub_account",
        method="POST",
        path="/v2/organizations/{organizationId}/sub-accounts",
        path_params=("organizationId",),
        has_body=True,
    ),
    "getOrganizationMotherBalance": OpenApiOperationSpec(
        operation_id="getOrganizationMotherBalance",
        method_name="get_organization_mother_balance",
        method="GET",
        path="/v2/organizations/{organizationId}/mother-balance",
        path_params=("organizationId",),
        has_body=False,
    ),
    "getOrganizationSubAccountBalance": OpenApiOperationSpec(
        operation_id="getOrganizationSubAccountBalance",
        method_name="get_organization_sub_account_balance",
        method="GET",
        path="/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/balance",
        path_params=("organizationId", "subAccountId"),
        has_body=False,
    ),
    "listOrganizationSubAccountTrades": OpenApiOperationSpec(
        operation_id="listOrganizationSubAccountTrades",
        method_name="list_organization_sub_account_trades",
        method="GET",
        path="/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/trades",
        path_params=("organizationId", "subAccountId"),
        has_body=False,
    ),
    "listOrganizationSubAccountOrders": OpenApiOperationSpec(
        operation_id="listOrganizationSubAccountOrders",
        method_name="list_organization_sub_account_orders",
        method="GET",
        path="/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/orders",
        path_params=("organizationId", "subAccountId"),
        has_body=False,
    ),
    "updateOrganizationSubAccount": OpenApiOperationSpec(
        operation_id="updateOrganizationSubAccount",
        method_name="update_organization_sub_account",
        method="PATCH",
        path="/v2/organizations/{organizationId}/sub-accounts/{subAccountId}",
        path_params=("organizationId", "subAccountId"),
        has_body=True,
    ),
    "deleteOrganizationSubAccount": OpenApiOperationSpec(
        operation_id="deleteOrganizationSubAccount",
        method_name="delete_organization_sub_account",
        method="DELETE",
        path="/v2/organizations/{organizationId}/sub-accounts/{subAccountId}",
        path_params=("organizationId", "subAccountId"),
        has_body=False,
    ),
    "previewOrganizationSubAccountClose": OpenApiOperationSpec(
        operation_id="previewOrganizationSubAccountClose",
        method_name="preview_organization_sub_account_close",
        method="GET",
        path="/v2/organizations/{organizationId}/sub-accounts/{accountId}/close",
        path_params=("organizationId", "accountId"),
        has_body=False,
    ),
    "closeOrganizationSubAccount": OpenApiOperationSpec(
        operation_id="closeOrganizationSubAccount",
        method_name="close_organization_sub_account",
        method="POST",
        path="/v2/organizations/{organizationId}/sub-accounts/{accountId}/close",
        path_params=("organizationId", "accountId"),
        has_body=False,
    ),
    "fetchTransfers": OpenApiOperationSpec(
        operation_id="fetchTransfers",
        method_name="fetch_transfers",
        method="GET",
        path="/v2/organizations/{organizationId}/transfers",
        path_params=("organizationId",),
        has_body=False,
    ),
    "transfer": OpenApiOperationSpec(
        operation_id="transfer",
        method_name="transfer",
        method="POST",
        path="/v2/organizations/{organizationId}/transfers",
        path_params=("organizationId",),
        has_body=True,
    ),
    "createInternalUserTransferChallenge": OpenApiOperationSpec(
        operation_id="createInternalUserTransferChallenge",
        method_name="create_internal_user_transfer_challenge",
        method="POST",
        path="/v2/accounts/{accountId}/internal-transfers/challenge",
        path_params=("accountId",),
        has_body=True,
    ),
    "listInternalUserTransfers": OpenApiOperationSpec(
        operation_id="listInternalUserTransfers",
        method_name="list_internal_user_transfers",
        method="GET",
        path="/v2/accounts/{accountId}/internal-transfers",
        path_params=("accountId",),
        has_body=False,
    ),
    "createInternalUserTransfer": OpenApiOperationSpec(
        operation_id="createInternalUserTransfer",
        method_name="create_internal_user_transfer",
        method="POST",
        path="/v2/accounts/{accountId}/internal-transfers",
        path_params=("accountId",),
        has_body=True,
    ),
    "lookupInternalUserTransferRecipient": OpenApiOperationSpec(
        operation_id="lookupInternalUserTransferRecipient",
        method_name="lookup_internal_user_transfer_recipient",
        method="GET",
        path="/v2/accounts/{accountId}/internal-transfers/recipient",
        path_params=("accountId",),
        has_body=False,
    ),
    "listInternalTransferContacts": OpenApiOperationSpec(
        operation_id="listInternalTransferContacts",
        method_name="list_internal_transfer_contacts",
        method="GET",
        path="/v2/accounts/{accountId}/internal-transfers/contacts",
        path_params=("accountId",),
        has_body=False,
    ),
    "saveInternalTransferContact": OpenApiOperationSpec(
        operation_id="saveInternalTransferContact",
        method_name="save_internal_transfer_contact",
        method="PUT",
        path="/v2/accounts/{accountId}/internal-transfers/contacts",
        path_params=("accountId",),
        has_body=True,
    ),
    "deleteInternalTransferContact": OpenApiOperationSpec(
        operation_id="deleteInternalTransferContact",
        method_name="delete_internal_transfer_contact",
        method="DELETE",
        path="/v2/accounts/{accountId}/internal-transfers/contacts",
        path_params=("accountId",),
        has_body=True,
    ),
    "listOrganizationInvitations": OpenApiOperationSpec(
        operation_id="listOrganizationInvitations",
        method_name="list_organization_invitations",
        method="GET",
        path="/v2/organizations/{organizationId}/invitations",
        path_params=("organizationId",),
        has_body=False,
    ),
    "createOrganizationInvitation": OpenApiOperationSpec(
        operation_id="createOrganizationInvitation",
        method_name="create_organization_invitation",
        method="POST",
        path="/v2/organizations/{organizationId}/invitations",
        path_params=("organizationId",),
        has_body=True,
    ),
    "withdrawOrganizationInvitation": OpenApiOperationSpec(
        operation_id="withdrawOrganizationInvitation",
        method_name="withdraw_organization_invitation",
        method="POST",
        path="/v2/organizations/{organizationId}/invitations/{invitationId}/withdraw",
        path_params=("organizationId", "invitationId"),
        has_body=False,
    ),
    "ccxtV2FetchMarkets": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMarkets",
        method_name="ccxt_v2_fetch_markets",
        method="GET",
        path="/v2/markets",
        path_params=(),
        has_body=False,
    ),
    "listUpcomingMarkets": OpenApiOperationSpec(
        operation_id="listUpcomingMarkets",
        method_name="list_upcoming_markets",
        method="GET",
        path="/v2/markets/upcoming",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchTickerAndFundingRate": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickerAndFundingRate",
        method_name="ccxt_v2_fetch_ticker_and_funding_rate",
        method="GET",
        path="/v2/markets/{symbol}/stats",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchFundingRates": OpenApiOperationSpec(
        operation_id="ccxtV2FetchFundingRates",
        method_name="ccxt_v2_fetch_funding_rates",
        method="GET",
        path="/v2/funding-rates",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchTickers": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickers",
        method_name="ccxt_v2_fetch_tickers",
        method="GET",
        path="/v2/tickers",
        path_params=(),
        has_body=False,
    ),
    "getVenueTotals": OpenApiOperationSpec(
        operation_id="getVenueTotals",
        method_name="get_venue_totals",
        method="GET",
        path="/v2/venue/totals",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchOhlcv": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOhlcv",
        method_name="ccxt_v2_fetch_ohlcv",
        method="GET",
        path="/v2/markets/{symbol}/candles",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTrades": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTrades",
        method_name="ccxt_v2_fetch_trades",
        method="GET",
        path="/v2/markets/{symbol}/trades",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchOrderBook": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrderBook",
        method_name="ccxt_v2_fetch_order_book",
        method="GET",
        path="/v2/markets/{symbol}/book",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchBalance": OpenApiOperationSpec(
        operation_id="ccxtV2FetchBalance",
        method_name="ccxt_v2_fetch_balance",
        method="GET",
        path="/v2/accounts/{accountId}",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchPositions": OpenApiOperationSpec(
        operation_id="ccxtV2FetchPositions",
        method_name="ccxt_v2_fetch_positions",
        method="GET",
        path="/v2/accounts/{accountId}/positions",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2CreateOrders": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrders",
        method_name="ccxt_v2_create_orders",
        method="POST",
        path="/v2/orders",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateOrder": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrder",
        method_name="ccxt_v2_create_order",
        method="POST",
        path="/v2/order",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateTwapOrder": OpenApiOperationSpec(
        operation_id="ccxtV2CreateTwapOrder",
        method_name="ccxt_v2_create_twap_order",
        method="POST",
        path="/v2/twap-orders",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelOrder": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrder",
        method_name="ccxt_v2_cancel_order",
        method="POST",
        path="/v2/orders/{orderId}/cancel",
        path_params=("orderId",),
        has_body=True,
    ),
    "ccxtV2CancelOrders": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrders",
        method_name="ccxt_v2_cancel_orders",
        method="POST",
        path="/v2/orders/cancel",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelAllOrders": OpenApiOperationSpec(
        operation_id="ccxtV2CancelAllOrders",
        method_name="ccxt_v2_cancel_all_orders",
        method="POST",
        path="/v2/orders/cancel-all",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2FetchOrder": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrder",
        method_name="ccxt_v2_fetch_order",
        method="GET",
        path="/v2/orders/{orderId}",
        path_params=("orderId",),
        has_body=False,
    ),
    "ccxtV2FetchOrders": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrders",
        method_name="ccxt_v2_fetch_orders",
        method="GET",
        path="/v2/accounts/{accountId}/orders",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchOpenOrders": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOpenOrders",
        method_name="ccxt_v2_fetch_open_orders",
        method="GET",
        path="/v2/accounts/{accountId}/orders/open",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchMyTrades": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMyTrades",
        method_name="ccxt_v2_fetch_my_trades",
        method="GET",
        path="/v2/accounts/{accountId}/fills",
        path_params=("accountId",),
        has_body=False,
    ),
    "ensureAccountReceiverConsent": OpenApiOperationSpec(
        operation_id="ensureAccountReceiverConsent",
        method_name="ensure_account_receiver_consent",
        method="POST",
        path="/v1/accounts/{accountId}/party/consent",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountPartyOnboarding": OpenApiOperationSpec(
        operation_id="getAccountPartyOnboarding",
        method_name="get_account_party_onboarding",
        method="GET",
        path="/v1/accounts/{accountId}/party",
        path_params=("accountId",),
        has_body=False,
    ),
    "initAccountPartyOnboarding": OpenApiOperationSpec(
        operation_id="initAccountPartyOnboarding",
        method_name="init_account_party_onboarding",
        method="POST",
        path="/v1/accounts/{accountId}/party",
        path_params=("accountId",),
        has_body=False,
    ),
    "quoteAccountSquidDeposit": OpenApiOperationSpec(
        operation_id="quoteAccountSquidDeposit",
        method_name="quote_account_squid_deposit",
        method="POST",
        path="/v1/accounts/{accountId}/squid-quote",
        path_params=("accountId",),
        has_body=True,
    ),
    "createAccountSquidWidgetSession": OpenApiOperationSpec(
        operation_id="createAccountSquidWidgetSession",
        method_name="create_account_squid_widget_session",
        method="POST",
        path="/v1/accounts/{accountId}/squid-widget-session",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountXreserveDeposit": OpenApiOperationSpec(
        operation_id="getAccountXreserveDeposit",
        method_name="get_account_xreserve_deposit",
        method="GET",
        path="/v1/accounts/{accountId}/xreserve-deposit",
        path_params=("accountId",),
        has_body=False,
    ),
    "mintAccountXreserveDeposit": OpenApiOperationSpec(
        operation_id="mintAccountXreserveDeposit",
        method_name="mint_account_xreserve_deposit",
        method="POST",
        path="/v1/accounts/{accountId}/xreserve-deposit/mint",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountDepositDelegation": OpenApiOperationSpec(
        operation_id="getAccountDepositDelegation",
        method_name="get_account_deposit_delegation",
        method="GET",
        path="/v1/accounts/{accountId}/deposit-delegation",
        path_params=("accountId",),
        has_body=False,
    ),
    "enableAccountDepositDelegation": OpenApiOperationSpec(
        operation_id="enableAccountDepositDelegation",
        method_name="enable_account_deposit_delegation",
        method="POST",
        path="/v1/accounts/{accountId}/deposit-delegation",
        path_params=("accountId",),
        has_body=True,
    ),
    "revokeAccountDepositDelegation": OpenApiOperationSpec(
        operation_id="revokeAccountDepositDelegation",
        method_name="revoke_account_deposit_delegation",
        method="POST",
        path="/v1/accounts/{accountId}/deposit-delegation/revoke",
        path_params=("accountId",),
        has_body=True,
    ),
    "completeAccountPartyOnboarding": OpenApiOperationSpec(
        operation_id="completeAccountPartyOnboarding",
        method_name="complete_account_party_onboarding",
        method="POST",
        path="/v1/accounts/{accountId}/party/complete",
        path_params=("accountId",),
        has_body=True,
    ),
    "createLocalSigningWallet": OpenApiOperationSpec(
        operation_id="createLocalSigningWallet",
        method_name="create_local_signing_wallet",
        method="POST",
        path="/v1/accounts/{accountId}/local-signing-wallet",
        path_params=("accountId",),
        has_body=False,
    ),
    "requestAccountFaucetGrant": OpenApiOperationSpec(
        operation_id="requestAccountFaucetGrant",
        method_name="request_account_faucet_grant",
        method="POST",
        path="/v1/accounts/{accountId}/faucet-grant",
        path_params=("accountId",),
        has_body=False,
    ),
    "listInboundDeposits": OpenApiOperationSpec(
        operation_id="listInboundDeposits",
        method_name="list_inbound_deposits",
        method="GET",
        path="/v1/accounts/{accountId}/deposits/inbound",
        path_params=("accountId",),
        has_body=False,
    ),
    "listLocalSigningFundingIntents": OpenApiOperationSpec(
        operation_id="listLocalSigningFundingIntents",
        method_name="list_local_signing_funding_intents",
        method="GET",
        path="/v1/accounts/{accountId}/local-signing-funding-intents",
        path_params=("accountId",),
        has_body=False,
    ),
    "prepareLocalSigningDeposit": OpenApiOperationSpec(
        operation_id="prepareLocalSigningDeposit",
        method_name="prepare_local_signing_deposit",
        method="POST",
        path="/v1/accounts/{accountId}/deposits",
        path_params=("accountId",),
        has_body=True,
    ),
    "confirmLocalSigningDeposit": OpenApiOperationSpec(
        operation_id="confirmLocalSigningDeposit",
        method_name="confirm_local_signing_deposit",
        method="POST",
        path="/v1/accounts/{accountId}/deposits/confirm",
        path_params=("accountId",),
        has_body=True,
    ),
    "listAccountMarketFavorites": OpenApiOperationSpec(
        operation_id="listAccountMarketFavorites",
        method_name="list_account_market_favorites",
        method="GET",
        path="/v1/accounts/{accountId}/favorites",
        path_params=("accountId",),
        has_body=False,
    ),
    "putAccountMarketFavorite": OpenApiOperationSpec(
        operation_id="putAccountMarketFavorite",
        method_name="put_account_market_favorite",
        method="PUT",
        path="/v1/accounts/{accountId}/favorites/{marketId}",
        path_params=("accountId", "marketId"),
        has_body=False,
    ),
    "deleteAccountMarketFavorite": OpenApiOperationSpec(
        operation_id="deleteAccountMarketFavorite",
        method_name="delete_account_market_favorite",
        method="DELETE",
        path="/v1/accounts/{accountId}/favorites/{marketId}",
        path_params=("accountId", "marketId"),
        has_body=False,
    ),
    "startAgentConnect": OpenApiOperationSpec(
        operation_id="startAgentConnect",
        method_name="start_agent_connect",
        method="POST",
        path="/v1/agent-connect/start",
        path_params=(),
        has_body=True,
    ),
    "completeAgentConnect": OpenApiOperationSpec(
        operation_id="completeAgentConnect",
        method_name="complete_agent_connect",
        method="POST",
        path="/v1/agent-connect/complete",
        path_params=(),
        has_body=True,
    ),
    "getAgentConnectGrant": OpenApiOperationSpec(
        operation_id="getAgentConnectGrant",
        method_name="get_agent_connect_grant",
        method="GET",
        path="/v1/accounts/{accountId}/agent-connect/{userCode}",
        path_params=("accountId", "userCode"),
        has_body=False,
    ),
    "approveAgentConnect": OpenApiOperationSpec(
        operation_id="approveAgentConnect",
        method_name="approve_agent_connect",
        method="POST",
        path="/v1/accounts/{accountId}/agent-connect/approve",
        path_params=("accountId",),
        has_body=True,
    ),
    "getCurrentApiKey": OpenApiOperationSpec(
        operation_id="getCurrentApiKey",
        method_name="get_current_api_key",
        method="GET",
        path="/v1/api-keys/current",
        path_params=(),
        has_body=False,
    ),
    "listApiKeys": OpenApiOperationSpec(
        operation_id="listApiKeys",
        method_name="list_api_keys",
        method="GET",
        path="/v1/accounts/{accountId}/api-keys",
        path_params=("accountId",),
        has_body=False,
    ),
    "revokeApiKey": OpenApiOperationSpec(
        operation_id="revokeApiKey",
        method_name="revoke_api_key",
        method="DELETE",
        path="/v1/accounts/{accountId}/api-keys/{keyId}",
        path_params=("accountId", "keyId"),
        has_body=False,
    ),
    "getAccountProfile": OpenApiOperationSpec(
        operation_id="getAccountProfile",
        method_name="get_account_profile",
        method="GET",
        path="/v1/me",
        path_params=(),
        has_body=False,
    ),
    "listAccountPasskeys": OpenApiOperationSpec(
        operation_id="listAccountPasskeys",
        method_name="list_account_passkeys",
        method="GET",
        path="/v1/accounts/{accountId}/passkeys",
        path_params=("accountId",),
        has_body=False,
    ),
    "addAccountPasskey": OpenApiOperationSpec(
        operation_id="addAccountPasskey",
        method_name="add_account_passkey",
        method="POST",
        path="/v1/accounts/{accountId}/passkeys",
        path_params=("accountId",),
        has_body=True,
    ),
    "createAccountPasskeyCode": OpenApiOperationSpec(
        operation_id="createAccountPasskeyCode",
        method_name="create_account_passkey_code",
        method="POST",
        path="/v1/accounts/{accountId}/passkeys/code",
        path_params=("accountId",),
        has_body=True,
    ),
    "addAccountSetupKey": OpenApiOperationSpec(
        operation_id="addAccountSetupKey",
        method_name="add_account_setup_key",
        method="POST",
        path="/v1/accounts/{accountId}/passkeys/setup-key",
        path_params=("accountId",),
        has_body=True,
    ),
    "addAccountDepositKey": OpenApiOperationSpec(
        operation_id="addAccountDepositKey",
        method_name="add_account_deposit_key",
        method="POST",
        path="/v1/accounts/{accountId}/xreserve-deposit/key",
        path_params=("accountId",),
        has_body=True,
    ),
    "deactivateAccountSetupKey": OpenApiOperationSpec(
        operation_id="deactivateAccountSetupKey",
        method_name="deactivate_account_setup_key",
        method="POST",
        path="/v1/accounts/{accountId}/passkeys/setup-key/deactivate",
        path_params=("accountId",),
        has_body=True,
    ),
    "listAgentDeployments": OpenApiOperationSpec(
        operation_id="listAgentDeployments",
        method_name="list_agent_deployments",
        method="GET",
        path="/v1/accounts/{accountId}/agents",
        path_params=("accountId",),
        has_body=False,
    ),
    "createAgentDeployment": OpenApiOperationSpec(
        operation_id="createAgentDeployment",
        method_name="create_agent_deployment",
        method="POST",
        path="/v1/accounts/{accountId}/agents",
        path_params=("accountId",),
        has_body=True,
    ),
    "translateAgentPine": OpenApiOperationSpec(
        operation_id="translateAgentPine",
        method_name="translate_agent_pine",
        method="POST",
        path="/v1/accounts/{accountId}/agents/pine",
        path_params=("accountId",),
        has_body=True,
    ),
    "backtestAgentStrategy": OpenApiOperationSpec(
        operation_id="backtestAgentStrategy",
        method_name="backtest_agent_strategy",
        method="POST",
        path="/v1/accounts/{accountId}/agents/backtest",
        path_params=("accountId",),
        has_body=True,
    ),
    "pauseAgentDeployment": OpenApiOperationSpec(
        operation_id="pauseAgentDeployment",
        method_name="pause_agent_deployment",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/pause",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "resumeAgentDeployment": OpenApiOperationSpec(
        operation_id="resumeAgentDeployment",
        method_name="resume_agent_deployment",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/resume",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "activateAgentDeployment": OpenApiOperationSpec(
        operation_id="activateAgentDeployment",
        method_name="activate_agent_deployment",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/activate",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "closeAgentPosition": OpenApiOperationSpec(
        operation_id="closeAgentPosition",
        method_name="close_agent_position",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/close-position",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "setAgentModel": OpenApiOperationSpec(
        operation_id="setAgentModel",
        method_name="set_agent_model",
        method="PUT",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/model",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "deleteAgentDeployment": OpenApiOperationSpec(
        operation_id="deleteAgentDeployment",
        method_name="delete_agent_deployment",
        method="DELETE",
        path="/v1/accounts/{accountId}/agents/{deploymentId}",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "renameAgentDeployment": OpenApiOperationSpec(
        operation_id="renameAgentDeployment",
        method_name="rename_agent_deployment",
        method="PUT",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/name",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "listAgentChat": OpenApiOperationSpec(
        operation_id="listAgentChat",
        method_name="list_agent_chat",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/chat",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "sendAgentChat": OpenApiOperationSpec(
        operation_id="sendAgentChat",
        method_name="send_agent_chat",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/chat",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "listAgentChatPresets": OpenApiOperationSpec(
        operation_id="listAgentChatPresets",
        method_name="list_agent_chat_presets",
        method="GET",
        path="/v1/agents/chat-presets",
        path_params=(),
        has_body=False,
    ),
    "listSupportConversations": OpenApiOperationSpec(
        operation_id="listSupportConversations",
        method_name="list_support_conversations",
        method="GET",
        path="/v1/support/conversations",
        path_params=(),
        has_body=False,
    ),
    "createSupportConversation": OpenApiOperationSpec(
        operation_id="createSupportConversation",
        method_name="create_support_conversation",
        method="POST",
        path="/v1/support/conversations",
        path_params=(),
        has_body=True,
    ),
    "getSupportConversation": OpenApiOperationSpec(
        operation_id="getSupportConversation",
        method_name="get_support_conversation",
        method="GET",
        path="/v1/support/conversations/{conversationId}",
        path_params=("conversationId",),
        has_body=False,
    ),
    "sendSupportMessage": OpenApiOperationSpec(
        operation_id="sendSupportMessage",
        method_name="send_support_message",
        method="POST",
        path="/v1/support/conversations/{conversationId}/messages",
        path_params=("conversationId",),
        has_body=True,
    ),
    "listAgentActions": OpenApiOperationSpec(
        operation_id="listAgentActions",
        method_name="list_agent_actions",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/actions",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentFillDecision": OpenApiOperationSpec(
        operation_id="getAgentFillDecision",
        method_name="get_agent_fill_decision",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision",
        path_params=("accountId", "deploymentId", "tradeId"),
        has_body=False,
    ),
    "getAgentSkills": OpenApiOperationSpec(
        operation_id="getAgentSkills",
        method_name="get_agent_skills",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/skills",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentStrategy": OpenApiOperationSpec(
        operation_id="getAgentStrategy",
        method_name="get_agent_strategy",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/strategy",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "mintAgentRealtimeTicket": OpenApiOperationSpec(
        operation_id="mintAgentRealtimeTicket",
        method_name="mint_agent_realtime_ticket",
        method="POST",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/realtime-ticket",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentWallet": OpenApiOperationSpec(
        operation_id="getAgentWallet",
        method_name="get_agent_wallet",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/wallet",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentModelFees": OpenApiOperationSpec(
        operation_id="getAgentModelFees",
        method_name="get_agent_model_fees",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/fees",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentPerformance": OpenApiOperationSpec(
        operation_id="getAgentPerformance",
        method_name="get_agent_performance",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/performance",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentPositions": OpenApiOperationSpec(
        operation_id="getAgentPositions",
        method_name="get_agent_positions",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/positions",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentOrders": OpenApiOperationSpec(
        operation_id="getAgentOrders",
        method_name="get_agent_orders",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/orders",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentFills": OpenApiOperationSpec(
        operation_id="getAgentFills",
        method_name="get_agent_fills",
        method="GET",
        path="/v1/accounts/{accountId}/agents/{deploymentId}/fills",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "fundOwnAgentWithTestCollateral": OpenApiOperationSpec(
        operation_id="fundOwnAgentWithTestCollateral",
        method_name="fund_own_agent_with_test_collateral",
        method="POST",
        path="/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "prepareAgentFunding": OpenApiOperationSpec(
        operation_id="prepareAgentFunding",
        method_name="prepare_agent_funding",
        method="POST",
        path="/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "confirmAgentFunding": OpenApiOperationSpec(
        operation_id="confirmAgentFunding",
        method_name="confirm_agent_funding",
        method="POST",
        path="/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm",
        path_params=("accountId", "agentAccountId", "transferId"),
        has_body=True,
    ),
    "returnAgentFunds": OpenApiOperationSpec(
        operation_id="returnAgentFunds",
        method_name="return_agent_funds",
        method="POST",
        path="/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/returns",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "getAgentAutoMarketSelection": OpenApiOperationSpec(
        operation_id="getAgentAutoMarketSelection",
        method_name="get_agent_auto_market_selection",
        method="GET",
        path="/v1/agents/market-selection",
        path_params=(),
        has_body=False,
    ),
    "listAgentStrategies": OpenApiOperationSpec(
        operation_id="listAgentStrategies",
        method_name="list_agent_strategies",
        method="GET",
        path="/v1/agents/strategies",
        path_params=(),
        has_body=False,
    ),
    "listAgentMoneyEstimates": OpenApiOperationSpec(
        operation_id="listAgentMoneyEstimates",
        method_name="list_agent_money_estimates",
        method="GET",
        path="/v1/agents/strategy-estimates",
        path_params=(),
        has_body=False,
    ),
    "calculateAgentMoneyScenario": OpenApiOperationSpec(
        operation_id="calculateAgentMoneyScenario",
        method_name="calculate_agent_money_scenario",
        method="POST",
        path="/v1/agents/strategy-estimate-scenarios",
        path_params=(),
        has_body=True,
    ),
    "listAgentModels": OpenApiOperationSpec(
        operation_id="listAgentModels",
        method_name="list_agent_models",
        method="GET",
        path="/v1/agents/models",
        path_params=(),
        has_body=False,
    ),
    "getVenueCollateral": OpenApiOperationSpec(
        operation_id="getVenueCollateral",
        method_name="get_venue_collateral",
        method="GET",
        path="/v2/venue/collateral",
        path_params=(),
        has_body=False,
    ),
    "getDepositCapabilities": OpenApiOperationSpec(
        operation_id="getDepositCapabilities",
        method_name="get_deposit_capabilities",
        method="GET",
        path="/v2/accounts/{accountId}/deposit-capabilities",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountDepositAddress": OpenApiOperationSpec(
        operation_id="getAccountDepositAddress",
        method_name="get_account_deposit_address",
        method="GET",
        path="/v2/accounts/{accountId}/deposit-address",
        path_params=("accountId",),
        has_body=False,
    ),
    "createAccountSquidRoute": OpenApiOperationSpec(
        operation_id="createAccountSquidRoute",
        method_name="create_account_squid_route",
        method="POST",
        path="/v1/accounts/{accountId}/squid-route",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountSquidRoute": OpenApiOperationSpec(
        operation_id="getAccountSquidRoute",
        method_name="get_account_squid_route",
        method="GET",
        path="/v1/accounts/{accountId}/squid-route/{routeId}",
        path_params=("accountId", "routeId"),
        has_body=False,
    ),
    "submitAccountSquidTransaction": OpenApiOperationSpec(
        operation_id="submitAccountSquidTransaction",
        method_name="submit_account_squid_transaction",
        method="POST",
        path="/v1/accounts/{accountId}/squid-route/{routeId}/transaction",
        path_params=("accountId", "routeId"),
        has_body=True,
    ),
    "ccxtV2FetchMarketsSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMarketsSpot",
        method_name="ccxt_v2_fetch_markets_spot",
        method="GET",
        path="/v2/spot/markets",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchMarketsPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMarketsPerps",
        method_name="ccxt_v2_fetch_markets_perps",
        method="GET",
        path="/v2/perps/markets",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchTickerAndFundingRateSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickerAndFundingRateSpot",
        method_name="ccxt_v2_fetch_ticker_and_funding_rate_spot",
        method="GET",
        path="/v2/spot/markets/{symbol}/stats",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTickerAndFundingRatePerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickerAndFundingRatePerps",
        method_name="ccxt_v2_fetch_ticker_and_funding_rate_perps",
        method="GET",
        path="/v2/perps/markets/{symbol}/stats",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTickersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickersSpot",
        method_name="ccxt_v2_fetch_tickers_spot",
        method="GET",
        path="/v2/spot/tickers",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchTickersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTickersPerps",
        method_name="ccxt_v2_fetch_tickers_perps",
        method="GET",
        path="/v2/perps/tickers",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchOhlcvSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOhlcvSpot",
        method_name="ccxt_v2_fetch_ohlcv_spot",
        method="GET",
        path="/v2/spot/markets/{symbol}/candles",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchOhlcvPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOhlcvPerps",
        method_name="ccxt_v2_fetch_ohlcv_perps",
        method="GET",
        path="/v2/perps/markets/{symbol}/candles",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTradesSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTradesSpot",
        method_name="ccxt_v2_fetch_trades_spot",
        method="GET",
        path="/v2/spot/markets/{symbol}/trades",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTradesPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTradesPerps",
        method_name="ccxt_v2_fetch_trades_perps",
        method="GET",
        path="/v2/perps/markets/{symbol}/trades",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchOrderBookSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrderBookSpot",
        method_name="ccxt_v2_fetch_order_book_spot",
        method="GET",
        path="/v2/spot/markets/{symbol}/book",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchOrderBookPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrderBookPerps",
        method_name="ccxt_v2_fetch_order_book_perps",
        method="GET",
        path="/v2/perps/markets/{symbol}/book",
        path_params=("symbol",),
        has_body=False,
    ),
    "ccxtV2FetchTradingFeesSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTradingFeesSpot",
        method_name="ccxt_v2_fetch_trading_fees_spot",
        method="GET",
        path="/v2/spot/trading-fees",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchTradingFeesPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchTradingFeesPerps",
        method_name="ccxt_v2_fetch_trading_fees_perps",
        method="GET",
        path="/v2/perps/trading-fees",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchFundingRatesPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchFundingRatesPerps",
        method_name="ccxt_v2_fetch_funding_rates_perps",
        method="GET",
        path="/v2/perps/funding-rates",
        path_params=(),
        has_body=False,
    ),
    "ccxtV2FetchPositionsPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchPositionsPerps",
        method_name="ccxt_v2_fetch_positions_perps",
        method="GET",
        path="/v2/perps/accounts/{accountId}/positions",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2CreateOrderSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrderSpot",
        method_name="ccxt_v2_create_order_spot",
        method="POST",
        path="/v2/spot/order",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateOrderPerps": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrderPerps",
        method_name="ccxt_v2_create_order_perps",
        method="POST",
        path="/v2/perps/order",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrdersSpot",
        method_name="ccxt_v2_create_orders_spot",
        method="POST",
        path="/v2/spot/orders",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2CreateOrdersPerps",
        method_name="ccxt_v2_create_orders_perps",
        method="POST",
        path="/v2/perps/orders",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CreateTwapOrderSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CreateTwapOrderSpot",
        method_name="ccxt_v2_create_twap_order_spot",
        method="POST",
        path="/v2/spot/twap-orders",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelOrderSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrderSpot",
        method_name="ccxt_v2_cancel_order_spot",
        method="POST",
        path="/v2/spot/orders/{orderId}/cancel",
        path_params=("orderId",),
        has_body=True,
    ),
    "ccxtV2CancelOrderPerps": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrderPerps",
        method_name="ccxt_v2_cancel_order_perps",
        method="POST",
        path="/v2/perps/orders/{orderId}/cancel",
        path_params=("orderId",),
        has_body=True,
    ),
    "ccxtV2CancelOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrdersSpot",
        method_name="ccxt_v2_cancel_orders_spot",
        method="POST",
        path="/v2/spot/orders/cancel",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2CancelOrdersPerps",
        method_name="ccxt_v2_cancel_orders_perps",
        method="POST",
        path="/v2/perps/orders/cancel",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelAllOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2CancelAllOrdersSpot",
        method_name="ccxt_v2_cancel_all_orders_spot",
        method="POST",
        path="/v2/spot/orders/cancel-all",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2CancelAllOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2CancelAllOrdersPerps",
        method_name="ccxt_v2_cancel_all_orders_perps",
        method="POST",
        path="/v2/perps/orders/cancel-all",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2FetchOrderSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrderSpot",
        method_name="ccxt_v2_fetch_order_spot",
        method="GET",
        path="/v2/spot/orders/{orderId}",
        path_params=("orderId",),
        has_body=False,
    ),
    "ccxtV2FetchOrderPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrderPerps",
        method_name="ccxt_v2_fetch_order_perps",
        method="GET",
        path="/v2/perps/orders/{orderId}",
        path_params=("orderId",),
        has_body=False,
    ),
    "ccxtV2FetchOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrdersSpot",
        method_name="ccxt_v2_fetch_orders_spot",
        method="GET",
        path="/v2/spot/accounts/{accountId}/orders",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOrdersPerps",
        method_name="ccxt_v2_fetch_orders_perps",
        method="GET",
        path="/v2/perps/accounts/{accountId}/orders",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchOpenOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOpenOrdersSpot",
        method_name="ccxt_v2_fetch_open_orders_spot",
        method="GET",
        path="/v2/spot/accounts/{accountId}/orders/open",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchOpenOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchOpenOrdersPerps",
        method_name="ccxt_v2_fetch_open_orders_perps",
        method="GET",
        path="/v2/perps/accounts/{accountId}/orders/open",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchMyTradesSpot": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMyTradesSpot",
        method_name="ccxt_v2_fetch_my_trades_spot",
        method="GET",
        path="/v2/spot/accounts/{accountId}/fills",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2FetchMyTradesPerps": OpenApiOperationSpec(
        operation_id="ccxtV2FetchMyTradesPerps",
        method_name="ccxt_v2_fetch_my_trades_perps",
        method="GET",
        path="/v2/perps/accounts/{accountId}/fills",
        path_params=("accountId",),
        has_body=False,
    ),
    "ccxtV2EditOrderSpot": OpenApiOperationSpec(
        operation_id="ccxtV2EditOrderSpot",
        method_name="ccxt_v2_edit_order_spot",
        method="POST",
        path="/v2/spot/orders/{orderId}/edit",
        path_params=("orderId",),
        has_body=True,
    ),
    "ccxtV2EditOrderPerps": OpenApiOperationSpec(
        operation_id="ccxtV2EditOrderPerps",
        method_name="ccxt_v2_edit_order_perps",
        method="POST",
        path="/v2/perps/orders/{orderId}/edit",
        path_params=("orderId",),
        has_body=True,
    ),
    "ccxtV2EditOrdersSpot": OpenApiOperationSpec(
        operation_id="ccxtV2EditOrdersSpot",
        method_name="ccxt_v2_edit_orders_spot",
        method="POST",
        path="/v2/spot/orders/edit",
        path_params=(),
        has_body=True,
    ),
    "ccxtV2EditOrdersPerps": OpenApiOperationSpec(
        operation_id="ccxtV2EditOrdersPerps",
        method_name="ccxt_v2_edit_orders_perps",
        method="POST",
        path="/v2/perps/orders/edit",
        path_params=(),
        has_body=True,
    ),
    "getSystemStatusV2": OpenApiOperationSpec(
        operation_id="getSystemStatusV2",
        method_name="get_system_status_v2",
        method="GET",
        path="/v2/system/status",
        path_params=(),
        has_body=False,
    ),
    "getFeatureFlagsV2": OpenApiOperationSpec(
        operation_id="getFeatureFlagsV2",
        method_name="get_feature_flags_v2",
        method="GET",
        path="/v2/feature-flags",
        path_params=(),
        has_body=False,
    ),
    "mintRealtimeTicketV2": OpenApiOperationSpec(
        operation_id="mintRealtimeTicketV2",
        method_name="mint_realtime_ticket_v2",
        method="POST",
        path="/v2/realtime/ticket",
        path_params=(),
        has_body=True,
    ),
    "rotateRealtimeTicketV2": OpenApiOperationSpec(
        operation_id="rotateRealtimeTicketV2",
        method_name="rotate_realtime_ticket_v2",
        method="PUT",
        path="/v2/realtime/ticket",
        path_params=(),
        has_body=True,
    ),
    "revokeRealtimeTicketFamilyV2": OpenApiOperationSpec(
        operation_id="revokeRealtimeTicketFamilyV2",
        method_name="revoke_realtime_ticket_family_v2",
        method="DELETE",
        path="/v2/realtime/ticket",
        path_params=(),
        has_body=True,
    ),
    "getLeaderboardV2": OpenApiOperationSpec(
        operation_id="getLeaderboardV2",
        method_name="get_leaderboard_v2",
        method="GET",
        path="/v2/leaderboard",
        path_params=(),
        has_body=False,
    ),
    "startAgentConnectV2": OpenApiOperationSpec(
        operation_id="startAgentConnectV2",
        method_name="start_agent_connect_v2",
        method="POST",
        path="/v2/agent-connect/start",
        path_params=(),
        has_body=True,
    ),
    "completeAgentConnectV2": OpenApiOperationSpec(
        operation_id="completeAgentConnectV2",
        method_name="complete_agent_connect_v2",
        method="POST",
        path="/v2/agent-connect/complete",
        path_params=(),
        has_body=True,
    ),
    "getAgentConnectGrantV2": OpenApiOperationSpec(
        operation_id="getAgentConnectGrantV2",
        method_name="get_agent_connect_grant_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agent-connect/{userCode}",
        path_params=("accountId", "userCode"),
        has_body=False,
    ),
    "approveAgentConnectV2": OpenApiOperationSpec(
        operation_id="approveAgentConnectV2",
        method_name="approve_agent_connect_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agent-connect/approve",
        path_params=("accountId",),
        has_body=True,
    ),
    "listAgentChatPresetsV2": OpenApiOperationSpec(
        operation_id="listAgentChatPresetsV2",
        method_name="list_agent_chat_presets_v2",
        method="GET",
        path="/v2/agents/chat-presets",
        path_params=(),
        has_body=False,
    ),
    "getAgentAutoMarketSelectionV2": OpenApiOperationSpec(
        operation_id="getAgentAutoMarketSelectionV2",
        method_name="get_agent_auto_market_selection_v2",
        method="GET",
        path="/v2/agents/market-selection",
        path_params=(),
        has_body=False,
    ),
    "listAgentStrategiesV2": OpenApiOperationSpec(
        operation_id="listAgentStrategiesV2",
        method_name="list_agent_strategies_v2",
        method="GET",
        path="/v2/agents/strategies",
        path_params=(),
        has_body=False,
    ),
    "listAgentMoneyEstimatesV2": OpenApiOperationSpec(
        operation_id="listAgentMoneyEstimatesV2",
        method_name="list_agent_money_estimates_v2",
        method="GET",
        path="/v2/agents/strategy-estimates",
        path_params=(),
        has_body=False,
    ),
    "calculateAgentMoneyScenarioV2": OpenApiOperationSpec(
        operation_id="calculateAgentMoneyScenarioV2",
        method_name="calculate_agent_money_scenario_v2",
        method="POST",
        path="/v2/agents/strategy-estimate-scenarios",
        path_params=(),
        has_body=True,
    ),
    "listAgentModelsV2": OpenApiOperationSpec(
        operation_id="listAgentModelsV2",
        method_name="list_agent_models_v2",
        method="GET",
        path="/v2/agents/models",
        path_params=(),
        has_body=False,
    ),
    "listAgentDeploymentsV2": OpenApiOperationSpec(
        operation_id="listAgentDeploymentsV2",
        method_name="list_agent_deployments_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents",
        path_params=("accountId",),
        has_body=False,
    ),
    "createAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="createAgentDeploymentV2",
        method_name="create_agent_deployment_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents",
        path_params=("accountId",),
        has_body=True,
    ),
    "listAgentChatV2": OpenApiOperationSpec(
        operation_id="listAgentChatV2",
        method_name="list_agent_chat_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/chat",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "sendAgentChatV2": OpenApiOperationSpec(
        operation_id="sendAgentChatV2",
        method_name="send_agent_chat_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/chat",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "listAgentActionsV2": OpenApiOperationSpec(
        operation_id="listAgentActionsV2",
        method_name="list_agent_actions_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/actions",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentFillDecisionV2": OpenApiOperationSpec(
        operation_id="getAgentFillDecisionV2",
        method_name="get_agent_fill_decision_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision",
        path_params=("accountId", "deploymentId", "tradeId"),
        has_body=False,
    ),
    "getAgentSkillsV2": OpenApiOperationSpec(
        operation_id="getAgentSkillsV2",
        method_name="get_agent_skills_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/skills",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentStrategyV2": OpenApiOperationSpec(
        operation_id="getAgentStrategyV2",
        method_name="get_agent_strategy_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/strategy",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentWalletV2": OpenApiOperationSpec(
        operation_id="getAgentWalletV2",
        method_name="get_agent_wallet_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/wallet",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentModelFeesV2": OpenApiOperationSpec(
        operation_id="getAgentModelFeesV2",
        method_name="get_agent_model_fees_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/fees",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentPerformanceV2": OpenApiOperationSpec(
        operation_id="getAgentPerformanceV2",
        method_name="get_agent_performance_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/performance",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentPositionsV2": OpenApiOperationSpec(
        operation_id="getAgentPositionsV2",
        method_name="get_agent_positions_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/positions",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentOrdersV2": OpenApiOperationSpec(
        operation_id="getAgentOrdersV2",
        method_name="get_agent_orders_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/orders",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "getAgentFillsV2": OpenApiOperationSpec(
        operation_id="getAgentFillsV2",
        method_name="get_agent_fills_v2",
        method="GET",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/fills",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "mintAgentRealtimeTicketV2": OpenApiOperationSpec(
        operation_id="mintAgentRealtimeTicketV2",
        method_name="mint_agent_realtime_ticket_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/realtime-ticket",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "translateAgentPineV2": OpenApiOperationSpec(
        operation_id="translateAgentPineV2",
        method_name="translate_agent_pine_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/pine",
        path_params=("accountId",),
        has_body=True,
    ),
    "backtestAgentStrategyV2": OpenApiOperationSpec(
        operation_id="backtestAgentStrategyV2",
        method_name="backtest_agent_strategy_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/backtest",
        path_params=("accountId",),
        has_body=True,
    ),
    "pauseAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="pauseAgentDeploymentV2",
        method_name="pause_agent_deployment_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/pause",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "resumeAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="resumeAgentDeploymentV2",
        method_name="resume_agent_deployment_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/resume",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "activateAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="activateAgentDeploymentV2",
        method_name="activate_agent_deployment_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/activate",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "closeAgentPositionV2": OpenApiOperationSpec(
        operation_id="closeAgentPositionV2",
        method_name="close_agent_position_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/close-position",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "setAgentModelV2": OpenApiOperationSpec(
        operation_id="setAgentModelV2",
        method_name="set_agent_model_v2",
        method="PUT",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/model",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "deleteAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="deleteAgentDeploymentV2",
        method_name="delete_agent_deployment_v2",
        method="DELETE",
        path="/v2/accounts/{accountId}/agents/{deploymentId}",
        path_params=("accountId", "deploymentId"),
        has_body=False,
    ),
    "renameAgentDeploymentV2": OpenApiOperationSpec(
        operation_id="renameAgentDeploymentV2",
        method_name="rename_agent_deployment_v2",
        method="PUT",
        path="/v2/accounts/{accountId}/agents/{deploymentId}/name",
        path_params=("accountId", "deploymentId"),
        has_body=True,
    ),
    "fundOwnAgentWithTestCollateralV2": OpenApiOperationSpec(
        operation_id="fundOwnAgentWithTestCollateralV2",
        method_name="fund_own_agent_with_test_collateral_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "prepareAgentFundingV2": OpenApiOperationSpec(
        operation_id="prepareAgentFundingV2",
        method_name="prepare_agent_funding_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "confirmAgentFundingV2": OpenApiOperationSpec(
        operation_id="confirmAgentFundingV2",
        method_name="confirm_agent_funding_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm",
        path_params=("accountId", "agentAccountId", "transferId"),
        has_body=True,
    ),
    "returnAgentFundsV2": OpenApiOperationSpec(
        operation_id="returnAgentFundsV2",
        method_name="return_agent_funds_v2",
        method="POST",
        path="/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/returns",
        path_params=("accountId", "agentAccountId"),
        has_body=True,
    ),
    "previewOrderV2": OpenApiOperationSpec(
        operation_id="previewOrderV2",
        method_name="preview_order_v2",
        method="POST",
        path="/v2/orders/preview",
        path_params=(),
        has_body=True,
    ),
    "getMarketSnapshotV2": OpenApiOperationSpec(
        operation_id="getMarketSnapshotV2",
        method_name="get_market_snapshot_v2",
        method="GET",
        path="/v2/markets/{marketId}",
        path_params=("marketId",),
        has_body=False,
    ),
    "listMarketDataCandidateMarketsV2": OpenApiOperationSpec(
        operation_id="listMarketDataCandidateMarketsV2",
        method_name="list_market_data_candidate_markets_v2",
        method="GET",
        path="/v2/market-data/candidate-markets",
        path_params=(),
        has_body=False,
    ),
    "getFeeLadderV2": OpenApiOperationSpec(
        operation_id="getFeeLadderV2",
        method_name="get_fee_ladder_v2",
        method="GET",
        path="/v2/fee-tiers",
        path_params=(),
        has_body=False,
    ),
    "getAccountFeeTierV2": OpenApiOperationSpec(
        operation_id="getAccountFeeTierV2",
        method_name="get_account_fee_tier_v2",
        method="GET",
        path="/v2/accounts/{accountId}/fee-tier",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountPositionHistoryV2": OpenApiOperationSpec(
        operation_id="getAccountPositionHistoryV2",
        method_name="get_account_position_history_v2",
        method="GET",
        path="/v2/accounts/{accountId}/positions/history",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTransferHistoryV2": OpenApiOperationSpec(
        operation_id="getAccountTransferHistoryV2",
        method_name="get_account_transfer_history_v2",
        method="GET",
        path="/v2/accounts/{accountId}/transfers",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountPortfolioHistoryV2": OpenApiOperationSpec(
        operation_id="getAccountPortfolioHistoryV2",
        method_name="get_account_portfolio_history_v2",
        method="GET",
        path="/v2/accounts/{accountId}/portfolio/history",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTreasuryCreditsV2": OpenApiOperationSpec(
        operation_id="getAccountTreasuryCreditsV2",
        method_name="get_account_treasury_credits_v2",
        method="GET",
        path="/v2/accounts/{accountId}/treasury-credits",
        path_params=("accountId",),
        has_body=False,
    ),
    "createWithdrawalV2": OpenApiOperationSpec(
        operation_id="createWithdrawalV2",
        method_name="create_withdrawal_v2",
        method="POST",
        path="/v2/withdrawals",
        path_params=(),
        has_body=True,
    ),
    "getWithdrawalV2": OpenApiOperationSpec(
        operation_id="getWithdrawalV2",
        method_name="get_withdrawal_v2",
        method="GET",
        path="/v2/withdrawals/{withdrawalId}",
        path_params=("withdrawalId",),
        has_body=False,
    ),
    "authorizeWithdrawalV2": OpenApiOperationSpec(
        operation_id="authorizeWithdrawalV2",
        method_name="authorize_withdrawal_v2",
        method="POST",
        path="/v2/withdrawals/{withdrawalId}/authorize",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "addWithdrawalKeyV2": OpenApiOperationSpec(
        operation_id="addWithdrawalKeyV2",
        method_name="add_withdrawal_key_v2",
        method="POST",
        path="/v2/withdrawals/{withdrawalId}/key",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "confirmDfnsWithdrawalV2": OpenApiOperationSpec(
        operation_id="confirmDfnsWithdrawalV2",
        method_name="confirm_dfns_withdrawal_v2",
        method="POST",
        path="/v2/withdrawals/{withdrawalId}/confirm",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "requestWithdrawalPartyTransferV2": OpenApiOperationSpec(
        operation_id="requestWithdrawalPartyTransferV2",
        method_name="request_withdrawal_party_transfer_v2",
        method="POST",
        path="/v2/withdrawals/{withdrawalId}/party-transfer",
        path_params=("withdrawalId",),
        has_body=True,
    ),
    "listInboundDepositsV2": OpenApiOperationSpec(
        operation_id="listInboundDepositsV2",
        method_name="list_inbound_deposits_v2",
        method="GET",
        path="/v2/accounts/{accountId}/deposits/inbound",
        path_params=("accountId",),
        has_body=False,
    ),
    "requestAccountFaucetGrantV2": OpenApiOperationSpec(
        operation_id="requestAccountFaucetGrantV2",
        method_name="request_account_faucet_grant_v2",
        method="POST",
        path="/v2/accounts/{accountId}/faucet-grant",
        path_params=("accountId",),
        has_body=False,
    ),
    "ensureAccountReceiverConsentV2": OpenApiOperationSpec(
        operation_id="ensureAccountReceiverConsentV2",
        method_name="ensure_account_receiver_consent_v2",
        method="POST",
        path="/v2/accounts/{accountId}/party/consent",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountPartyOnboardingV2": OpenApiOperationSpec(
        operation_id="getAccountPartyOnboardingV2",
        method_name="get_account_party_onboarding_v2",
        method="GET",
        path="/v2/accounts/{accountId}/party",
        path_params=("accountId",),
        has_body=False,
    ),
    "initAccountPartyOnboardingV2": OpenApiOperationSpec(
        operation_id="initAccountPartyOnboardingV2",
        method_name="init_account_party_onboarding_v2",
        method="POST",
        path="/v2/accounts/{accountId}/party",
        path_params=("accountId",),
        has_body=False,
    ),
    "completeAccountPartyOnboardingV2": OpenApiOperationSpec(
        operation_id="completeAccountPartyOnboardingV2",
        method_name="complete_account_party_onboarding_v2",
        method="POST",
        path="/v2/accounts/{accountId}/party/complete",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountXreserveDepositV2": OpenApiOperationSpec(
        operation_id="getAccountXreserveDepositV2",
        method_name="get_account_xreserve_deposit_v2",
        method="GET",
        path="/v2/accounts/{accountId}/xreserve-deposit",
        path_params=("accountId",),
        has_body=False,
    ),
    "mintAccountXreserveDepositV2": OpenApiOperationSpec(
        operation_id="mintAccountXreserveDepositV2",
        method_name="mint_account_xreserve_deposit_v2",
        method="POST",
        path="/v2/accounts/{accountId}/xreserve-deposit/mint",
        path_params=("accountId",),
        has_body=True,
    ),
    "addAccountDepositKeyV2": OpenApiOperationSpec(
        operation_id="addAccountDepositKeyV2",
        method_name="add_account_deposit_key_v2",
        method="POST",
        path="/v2/accounts/{accountId}/xreserve-deposit/key",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountDepositDelegationV2": OpenApiOperationSpec(
        operation_id="getAccountDepositDelegationV2",
        method_name="get_account_deposit_delegation_v2",
        method="GET",
        path="/v2/accounts/{accountId}/deposit-delegation",
        path_params=("accountId",),
        has_body=False,
    ),
    "enableAccountDepositDelegationV2": OpenApiOperationSpec(
        operation_id="enableAccountDepositDelegationV2",
        method_name="enable_account_deposit_delegation_v2",
        method="POST",
        path="/v2/accounts/{accountId}/deposit-delegation",
        path_params=("accountId",),
        has_body=True,
    ),
    "revokeAccountDepositDelegationV2": OpenApiOperationSpec(
        operation_id="revokeAccountDepositDelegationV2",
        method_name="revoke_account_deposit_delegation_v2",
        method="POST",
        path="/v2/accounts/{accountId}/deposit-delegation/revoke",
        path_params=("accountId",),
        has_body=True,
    ),
    "createLocalSigningWalletV2": OpenApiOperationSpec(
        operation_id="createLocalSigningWalletV2",
        method_name="create_local_signing_wallet_v2",
        method="POST",
        path="/v2/accounts/{accountId}/local-signing-wallet",
        path_params=("accountId",),
        has_body=False,
    ),
    "listLocalSigningFundingIntentsV2": OpenApiOperationSpec(
        operation_id="listLocalSigningFundingIntentsV2",
        method_name="list_local_signing_funding_intents_v2",
        method="GET",
        path="/v2/accounts/{accountId}/local-signing-funding-intents",
        path_params=("accountId",),
        has_body=False,
    ),
    "prepareLocalSigningDepositV2": OpenApiOperationSpec(
        operation_id="prepareLocalSigningDepositV2",
        method_name="prepare_local_signing_deposit_v2",
        method="POST",
        path="/v2/accounts/{accountId}/deposits",
        path_params=("accountId",),
        has_body=True,
    ),
    "confirmLocalSigningDepositV2": OpenApiOperationSpec(
        operation_id="confirmLocalSigningDepositV2",
        method_name="confirm_local_signing_deposit_v2",
        method="POST",
        path="/v2/accounts/{accountId}/deposits/confirm",
        path_params=("accountId",),
        has_body=True,
    ),
    "quoteAccountSquidDepositV2": OpenApiOperationSpec(
        operation_id="quoteAccountSquidDepositV2",
        method_name="quote_account_squid_deposit_v2",
        method="POST",
        path="/v2/accounts/{accountId}/squid-quote",
        path_params=("accountId",),
        has_body=True,
    ),
    "createAccountSquidWidgetSessionV2": OpenApiOperationSpec(
        operation_id="createAccountSquidWidgetSessionV2",
        method_name="create_account_squid_widget_session_v2",
        method="POST",
        path="/v2/accounts/{accountId}/squid-widget-session",
        path_params=("accountId",),
        has_body=False,
    ),
    "createAccountSquidRouteV2": OpenApiOperationSpec(
        operation_id="createAccountSquidRouteV2",
        method_name="create_account_squid_route_v2",
        method="POST",
        path="/v2/accounts/{accountId}/squid-route",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountSquidRouteV2": OpenApiOperationSpec(
        operation_id="getAccountSquidRouteV2",
        method_name="get_account_squid_route_v2",
        method="GET",
        path="/v2/accounts/{accountId}/squid-route/{routeId}",
        path_params=("accountId", "routeId"),
        has_body=False,
    ),
    "submitAccountSquidTransactionV2": OpenApiOperationSpec(
        operation_id="submitAccountSquidTransactionV2",
        method_name="submit_account_squid_transaction_v2",
        method="POST",
        path="/v2/accounts/{accountId}/squid-route/{routeId}/transaction",
        path_params=("accountId", "routeId"),
        has_body=True,
    ),
    "getAffiliateAvailabilityV2": OpenApiOperationSpec(
        operation_id="getAffiliateAvailabilityV2",
        method_name="get_affiliate_availability_v2",
        method="GET",
        path="/v2/affiliate/availability",
        path_params=(),
        has_body=False,
    ),
    "getReferralCodeStatusV2": OpenApiOperationSpec(
        operation_id="getReferralCodeStatusV2",
        method_name="get_referral_code_status_v2",
        method="GET",
        path="/v2/affiliate/referral-codes/{code}",
        path_params=("code",),
        has_body=False,
    ),
    "listFeeShareOffersV2": OpenApiOperationSpec(
        operation_id="listFeeShareOffersV2",
        method_name="list_fee_share_offers_v2",
        method="GET",
        path="/v2/accounts/{accountId}/fee-share-offers",
        path_params=("accountId",),
        has_body=False,
    ),
    "acceptFeeShareOfferV2": OpenApiOperationSpec(
        operation_id="acceptFeeShareOfferV2",
        method_name="accept_fee_share_offer_v2",
        method="POST",
        path="/v2/accounts/{accountId}/fee-share-offers/{offerId}/accept",
        path_params=("accountId", "offerId"),
        has_body=True,
    ),
    "getAccountFeeShareV2": OpenApiOperationSpec(
        operation_id="getAccountFeeShareV2",
        method_name="get_account_fee_share_v2",
        method="GET",
        path="/v2/accounts/{accountId}/fee-share",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountAffiliateEarningsV2": OpenApiOperationSpec(
        operation_id="getAccountAffiliateEarningsV2",
        method_name="get_account_affiliate_earnings_v2",
        method="GET",
        path="/v2/accounts/{accountId}/affiliate/earnings",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAffiliateApplicationV2": OpenApiOperationSpec(
        operation_id="getAffiliateApplicationV2",
        method_name="get_affiliate_application_v2",
        method="GET",
        path="/v2/accounts/{accountId}/affiliate/application",
        path_params=("accountId",),
        has_body=False,
    ),
    "applyAffiliateV2": OpenApiOperationSpec(
        operation_id="applyAffiliateV2",
        method_name="apply_affiliate_v2",
        method="POST",
        path="/v2/accounts/{accountId}/affiliate/application",
        path_params=("accountId",),
        has_body=True,
    ),
    "getReferralProfileV2": OpenApiOperationSpec(
        operation_id="getReferralProfileV2",
        method_name="get_referral_profile_v2",
        method="GET",
        path="/v2/accounts/{accountId}/referral/profile",
        path_params=("accountId",),
        has_body=False,
    ),
    "claimAccountReferralV2": OpenApiOperationSpec(
        operation_id="claimAccountReferralV2",
        method_name="claim_account_referral_v2",
        method="POST",
        path="/v2/accounts/{accountId}/referral/claim",
        path_params=("accountId",),
        has_body=True,
    ),
    "getAccountPromoCodeV2": OpenApiOperationSpec(
        operation_id="getAccountPromoCodeV2",
        method_name="get_account_promo_code_v2",
        method="GET",
        path="/v2/accounts/{accountId}/promo-code",
        path_params=("accountId",),
        has_body=False,
    ),
    "redeemAccountPromoCodeV2": OpenApiOperationSpec(
        operation_id="redeemAccountPromoCodeV2",
        method_name="redeem_account_promo_code_v2",
        method="POST",
        path="/v2/accounts/{accountId}/promo-code",
        path_params=("accountId",),
        has_body=True,
    ),
    "getActiveCampaignsV2": OpenApiOperationSpec(
        operation_id="getActiveCampaignsV2",
        method_name="get_active_campaigns_v2",
        method="GET",
        path="/v2/accounts/{accountId}/campaigns",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountCampaignEarningsV2": OpenApiOperationSpec(
        operation_id="getAccountCampaignEarningsV2",
        method_name="get_account_campaign_earnings_v2",
        method="GET",
        path="/v2/accounts/{accountId}/campaign-earnings",
        path_params=("accountId",),
        has_body=False,
    ),
    "registerAccountAffiliateV2": OpenApiOperationSpec(
        operation_id="registerAccountAffiliateV2",
        method_name="register_account_affiliate_v2",
        method="POST",
        path="/v2/accounts/{accountId}/affiliate/registration",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountAffiliateProfileV2": OpenApiOperationSpec(
        operation_id="getAccountAffiliateProfileV2",
        method_name="get_account_affiliate_profile_v2",
        method="GET",
        path="/v2/accounts/{accountId}/affiliate/profile",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountKycStatusV2": OpenApiOperationSpec(
        operation_id="getAccountKycStatusV2",
        method_name="get_account_kyc_status_v2",
        method="GET",
        path="/v2/accounts/{accountId}/kyc",
        path_params=("accountId",),
        has_body=False,
    ),
    "skipAccountKycV2": OpenApiOperationSpec(
        operation_id="skipAccountKycV2",
        method_name="skip_account_kyc_v2",
        method="POST",
        path="/v2/accounts/{accountId}/kyc/skip",
        path_params=("accountId",),
        has_body=False,
    ),
    "getAccountTermsAcceptanceV2": OpenApiOperationSpec(
        operation_id="getAccountTermsAcceptanceV2",
        method_name="get_account_terms_acceptance_v2",
        method="GET",
        path="/v2/accounts/{accountId}/terms",
        path_params=("accountId",),
        has_body=False,
    ),
    "acceptAccountTermsV2": OpenApiOperationSpec(
        operation_id="acceptAccountTermsV2",
        method_name="accept_account_terms_v2",
        method="POST",
        path="/v2/accounts/{accountId}/terms/accept",
        path_params=("accountId",),
        has_body=True,
    ),
    "listAccountMarketFavoritesV2": OpenApiOperationSpec(
        operation_id="listAccountMarketFavoritesV2",
        method_name="list_account_market_favorites_v2",
        method="GET",
        path="/v2/accounts/{accountId}/favorites",
        path_params=("accountId",),
        has_body=False,
    ),
    "putAccountMarketFavoriteV2": OpenApiOperationSpec(
        operation_id="putAccountMarketFavoriteV2",
        method_name="put_account_market_favorite_v2",
        method="PUT",
        path="/v2/accounts/{accountId}/favorites/{marketId}",
        path_params=("accountId", "marketId"),
        has_body=False,
    ),
    "deleteAccountMarketFavoriteV2": OpenApiOperationSpec(
        operation_id="deleteAccountMarketFavoriteV2",
        method_name="delete_account_market_favorite_v2",
        method="DELETE",
        path="/v2/accounts/{accountId}/favorites/{marketId}",
        path_params=("accountId", "marketId"),
        has_body=False,
    ),
    "getCurrentApiKeyV2": OpenApiOperationSpec(
        operation_id="getCurrentApiKeyV2",
        method_name="get_current_api_key_v2",
        method="GET",
        path="/v2/api-keys/current",
        path_params=(),
        has_body=False,
    ),
    "listApiKeysV2": OpenApiOperationSpec(
        operation_id="listApiKeysV2",
        method_name="list_api_keys_v2",
        method="GET",
        path="/v2/accounts/{accountId}/api-keys",
        path_params=("accountId",),
        has_body=False,
    ),
    "revokeApiKeyV2": OpenApiOperationSpec(
        operation_id="revokeApiKeyV2",
        method_name="revoke_api_key_v2",
        method="DELETE",
        path="/v2/accounts/{accountId}/api-keys/{keyId}",
        path_params=("accountId", "keyId"),
        has_body=False,
    ),
    "getAccountProfileV2": OpenApiOperationSpec(
        operation_id="getAccountProfileV2",
        method_name="get_account_profile_v2",
        method="GET",
        path="/v2/me",
        path_params=(),
        has_body=False,
    ),
    "listAccountPasskeysV2": OpenApiOperationSpec(
        operation_id="listAccountPasskeysV2",
        method_name="list_account_passkeys_v2",
        method="GET",
        path="/v2/accounts/{accountId}/passkeys",
        path_params=("accountId",),
        has_body=False,
    ),
    "addAccountPasskeyV2": OpenApiOperationSpec(
        operation_id="addAccountPasskeyV2",
        method_name="add_account_passkey_v2",
        method="POST",
        path="/v2/accounts/{accountId}/passkeys",
        path_params=("accountId",),
        has_body=True,
    ),
    "createAccountPasskeyCodeV2": OpenApiOperationSpec(
        operation_id="createAccountPasskeyCodeV2",
        method_name="create_account_passkey_code_v2",
        method="POST",
        path="/v2/accounts/{accountId}/passkeys/code",
        path_params=("accountId",),
        has_body=True,
    ),
    "addAccountSetupKeyV2": OpenApiOperationSpec(
        operation_id="addAccountSetupKeyV2",
        method_name="add_account_setup_key_v2",
        method="POST",
        path="/v2/accounts/{accountId}/passkeys/setup-key",
        path_params=("accountId",),
        has_body=True,
    ),
    "deactivateAccountSetupKeyV2": OpenApiOperationSpec(
        operation_id="deactivateAccountSetupKeyV2",
        method_name="deactivate_account_setup_key_v2",
        method="POST",
        path="/v2/accounts/{accountId}/passkeys/setup-key/deactivate",
        path_params=("accountId",),
        has_body=True,
    ),
    "listSupportConversationsV2": OpenApiOperationSpec(
        operation_id="listSupportConversationsV2",
        method_name="list_support_conversations_v2",
        method="GET",
        path="/v2/support/conversations",
        path_params=(),
        has_body=False,
    ),
    "createSupportConversationV2": OpenApiOperationSpec(
        operation_id="createSupportConversationV2",
        method_name="create_support_conversation_v2",
        method="POST",
        path="/v2/support/conversations",
        path_params=(),
        has_body=True,
    ),
    "getSupportConversationV2": OpenApiOperationSpec(
        operation_id="getSupportConversationV2",
        method_name="get_support_conversation_v2",
        method="GET",
        path="/v2/support/conversations/{conversationId}",
        path_params=("conversationId",),
        has_body=False,
    ),
    "sendSupportMessageV2": OpenApiOperationSpec(
        operation_id="sendSupportMessageV2",
        method_name="send_support_message_v2",
        method="POST",
        path="/v2/support/conversations/{conversationId}/messages",
        path_params=("conversationId",),
        has_body=True,
    ),
    "getAuthCapabilitiesV2": OpenApiOperationSpec(
        operation_id="getAuthCapabilitiesV2",
        method_name="get_auth_capabilities_v2",
        method="GET",
        path="/v2/auth/capabilities",
        path_params=(),
        has_body=False,
    ),
    "initiateSocialAuthRegistrationV2": OpenApiOperationSpec(
        operation_id="initiateSocialAuthRegistrationV2",
        method_name="initiate_social_auth_registration_v2",
        method="POST",
        path="/v2/auth/social/register",
        path_params=(),
        has_body=True,
    ),
    "recoverSocialAuthRegistrationV2": OpenApiOperationSpec(
        operation_id="recoverSocialAuthRegistrationV2",
        method_name="recover_social_auth_registration_v2",
        method="POST",
        path="/v2/auth/social/register/recover",
        path_params=(),
        has_body=True,
    ),
    "completeAuthRegistrationV2": OpenApiOperationSpec(
        operation_id="completeAuthRegistrationV2",
        method_name="complete_auth_registration_v2",
        method="POST",
        path="/v2/auth/register/complete",
        path_params=(),
        has_body=True,
    ),
    "initiateAuthLoginV2": OpenApiOperationSpec(
        operation_id="initiateAuthLoginV2",
        method_name="initiate_auth_login_v2",
        method="POST",
        path="/v2/auth/login/init",
        path_params=(),
        has_body=True,
    ),
    "completeAuthLoginV2": OpenApiOperationSpec(
        operation_id="completeAuthLoginV2",
        method_name="complete_auth_login_v2",
        method="POST",
        path="/v2/auth/login/complete",
        path_params=(),
        has_body=True,
    ),
    "completeSocialAuthLoginV2": OpenApiOperationSpec(
        operation_id="completeSocialAuthLoginV2",
        method_name="complete_social_auth_login_v2",
        method="POST",
        path="/v2/auth/social/login",
        path_params=(),
        has_body=True,
    ),
    "recoverAuthMappingV2": OpenApiOperationSpec(
        operation_id="recoverAuthMappingV2",
        method_name="recover_auth_mapping_v2",
        method="POST",
        path="/v2/auth/mapping/recover",
        path_params=(),
        has_body=False,
    ),
    "createAppSessionHandoffV2": OpenApiOperationSpec(
        operation_id="createAppSessionHandoffV2",
        method_name="create_app_session_handoff_v2",
        method="POST",
        path="/v2/auth/app-handoff",
        path_params=(),
        has_body=True,
    ),
    "exchangeAppSessionHandoffV2": OpenApiOperationSpec(
        operation_id="exchangeAppSessionHandoffV2",
        method_name="exchange_app_session_handoff_v2",
        method="POST",
        path="/v2/auth/app-handoff/exchange",
        path_params=(),
        has_body=True,
    ),
    "renewAuthSessionV2": OpenApiOperationSpec(
        operation_id="renewAuthSessionV2",
        method_name="renew_auth_session_v2",
        method="POST",
        path="/v2/auth/session/renew",
        path_params=(),
        has_body=False,
    ),
    "listPreIpoCampaigns": OpenApiOperationSpec(
        operation_id="listPreIpoCampaigns",
        method_name="list_pre_ipo_campaigns",
        method="GET",
        path="/v2/pre-ipo/campaigns",
        path_params=(),
        has_body=False,
    ),
    "getPreIpoCampaign": OpenApiOperationSpec(
        operation_id="getPreIpoCampaign",
        method_name="get_pre_ipo_campaign",
        method="GET",
        path="/v2/pre-ipo/campaigns/{preIpoCampaignId}",
        path_params=("preIpoCampaignId",),
        has_body=False,
    ),
    "depositPreIpoCampaign": OpenApiOperationSpec(
        operation_id="depositPreIpoCampaign",
        method_name="deposit_pre_ipo_campaign",
        method="POST",
        path="/v2/pre-ipo/campaigns/{preIpoCampaignId}/deposits",
        path_params=("preIpoCampaignId",),
        has_body=True,
    ),
    "getPreIpoAllocations": OpenApiOperationSpec(
        operation_id="getPreIpoAllocations",
        method_name="get_pre_ipo_allocations",
        method="GET",
        path="/v2/pre-ipo/allocations",
        path_params=(),
        has_body=False,
    ),
    "getReferralSummary": OpenApiOperationSpec(
        operation_id="getReferralSummary",
        method_name="get_referral_summary",
        method="GET",
        path="/v2/referrals/summary",
        path_params=(),
        has_body=False,
    ),
    "getReferralAccruals": OpenApiOperationSpec(
        operation_id="getReferralAccruals",
        method_name="get_referral_accruals",
        method="GET",
        path="/v2/referrals/accruals",
        path_params=(),
        has_body=False,
    ),
}


def resolve_operation_path(
    template: str, path_params: dict[str, Any] | None = None
) -> str:
    params = path_params or {}

    def _replace(match: re.Match[str]) -> str:
        key = match.group(1)
        if key not in params or params[key] is None:
            raise ValueError(f"Missing required path parameter: {key}")
        return urllib.parse.quote(str(params[key]), safe="")

    return re.sub(r"\{([^}]+)\}", _replace, template)


class AsyncOperationsApi:
    """Auto-generated async methods for every OpenAPI operation."""

    def __init__(self, client: Any) -> None:
        self._client = client

    async def call(
        self,
        operation_id: str,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        spec = OPENAPI_OPERATION_SPECS[operation_id]
        resolved = resolve_operation_path(spec.path, path_params)
        return await self._client.request(
            spec.method,
            resolved,
            json_body=json_body,
            params=params,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_service_health(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getServiceHealth",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_service_readiness(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getServiceReadiness",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_open_api_document(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOpenApiDocument",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_affiliate_availability(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAffiliateAvailability",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_code_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralCodeStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_feature_flags(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getFeatureFlags",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_system_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getSystemStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def place_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "placeOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def place_order_batch(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "placeOrderBatch",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def cancel_order_batch(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "cancelOrderBatch",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def preview_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "previewOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def cancel_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "cancelOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def replace_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "replaceOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def authorize_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "authorizeWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def cancel_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "cancelWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_withdrawal_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addWithdrawalKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_fee_share_offers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listFeeShareOffers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def accept_fee_share_offer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "acceptFeeShareOffer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_dfns_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmDfnsWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def request_withdrawal_party_transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "requestWithdrawalPartyTransfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_auth_capabilities(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAuthCapabilities",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def initiate_social_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initiateSocialAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def recover_social_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "recoverSocialAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def initiate_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initiateAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_social_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeSocialAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def recover_auth_mapping(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "recoverAuthMapping",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_app_session_handoff(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAppSessionHandoff",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def exchange_app_session_handoff(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "exchangeAppSessionHandoff",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def renew_auth_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "renewAuthSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def rotate_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "rotateRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_realtime_ticket_family(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeRealtimeTicketFamily",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_fee_ladder(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getFeeLadder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_leaderboard(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getLeaderboard",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_market_snapshot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getMarketSnapshot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_market_stats(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getMarketStats",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_market_book(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getMarketBook",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_market_candles(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getMarketCandles",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_market_data_candidate_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listMarketDataCandidateMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_snapshot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountSnapshot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_position_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPositionHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_transfer_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTransferHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_portfolio_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPortfolioHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_treasury_credits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTreasuryCredits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_fee_share(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountFeeShare",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_affiliate_earnings(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountAffiliateEarnings",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_affiliate_application(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAffiliateApplication",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def apply_affiliate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "applyAffiliate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def claim_account_referral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "claimAccountReferral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_promo_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPromoCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def redeem_account_promo_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "redeemAccountPromoCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_fee_tier(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountFeeTier",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_active_campaigns(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getActiveCampaigns",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_campaign_earnings(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountCampaignEarnings",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def register_account_affiliate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "registerAccountAffiliate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_kyc_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountKycStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def skip_account_kyc(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "skipAccountKyc",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_terms_acceptance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTermsAcceptance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def accept_account_terms(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "acceptAccountTerms",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_affiliate_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountAffiliateProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_fill_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountFillHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_order_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountOrderHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_open_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountOpenOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trading_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTradingFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_currencies(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchCurrencies",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_deposit_withdraw_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchDepositWithdrawFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_listing_requests(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listListingRequests",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_listing_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createListingRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganization",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_current_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getCurrentOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_members(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationMembers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def update_organization_member_permissions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "updateOrganizationMemberPermissions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_listing_options(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationListingOptions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_listing_requests(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationListingRequests",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_listing_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationListingRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_listing_registrar_instruments(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationListingRegistrarInstruments",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_partner_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createPartnerSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_partner_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deletePartnerSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_partner_organizations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listPartnerOrganizations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_partner_waitlist_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createPartnerWaitlistRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_market_analytics(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationMarketAnalytics",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_organization_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmOrganizationListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_fee_tier(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationFeeTier",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_affiliates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationAffiliates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def initiate_organization_mother_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initiateOrganizationMotherOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_organization_mother_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeOrganizationMotherOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_organization_mother_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeOrganizationMotherPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_mother_deposit_address(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationMotherDepositAddress",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_mother_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationMotherTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_mother_squid_widget_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationMotherSquidWidgetSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def quote_organization_mother_squid(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "quoteOrganizationMotherSquid",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_mother_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationMotherWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_mother_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationMotherWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_mother_link_candidates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationMotherLinkCandidates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def link_organization_mother_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "linkOrganizationMotherAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_deposits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationDeposits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def replace_organization_listing_request_logo(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "replaceOrganizationListingRequestLogo",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_keys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationKeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_sub_accounts(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationSubAccounts",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_mother_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationMotherBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_organization_sub_account_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getOrganizationSubAccountBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_sub_account_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationSubAccountTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_sub_account_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationSubAccountOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def update_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "updateOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def preview_organization_sub_account_close(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "previewOrganizationSubAccountClose",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def close_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "closeOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def fetch_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "fetchTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "transfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_internal_user_transfer_challenge(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createInternalUserTransferChallenge",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_internal_user_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listInternalUserTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_internal_user_transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createInternalUserTransfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def lookup_internal_user_transfer_recipient(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "lookupInternalUserTransferRecipient",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_internal_transfer_contacts(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listInternalTransferContacts",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def save_internal_transfer_contact(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "saveInternalTransferContact",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_internal_transfer_contact(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteInternalTransferContact",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_organization_invitations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listOrganizationInvitations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_organization_invitation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createOrganizationInvitation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def withdraw_organization_invitation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "withdrawOrganizationInvitation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_upcoming_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listUpcomingMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ticker_and_funding_rate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickerAndFundingRate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_funding_rates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchFundingRates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_tickers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_venue_totals(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getVenueTotals",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ohlcv(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOhlcv",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order_book(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrderBook",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_twap_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateTwapOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_all_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelAllOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_open_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOpenOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_my_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMyTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ensure_account_receiver_consent(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ensureAccountReceiverConsent",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def init_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def quote_account_squid_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "quoteAccountSquidDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_squid_widget_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountSquidWidgetSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_xreserve_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountXreserveDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_account_xreserve_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintAccountXreserveDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def enable_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "enableAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_local_signing_wallet(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createLocalSigningWallet",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def request_account_faucet_grant(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "requestAccountFaucetGrant",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_inbound_deposits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listInboundDeposits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_local_signing_funding_intents(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listLocalSigningFundingIntents",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def prepare_local_signing_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "prepareLocalSigningDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_local_signing_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmLocalSigningDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_account_market_favorites(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAccountMarketFavorites",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def put_account_market_favorite(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "putAccountMarketFavorite",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_account_market_favorite(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteAccountMarketFavorite",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def start_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "startAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_connect_grant(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentConnectGrant",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def approve_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "approveAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_current_api_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getCurrentApiKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_api_keys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listApiKeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_api_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeApiKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_account_passkeys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAccountPasskeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_passkey(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountPasskey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_passkey_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountPasskeyCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_setup_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountSetupKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_deposit_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountDepositKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def deactivate_account_setup_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deactivateAccountSetupKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_deployments(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentDeployments",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def translate_agent_pine(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "translateAgentPine",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def backtest_agent_strategy(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "backtestAgentStrategy",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def pause_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "pauseAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def resume_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "resumeAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def activate_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "activateAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def close_agent_position(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "closeAgentPosition",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def set_agent_model(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "setAgentModel",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def rename_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "renameAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_chat(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentChat",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def send_agent_chat(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "sendAgentChat",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_chat_presets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentChatPresets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_support_conversations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listSupportConversations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_support_conversation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createSupportConversation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_support_conversation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getSupportConversation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def send_support_message(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "sendSupportMessage",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_actions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentActions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_fill_decision(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentFillDecision",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_skills(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentSkills",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_strategy(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentStrategy",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_agent_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintAgentRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_wallet(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentWallet",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_model_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentModelFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_performance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentPerformance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_fills(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentFills",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def fund_own_agent_with_test_collateral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "fundOwnAgentWithTestCollateral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def prepare_agent_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "prepareAgentFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_agent_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmAgentFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def return_agent_funds(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "returnAgentFunds",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_auto_market_selection(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentAutoMarketSelection",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_strategies(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentStrategies",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_money_estimates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentMoneyEstimates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def calculate_agent_money_scenario(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "calculateAgentMoneyScenario",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_models(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentModels",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_venue_collateral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getVenueCollateral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_deposit_capabilities(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getDepositCapabilities",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_deposit_address(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountDepositAddress",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_squid_route(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountSquidRoute",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_squid_route(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountSquidRoute",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def submit_account_squid_transaction(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "submitAccountSquidTransaction",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_markets_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMarketsSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_markets_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMarketsPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ticker_and_funding_rate_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickerAndFundingRateSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ticker_and_funding_rate_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickerAndFundingRatePerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_tickers_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_tickers_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTickersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ohlcv_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOhlcvSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_ohlcv_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOhlcvPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trades_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTradesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trades_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTradesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order_book_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrderBookSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order_book_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrderBookPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trading_fees_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTradingFeesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_trading_fees_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchTradingFeesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_funding_rates_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchFundingRatesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_positions_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchPositionsPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_create_twap_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CreateTwapOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_all_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelAllOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_cancel_all_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2CancelAllOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_open_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOpenOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_open_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchOpenOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_my_trades_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMyTradesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_fetch_my_trades_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2FetchMyTradesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_edit_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2EditOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_edit_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2EditOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_edit_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2EditOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ccxt_v2_edit_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ccxtV2EditOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_system_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getSystemStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_feature_flags_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getFeatureFlagsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def rotate_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "rotateRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_realtime_ticket_family_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeRealtimeTicketFamilyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_leaderboard_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getLeaderboardV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def start_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "startAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_connect_grant_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentConnectGrantV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def approve_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "approveAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_chat_presets_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentChatPresetsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_auto_market_selection_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentAutoMarketSelectionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_strategies_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentStrategiesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_money_estimates_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentMoneyEstimatesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def calculate_agent_money_scenario_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "calculateAgentMoneyScenarioV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_models_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentModelsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_deployments_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentDeploymentsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_chat_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentChatV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def send_agent_chat_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "sendAgentChatV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_agent_actions_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAgentActionsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_fill_decision_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentFillDecisionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_skills_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentSkillsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_strategy_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentStrategyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_wallet_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentWalletV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_model_fees_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentModelFeesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_performance_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentPerformanceV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_positions_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentPositionsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_orders_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentOrdersV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_agent_fills_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAgentFillsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_agent_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintAgentRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def translate_agent_pine_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "translateAgentPineV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def backtest_agent_strategy_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "backtestAgentStrategyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def pause_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "pauseAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def resume_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "resumeAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def activate_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "activateAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def close_agent_position_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "closeAgentPositionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def set_agent_model_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "setAgentModelV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def rename_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "renameAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def fund_own_agent_with_test_collateral_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "fundOwnAgentWithTestCollateralV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def prepare_agent_funding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "prepareAgentFundingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_agent_funding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmAgentFundingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def return_agent_funds_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "returnAgentFundsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def preview_order_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "previewOrderV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_market_snapshot_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getMarketSnapshotV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_market_data_candidate_markets_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listMarketDataCandidateMarketsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_fee_ladder_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getFeeLadderV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_fee_tier_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountFeeTierV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_position_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPositionHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_transfer_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTransferHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_portfolio_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPortfolioHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_treasury_credits_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTreasuryCreditsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def authorize_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "authorizeWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_withdrawal_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addWithdrawalKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_dfns_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmDfnsWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def request_withdrawal_party_transfer_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "requestWithdrawalPartyTransferV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_inbound_deposits_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listInboundDepositsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def request_account_faucet_grant_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "requestAccountFaucetGrantV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def ensure_account_receiver_consent_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "ensureAccountReceiverConsentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def init_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_xreserve_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountXreserveDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def mint_account_xreserve_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "mintAccountXreserveDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_deposit_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountDepositKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def enable_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "enableAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_local_signing_wallet_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createLocalSigningWalletV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_local_signing_funding_intents_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listLocalSigningFundingIntentsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def prepare_local_signing_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "prepareLocalSigningDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def confirm_local_signing_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "confirmLocalSigningDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def quote_account_squid_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "quoteAccountSquidDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_squid_widget_session_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountSquidWidgetSessionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_squid_route_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountSquidRouteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_squid_route_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountSquidRouteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def submit_account_squid_transaction_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "submitAccountSquidTransactionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_affiliate_availability_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAffiliateAvailabilityV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_code_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralCodeStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_fee_share_offers_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listFeeShareOffersV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def accept_fee_share_offer_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "acceptFeeShareOfferV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_fee_share_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountFeeShareV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_affiliate_earnings_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountAffiliateEarningsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_affiliate_application_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAffiliateApplicationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def apply_affiliate_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "applyAffiliateV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def claim_account_referral_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "claimAccountReferralV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_promo_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountPromoCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def redeem_account_promo_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "redeemAccountPromoCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_active_campaigns_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getActiveCampaignsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_campaign_earnings_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountCampaignEarningsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def register_account_affiliate_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "registerAccountAffiliateV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_affiliate_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountAffiliateProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_kyc_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountKycStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def skip_account_kyc_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "skipAccountKycV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_terms_acceptance_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountTermsAcceptanceV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def accept_account_terms_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "acceptAccountTermsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_account_market_favorites_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAccountMarketFavoritesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def put_account_market_favorite_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "putAccountMarketFavoriteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def delete_account_market_favorite_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deleteAccountMarketFavoriteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_current_api_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getCurrentApiKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_api_keys_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listApiKeysV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def revoke_api_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "revokeApiKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_account_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAccountProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_account_passkeys_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listAccountPasskeysV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_passkey_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountPasskeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_account_passkey_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAccountPasskeyCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def add_account_setup_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "addAccountSetupKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def deactivate_account_setup_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "deactivateAccountSetupKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_support_conversations_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listSupportConversationsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_support_conversation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createSupportConversationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_support_conversation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getSupportConversationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def send_support_message_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "sendSupportMessageV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_auth_capabilities_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getAuthCapabilitiesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def initiate_social_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initiateSocialAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def recover_social_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "recoverSocialAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def initiate_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "initiateAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def complete_social_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "completeSocialAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def recover_auth_mapping_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "recoverAuthMappingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def create_app_session_handoff_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "createAppSessionHandoffV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def exchange_app_session_handoff_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "exchangeAppSessionHandoffV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def renew_auth_session_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "renewAuthSessionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def list_pre_ipo_campaigns(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "listPreIpoCampaigns",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_pre_ipo_campaign(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getPreIpoCampaign",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def deposit_pre_ipo_campaign(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "depositPreIpoCampaign",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_pre_ipo_allocations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getPreIpoAllocations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_summary(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralSummary",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    async def get_referral_accruals(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.call(
            "getReferralAccruals",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )


class SyncOperationsApi:
    """Auto-generated synchronous methods for every OpenAPI operation."""

    def __init__(self, client: Any) -> None:
        self._client = client

    def call(
        self,
        operation_id: str,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        spec = OPENAPI_OPERATION_SPECS[operation_id]
        resolved = resolve_operation_path(spec.path, path_params)
        return self._client.request(
            spec.method,
            resolved,
            json_body=json_body,
            params=params,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_service_health(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getServiceHealth",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_service_readiness(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getServiceReadiness",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_open_api_document(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOpenApiDocument",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_affiliate_availability(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAffiliateAvailability",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_code_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralCodeStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_feature_flags(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getFeatureFlags",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_system_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getSystemStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def place_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "placeOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def place_order_batch(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "placeOrderBatch",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def cancel_order_batch(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "cancelOrderBatch",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def preview_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "previewOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def cancel_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "cancelOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def replace_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "replaceOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def authorize_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "authorizeWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def cancel_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "cancelWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_withdrawal_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addWithdrawalKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_fee_share_offers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listFeeShareOffers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def accept_fee_share_offer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "acceptFeeShareOffer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_dfns_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmDfnsWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def request_withdrawal_party_transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "requestWithdrawalPartyTransfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_auth_capabilities(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAuthCapabilities",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def initiate_social_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initiateSocialAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def recover_social_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "recoverSocialAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_auth_registration(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAuthRegistration",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def initiate_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initiateAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_social_auth_login(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeSocialAuthLogin",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def recover_auth_mapping(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "recoverAuthMapping",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_app_session_handoff(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAppSessionHandoff",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def exchange_app_session_handoff(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "exchangeAppSessionHandoff",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def renew_auth_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "renewAuthSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def rotate_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "rotateRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_realtime_ticket_family(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeRealtimeTicketFamily",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_fee_ladder(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getFeeLadder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_leaderboard(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getLeaderboard",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_market_snapshot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getMarketSnapshot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_market_stats(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getMarketStats",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_market_book(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getMarketBook",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_market_candles(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getMarketCandles",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_market_data_candidate_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listMarketDataCandidateMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_snapshot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountSnapshot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_position_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPositionHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_transfer_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTransferHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_portfolio_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPortfolioHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_treasury_credits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTreasuryCredits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_fee_share(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountFeeShare",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_affiliate_earnings(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountAffiliateEarnings",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_affiliate_application(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAffiliateApplication",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def apply_affiliate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "applyAffiliate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def claim_account_referral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "claimAccountReferral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_promo_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPromoCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def redeem_account_promo_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "redeemAccountPromoCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_fee_tier(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountFeeTier",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_active_campaigns(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getActiveCampaigns",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_campaign_earnings(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountCampaignEarnings",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def register_account_affiliate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "registerAccountAffiliate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_kyc_status(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountKycStatus",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def skip_account_kyc(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "skipAccountKyc",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_terms_acceptance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTermsAcceptance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def accept_account_terms(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "acceptAccountTerms",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_affiliate_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountAffiliateProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_fill_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountFillHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_order_history(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountOrderHistory",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_open_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountOpenOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trading_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTradingFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_currencies(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchCurrencies",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_deposit_withdraw_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchDepositWithdrawFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_listing_requests(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listListingRequests",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_listing_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createListingRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganization",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_current_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getCurrentOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_members(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationMembers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def update_organization_member_permissions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "updateOrganizationMemberPermissions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_listing_options(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationListingOptions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_listing_requests(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationListingRequests",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_listing_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationListingRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_listing_registrar_instruments(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationListingRegistrarInstruments",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_partner_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createPartnerSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_partner_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deletePartnerSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_partner_organizations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listPartnerOrganizations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_partner_waitlist_request(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createPartnerWaitlistRequest",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_market_analytics(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationMarketAnalytics",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_organization_listing_request_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmOrganizationListingRequestDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_fee_tier(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationFeeTier",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_affiliates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationAffiliates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def initiate_organization_mother_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initiateOrganizationMotherOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_organization_mother_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeOrganizationMotherOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_organization_mother_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeOrganizationMotherPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_mother_deposit_address(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationMotherDepositAddress",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_mother_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationMotherTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_mother_squid_widget_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationMotherSquidWidgetSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def quote_organization_mother_squid(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "quoteOrganizationMotherSquid",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_mother_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationMotherWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_mother_withdrawal(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationMotherWithdrawal",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_mother_link_candidates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationMotherLinkCandidates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def link_organization_mother_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "linkOrganizationMotherAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_deposits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationDeposits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def replace_organization_listing_request_logo(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "replaceOrganizationListingRequestLogo",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_keys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationKeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_organization_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeOrganizationKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_sub_accounts(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationSubAccounts",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_mother_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationMotherBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_organization_sub_account_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getOrganizationSubAccountBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_sub_account_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationSubAccountTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_sub_account_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationSubAccountOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def update_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "updateOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def preview_organization_sub_account_close(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "previewOrganizationSubAccountClose",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def close_organization_sub_account(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "closeOrganizationSubAccount",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def fetch_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "fetchTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "transfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_internal_user_transfer_challenge(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createInternalUserTransferChallenge",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_internal_user_transfers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listInternalUserTransfers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_internal_user_transfer(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createInternalUserTransfer",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def lookup_internal_user_transfer_recipient(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "lookupInternalUserTransferRecipient",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_internal_transfer_contacts(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listInternalTransferContacts",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def save_internal_transfer_contact(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "saveInternalTransferContact",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_internal_transfer_contact(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteInternalTransferContact",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_organization_invitations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listOrganizationInvitations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_organization_invitation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createOrganizationInvitation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def withdraw_organization_invitation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "withdrawOrganizationInvitation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_upcoming_markets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listUpcomingMarkets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ticker_and_funding_rate(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickerAndFundingRate",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_funding_rates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchFundingRates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_tickers(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickers",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_venue_totals(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getVenueTotals",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ohlcv(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOhlcv",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order_book(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrderBook",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_balance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchBalance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_twap_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateTwapOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_all_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelAllOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrder",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_open_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOpenOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_my_trades(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMyTrades",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ensure_account_receiver_consent(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ensureAccountReceiverConsent",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def init_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def quote_account_squid_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "quoteAccountSquidDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_squid_widget_session(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountSquidWidgetSession",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_xreserve_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountXreserveDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_account_xreserve_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintAccountXreserveDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def enable_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "enableAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_account_deposit_delegation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeAccountDepositDelegation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_account_party_onboarding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAccountPartyOnboarding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_local_signing_wallet(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createLocalSigningWallet",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def request_account_faucet_grant(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "requestAccountFaucetGrant",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_inbound_deposits(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listInboundDeposits",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_local_signing_funding_intents(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listLocalSigningFundingIntents",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def prepare_local_signing_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "prepareLocalSigningDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_local_signing_deposit(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmLocalSigningDeposit",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_account_market_favorites(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAccountMarketFavorites",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def put_account_market_favorite(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "putAccountMarketFavorite",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_account_market_favorite(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteAccountMarketFavorite",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def start_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "startAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_connect_grant(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentConnectGrant",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def approve_agent_connect(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "approveAgentConnect",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_current_api_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getCurrentApiKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_api_keys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listApiKeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_api_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeApiKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_profile(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountProfile",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_account_passkeys(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAccountPasskeys",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_passkey(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountPasskey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_passkey_code(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountPasskeyCode",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_setup_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountSetupKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_deposit_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountDepositKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def deactivate_account_setup_key(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deactivateAccountSetupKey",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_deployments(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentDeployments",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def translate_agent_pine(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "translateAgentPine",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def backtest_agent_strategy(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "backtestAgentStrategy",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def pause_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "pauseAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def resume_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "resumeAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def activate_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "activateAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def close_agent_position(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "closeAgentPosition",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def set_agent_model(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "setAgentModel",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def rename_agent_deployment(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "renameAgentDeployment",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_chat(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentChat",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def send_agent_chat(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "sendAgentChat",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_chat_presets(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentChatPresets",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_support_conversations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listSupportConversations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_support_conversation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createSupportConversation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_support_conversation(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getSupportConversation",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def send_support_message(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "sendSupportMessage",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_actions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentActions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_fill_decision(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentFillDecision",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_skills(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentSkills",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_strategy(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentStrategy",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_agent_realtime_ticket(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintAgentRealtimeTicket",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_wallet(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentWallet",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_model_fees(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentModelFees",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_performance(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentPerformance",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_positions(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentPositions",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_orders(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentOrders",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_fills(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentFills",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def fund_own_agent_with_test_collateral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "fundOwnAgentWithTestCollateral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def prepare_agent_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "prepareAgentFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_agent_funding(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmAgentFunding",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def return_agent_funds(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "returnAgentFunds",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_auto_market_selection(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentAutoMarketSelection",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_strategies(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentStrategies",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_money_estimates(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentMoneyEstimates",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def calculate_agent_money_scenario(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "calculateAgentMoneyScenario",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_models(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentModels",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_venue_collateral(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getVenueCollateral",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_deposit_capabilities(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getDepositCapabilities",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_deposit_address(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountDepositAddress",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_squid_route(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountSquidRoute",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_squid_route(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountSquidRoute",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def submit_account_squid_transaction(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "submitAccountSquidTransaction",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_markets_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMarketsSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_markets_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMarketsPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ticker_and_funding_rate_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickerAndFundingRateSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ticker_and_funding_rate_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickerAndFundingRatePerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_tickers_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_tickers_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTickersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ohlcv_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOhlcvSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_ohlcv_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOhlcvPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trades_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTradesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trades_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTradesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order_book_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrderBookSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order_book_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrderBookPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trading_fees_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTradingFeesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_trading_fees_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchTradingFeesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_funding_rates_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchFundingRatesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_positions_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchPositionsPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_create_twap_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CreateTwapOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_all_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelAllOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_cancel_all_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2CancelAllOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_open_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOpenOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_open_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchOpenOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_my_trades_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMyTradesSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_fetch_my_trades_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2FetchMyTradesPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_edit_order_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2EditOrderSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_edit_order_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2EditOrderPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_edit_orders_spot(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2EditOrdersSpot",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ccxt_v2_edit_orders_perps(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ccxtV2EditOrdersPerps",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_system_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getSystemStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_feature_flags_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getFeatureFlagsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def rotate_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "rotateRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_realtime_ticket_family_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeRealtimeTicketFamilyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_leaderboard_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getLeaderboardV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def start_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "startAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_connect_grant_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentConnectGrantV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def approve_agent_connect_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "approveAgentConnectV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_chat_presets_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentChatPresetsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_auto_market_selection_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentAutoMarketSelectionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_strategies_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentStrategiesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_money_estimates_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentMoneyEstimatesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def calculate_agent_money_scenario_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "calculateAgentMoneyScenarioV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_models_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentModelsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_deployments_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentDeploymentsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_chat_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentChatV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def send_agent_chat_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "sendAgentChatV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_agent_actions_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAgentActionsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_fill_decision_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentFillDecisionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_skills_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentSkillsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_strategy_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentStrategyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_wallet_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentWalletV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_model_fees_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentModelFeesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_performance_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentPerformanceV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_positions_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentPositionsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_orders_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentOrdersV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_agent_fills_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAgentFillsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_agent_realtime_ticket_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintAgentRealtimeTicketV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def translate_agent_pine_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "translateAgentPineV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def backtest_agent_strategy_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "backtestAgentStrategyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def pause_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "pauseAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def resume_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "resumeAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def activate_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "activateAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def close_agent_position_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "closeAgentPositionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def set_agent_model_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "setAgentModelV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def rename_agent_deployment_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "renameAgentDeploymentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def fund_own_agent_with_test_collateral_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "fundOwnAgentWithTestCollateralV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def prepare_agent_funding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "prepareAgentFundingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_agent_funding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmAgentFundingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def return_agent_funds_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "returnAgentFundsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def preview_order_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "previewOrderV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_market_snapshot_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getMarketSnapshotV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_market_data_candidate_markets_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listMarketDataCandidateMarketsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_fee_ladder_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getFeeLadderV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_fee_tier_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountFeeTierV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_position_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPositionHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_transfer_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTransferHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_portfolio_history_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPortfolioHistoryV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_treasury_credits_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTreasuryCreditsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def authorize_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "authorizeWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_withdrawal_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addWithdrawalKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_dfns_withdrawal_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmDfnsWithdrawalV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def request_withdrawal_party_transfer_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "requestWithdrawalPartyTransferV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_inbound_deposits_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listInboundDepositsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def request_account_faucet_grant_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "requestAccountFaucetGrantV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def ensure_account_receiver_consent_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "ensureAccountReceiverConsentV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def init_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_account_party_onboarding_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAccountPartyOnboardingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_xreserve_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountXreserveDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def mint_account_xreserve_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "mintAccountXreserveDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_deposit_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountDepositKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def enable_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "enableAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_account_deposit_delegation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeAccountDepositDelegationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_local_signing_wallet_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createLocalSigningWalletV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_local_signing_funding_intents_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listLocalSigningFundingIntentsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def prepare_local_signing_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "prepareLocalSigningDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def confirm_local_signing_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "confirmLocalSigningDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def quote_account_squid_deposit_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "quoteAccountSquidDepositV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_squid_widget_session_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountSquidWidgetSessionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_squid_route_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountSquidRouteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_squid_route_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountSquidRouteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def submit_account_squid_transaction_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "submitAccountSquidTransactionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_affiliate_availability_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAffiliateAvailabilityV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_code_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralCodeStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_fee_share_offers_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listFeeShareOffersV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def accept_fee_share_offer_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "acceptFeeShareOfferV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_fee_share_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountFeeShareV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_affiliate_earnings_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountAffiliateEarningsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_affiliate_application_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAffiliateApplicationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def apply_affiliate_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "applyAffiliateV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def claim_account_referral_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "claimAccountReferralV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_promo_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountPromoCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def redeem_account_promo_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "redeemAccountPromoCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_active_campaigns_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getActiveCampaignsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_campaign_earnings_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountCampaignEarningsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def register_account_affiliate_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "registerAccountAffiliateV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_affiliate_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountAffiliateProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_kyc_status_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountKycStatusV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def skip_account_kyc_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "skipAccountKycV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_terms_acceptance_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountTermsAcceptanceV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def accept_account_terms_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "acceptAccountTermsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_account_market_favorites_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAccountMarketFavoritesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def put_account_market_favorite_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "putAccountMarketFavoriteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def delete_account_market_favorite_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deleteAccountMarketFavoriteV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_current_api_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getCurrentApiKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_api_keys_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listApiKeysV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def revoke_api_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "revokeApiKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_account_profile_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAccountProfileV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_account_passkeys_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listAccountPasskeysV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_passkey_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountPasskeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_account_passkey_code_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAccountPasskeyCodeV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def add_account_setup_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "addAccountSetupKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def deactivate_account_setup_key_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "deactivateAccountSetupKeyV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_support_conversations_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listSupportConversationsV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_support_conversation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createSupportConversationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_support_conversation_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getSupportConversationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def send_support_message_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "sendSupportMessageV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_auth_capabilities_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getAuthCapabilitiesV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def initiate_social_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initiateSocialAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def recover_social_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "recoverSocialAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_auth_registration_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAuthRegistrationV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def initiate_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "initiateAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def complete_social_auth_login_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "completeSocialAuthLoginV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def recover_auth_mapping_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "recoverAuthMappingV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def create_app_session_handoff_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "createAppSessionHandoffV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def exchange_app_session_handoff_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "exchangeAppSessionHandoffV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def renew_auth_session_v2(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "renewAuthSessionV2",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def list_pre_ipo_campaigns(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "listPreIpoCampaigns",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_pre_ipo_campaign(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getPreIpoCampaign",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def deposit_pre_ipo_campaign(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "depositPreIpoCampaign",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_pre_ipo_allocations(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getPreIpoAllocations",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_summary(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralSummary",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def get_referral_accruals(
        self,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.call(
            "getReferralAccruals",
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )
