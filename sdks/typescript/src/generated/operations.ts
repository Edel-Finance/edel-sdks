// Auto-generated from contracts/external-rest.openapi.json.
// Do not edit by hand. Regenerate with `node scripts/generate-ts-contracts.mjs`.

import type { RequestOptions } from "../index.js";

export interface OpenApiOperationSpec {
  readonly method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  readonly path: string;
  readonly pathParams: readonly string[];
  readonly hasBody: boolean;
}

export interface OperationCallParams {
  path?: Record<string, string | number>;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export interface OperationInvoker {
  request<T = unknown>(path: string, options?: RequestOptions): Promise<T>;
}

export const OPENAPI_OPERATIONS = {
  getServiceHealth: { method: "GET", path: "/health", pathParams: [], hasBody: false },
  getServiceReadiness: { method: "GET", path: "/ready", pathParams: [], hasBody: false },
  getOpenApiDocument: { method: "GET", path: "/openapi.json", pathParams: [], hasBody: false },
  getAffiliateAvailability: { method: "GET", path: "/v1/affiliate/availability", pathParams: [], hasBody: false },
  getReferralCodeStatus: { method: "GET", path: "/v1/affiliate/referral-codes/{code}", pathParams: ["code"], hasBody: false },
  getFeatureFlags: { method: "GET", path: "/v1/feature-flags", pathParams: [], hasBody: false },
  getSystemStatus: { method: "GET", path: "/v1/system/status", pathParams: [], hasBody: false },
  placeOrder: { method: "POST", path: "/v1/orders", pathParams: [], hasBody: true },
  placeOrderBatch: { method: "POST", path: "/v1/orders/batch", pathParams: [], hasBody: true },
  cancelOrderBatch: { method: "POST", path: "/v1/orders/batch/cancel", pathParams: [], hasBody: true },
  previewOrder: { method: "POST", path: "/v1/orders/preview", pathParams: [], hasBody: true },
  getOrder: { method: "GET", path: "/v1/orders/{orderId}", pathParams: ["orderId"], hasBody: false },
  cancelOrder: { method: "POST", path: "/v1/orders/{orderId}/cancel", pathParams: ["orderId"], hasBody: true },
  replaceOrder: { method: "POST", path: "/v1/orders/{orderId}/replace", pathParams: ["orderId"], hasBody: true },
  createWithdrawal: { method: "POST", path: "/v1/withdrawals", pathParams: [], hasBody: true },
  getWithdrawal: { method: "GET", path: "/v1/withdrawals/{withdrawalId}", pathParams: ["withdrawalId"], hasBody: false },
  authorizeWithdrawal: { method: "POST", path: "/v1/withdrawals/{withdrawalId}/authorize", pathParams: ["withdrawalId"], hasBody: true },
  cancelWithdrawal: { method: "POST", path: "/v2/withdrawals/{withdrawalId}/cancel", pathParams: ["withdrawalId"], hasBody: false },
  addWithdrawalKey: { method: "POST", path: "/v1/withdrawals/{withdrawalId}/key", pathParams: ["withdrawalId"], hasBody: true },
  listFeeShareOffers: { method: "GET", path: "/v1/accounts/{accountId}/fee-share-offers", pathParams: ["accountId"], hasBody: false },
  acceptFeeShareOffer: { method: "POST", path: "/v1/accounts/{accountId}/fee-share-offers/{offerId}/accept", pathParams: ["accountId", "offerId"], hasBody: true },
  confirmDfnsWithdrawal: { method: "POST", path: "/v1/withdrawals/{withdrawalId}/confirm", pathParams: ["withdrawalId"], hasBody: true },
  requestWithdrawalPartyTransfer: { method: "POST", path: "/v1/withdrawals/{withdrawalId}/party-transfer", pathParams: ["withdrawalId"], hasBody: true },
  getAuthCapabilities: { method: "GET", path: "/v1/auth/capabilities", pathParams: [], hasBody: false },
  initiateSocialAuthRegistration: { method: "POST", path: "/v1/auth/social/register", pathParams: [], hasBody: true },
  recoverSocialAuthRegistration: { method: "POST", path: "/v1/auth/social/register/recover", pathParams: [], hasBody: true },
  completeAuthRegistration: { method: "POST", path: "/v1/auth/register/complete", pathParams: [], hasBody: true },
  initiateAuthLogin: { method: "POST", path: "/v1/auth/login/init", pathParams: [], hasBody: true },
  completeAuthLogin: { method: "POST", path: "/v1/auth/login/complete", pathParams: [], hasBody: true },
  completeSocialAuthLogin: { method: "POST", path: "/v1/auth/social/login", pathParams: [], hasBody: true },
  recoverAuthMapping: { method: "POST", path: "/v1/auth/mapping/recover", pathParams: [], hasBody: false },
  createAppSessionHandoff: { method: "POST", path: "/v1/auth/app-handoff", pathParams: [], hasBody: true },
  exchangeAppSessionHandoff: { method: "POST", path: "/v1/auth/app-handoff/exchange", pathParams: [], hasBody: true },
  renewAuthSession: { method: "POST", path: "/v1/auth/session/renew", pathParams: [], hasBody: false },
  mintRealtimeTicket: { method: "POST", path: "/v1/realtime/ticket", pathParams: [], hasBody: false },
  rotateRealtimeTicket: { method: "PUT", path: "/v1/realtime/ticket", pathParams: [], hasBody: true },
  revokeRealtimeTicketFamily: { method: "DELETE", path: "/v1/realtime/ticket", pathParams: [], hasBody: true },
  listMarkets: { method: "GET", path: "/v1/markets", pathParams: [], hasBody: false },
  getFeeLadder: { method: "GET", path: "/v1/fee-tiers", pathParams: [], hasBody: false },
  getLeaderboard: { method: "GET", path: "/v1/leaderboard", pathParams: [], hasBody: false },
  getMarketSnapshot: { method: "GET", path: "/v1/markets/{marketId}", pathParams: ["marketId"], hasBody: false },
  getMarketStats: { method: "GET", path: "/v1/markets/{marketId}/stats", pathParams: ["marketId"], hasBody: false },
  getMarketBook: { method: "GET", path: "/v1/markets/{marketId}/book", pathParams: ["marketId"], hasBody: false },
  getMarketCandles: { method: "GET", path: "/v1/markets/{marketId}/candles", pathParams: ["marketId"], hasBody: false },
  listMarketDataCandidateMarkets: { method: "GET", path: "/v1/market-data/candidate-markets", pathParams: [], hasBody: false },
  getAccountSnapshot: { method: "GET", path: "/v1/accounts/{accountId}", pathParams: ["accountId"], hasBody: false },
  getAccountPositions: { method: "GET", path: "/v1/accounts/{accountId}/positions", pathParams: ["accountId"], hasBody: false },
  getAccountPositionHistory: { method: "GET", path: "/v1/accounts/{accountId}/positions/history", pathParams: ["accountId"], hasBody: false },
  getAccountTransferHistory: { method: "GET", path: "/v1/accounts/{accountId}/transfers", pathParams: ["accountId"], hasBody: false },
  getAccountPortfolioHistory: { method: "GET", path: "/v1/accounts/{accountId}/portfolio/history", pathParams: ["accountId"], hasBody: false },
  getAccountTreasuryCredits: { method: "GET", path: "/v1/accounts/{accountId}/treasury-credits", pathParams: ["accountId"], hasBody: false },
  getAccountFeeShare: { method: "GET", path: "/v1/accounts/{accountId}/fee-share", pathParams: ["accountId"], hasBody: false },
  getAccountAffiliateEarnings: { method: "GET", path: "/v1/accounts/{accountId}/affiliate/earnings", pathParams: ["accountId"], hasBody: false },
  getAffiliateApplication: { method: "GET", path: "/v1/accounts/{accountId}/affiliate/application", pathParams: ["accountId"], hasBody: false },
  applyAffiliate: { method: "POST", path: "/v1/accounts/{accountId}/affiliate/application", pathParams: ["accountId"], hasBody: true },
  getReferralProfile: { method: "GET", path: "/v1/accounts/{accountId}/referral/profile", pathParams: ["accountId"], hasBody: false },
  claimAccountReferral: { method: "POST", path: "/v1/accounts/{accountId}/referral/claim", pathParams: ["accountId"], hasBody: true },
  getAccountPromoCode: { method: "GET", path: "/v1/accounts/{accountId}/promo-code", pathParams: ["accountId"], hasBody: false },
  redeemAccountPromoCode: { method: "POST", path: "/v1/accounts/{accountId}/promo-code", pathParams: ["accountId"], hasBody: true },
  getAccountFeeTier: { method: "GET", path: "/v1/accounts/{accountId}/fee-tier", pathParams: ["accountId"], hasBody: false },
  getActiveCampaigns: { method: "GET", path: "/v1/accounts/{accountId}/campaigns", pathParams: ["accountId"], hasBody: false },
  getAccountCampaignEarnings: { method: "GET", path: "/v1/accounts/{accountId}/campaign-earnings", pathParams: ["accountId"], hasBody: false },
  registerAccountAffiliate: { method: "POST", path: "/v1/accounts/{accountId}/affiliate/registration", pathParams: ["accountId"], hasBody: false },
  getAccountKycStatus: { method: "GET", path: "/v1/accounts/{accountId}/kyc", pathParams: ["accountId"], hasBody: false },
  skipAccountKyc: { method: "POST", path: "/v1/accounts/{accountId}/kyc/skip", pathParams: ["accountId"], hasBody: false },
  getAccountTermsAcceptance: { method: "GET", path: "/v1/accounts/{accountId}/terms", pathParams: ["accountId"], hasBody: false },
  acceptAccountTerms: { method: "POST", path: "/v1/accounts/{accountId}/terms/accept", pathParams: ["accountId"], hasBody: true },
  getAccountAffiliateProfile: { method: "GET", path: "/v1/accounts/{accountId}/affiliate/profile", pathParams: ["accountId"], hasBody: false },
  getAccountFillHistory: { method: "GET", path: "/v1/accounts/{accountId}/fills", pathParams: ["accountId"], hasBody: false },
  getAccountOrderHistory: { method: "GET", path: "/v1/accounts/{accountId}/orders", pathParams: ["accountId"], hasBody: false },
  getAccountOpenOrders: { method: "GET", path: "/v1/accounts/{accountId}/orders/open", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchTradingFees: { method: "GET", path: "/v2/trading-fees", pathParams: [], hasBody: false },
  ccxtV2FetchCurrencies: { method: "GET", path: "/v2/currencies", pathParams: [], hasBody: false },
  ccxtV2FetchDepositWithdrawFees: { method: "GET", path: "/v2/fees/withdrawals", pathParams: [], hasBody: false },
  listListingRequests: { method: "GET", path: "/v2/accounts/{accountId}/listing-requests", pathParams: ["accountId"], hasBody: false },
  createListingRequest: { method: "POST", path: "/v2/accounts/{accountId}/listing-requests", pathParams: ["accountId"], hasBody: true },
  getListingRequestDeposit: { method: "GET", path: "/v2/accounts/{accountId}/listing-requests/{requestId}/deposit", pathParams: ["accountId", "requestId"], hasBody: false },
  confirmListingRequestDeposit: { method: "POST", path: "/v2/accounts/{accountId}/listing-requests/{requestId}/deposit/confirm", pathParams: ["accountId", "requestId"], hasBody: false },
  getOrganization: { method: "GET", path: "/v2/organizations/{organizationId}", pathParams: ["organizationId"], hasBody: false },
  getCurrentOrganizationKey: { method: "GET", path: "/v2/organization-key", pathParams: [], hasBody: false },
  listOrganizationMembers: { method: "GET", path: "/v2/organizations/{organizationId}/members", pathParams: ["organizationId"], hasBody: false },
  updateOrganizationMemberPermissions: { method: "PATCH", path: "/v2/organizations/{organizationId}/members/{memberId}/permissions", pathParams: ["organizationId", "memberId"], hasBody: true },
  getOrganizationListingOptions: { method: "GET", path: "/v2/organizations/{organizationId}/listing-options", pathParams: ["organizationId"], hasBody: false },
  listOrganizationListingRequests: { method: "GET", path: "/v2/organizations/{organizationId}/listing-requests", pathParams: ["organizationId"], hasBody: false },
  createOrganizationListingRequest: { method: "POST", path: "/v2/organizations/{organizationId}/listing-requests", pathParams: ["organizationId"], hasBody: true },
  listOrganizationListingRegistrarInstruments: { method: "GET", path: "/v2/organizations/{organizationId}/listing-requests/registrar-instruments", pathParams: ["organizationId"], hasBody: false },
  createPartnerSession: { method: "POST", path: "/v2/partner/sessions", pathParams: [], hasBody: true },
  deletePartnerSession: { method: "DELETE", path: "/v2/partner/sessions/current", pathParams: [], hasBody: false },
  listPartnerOrganizations: { method: "GET", path: "/v2/partner/organizations", pathParams: [], hasBody: false },
  createPartnerWaitlistRequest: { method: "POST", path: "/v2/partner/waitlist", pathParams: [], hasBody: true },
  getOrganizationMarketAnalytics: { method: "GET", path: "/v2/organizations/{organizationId}/market-analytics", pathParams: ["organizationId"], hasBody: false },
  getOrganizationListingRequestDeposit: { method: "GET", path: "/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit", pathParams: ["organizationId", "requestId"], hasBody: false },
  confirmOrganizationListingRequestDeposit: { method: "POST", path: "/v2/organizations/{organizationId}/listing-requests/{requestId}/deposit/confirm", pathParams: ["organizationId", "requestId"], hasBody: false },
  getOrganizationFunding: { method: "GET", path: "/v2/organizations/{organizationId}/funding", pathParams: ["organizationId"], hasBody: false },
  getOrganizationFeeTier: { method: "GET", path: "/v2/organizations/{organizationId}/fee-tier", pathParams: ["organizationId"], hasBody: false },
  getOrganizationAffiliates: { method: "GET", path: "/v2/organizations/{organizationId}/affiliates", pathParams: ["organizationId"], hasBody: false },
  initiateOrganizationMotherOnboarding: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/onboarding/init", pathParams: ["organizationId"], hasBody: false },
  completeOrganizationMotherOnboarding: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/onboarding/complete", pathParams: ["organizationId"], hasBody: true },
  completeOrganizationMotherPartyOnboarding: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/onboarding/party/complete", pathParams: ["organizationId"], hasBody: true },
  getOrganizationMotherDepositAddress: { method: "GET", path: "/v2/organizations/{organizationId}/mother-account/deposit-address", pathParams: ["organizationId"], hasBody: false },
  getOrganizationMotherTransfers: { method: "GET", path: "/v2/organizations/{organizationId}/mother-account/transfers", pathParams: ["organizationId"], hasBody: false },
  createOrganizationMotherSquidWidgetSession: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/squid-widget-session", pathParams: ["organizationId"], hasBody: false },
  quoteOrganizationMotherSquid: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/squid-quote", pathParams: ["organizationId"], hasBody: true },
  createOrganizationMotherWithdrawal: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/withdrawals", pathParams: ["organizationId"], hasBody: true },
  getOrganizationMotherWithdrawal: { method: "GET", path: "/v2/organizations/{organizationId}/mother-account/withdrawals/{withdrawalId}", pathParams: ["organizationId", "withdrawalId"], hasBody: false },
  listOrganizationMotherLinkCandidates: { method: "GET", path: "/v2/organizations/{organizationId}/mother-account/link-candidates", pathParams: ["organizationId"], hasBody: false },
  linkOrganizationMotherAccount: { method: "POST", path: "/v2/organizations/{organizationId}/mother-account/link", pathParams: ["organizationId"], hasBody: true },
  listOrganizationDeposits: { method: "GET", path: "/v2/organizations/{organizationId}/deposits", pathParams: ["organizationId"], hasBody: false },
  replaceOrganizationListingRequestLogo: { method: "PUT", path: "/v2/organizations/{organizationId}/listing-requests/{requestId}/logo", pathParams: ["organizationId", "requestId"], hasBody: true },
  listOrganizationKeys: { method: "GET", path: "/v2/organizations/{organizationId}/keys", pathParams: ["organizationId"], hasBody: false },
  createOrganizationKey: { method: "POST", path: "/v2/organizations/{organizationId}/keys", pathParams: ["organizationId"], hasBody: true },
  revokeOrganizationKey: { method: "POST", path: "/v2/organizations/{organizationId}/keys/{keyId}/revoke", pathParams: ["organizationId", "keyId"], hasBody: false },
  listOrganizationSubAccounts: { method: "GET", path: "/v2/organizations/{organizationId}/sub-accounts", pathParams: ["organizationId"], hasBody: false },
  createOrganizationSubAccount: { method: "POST", path: "/v2/organizations/{organizationId}/sub-accounts", pathParams: ["organizationId"], hasBody: true },
  getOrganizationMotherBalance: { method: "GET", path: "/v2/organizations/{organizationId}/mother-balance", pathParams: ["organizationId"], hasBody: false },
  getOrganizationSubAccountBalance: { method: "GET", path: "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/balance", pathParams: ["organizationId", "subAccountId"], hasBody: false },
  listOrganizationSubAccountTrades: { method: "GET", path: "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/trades", pathParams: ["organizationId", "subAccountId"], hasBody: false },
  listOrganizationSubAccountOrders: { method: "GET", path: "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}/orders", pathParams: ["organizationId", "subAccountId"], hasBody: false },
  updateOrganizationSubAccount: { method: "PATCH", path: "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}", pathParams: ["organizationId", "subAccountId"], hasBody: true },
  deleteOrganizationSubAccount: { method: "DELETE", path: "/v2/organizations/{organizationId}/sub-accounts/{subAccountId}", pathParams: ["organizationId", "subAccountId"], hasBody: false },
  previewOrganizationSubAccountClose: { method: "GET", path: "/v2/organizations/{organizationId}/sub-accounts/{accountId}/close", pathParams: ["organizationId", "accountId"], hasBody: false },
  closeOrganizationSubAccount: { method: "POST", path: "/v2/organizations/{organizationId}/sub-accounts/{accountId}/close", pathParams: ["organizationId", "accountId"], hasBody: false },
  fetchTransfers: { method: "GET", path: "/v2/organizations/{organizationId}/transfers", pathParams: ["organizationId"], hasBody: false },
  transfer: { method: "POST", path: "/v2/organizations/{organizationId}/transfers", pathParams: ["organizationId"], hasBody: true },
  createInternalUserTransferChallenge: { method: "POST", path: "/v2/accounts/{accountId}/internal-transfers/challenge", pathParams: ["accountId"], hasBody: true },
  listInternalUserTransfers: { method: "GET", path: "/v2/accounts/{accountId}/internal-transfers", pathParams: ["accountId"], hasBody: false },
  createInternalUserTransfer: { method: "POST", path: "/v2/accounts/{accountId}/internal-transfers", pathParams: ["accountId"], hasBody: true },
  lookupInternalUserTransferRecipient: { method: "GET", path: "/v2/accounts/{accountId}/internal-transfers/recipient", pathParams: ["accountId"], hasBody: false },
  listInternalTransferContacts: { method: "GET", path: "/v2/accounts/{accountId}/internal-transfers/contacts", pathParams: ["accountId"], hasBody: false },
  saveInternalTransferContact: { method: "PUT", path: "/v2/accounts/{accountId}/internal-transfers/contacts", pathParams: ["accountId"], hasBody: true },
  deleteInternalTransferContact: { method: "DELETE", path: "/v2/accounts/{accountId}/internal-transfers/contacts", pathParams: ["accountId"], hasBody: true },
  listOrganizationInvitations: { method: "GET", path: "/v2/organizations/{organizationId}/invitations", pathParams: ["organizationId"], hasBody: false },
  createOrganizationInvitation: { method: "POST", path: "/v2/organizations/{organizationId}/invitations", pathParams: ["organizationId"], hasBody: true },
  withdrawOrganizationInvitation: { method: "POST", path: "/v2/organizations/{organizationId}/invitations/{invitationId}/withdraw", pathParams: ["organizationId", "invitationId"], hasBody: false },
  ccxtV2FetchMarkets: { method: "GET", path: "/v2/markets", pathParams: [], hasBody: false },
  listUpcomingMarkets: { method: "GET", path: "/v2/markets/upcoming", pathParams: [], hasBody: false },
  ccxtV2FetchTickerAndFundingRate: { method: "GET", path: "/v2/markets/{symbol}/stats", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchFundingRates: { method: "GET", path: "/v2/funding-rates", pathParams: [], hasBody: false },
  ccxtV2FetchTickers: { method: "GET", path: "/v2/tickers", pathParams: [], hasBody: false },
  getVenueTotals: { method: "GET", path: "/v2/venue/totals", pathParams: [], hasBody: false },
  ccxtV2FetchOhlcv: { method: "GET", path: "/v2/markets/{symbol}/candles", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTrades: { method: "GET", path: "/v2/markets/{symbol}/trades", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchOrderBook: { method: "GET", path: "/v2/markets/{symbol}/book", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchBalance: { method: "GET", path: "/v2/accounts/{accountId}", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchPositions: { method: "GET", path: "/v2/accounts/{accountId}/positions", pathParams: ["accountId"], hasBody: false },
  ccxtV2CreateOrders: { method: "POST", path: "/v2/orders", pathParams: [], hasBody: true },
  ccxtV2CreateOrder: { method: "POST", path: "/v2/order", pathParams: [], hasBody: true },
  ccxtV2CreateTwapOrder: { method: "POST", path: "/v2/twap-orders", pathParams: [], hasBody: true },
  ccxtV2CancelOrder: { method: "POST", path: "/v2/orders/{orderId}/cancel", pathParams: ["orderId"], hasBody: true },
  ccxtV2CancelOrders: { method: "POST", path: "/v2/orders/cancel", pathParams: [], hasBody: true },
  ccxtV2CancelAllOrders: { method: "POST", path: "/v2/orders/cancel-all", pathParams: [], hasBody: true },
  ccxtV2FetchOrder: { method: "GET", path: "/v2/orders/{orderId}", pathParams: ["orderId"], hasBody: false },
  ccxtV2FetchOrders: { method: "GET", path: "/v2/accounts/{accountId}/orders", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchOpenOrders: { method: "GET", path: "/v2/accounts/{accountId}/orders/open", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchMyTrades: { method: "GET", path: "/v2/accounts/{accountId}/fills", pathParams: ["accountId"], hasBody: false },
  ensureAccountReceiverConsent: { method: "POST", path: "/v1/accounts/{accountId}/party/consent", pathParams: ["accountId"], hasBody: true },
  getAccountPartyOnboarding: { method: "GET", path: "/v1/accounts/{accountId}/party", pathParams: ["accountId"], hasBody: false },
  initAccountPartyOnboarding: { method: "POST", path: "/v1/accounts/{accountId}/party", pathParams: ["accountId"], hasBody: false },
  quoteAccountSquidDeposit: { method: "POST", path: "/v1/accounts/{accountId}/squid-quote", pathParams: ["accountId"], hasBody: true },
  createAccountSquidWidgetSession: { method: "POST", path: "/v1/accounts/{accountId}/squid-widget-session", pathParams: ["accountId"], hasBody: false },
  getAccountXreserveDeposit: { method: "GET", path: "/v1/accounts/{accountId}/xreserve-deposit", pathParams: ["accountId"], hasBody: false },
  mintAccountXreserveDeposit: { method: "POST", path: "/v1/accounts/{accountId}/xreserve-deposit/mint", pathParams: ["accountId"], hasBody: true },
  getAccountDepositDelegation: { method: "GET", path: "/v1/accounts/{accountId}/deposit-delegation", pathParams: ["accountId"], hasBody: false },
  enableAccountDepositDelegation: { method: "POST", path: "/v1/accounts/{accountId}/deposit-delegation", pathParams: ["accountId"], hasBody: true },
  revokeAccountDepositDelegation: { method: "POST", path: "/v1/accounts/{accountId}/deposit-delegation/revoke", pathParams: ["accountId"], hasBody: true },
  completeAccountPartyOnboarding: { method: "POST", path: "/v1/accounts/{accountId}/party/complete", pathParams: ["accountId"], hasBody: true },
  createLocalSigningWallet: { method: "POST", path: "/v1/accounts/{accountId}/local-signing-wallet", pathParams: ["accountId"], hasBody: false },
  requestAccountFaucetGrant: { method: "POST", path: "/v1/accounts/{accountId}/faucet-grant", pathParams: ["accountId"], hasBody: false },
  listInboundDeposits: { method: "GET", path: "/v1/accounts/{accountId}/deposits/inbound", pathParams: ["accountId"], hasBody: false },
  listLocalSigningFundingIntents: { method: "GET", path: "/v1/accounts/{accountId}/local-signing-funding-intents", pathParams: ["accountId"], hasBody: false },
  prepareLocalSigningDeposit: { method: "POST", path: "/v1/accounts/{accountId}/deposits", pathParams: ["accountId"], hasBody: true },
  confirmLocalSigningDeposit: { method: "POST", path: "/v1/accounts/{accountId}/deposits/confirm", pathParams: ["accountId"], hasBody: true },
  listAccountMarketFavorites: { method: "GET", path: "/v1/accounts/{accountId}/favorites", pathParams: ["accountId"], hasBody: false },
  putAccountMarketFavorite: { method: "PUT", path: "/v1/accounts/{accountId}/favorites/{marketId}", pathParams: ["accountId", "marketId"], hasBody: false },
  deleteAccountMarketFavorite: { method: "DELETE", path: "/v1/accounts/{accountId}/favorites/{marketId}", pathParams: ["accountId", "marketId"], hasBody: false },
  startAgentConnect: { method: "POST", path: "/v1/agent-connect/start", pathParams: [], hasBody: true },
  completeAgentConnect: { method: "POST", path: "/v1/agent-connect/complete", pathParams: [], hasBody: true },
  getAgentConnectGrant: { method: "GET", path: "/v1/accounts/{accountId}/agent-connect/{userCode}", pathParams: ["accountId", "userCode"], hasBody: false },
  approveAgentConnect: { method: "POST", path: "/v1/accounts/{accountId}/agent-connect/approve", pathParams: ["accountId"], hasBody: true },
  getCurrentApiKey: { method: "GET", path: "/v1/api-keys/current", pathParams: [], hasBody: false },
  listApiKeys: { method: "GET", path: "/v1/accounts/{accountId}/api-keys", pathParams: ["accountId"], hasBody: false },
  revokeApiKey: { method: "DELETE", path: "/v1/accounts/{accountId}/api-keys/{keyId}", pathParams: ["accountId", "keyId"], hasBody: false },
  getAccountProfile: { method: "GET", path: "/v1/me", pathParams: [], hasBody: false },
  listAccountPasskeys: { method: "GET", path: "/v1/accounts/{accountId}/passkeys", pathParams: ["accountId"], hasBody: false },
  addAccountPasskey: { method: "POST", path: "/v1/accounts/{accountId}/passkeys", pathParams: ["accountId"], hasBody: true },
  createAccountPasskeyCode: { method: "POST", path: "/v1/accounts/{accountId}/passkeys/code", pathParams: ["accountId"], hasBody: true },
  addAccountSetupKey: { method: "POST", path: "/v1/accounts/{accountId}/passkeys/setup-key", pathParams: ["accountId"], hasBody: true },
  addAccountDepositKey: { method: "POST", path: "/v1/accounts/{accountId}/xreserve-deposit/key", pathParams: ["accountId"], hasBody: true },
  deactivateAccountSetupKey: { method: "POST", path: "/v1/accounts/{accountId}/passkeys/setup-key/deactivate", pathParams: ["accountId"], hasBody: true },
  listAgentDeployments: { method: "GET", path: "/v1/accounts/{accountId}/agents", pathParams: ["accountId"], hasBody: false },
  createAgentDeployment: { method: "POST", path: "/v1/accounts/{accountId}/agents", pathParams: ["accountId"], hasBody: true },
  translateAgentPine: { method: "POST", path: "/v1/accounts/{accountId}/agents/pine", pathParams: ["accountId"], hasBody: true },
  backtestAgentStrategy: { method: "POST", path: "/v1/accounts/{accountId}/agents/backtest", pathParams: ["accountId"], hasBody: true },
  pauseAgentDeployment: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/pause", pathParams: ["accountId", "deploymentId"], hasBody: false },
  resumeAgentDeployment: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/resume", pathParams: ["accountId", "deploymentId"], hasBody: false },
  activateAgentDeployment: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/activate", pathParams: ["accountId", "deploymentId"], hasBody: false },
  closeAgentPosition: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/close-position", pathParams: ["accountId", "deploymentId"], hasBody: false },
  setAgentModel: { method: "PUT", path: "/v1/accounts/{accountId}/agents/{deploymentId}/model", pathParams: ["accountId", "deploymentId"], hasBody: true },
  deleteAgentDeployment: { method: "DELETE", path: "/v1/accounts/{accountId}/agents/{deploymentId}", pathParams: ["accountId", "deploymentId"], hasBody: false },
  renameAgentDeployment: { method: "PUT", path: "/v1/accounts/{accountId}/agents/{deploymentId}/name", pathParams: ["accountId", "deploymentId"], hasBody: true },
  listAgentChat: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/chat", pathParams: ["accountId", "deploymentId"], hasBody: false },
  sendAgentChat: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/chat", pathParams: ["accountId", "deploymentId"], hasBody: true },
  listAgentChatPresets: { method: "GET", path: "/v1/agents/chat-presets", pathParams: [], hasBody: false },
  listSupportConversations: { method: "GET", path: "/v1/support/conversations", pathParams: [], hasBody: false },
  createSupportConversation: { method: "POST", path: "/v1/support/conversations", pathParams: [], hasBody: true },
  getSupportConversation: { method: "GET", path: "/v1/support/conversations/{conversationId}", pathParams: ["conversationId"], hasBody: false },
  sendSupportMessage: { method: "POST", path: "/v1/support/conversations/{conversationId}/messages", pathParams: ["conversationId"], hasBody: true },
  listAgentActions: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/actions", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentFillDecision: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision", pathParams: ["accountId", "deploymentId", "tradeId"], hasBody: false },
  getAgentSkills: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/skills", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentStrategy: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/strategy", pathParams: ["accountId", "deploymentId"], hasBody: false },
  mintAgentRealtimeTicket: { method: "POST", path: "/v1/accounts/{accountId}/agents/{deploymentId}/realtime-ticket", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentWallet: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/wallet", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentModelFees: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/fees", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentPerformance: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/performance", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentPositions: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/positions", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentOrders: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/orders", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentFills: { method: "GET", path: "/v1/accounts/{accountId}/agents/{deploymentId}/fills", pathParams: ["accountId", "deploymentId"], hasBody: false },
  fundOwnAgentWithTestCollateral: { method: "POST", path: "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  prepareAgentFunding: { method: "POST", path: "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  confirmAgentFunding: { method: "POST", path: "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm", pathParams: ["accountId", "agentAccountId", "transferId"], hasBody: true },
  returnAgentFunds: { method: "POST", path: "/v1/accounts/{accountId}/agent-accounts/{agentAccountId}/returns", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  getAgentAutoMarketSelection: { method: "GET", path: "/v1/agents/market-selection", pathParams: [], hasBody: false },
  listAgentStrategies: { method: "GET", path: "/v1/agents/strategies", pathParams: [], hasBody: false },
  listAgentMoneyEstimates: { method: "GET", path: "/v1/agents/strategy-estimates", pathParams: [], hasBody: false },
  calculateAgentMoneyScenario: { method: "POST", path: "/v1/agents/strategy-estimate-scenarios", pathParams: [], hasBody: true },
  listAgentModels: { method: "GET", path: "/v1/agents/models", pathParams: [], hasBody: false },
  getVenueCollateral: { method: "GET", path: "/v2/venue/collateral", pathParams: [], hasBody: false },
  getDepositCapabilities: { method: "GET", path: "/v2/accounts/{accountId}/deposit-capabilities", pathParams: ["accountId"], hasBody: false },
  getAccountDepositAddress: { method: "GET", path: "/v2/accounts/{accountId}/deposit-address", pathParams: ["accountId"], hasBody: false },
  createAccountSquidRoute: { method: "POST", path: "/v1/accounts/{accountId}/squid-route", pathParams: ["accountId"], hasBody: true },
  getAccountSquidRoute: { method: "GET", path: "/v1/accounts/{accountId}/squid-route/{routeId}", pathParams: ["accountId", "routeId"], hasBody: false },
  submitAccountSquidTransaction: { method: "POST", path: "/v1/accounts/{accountId}/squid-route/{routeId}/transaction", pathParams: ["accountId", "routeId"], hasBody: true },
  ccxtV2FetchMarketsSpot: { method: "GET", path: "/v2/spot/markets", pathParams: [], hasBody: false },
  ccxtV2FetchMarketsPerps: { method: "GET", path: "/v2/perps/markets", pathParams: [], hasBody: false },
  ccxtV2FetchTickerAndFundingRateSpot: { method: "GET", path: "/v2/spot/markets/{symbol}/stats", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTickerAndFundingRatePerps: { method: "GET", path: "/v2/perps/markets/{symbol}/stats", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTickersSpot: { method: "GET", path: "/v2/spot/tickers", pathParams: [], hasBody: false },
  ccxtV2FetchTickersPerps: { method: "GET", path: "/v2/perps/tickers", pathParams: [], hasBody: false },
  ccxtV2FetchOhlcvSpot: { method: "GET", path: "/v2/spot/markets/{symbol}/candles", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchOhlcvPerps: { method: "GET", path: "/v2/perps/markets/{symbol}/candles", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTradesSpot: { method: "GET", path: "/v2/spot/markets/{symbol}/trades", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTradesPerps: { method: "GET", path: "/v2/perps/markets/{symbol}/trades", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchOrderBookSpot: { method: "GET", path: "/v2/spot/markets/{symbol}/book", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchOrderBookPerps: { method: "GET", path: "/v2/perps/markets/{symbol}/book", pathParams: ["symbol"], hasBody: false },
  ccxtV2FetchTradingFeesSpot: { method: "GET", path: "/v2/spot/trading-fees", pathParams: [], hasBody: false },
  ccxtV2FetchTradingFeesPerps: { method: "GET", path: "/v2/perps/trading-fees", pathParams: [], hasBody: false },
  ccxtV2FetchFundingRatesPerps: { method: "GET", path: "/v2/perps/funding-rates", pathParams: [], hasBody: false },
  ccxtV2FetchPositionsPerps: { method: "GET", path: "/v2/perps/accounts/{accountId}/positions", pathParams: ["accountId"], hasBody: false },
  ccxtV2CreateOrderSpot: { method: "POST", path: "/v2/spot/order", pathParams: [], hasBody: true },
  ccxtV2CreateOrderPerps: { method: "POST", path: "/v2/perps/order", pathParams: [], hasBody: true },
  ccxtV2CreateOrdersSpot: { method: "POST", path: "/v2/spot/orders", pathParams: [], hasBody: true },
  ccxtV2CreateOrdersPerps: { method: "POST", path: "/v2/perps/orders", pathParams: [], hasBody: true },
  ccxtV2CreateTwapOrderSpot: { method: "POST", path: "/v2/spot/twap-orders", pathParams: [], hasBody: true },
  ccxtV2CancelOrderSpot: { method: "POST", path: "/v2/spot/orders/{orderId}/cancel", pathParams: ["orderId"], hasBody: true },
  ccxtV2CancelOrderPerps: { method: "POST", path: "/v2/perps/orders/{orderId}/cancel", pathParams: ["orderId"], hasBody: true },
  ccxtV2CancelOrdersSpot: { method: "POST", path: "/v2/spot/orders/cancel", pathParams: [], hasBody: true },
  ccxtV2CancelOrdersPerps: { method: "POST", path: "/v2/perps/orders/cancel", pathParams: [], hasBody: true },
  ccxtV2CancelAllOrdersSpot: { method: "POST", path: "/v2/spot/orders/cancel-all", pathParams: [], hasBody: true },
  ccxtV2CancelAllOrdersPerps: { method: "POST", path: "/v2/perps/orders/cancel-all", pathParams: [], hasBody: true },
  ccxtV2FetchOrderSpot: { method: "GET", path: "/v2/spot/orders/{orderId}", pathParams: ["orderId"], hasBody: false },
  ccxtV2FetchOrderPerps: { method: "GET", path: "/v2/perps/orders/{orderId}", pathParams: ["orderId"], hasBody: false },
  ccxtV2FetchOrdersSpot: { method: "GET", path: "/v2/spot/accounts/{accountId}/orders", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchOrdersPerps: { method: "GET", path: "/v2/perps/accounts/{accountId}/orders", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchOpenOrdersSpot: { method: "GET", path: "/v2/spot/accounts/{accountId}/orders/open", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchOpenOrdersPerps: { method: "GET", path: "/v2/perps/accounts/{accountId}/orders/open", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchMyTradesSpot: { method: "GET", path: "/v2/spot/accounts/{accountId}/fills", pathParams: ["accountId"], hasBody: false },
  ccxtV2FetchMyTradesPerps: { method: "GET", path: "/v2/perps/accounts/{accountId}/fills", pathParams: ["accountId"], hasBody: false },
  ccxtV2EditOrderSpot: { method: "POST", path: "/v2/spot/orders/{orderId}/edit", pathParams: ["orderId"], hasBody: true },
  ccxtV2EditOrderPerps: { method: "POST", path: "/v2/perps/orders/{orderId}/edit", pathParams: ["orderId"], hasBody: true },
  ccxtV2EditOrdersSpot: { method: "POST", path: "/v2/spot/orders/edit", pathParams: [], hasBody: true },
  ccxtV2EditOrdersPerps: { method: "POST", path: "/v2/perps/orders/edit", pathParams: [], hasBody: true },
  getSystemStatusV2: { method: "GET", path: "/v2/system/status", pathParams: [], hasBody: false },
  getFeatureFlagsV2: { method: "GET", path: "/v2/feature-flags", pathParams: [], hasBody: false },
  mintRealtimeTicketV2: { method: "POST", path: "/v2/realtime/ticket", pathParams: [], hasBody: true },
  rotateRealtimeTicketV2: { method: "PUT", path: "/v2/realtime/ticket", pathParams: [], hasBody: true },
  revokeRealtimeTicketFamilyV2: { method: "DELETE", path: "/v2/realtime/ticket", pathParams: [], hasBody: true },
  getLeaderboardV2: { method: "GET", path: "/v2/leaderboard", pathParams: [], hasBody: false },
  startAgentConnectV2: { method: "POST", path: "/v2/agent-connect/start", pathParams: [], hasBody: true },
  completeAgentConnectV2: { method: "POST", path: "/v2/agent-connect/complete", pathParams: [], hasBody: true },
  getAgentConnectGrantV2: { method: "GET", path: "/v2/accounts/{accountId}/agent-connect/{userCode}", pathParams: ["accountId", "userCode"], hasBody: false },
  approveAgentConnectV2: { method: "POST", path: "/v2/accounts/{accountId}/agent-connect/approve", pathParams: ["accountId"], hasBody: true },
  listAgentChatPresetsV2: { method: "GET", path: "/v2/agents/chat-presets", pathParams: [], hasBody: false },
  getAgentAutoMarketSelectionV2: { method: "GET", path: "/v2/agents/market-selection", pathParams: [], hasBody: false },
  listAgentStrategiesV2: { method: "GET", path: "/v2/agents/strategies", pathParams: [], hasBody: false },
  listAgentMoneyEstimatesV2: { method: "GET", path: "/v2/agents/strategy-estimates", pathParams: [], hasBody: false },
  calculateAgentMoneyScenarioV2: { method: "POST", path: "/v2/agents/strategy-estimate-scenarios", pathParams: [], hasBody: true },
  listAgentModelsV2: { method: "GET", path: "/v2/agents/models", pathParams: [], hasBody: false },
  listAgentDeploymentsV2: { method: "GET", path: "/v2/accounts/{accountId}/agents", pathParams: ["accountId"], hasBody: false },
  createAgentDeploymentV2: { method: "POST", path: "/v2/accounts/{accountId}/agents", pathParams: ["accountId"], hasBody: true },
  listAgentChatV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/chat", pathParams: ["accountId", "deploymentId"], hasBody: false },
  sendAgentChatV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/chat", pathParams: ["accountId", "deploymentId"], hasBody: true },
  listAgentActionsV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/actions", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentFillDecisionV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/fills/{tradeId}/decision", pathParams: ["accountId", "deploymentId", "tradeId"], hasBody: false },
  getAgentSkillsV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/skills", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentStrategyV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/strategy", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentWalletV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/wallet", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentModelFeesV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/fees", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentPerformanceV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/performance", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentPositionsV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/positions", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentOrdersV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/orders", pathParams: ["accountId", "deploymentId"], hasBody: false },
  getAgentFillsV2: { method: "GET", path: "/v2/accounts/{accountId}/agents/{deploymentId}/fills", pathParams: ["accountId", "deploymentId"], hasBody: false },
  mintAgentRealtimeTicketV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/realtime-ticket", pathParams: ["accountId", "deploymentId"], hasBody: false },
  translateAgentPineV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/pine", pathParams: ["accountId"], hasBody: true },
  backtestAgentStrategyV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/backtest", pathParams: ["accountId"], hasBody: true },
  pauseAgentDeploymentV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/pause", pathParams: ["accountId", "deploymentId"], hasBody: false },
  resumeAgentDeploymentV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/resume", pathParams: ["accountId", "deploymentId"], hasBody: false },
  activateAgentDeploymentV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/activate", pathParams: ["accountId", "deploymentId"], hasBody: false },
  closeAgentPositionV2: { method: "POST", path: "/v2/accounts/{accountId}/agents/{deploymentId}/close-position", pathParams: ["accountId", "deploymentId"], hasBody: false },
  setAgentModelV2: { method: "PUT", path: "/v2/accounts/{accountId}/agents/{deploymentId}/model", pathParams: ["accountId", "deploymentId"], hasBody: true },
  deleteAgentDeploymentV2: { method: "DELETE", path: "/v2/accounts/{accountId}/agents/{deploymentId}", pathParams: ["accountId", "deploymentId"], hasBody: false },
  renameAgentDeploymentV2: { method: "PUT", path: "/v2/accounts/{accountId}/agents/{deploymentId}/name", pathParams: ["accountId", "deploymentId"], hasBody: true },
  fundOwnAgentWithTestCollateralV2: { method: "POST", path: "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/test-funding", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  prepareAgentFundingV2: { method: "POST", path: "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  confirmAgentFundingV2: { method: "POST", path: "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/fundings/{transferId}/confirm", pathParams: ["accountId", "agentAccountId", "transferId"], hasBody: true },
  returnAgentFundsV2: { method: "POST", path: "/v2/accounts/{accountId}/agent-accounts/{agentAccountId}/returns", pathParams: ["accountId", "agentAccountId"], hasBody: true },
  previewOrderV2: { method: "POST", path: "/v2/orders/preview", pathParams: [], hasBody: true },
  getMarketSnapshotV2: { method: "GET", path: "/v2/markets/{marketId}", pathParams: ["marketId"], hasBody: false },
  listMarketDataCandidateMarketsV2: { method: "GET", path: "/v2/market-data/candidate-markets", pathParams: [], hasBody: false },
  getFeeLadderV2: { method: "GET", path: "/v2/fee-tiers", pathParams: [], hasBody: false },
  getAccountFeeTierV2: { method: "GET", path: "/v2/accounts/{accountId}/fee-tier", pathParams: ["accountId"], hasBody: false },
  getAccountPositionHistoryV2: { method: "GET", path: "/v2/accounts/{accountId}/positions/history", pathParams: ["accountId"], hasBody: false },
  getAccountTransferHistoryV2: { method: "GET", path: "/v2/accounts/{accountId}/transfers", pathParams: ["accountId"], hasBody: false },
  getAccountPortfolioHistoryV2: { method: "GET", path: "/v2/accounts/{accountId}/portfolio/history", pathParams: ["accountId"], hasBody: false },
  getAccountTreasuryCreditsV2: { method: "GET", path: "/v2/accounts/{accountId}/treasury-credits", pathParams: ["accountId"], hasBody: false },
  createWithdrawalV2: { method: "POST", path: "/v2/withdrawals", pathParams: [], hasBody: true },
  getWithdrawalV2: { method: "GET", path: "/v2/withdrawals/{withdrawalId}", pathParams: ["withdrawalId"], hasBody: false },
  authorizeWithdrawalV2: { method: "POST", path: "/v2/withdrawals/{withdrawalId}/authorize", pathParams: ["withdrawalId"], hasBody: true },
  addWithdrawalKeyV2: { method: "POST", path: "/v2/withdrawals/{withdrawalId}/key", pathParams: ["withdrawalId"], hasBody: true },
  confirmDfnsWithdrawalV2: { method: "POST", path: "/v2/withdrawals/{withdrawalId}/confirm", pathParams: ["withdrawalId"], hasBody: true },
  requestWithdrawalPartyTransferV2: { method: "POST", path: "/v2/withdrawals/{withdrawalId}/party-transfer", pathParams: ["withdrawalId"], hasBody: true },
  listInboundDepositsV2: { method: "GET", path: "/v2/accounts/{accountId}/deposits/inbound", pathParams: ["accountId"], hasBody: false },
  requestAccountFaucetGrantV2: { method: "POST", path: "/v2/accounts/{accountId}/faucet-grant", pathParams: ["accountId"], hasBody: false },
  ensureAccountReceiverConsentV2: { method: "POST", path: "/v2/accounts/{accountId}/party/consent", pathParams: ["accountId"], hasBody: true },
  getAccountPartyOnboardingV2: { method: "GET", path: "/v2/accounts/{accountId}/party", pathParams: ["accountId"], hasBody: false },
  initAccountPartyOnboardingV2: { method: "POST", path: "/v2/accounts/{accountId}/party", pathParams: ["accountId"], hasBody: false },
  completeAccountPartyOnboardingV2: { method: "POST", path: "/v2/accounts/{accountId}/party/complete", pathParams: ["accountId"], hasBody: true },
  getAccountXreserveDepositV2: { method: "GET", path: "/v2/accounts/{accountId}/xreserve-deposit", pathParams: ["accountId"], hasBody: false },
  mintAccountXreserveDepositV2: { method: "POST", path: "/v2/accounts/{accountId}/xreserve-deposit/mint", pathParams: ["accountId"], hasBody: true },
  addAccountDepositKeyV2: { method: "POST", path: "/v2/accounts/{accountId}/xreserve-deposit/key", pathParams: ["accountId"], hasBody: true },
  getAccountDepositDelegationV2: { method: "GET", path: "/v2/accounts/{accountId}/deposit-delegation", pathParams: ["accountId"], hasBody: false },
  enableAccountDepositDelegationV2: { method: "POST", path: "/v2/accounts/{accountId}/deposit-delegation", pathParams: ["accountId"], hasBody: true },
  revokeAccountDepositDelegationV2: { method: "POST", path: "/v2/accounts/{accountId}/deposit-delegation/revoke", pathParams: ["accountId"], hasBody: true },
  createLocalSigningWalletV2: { method: "POST", path: "/v2/accounts/{accountId}/local-signing-wallet", pathParams: ["accountId"], hasBody: false },
  listLocalSigningFundingIntentsV2: { method: "GET", path: "/v2/accounts/{accountId}/local-signing-funding-intents", pathParams: ["accountId"], hasBody: false },
  prepareLocalSigningDepositV2: { method: "POST", path: "/v2/accounts/{accountId}/deposits", pathParams: ["accountId"], hasBody: true },
  confirmLocalSigningDepositV2: { method: "POST", path: "/v2/accounts/{accountId}/deposits/confirm", pathParams: ["accountId"], hasBody: true },
  quoteAccountSquidDepositV2: { method: "POST", path: "/v2/accounts/{accountId}/squid-quote", pathParams: ["accountId"], hasBody: true },
  createAccountSquidWidgetSessionV2: { method: "POST", path: "/v2/accounts/{accountId}/squid-widget-session", pathParams: ["accountId"], hasBody: false },
  createAccountSquidRouteV2: { method: "POST", path: "/v2/accounts/{accountId}/squid-route", pathParams: ["accountId"], hasBody: true },
  getAccountSquidRouteV2: { method: "GET", path: "/v2/accounts/{accountId}/squid-route/{routeId}", pathParams: ["accountId", "routeId"], hasBody: false },
  submitAccountSquidTransactionV2: { method: "POST", path: "/v2/accounts/{accountId}/squid-route/{routeId}/transaction", pathParams: ["accountId", "routeId"], hasBody: true },
  getAffiliateAvailabilityV2: { method: "GET", path: "/v2/affiliate/availability", pathParams: [], hasBody: false },
  getReferralCodeStatusV2: { method: "GET", path: "/v2/affiliate/referral-codes/{code}", pathParams: ["code"], hasBody: false },
  listFeeShareOffersV2: { method: "GET", path: "/v2/accounts/{accountId}/fee-share-offers", pathParams: ["accountId"], hasBody: false },
  acceptFeeShareOfferV2: { method: "POST", path: "/v2/accounts/{accountId}/fee-share-offers/{offerId}/accept", pathParams: ["accountId", "offerId"], hasBody: true },
  getAccountFeeShareV2: { method: "GET", path: "/v2/accounts/{accountId}/fee-share", pathParams: ["accountId"], hasBody: false },
  getAccountAffiliateEarningsV2: { method: "GET", path: "/v2/accounts/{accountId}/affiliate/earnings", pathParams: ["accountId"], hasBody: false },
  getAffiliateApplicationV2: { method: "GET", path: "/v2/accounts/{accountId}/affiliate/application", pathParams: ["accountId"], hasBody: false },
  applyAffiliateV2: { method: "POST", path: "/v2/accounts/{accountId}/affiliate/application", pathParams: ["accountId"], hasBody: true },
  getReferralProfileV2: { method: "GET", path: "/v2/accounts/{accountId}/referral/profile", pathParams: ["accountId"], hasBody: false },
  claimAccountReferralV2: { method: "POST", path: "/v2/accounts/{accountId}/referral/claim", pathParams: ["accountId"], hasBody: true },
  getAccountPromoCodeV2: { method: "GET", path: "/v2/accounts/{accountId}/promo-code", pathParams: ["accountId"], hasBody: false },
  redeemAccountPromoCodeV2: { method: "POST", path: "/v2/accounts/{accountId}/promo-code", pathParams: ["accountId"], hasBody: true },
  getActiveCampaignsV2: { method: "GET", path: "/v2/accounts/{accountId}/campaigns", pathParams: ["accountId"], hasBody: false },
  getAccountCampaignEarningsV2: { method: "GET", path: "/v2/accounts/{accountId}/campaign-earnings", pathParams: ["accountId"], hasBody: false },
  registerAccountAffiliateV2: { method: "POST", path: "/v2/accounts/{accountId}/affiliate/registration", pathParams: ["accountId"], hasBody: false },
  getAccountAffiliateProfileV2: { method: "GET", path: "/v2/accounts/{accountId}/affiliate/profile", pathParams: ["accountId"], hasBody: false },
  getAccountKycStatusV2: { method: "GET", path: "/v2/accounts/{accountId}/kyc", pathParams: ["accountId"], hasBody: false },
  skipAccountKycV2: { method: "POST", path: "/v2/accounts/{accountId}/kyc/skip", pathParams: ["accountId"], hasBody: false },
  getAccountTermsAcceptanceV2: { method: "GET", path: "/v2/accounts/{accountId}/terms", pathParams: ["accountId"], hasBody: false },
  acceptAccountTermsV2: { method: "POST", path: "/v2/accounts/{accountId}/terms/accept", pathParams: ["accountId"], hasBody: true },
  listAccountMarketFavoritesV2: { method: "GET", path: "/v2/accounts/{accountId}/favorites", pathParams: ["accountId"], hasBody: false },
  putAccountMarketFavoriteV2: { method: "PUT", path: "/v2/accounts/{accountId}/favorites/{marketId}", pathParams: ["accountId", "marketId"], hasBody: false },
  deleteAccountMarketFavoriteV2: { method: "DELETE", path: "/v2/accounts/{accountId}/favorites/{marketId}", pathParams: ["accountId", "marketId"], hasBody: false },
  getCurrentApiKeyV2: { method: "GET", path: "/v2/api-keys/current", pathParams: [], hasBody: false },
  listApiKeysV2: { method: "GET", path: "/v2/accounts/{accountId}/api-keys", pathParams: ["accountId"], hasBody: false },
  revokeApiKeyV2: { method: "DELETE", path: "/v2/accounts/{accountId}/api-keys/{keyId}", pathParams: ["accountId", "keyId"], hasBody: false },
  getAccountProfileV2: { method: "GET", path: "/v2/me", pathParams: [], hasBody: false },
  listAccountPasskeysV2: { method: "GET", path: "/v2/accounts/{accountId}/passkeys", pathParams: ["accountId"], hasBody: false },
  addAccountPasskeyV2: { method: "POST", path: "/v2/accounts/{accountId}/passkeys", pathParams: ["accountId"], hasBody: true },
  createAccountPasskeyCodeV2: { method: "POST", path: "/v2/accounts/{accountId}/passkeys/code", pathParams: ["accountId"], hasBody: true },
  addAccountSetupKeyV2: { method: "POST", path: "/v2/accounts/{accountId}/passkeys/setup-key", pathParams: ["accountId"], hasBody: true },
  deactivateAccountSetupKeyV2: { method: "POST", path: "/v2/accounts/{accountId}/passkeys/setup-key/deactivate", pathParams: ["accountId"], hasBody: true },
  listSupportConversationsV2: { method: "GET", path: "/v2/support/conversations", pathParams: [], hasBody: false },
  createSupportConversationV2: { method: "POST", path: "/v2/support/conversations", pathParams: [], hasBody: true },
  getSupportConversationV2: { method: "GET", path: "/v2/support/conversations/{conversationId}", pathParams: ["conversationId"], hasBody: false },
  sendSupportMessageV2: { method: "POST", path: "/v2/support/conversations/{conversationId}/messages", pathParams: ["conversationId"], hasBody: true },
  getAuthCapabilitiesV2: { method: "GET", path: "/v2/auth/capabilities", pathParams: [], hasBody: false },
  initiateSocialAuthRegistrationV2: { method: "POST", path: "/v2/auth/social/register", pathParams: [], hasBody: true },
  recoverSocialAuthRegistrationV2: { method: "POST", path: "/v2/auth/social/register/recover", pathParams: [], hasBody: true },
  completeAuthRegistrationV2: { method: "POST", path: "/v2/auth/register/complete", pathParams: [], hasBody: true },
  initiateAuthLoginV2: { method: "POST", path: "/v2/auth/login/init", pathParams: [], hasBody: true },
  completeAuthLoginV2: { method: "POST", path: "/v2/auth/login/complete", pathParams: [], hasBody: true },
  completeSocialAuthLoginV2: { method: "POST", path: "/v2/auth/social/login", pathParams: [], hasBody: true },
  recoverAuthMappingV2: { method: "POST", path: "/v2/auth/mapping/recover", pathParams: [], hasBody: false },
  createAppSessionHandoffV2: { method: "POST", path: "/v2/auth/app-handoff", pathParams: [], hasBody: true },
  exchangeAppSessionHandoffV2: { method: "POST", path: "/v2/auth/app-handoff/exchange", pathParams: [], hasBody: true },
  renewAuthSessionV2: { method: "POST", path: "/v2/auth/session/renew", pathParams: [], hasBody: false },
  listPreIpoCampaigns: { method: "GET", path: "/v2/pre-ipo/campaigns", pathParams: [], hasBody: false },
  getPreIpoCampaign: { method: "GET", path: "/v2/pre-ipo/campaigns/{preIpoCampaignId}", pathParams: ["preIpoCampaignId"], hasBody: false },
  depositPreIpoCampaign: { method: "POST", path: "/v2/pre-ipo/campaigns/{preIpoCampaignId}/deposits", pathParams: ["preIpoCampaignId"], hasBody: true },
  getPreIpoAllocations: { method: "GET", path: "/v2/pre-ipo/allocations", pathParams: [], hasBody: false },
  getReferralSummary: { method: "GET", path: "/v2/referrals/summary", pathParams: [], hasBody: false },
  getReferralAccruals: { method: "GET", path: "/v2/referrals/accruals", pathParams: [], hasBody: false },
} as const satisfies Record<string, OpenApiOperationSpec>;

export type OpenApiOperationId = keyof typeof OPENAPI_OPERATIONS;

export function resolveOperationPath(
  template: string,
  pathParams?: Record<string, string | number>,
): string {
  return template.replace(/\{([^}]+)\}/g, (_match, key: string) => {
    const val = pathParams?.[key];
    if (val === undefined || val === null) {
      throw new Error("Missing required path parameter: " + key);
    }
    return encodeURIComponent(String(val));
  });
}

export class EdelOperationsClient {
  private readonly invoker: OperationInvoker;

  constructor(invoker: OperationInvoker) {
    this.invoker = invoker;
  }

  call<T = unknown>(
    operationId: OpenApiOperationId,
    params: OperationCallParams = {},
  ): Promise<T> {
    const spec = OPENAPI_OPERATIONS[operationId];
    const resolvedPath = resolveOperationPath(spec.path, params.path);
    return this.invoker.request<T>(resolvedPath, {
      method: spec.method,
      query: params.query,
      body: params.body,
      headers: params.headers,
      idempotencyKey: params.idempotencyKey,
      signal: params.signal,
    });
  }

  getServiceHealth<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getServiceHealth", params);
  }

  getServiceReadiness<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getServiceReadiness", params);
  }

  getOpenApiDocument<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOpenApiDocument", params);
  }

  getAffiliateAvailability<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAffiliateAvailability", params);
  }

  getReferralCodeStatus<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralCodeStatus", params);
  }

  getFeatureFlags<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getFeatureFlags", params);
  }

  getSystemStatus<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getSystemStatus", params);
  }

  placeOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("placeOrder", params);
  }

  placeOrderBatch<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("placeOrderBatch", params);
  }

  cancelOrderBatch<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("cancelOrderBatch", params);
  }

  previewOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("previewOrder", params);
  }

  getOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrder", params);
  }

  cancelOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("cancelOrder", params);
  }

  replaceOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("replaceOrder", params);
  }

  createWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createWithdrawal", params);
  }

  getWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getWithdrawal", params);
  }

  authorizeWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("authorizeWithdrawal", params);
  }

  cancelWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("cancelWithdrawal", params);
  }

  addWithdrawalKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addWithdrawalKey", params);
  }

  listFeeShareOffers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listFeeShareOffers", params);
  }

  acceptFeeShareOffer<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("acceptFeeShareOffer", params);
  }

  confirmDfnsWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmDfnsWithdrawal", params);
  }

  requestWithdrawalPartyTransfer<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("requestWithdrawalPartyTransfer", params);
  }

  getAuthCapabilities<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAuthCapabilities", params);
  }

  initiateSocialAuthRegistration<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initiateSocialAuthRegistration", params);
  }

  recoverSocialAuthRegistration<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("recoverSocialAuthRegistration", params);
  }

  completeAuthRegistration<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAuthRegistration", params);
  }

  initiateAuthLogin<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initiateAuthLogin", params);
  }

  completeAuthLogin<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAuthLogin", params);
  }

  completeSocialAuthLogin<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeSocialAuthLogin", params);
  }

  recoverAuthMapping<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("recoverAuthMapping", params);
  }

  createAppSessionHandoff<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAppSessionHandoff", params);
  }

  exchangeAppSessionHandoff<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("exchangeAppSessionHandoff", params);
  }

  renewAuthSession<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("renewAuthSession", params);
  }

  mintRealtimeTicket<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintRealtimeTicket", params);
  }

  rotateRealtimeTicket<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("rotateRealtimeTicket", params);
  }

  revokeRealtimeTicketFamily<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeRealtimeTicketFamily", params);
  }

  listMarkets<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listMarkets", params);
  }

  getFeeLadder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getFeeLadder", params);
  }

  getLeaderboard<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getLeaderboard", params);
  }

  getMarketSnapshot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getMarketSnapshot", params);
  }

  getMarketStats<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getMarketStats", params);
  }

  getMarketBook<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getMarketBook", params);
  }

  getMarketCandles<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getMarketCandles", params);
  }

  listMarketDataCandidateMarkets<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listMarketDataCandidateMarkets", params);
  }

  getAccountSnapshot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountSnapshot", params);
  }

  getAccountPositions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPositions", params);
  }

  getAccountPositionHistory<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPositionHistory", params);
  }

  getAccountTransferHistory<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTransferHistory", params);
  }

  getAccountPortfolioHistory<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPortfolioHistory", params);
  }

  getAccountTreasuryCredits<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTreasuryCredits", params);
  }

  getAccountFeeShare<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountFeeShare", params);
  }

  getAccountAffiliateEarnings<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountAffiliateEarnings", params);
  }

  getAffiliateApplication<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAffiliateApplication", params);
  }

  applyAffiliate<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("applyAffiliate", params);
  }

  getReferralProfile<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralProfile", params);
  }

  claimAccountReferral<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("claimAccountReferral", params);
  }

  getAccountPromoCode<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPromoCode", params);
  }

  redeemAccountPromoCode<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("redeemAccountPromoCode", params);
  }

  getAccountFeeTier<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountFeeTier", params);
  }

  getActiveCampaigns<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getActiveCampaigns", params);
  }

  getAccountCampaignEarnings<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountCampaignEarnings", params);
  }

  registerAccountAffiliate<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("registerAccountAffiliate", params);
  }

  getAccountKycStatus<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountKycStatus", params);
  }

  skipAccountKyc<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("skipAccountKyc", params);
  }

  getAccountTermsAcceptance<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTermsAcceptance", params);
  }

  acceptAccountTerms<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("acceptAccountTerms", params);
  }

  getAccountAffiliateProfile<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountAffiliateProfile", params);
  }

  getAccountFillHistory<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountFillHistory", params);
  }

  getAccountOrderHistory<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountOrderHistory", params);
  }

  getAccountOpenOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountOpenOrders", params);
  }

  ccxtV2FetchTradingFees<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTradingFees", params);
  }

  ccxtV2FetchCurrencies<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchCurrencies", params);
  }

  ccxtV2FetchDepositWithdrawFees<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchDepositWithdrawFees", params);
  }

  listListingRequests<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listListingRequests", params);
  }

  createListingRequest<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createListingRequest", params);
  }

  getListingRequestDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getListingRequestDeposit", params);
  }

  confirmListingRequestDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmListingRequestDeposit", params);
  }

  getOrganization<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganization", params);
  }

  getCurrentOrganizationKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getCurrentOrganizationKey", params);
  }

  listOrganizationMembers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationMembers", params);
  }

  updateOrganizationMemberPermissions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("updateOrganizationMemberPermissions", params);
  }

  getOrganizationListingOptions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationListingOptions", params);
  }

  listOrganizationListingRequests<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationListingRequests", params);
  }

  createOrganizationListingRequest<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationListingRequest", params);
  }

  listOrganizationListingRegistrarInstruments<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationListingRegistrarInstruments", params);
  }

  createPartnerSession<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createPartnerSession", params);
  }

  deletePartnerSession<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deletePartnerSession", params);
  }

  listPartnerOrganizations<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listPartnerOrganizations", params);
  }

  createPartnerWaitlistRequest<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createPartnerWaitlistRequest", params);
  }

  getOrganizationMarketAnalytics<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationMarketAnalytics", params);
  }

  getOrganizationListingRequestDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationListingRequestDeposit", params);
  }

  confirmOrganizationListingRequestDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmOrganizationListingRequestDeposit", params);
  }

  getOrganizationFunding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationFunding", params);
  }

  getOrganizationFeeTier<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationFeeTier", params);
  }

  getOrganizationAffiliates<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationAffiliates", params);
  }

  initiateOrganizationMotherOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initiateOrganizationMotherOnboarding", params);
  }

  completeOrganizationMotherOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeOrganizationMotherOnboarding", params);
  }

  completeOrganizationMotherPartyOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeOrganizationMotherPartyOnboarding", params);
  }

  getOrganizationMotherDepositAddress<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationMotherDepositAddress", params);
  }

  getOrganizationMotherTransfers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationMotherTransfers", params);
  }

  createOrganizationMotherSquidWidgetSession<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationMotherSquidWidgetSession", params);
  }

  quoteOrganizationMotherSquid<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("quoteOrganizationMotherSquid", params);
  }

  createOrganizationMotherWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationMotherWithdrawal", params);
  }

  getOrganizationMotherWithdrawal<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationMotherWithdrawal", params);
  }

  listOrganizationMotherLinkCandidates<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationMotherLinkCandidates", params);
  }

  linkOrganizationMotherAccount<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("linkOrganizationMotherAccount", params);
  }

  listOrganizationDeposits<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationDeposits", params);
  }

  replaceOrganizationListingRequestLogo<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("replaceOrganizationListingRequestLogo", params);
  }

  listOrganizationKeys<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationKeys", params);
  }

  createOrganizationKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationKey", params);
  }

  revokeOrganizationKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeOrganizationKey", params);
  }

  listOrganizationSubAccounts<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationSubAccounts", params);
  }

  createOrganizationSubAccount<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationSubAccount", params);
  }

  getOrganizationMotherBalance<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationMotherBalance", params);
  }

  getOrganizationSubAccountBalance<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getOrganizationSubAccountBalance", params);
  }

  listOrganizationSubAccountTrades<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationSubAccountTrades", params);
  }

  listOrganizationSubAccountOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationSubAccountOrders", params);
  }

  updateOrganizationSubAccount<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("updateOrganizationSubAccount", params);
  }

  deleteOrganizationSubAccount<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteOrganizationSubAccount", params);
  }

  previewOrganizationSubAccountClose<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("previewOrganizationSubAccountClose", params);
  }

  closeOrganizationSubAccount<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("closeOrganizationSubAccount", params);
  }

  fetchTransfers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("fetchTransfers", params);
  }

  transfer<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("transfer", params);
  }

  createInternalUserTransferChallenge<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createInternalUserTransferChallenge", params);
  }

  listInternalUserTransfers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listInternalUserTransfers", params);
  }

  createInternalUserTransfer<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createInternalUserTransfer", params);
  }

  lookupInternalUserTransferRecipient<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("lookupInternalUserTransferRecipient", params);
  }

  listInternalTransferContacts<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listInternalTransferContacts", params);
  }

  saveInternalTransferContact<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("saveInternalTransferContact", params);
  }

  deleteInternalTransferContact<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteInternalTransferContact", params);
  }

  listOrganizationInvitations<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listOrganizationInvitations", params);
  }

  createOrganizationInvitation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createOrganizationInvitation", params);
  }

  withdrawOrganizationInvitation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("withdrawOrganizationInvitation", params);
  }

  ccxtV2FetchMarkets<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMarkets", params);
  }

  listUpcomingMarkets<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listUpcomingMarkets", params);
  }

  ccxtV2FetchTickerAndFundingRate<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickerAndFundingRate", params);
  }

  ccxtV2FetchFundingRates<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchFundingRates", params);
  }

  ccxtV2FetchTickers<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickers", params);
  }

  getVenueTotals<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getVenueTotals", params);
  }

  ccxtV2FetchOhlcv<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOhlcv", params);
  }

  ccxtV2FetchTrades<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTrades", params);
  }

  ccxtV2FetchOrderBook<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrderBook", params);
  }

  ccxtV2FetchBalance<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchBalance", params);
  }

  ccxtV2FetchPositions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchPositions", params);
  }

  ccxtV2CreateOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrders", params);
  }

  ccxtV2CreateOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrder", params);
  }

  ccxtV2CreateTwapOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateTwapOrder", params);
  }

  ccxtV2CancelOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrder", params);
  }

  ccxtV2CancelOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrders", params);
  }

  ccxtV2CancelAllOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelAllOrders", params);
  }

  ccxtV2FetchOrder<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrder", params);
  }

  ccxtV2FetchOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrders", params);
  }

  ccxtV2FetchOpenOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOpenOrders", params);
  }

  ccxtV2FetchMyTrades<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMyTrades", params);
  }

  ensureAccountReceiverConsent<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ensureAccountReceiverConsent", params);
  }

  getAccountPartyOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPartyOnboarding", params);
  }

  initAccountPartyOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initAccountPartyOnboarding", params);
  }

  quoteAccountSquidDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("quoteAccountSquidDeposit", params);
  }

  createAccountSquidWidgetSession<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountSquidWidgetSession", params);
  }

  getAccountXreserveDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountXreserveDeposit", params);
  }

  mintAccountXreserveDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintAccountXreserveDeposit", params);
  }

  getAccountDepositDelegation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountDepositDelegation", params);
  }

  enableAccountDepositDelegation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("enableAccountDepositDelegation", params);
  }

  revokeAccountDepositDelegation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeAccountDepositDelegation", params);
  }

  completeAccountPartyOnboarding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAccountPartyOnboarding", params);
  }

  createLocalSigningWallet<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createLocalSigningWallet", params);
  }

  requestAccountFaucetGrant<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("requestAccountFaucetGrant", params);
  }

  listInboundDeposits<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listInboundDeposits", params);
  }

  listLocalSigningFundingIntents<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listLocalSigningFundingIntents", params);
  }

  prepareLocalSigningDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("prepareLocalSigningDeposit", params);
  }

  confirmLocalSigningDeposit<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmLocalSigningDeposit", params);
  }

  listAccountMarketFavorites<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAccountMarketFavorites", params);
  }

  putAccountMarketFavorite<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("putAccountMarketFavorite", params);
  }

  deleteAccountMarketFavorite<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteAccountMarketFavorite", params);
  }

  startAgentConnect<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("startAgentConnect", params);
  }

  completeAgentConnect<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAgentConnect", params);
  }

  getAgentConnectGrant<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentConnectGrant", params);
  }

  approveAgentConnect<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("approveAgentConnect", params);
  }

  getCurrentApiKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getCurrentApiKey", params);
  }

  listApiKeys<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listApiKeys", params);
  }

  revokeApiKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeApiKey", params);
  }

  getAccountProfile<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountProfile", params);
  }

  listAccountPasskeys<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAccountPasskeys", params);
  }

  addAccountPasskey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountPasskey", params);
  }

  createAccountPasskeyCode<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountPasskeyCode", params);
  }

  addAccountSetupKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountSetupKey", params);
  }

  addAccountDepositKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountDepositKey", params);
  }

  deactivateAccountSetupKey<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deactivateAccountSetupKey", params);
  }

  listAgentDeployments<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentDeployments", params);
  }

  createAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAgentDeployment", params);
  }

  translateAgentPine<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("translateAgentPine", params);
  }

  backtestAgentStrategy<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("backtestAgentStrategy", params);
  }

  pauseAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("pauseAgentDeployment", params);
  }

  resumeAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("resumeAgentDeployment", params);
  }

  activateAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("activateAgentDeployment", params);
  }

  closeAgentPosition<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("closeAgentPosition", params);
  }

  setAgentModel<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("setAgentModel", params);
  }

  deleteAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteAgentDeployment", params);
  }

  renameAgentDeployment<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("renameAgentDeployment", params);
  }

  listAgentChat<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentChat", params);
  }

  sendAgentChat<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("sendAgentChat", params);
  }

  listAgentChatPresets<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentChatPresets", params);
  }

  listSupportConversations<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listSupportConversations", params);
  }

  createSupportConversation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createSupportConversation", params);
  }

  getSupportConversation<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getSupportConversation", params);
  }

  sendSupportMessage<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("sendSupportMessage", params);
  }

  listAgentActions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentActions", params);
  }

  getAgentFillDecision<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentFillDecision", params);
  }

  getAgentSkills<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentSkills", params);
  }

  getAgentStrategy<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentStrategy", params);
  }

  mintAgentRealtimeTicket<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintAgentRealtimeTicket", params);
  }

  getAgentWallet<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentWallet", params);
  }

  getAgentModelFees<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentModelFees", params);
  }

  getAgentPerformance<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentPerformance", params);
  }

  getAgentPositions<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentPositions", params);
  }

  getAgentOrders<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentOrders", params);
  }

  getAgentFills<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentFills", params);
  }

  fundOwnAgentWithTestCollateral<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("fundOwnAgentWithTestCollateral", params);
  }

  prepareAgentFunding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("prepareAgentFunding", params);
  }

  confirmAgentFunding<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmAgentFunding", params);
  }

  returnAgentFunds<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("returnAgentFunds", params);
  }

  getAgentAutoMarketSelection<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentAutoMarketSelection", params);
  }

  listAgentStrategies<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentStrategies", params);
  }

  listAgentMoneyEstimates<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentMoneyEstimates", params);
  }

  calculateAgentMoneyScenario<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("calculateAgentMoneyScenario", params);
  }

  listAgentModels<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentModels", params);
  }

  getVenueCollateral<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getVenueCollateral", params);
  }

  getDepositCapabilities<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getDepositCapabilities", params);
  }

  getAccountDepositAddress<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountDepositAddress", params);
  }

  createAccountSquidRoute<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountSquidRoute", params);
  }

  getAccountSquidRoute<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountSquidRoute", params);
  }

  submitAccountSquidTransaction<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("submitAccountSquidTransaction", params);
  }

  ccxtV2FetchMarketsSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMarketsSpot", params);
  }

  ccxtV2FetchMarketsPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMarketsPerps", params);
  }

  ccxtV2FetchTickerAndFundingRateSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickerAndFundingRateSpot", params);
  }

  ccxtV2FetchTickerAndFundingRatePerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickerAndFundingRatePerps", params);
  }

  ccxtV2FetchTickersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickersSpot", params);
  }

  ccxtV2FetchTickersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTickersPerps", params);
  }

  ccxtV2FetchOhlcvSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOhlcvSpot", params);
  }

  ccxtV2FetchOhlcvPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOhlcvPerps", params);
  }

  ccxtV2FetchTradesSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTradesSpot", params);
  }

  ccxtV2FetchTradesPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTradesPerps", params);
  }

  ccxtV2FetchOrderBookSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrderBookSpot", params);
  }

  ccxtV2FetchOrderBookPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrderBookPerps", params);
  }

  ccxtV2FetchTradingFeesSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTradingFeesSpot", params);
  }

  ccxtV2FetchTradingFeesPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchTradingFeesPerps", params);
  }

  ccxtV2FetchFundingRatesPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchFundingRatesPerps", params);
  }

  ccxtV2FetchPositionsPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchPositionsPerps", params);
  }

  ccxtV2CreateOrderSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrderSpot", params);
  }

  ccxtV2CreateOrderPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrderPerps", params);
  }

  ccxtV2CreateOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrdersSpot", params);
  }

  ccxtV2CreateOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateOrdersPerps", params);
  }

  ccxtV2CreateTwapOrderSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CreateTwapOrderSpot", params);
  }

  ccxtV2CancelOrderSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrderSpot", params);
  }

  ccxtV2CancelOrderPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrderPerps", params);
  }

  ccxtV2CancelOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrdersSpot", params);
  }

  ccxtV2CancelOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelOrdersPerps", params);
  }

  ccxtV2CancelAllOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelAllOrdersSpot", params);
  }

  ccxtV2CancelAllOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2CancelAllOrdersPerps", params);
  }

  ccxtV2FetchOrderSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrderSpot", params);
  }

  ccxtV2FetchOrderPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrderPerps", params);
  }

  ccxtV2FetchOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrdersSpot", params);
  }

  ccxtV2FetchOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOrdersPerps", params);
  }

  ccxtV2FetchOpenOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOpenOrdersSpot", params);
  }

  ccxtV2FetchOpenOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchOpenOrdersPerps", params);
  }

  ccxtV2FetchMyTradesSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMyTradesSpot", params);
  }

  ccxtV2FetchMyTradesPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2FetchMyTradesPerps", params);
  }

  ccxtV2EditOrderSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2EditOrderSpot", params);
  }

  ccxtV2EditOrderPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2EditOrderPerps", params);
  }

  ccxtV2EditOrdersSpot<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2EditOrdersSpot", params);
  }

  ccxtV2EditOrdersPerps<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ccxtV2EditOrdersPerps", params);
  }

  getSystemStatusV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getSystemStatusV2", params);
  }

  getFeatureFlagsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getFeatureFlagsV2", params);
  }

  mintRealtimeTicketV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintRealtimeTicketV2", params);
  }

  rotateRealtimeTicketV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("rotateRealtimeTicketV2", params);
  }

  revokeRealtimeTicketFamilyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeRealtimeTicketFamilyV2", params);
  }

  getLeaderboardV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getLeaderboardV2", params);
  }

  startAgentConnectV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("startAgentConnectV2", params);
  }

  completeAgentConnectV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAgentConnectV2", params);
  }

  getAgentConnectGrantV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentConnectGrantV2", params);
  }

  approveAgentConnectV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("approveAgentConnectV2", params);
  }

  listAgentChatPresetsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentChatPresetsV2", params);
  }

  getAgentAutoMarketSelectionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentAutoMarketSelectionV2", params);
  }

  listAgentStrategiesV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentStrategiesV2", params);
  }

  listAgentMoneyEstimatesV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentMoneyEstimatesV2", params);
  }

  calculateAgentMoneyScenarioV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("calculateAgentMoneyScenarioV2", params);
  }

  listAgentModelsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentModelsV2", params);
  }

  listAgentDeploymentsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentDeploymentsV2", params);
  }

  createAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAgentDeploymentV2", params);
  }

  listAgentChatV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentChatV2", params);
  }

  sendAgentChatV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("sendAgentChatV2", params);
  }

  listAgentActionsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAgentActionsV2", params);
  }

  getAgentFillDecisionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentFillDecisionV2", params);
  }

  getAgentSkillsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentSkillsV2", params);
  }

  getAgentStrategyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentStrategyV2", params);
  }

  getAgentWalletV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentWalletV2", params);
  }

  getAgentModelFeesV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentModelFeesV2", params);
  }

  getAgentPerformanceV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentPerformanceV2", params);
  }

  getAgentPositionsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentPositionsV2", params);
  }

  getAgentOrdersV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentOrdersV2", params);
  }

  getAgentFillsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAgentFillsV2", params);
  }

  mintAgentRealtimeTicketV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintAgentRealtimeTicketV2", params);
  }

  translateAgentPineV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("translateAgentPineV2", params);
  }

  backtestAgentStrategyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("backtestAgentStrategyV2", params);
  }

  pauseAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("pauseAgentDeploymentV2", params);
  }

  resumeAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("resumeAgentDeploymentV2", params);
  }

  activateAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("activateAgentDeploymentV2", params);
  }

  closeAgentPositionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("closeAgentPositionV2", params);
  }

  setAgentModelV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("setAgentModelV2", params);
  }

  deleteAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteAgentDeploymentV2", params);
  }

  renameAgentDeploymentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("renameAgentDeploymentV2", params);
  }

  fundOwnAgentWithTestCollateralV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("fundOwnAgentWithTestCollateralV2", params);
  }

  prepareAgentFundingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("prepareAgentFundingV2", params);
  }

  confirmAgentFundingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmAgentFundingV2", params);
  }

  returnAgentFundsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("returnAgentFundsV2", params);
  }

  previewOrderV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("previewOrderV2", params);
  }

  getMarketSnapshotV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getMarketSnapshotV2", params);
  }

  listMarketDataCandidateMarketsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listMarketDataCandidateMarketsV2", params);
  }

  getFeeLadderV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getFeeLadderV2", params);
  }

  getAccountFeeTierV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountFeeTierV2", params);
  }

  getAccountPositionHistoryV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPositionHistoryV2", params);
  }

  getAccountTransferHistoryV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTransferHistoryV2", params);
  }

  getAccountPortfolioHistoryV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPortfolioHistoryV2", params);
  }

  getAccountTreasuryCreditsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTreasuryCreditsV2", params);
  }

  createWithdrawalV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createWithdrawalV2", params);
  }

  getWithdrawalV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getWithdrawalV2", params);
  }

  authorizeWithdrawalV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("authorizeWithdrawalV2", params);
  }

  addWithdrawalKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addWithdrawalKeyV2", params);
  }

  confirmDfnsWithdrawalV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmDfnsWithdrawalV2", params);
  }

  requestWithdrawalPartyTransferV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("requestWithdrawalPartyTransferV2", params);
  }

  listInboundDepositsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listInboundDepositsV2", params);
  }

  requestAccountFaucetGrantV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("requestAccountFaucetGrantV2", params);
  }

  ensureAccountReceiverConsentV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("ensureAccountReceiverConsentV2", params);
  }

  getAccountPartyOnboardingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPartyOnboardingV2", params);
  }

  initAccountPartyOnboardingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initAccountPartyOnboardingV2", params);
  }

  completeAccountPartyOnboardingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAccountPartyOnboardingV2", params);
  }

  getAccountXreserveDepositV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountXreserveDepositV2", params);
  }

  mintAccountXreserveDepositV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("mintAccountXreserveDepositV2", params);
  }

  addAccountDepositKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountDepositKeyV2", params);
  }

  getAccountDepositDelegationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountDepositDelegationV2", params);
  }

  enableAccountDepositDelegationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("enableAccountDepositDelegationV2", params);
  }

  revokeAccountDepositDelegationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeAccountDepositDelegationV2", params);
  }

  createLocalSigningWalletV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createLocalSigningWalletV2", params);
  }

  listLocalSigningFundingIntentsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listLocalSigningFundingIntentsV2", params);
  }

  prepareLocalSigningDepositV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("prepareLocalSigningDepositV2", params);
  }

  confirmLocalSigningDepositV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("confirmLocalSigningDepositV2", params);
  }

  quoteAccountSquidDepositV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("quoteAccountSquidDepositV2", params);
  }

  createAccountSquidWidgetSessionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountSquidWidgetSessionV2", params);
  }

  createAccountSquidRouteV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountSquidRouteV2", params);
  }

  getAccountSquidRouteV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountSquidRouteV2", params);
  }

  submitAccountSquidTransactionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("submitAccountSquidTransactionV2", params);
  }

  getAffiliateAvailabilityV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAffiliateAvailabilityV2", params);
  }

  getReferralCodeStatusV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralCodeStatusV2", params);
  }

  listFeeShareOffersV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listFeeShareOffersV2", params);
  }

  acceptFeeShareOfferV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("acceptFeeShareOfferV2", params);
  }

  getAccountFeeShareV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountFeeShareV2", params);
  }

  getAccountAffiliateEarningsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountAffiliateEarningsV2", params);
  }

  getAffiliateApplicationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAffiliateApplicationV2", params);
  }

  applyAffiliateV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("applyAffiliateV2", params);
  }

  getReferralProfileV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralProfileV2", params);
  }

  claimAccountReferralV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("claimAccountReferralV2", params);
  }

  getAccountPromoCodeV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountPromoCodeV2", params);
  }

  redeemAccountPromoCodeV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("redeemAccountPromoCodeV2", params);
  }

  getActiveCampaignsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getActiveCampaignsV2", params);
  }

  getAccountCampaignEarningsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountCampaignEarningsV2", params);
  }

  registerAccountAffiliateV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("registerAccountAffiliateV2", params);
  }

  getAccountAffiliateProfileV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountAffiliateProfileV2", params);
  }

  getAccountKycStatusV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountKycStatusV2", params);
  }

  skipAccountKycV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("skipAccountKycV2", params);
  }

  getAccountTermsAcceptanceV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountTermsAcceptanceV2", params);
  }

  acceptAccountTermsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("acceptAccountTermsV2", params);
  }

  listAccountMarketFavoritesV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAccountMarketFavoritesV2", params);
  }

  putAccountMarketFavoriteV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("putAccountMarketFavoriteV2", params);
  }

  deleteAccountMarketFavoriteV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deleteAccountMarketFavoriteV2", params);
  }

  getCurrentApiKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getCurrentApiKeyV2", params);
  }

  listApiKeysV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listApiKeysV2", params);
  }

  revokeApiKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("revokeApiKeyV2", params);
  }

  getAccountProfileV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAccountProfileV2", params);
  }

  listAccountPasskeysV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listAccountPasskeysV2", params);
  }

  addAccountPasskeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountPasskeyV2", params);
  }

  createAccountPasskeyCodeV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAccountPasskeyCodeV2", params);
  }

  addAccountSetupKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("addAccountSetupKeyV2", params);
  }

  deactivateAccountSetupKeyV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("deactivateAccountSetupKeyV2", params);
  }

  listSupportConversationsV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listSupportConversationsV2", params);
  }

  createSupportConversationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createSupportConversationV2", params);
  }

  getSupportConversationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getSupportConversationV2", params);
  }

  sendSupportMessageV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("sendSupportMessageV2", params);
  }

  getAuthCapabilitiesV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getAuthCapabilitiesV2", params);
  }

  initiateSocialAuthRegistrationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initiateSocialAuthRegistrationV2", params);
  }

  recoverSocialAuthRegistrationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("recoverSocialAuthRegistrationV2", params);
  }

  completeAuthRegistrationV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAuthRegistrationV2", params);
  }

  initiateAuthLoginV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("initiateAuthLoginV2", params);
  }

  completeAuthLoginV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeAuthLoginV2", params);
  }

  completeSocialAuthLoginV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("completeSocialAuthLoginV2", params);
  }

  recoverAuthMappingV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("recoverAuthMappingV2", params);
  }

  createAppSessionHandoffV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("createAppSessionHandoffV2", params);
  }

  exchangeAppSessionHandoffV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("exchangeAppSessionHandoffV2", params);
  }

  renewAuthSessionV2<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("renewAuthSessionV2", params);
  }

  listPreIpoCampaigns<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("listPreIpoCampaigns", params);
  }

  getPreIpoCampaign<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getPreIpoCampaign", params);
  }

  depositPreIpoCampaign<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("depositPreIpoCampaign", params);
  }

  getPreIpoAllocations<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getPreIpoAllocations", params);
  }

  getReferralSummary<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralSummary", params);
  }

  getReferralAccruals<T = unknown>(params: OperationCallParams = {}): Promise<T> {
    return this.call<T>("getReferralAccruals", params);
  }

}
