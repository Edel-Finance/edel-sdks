// Auto-generated from contracts/asyncapi.json.
// Do not edit by hand. Regenerate with `node scripts/generate-ts-contracts.mjs`.

export const ASYNCAPI_CHANNELS = [
  "market.trades",
  "market.book",
  "market.ticker",
  "market.price",
  "market.funding",
  "market.status",
  "market.candles",
  "account.orders",
  "account.fills",
  "account.durability",
  "account.positions",
  "account.pnl",
  "account.margin",
  "account.balance",
  "account.withdrawals",
  "account.reconciliation",
  "account.alerts",
  "account.earnings",
  "admin.markets",
  "admin.bots",
  "admin.contracts",
  "admin.commands",
  "account.agents",
  "account.deposits",
  "markets.prices",
  "system.status",
  "account.performance",
  "account.fee-share-offers",
  "account.squid-transfers",
  "account.xreserve-bridge",
  "account.settlement",
  "market.orderbook",
  "pre_ipo.campaign",
  "pre_ipo.allocation",
] as const;

export type AsyncApiChannel = (typeof ASYNCAPI_CHANNELS)[number];

export interface AsyncApiChannelSpec {
  readonly address: string;
  readonly messages: readonly string[];
}

export const ASYNCAPI_CHANNEL_SPECS: Record<AsyncApiChannel, AsyncApiChannelSpec> = {
  "market.trades": { address: "market.trades", messages: ["RealtimeMarketTradePayload"] },
  "market.book": { address: "market.book", messages: ["RealtimeMarketBookPayload"] },
  "market.ticker": { address: "market.ticker", messages: ["RealtimeMarketTickerPayload"] },
  "market.price": { address: "market.price", messages: ["RealtimeMarketPricePayload"] },
  "market.funding": { address: "market.funding", messages: ["RealtimeMarketFundingPayload"] },
  "market.status": { address: "market.status", messages: ["RealtimeMarketStatusPayload"] },
  "market.candles": { address: "market.candles", messages: ["RealtimeMarketCandlePayload"] },
  "account.orders": { address: "account.orders", messages: ["RealtimeAccountOrderPayload"] },
  "account.fills": { address: "account.fills", messages: ["RealtimeAccountFillPayload"] },
  "account.durability": { address: "account.durability", messages: ["RealtimeAccountDurabilityPayload"] },
  "account.positions": { address: "account.positions", messages: ["RealtimeAccountPositionPayload"] },
  "account.pnl": { address: "account.pnl", messages: ["RealtimeAccountPnlPayload"] },
  "account.margin": { address: "account.margin", messages: ["RealtimeAccountMarginPayload"] },
  "account.balance": { address: "account.balance", messages: ["RealtimeAccountBalancePayload"] },
  "account.withdrawals": { address: "account.withdrawals", messages: ["RealtimeAccountWithdrawalPayload"] },
  "account.reconciliation": { address: "account.reconciliation", messages: ["RealtimeAccountReconciliationPayload"] },
  "account.alerts": { address: "account.alerts", messages: ["RealtimeAccountAlertPayload"] },
  "account.earnings": { address: "account.earnings", messages: ["RealtimeAccountEarningsPayload"] },
  "admin.markets": { address: "admin.markets", messages: ["RealtimeAdminMarketsPayload"] },
  "admin.bots": { address: "admin.bots", messages: ["RealtimeAdminBotsPayload"] },
  "admin.contracts": { address: "admin.contracts", messages: ["RealtimeAdminContractsPayload"] },
  "admin.commands": { address: "admin.commands", messages: ["RealtimeAdminCommandsPayload"] },
  "account.agents": { address: "account.agents", messages: ["RealtimeAccountAgentPayload"] },
  "account.deposits": { address: "account.deposits", messages: ["RealtimeAccountDepositPayload"] },
  "markets.prices": { address: "markets.prices", messages: ["RealtimeMarketsPricesPayload"] },
  "system.status": { address: "system.status", messages: ["RealtimeSystemStatusPayload"] },
  "account.performance": { address: "account.performance", messages: ["AccountPerformanceSnapshot"] },
  "account.fee-share-offers": { address: "account.fee-share-offers", messages: ["FeeShareOfferEvent"] },
  "account.squid-transfers": { address: "account.squid-transfers", messages: ["SquidTransferObservation"] },
  "account.xreserve-bridge": { address: "account.xreserve-bridge", messages: ["RealtimeXreserveBridgeStatePayload"] },
  "account.settlement": { address: "account.settlement", messages: ["RealtimeAccountSettlementPayload"] },
  "market.orderbook": { address: "market.orderbook", messages: ["RealtimeMarketOrderbookPayload"] },
  "pre_ipo.campaign": { address: "pre_ipo.campaign", messages: ["RealtimePreIpoCampaignPayload"] },
  "pre_ipo.allocation": { address: "pre_ipo.allocation", messages: ["RealtimePreIpoAllocationPayload"] },
};

export interface RealtimeChannelSubscribeOptions {
  marketId?: string;
  accountId?: string;
  orderId?: string;
  onMessage?: (frame: unknown) => void;
}

export interface ChannelSubscriber {
  subscribeChannel(
    channel: AsyncApiChannel,
    options?: RealtimeChannelSubscribeOptions,
  ): () => void;
}

export class EdelRealtimeChannels {
  private readonly subscriber: ChannelSubscriber;

  constructor(subscriber: ChannelSubscriber) {
    this.subscriber = subscriber;
  }

  marketTrades(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.trades", options);
  }

  marketBook(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.book", options);
  }

  marketTicker(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.ticker", options);
  }

  marketPrice(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.price", options);
  }

  marketFunding(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.funding", options);
  }

  marketStatus(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.status", options);
  }

  marketCandles(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.candles", options);
  }

  accountOrders(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.orders", options);
  }

  accountFills(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.fills", options);
  }

  accountDurability(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.durability", options);
  }

  accountPositions(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.positions", options);
  }

  accountPnl(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.pnl", options);
  }

  accountMargin(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.margin", options);
  }

  accountBalance(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.balance", options);
  }

  accountWithdrawals(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.withdrawals", options);
  }

  accountReconciliation(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.reconciliation", options);
  }

  accountAlerts(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.alerts", options);
  }

  accountEarnings(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.earnings", options);
  }

  adminMarkets(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("admin.markets", options);
  }

  adminBots(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("admin.bots", options);
  }

  adminContracts(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("admin.contracts", options);
  }

  adminCommands(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("admin.commands", options);
  }

  accountAgents(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.agents", options);
  }

  accountDeposits(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.deposits", options);
  }

  marketsPrices(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("markets.prices", options);
  }

  systemStatus(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("system.status", options);
  }

  accountPerformance(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.performance", options);
  }

  accountFeeShareOffers(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.fee-share-offers", options);
  }

  accountSquidTransfers(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.squid-transfers", options);
  }

  accountXreserveBridge(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.xreserve-bridge", options);
  }

  accountSettlement(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("account.settlement", options);
  }

  marketOrderbook(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("market.orderbook", options);
  }

  preIpoCampaign(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("pre_ipo.campaign", options);
  }

  preIpoAllocation(options: RealtimeChannelSubscribeOptions = {}): () => void {
    return this.subscriber.subscribeChannel("pre_ipo.allocation", options);
  }

}
