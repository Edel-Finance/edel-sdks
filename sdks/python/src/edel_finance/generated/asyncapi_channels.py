"""Auto-generated AsyncAPI channel bindings from contracts/asyncapi.json.

Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.
"""

from __future__ import annotations

from typing import Any

ASYNCAPI_CHANNELS: tuple[str, ...] = (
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
)

ASYNCAPI_CHANNEL_SPECS: dict[str, dict[str, Any]] = {
    "market.trades": {
        "address": "market.trades",
        "messages": ["RealtimeMarketTradePayload"],
    },
    "market.book": {
        "address": "market.book",
        "messages": ["RealtimeMarketBookPayload"],
    },
    "market.ticker": {
        "address": "market.ticker",
        "messages": ["RealtimeMarketTickerPayload"],
    },
    "market.price": {
        "address": "market.price",
        "messages": ["RealtimeMarketPricePayload"],
    },
    "market.funding": {
        "address": "market.funding",
        "messages": ["RealtimeMarketFundingPayload"],
    },
    "market.status": {
        "address": "market.status",
        "messages": ["RealtimeMarketStatusPayload"],
    },
    "market.candles": {
        "address": "market.candles",
        "messages": ["RealtimeMarketCandlePayload"],
    },
    "account.orders": {
        "address": "account.orders",
        "messages": ["RealtimeAccountOrderPayload"],
    },
    "account.fills": {
        "address": "account.fills",
        "messages": ["RealtimeAccountFillPayload"],
    },
    "account.durability": {
        "address": "account.durability",
        "messages": ["RealtimeAccountDurabilityPayload"],
    },
    "account.positions": {
        "address": "account.positions",
        "messages": ["RealtimeAccountPositionPayload"],
    },
    "account.pnl": {
        "address": "account.pnl",
        "messages": ["RealtimeAccountPnlPayload"],
    },
    "account.margin": {
        "address": "account.margin",
        "messages": ["RealtimeAccountMarginPayload"],
    },
    "account.balance": {
        "address": "account.balance",
        "messages": ["RealtimeAccountBalancePayload"],
    },
    "account.withdrawals": {
        "address": "account.withdrawals",
        "messages": ["RealtimeAccountWithdrawalPayload"],
    },
    "account.reconciliation": {
        "address": "account.reconciliation",
        "messages": ["RealtimeAccountReconciliationPayload"],
    },
    "account.alerts": {
        "address": "account.alerts",
        "messages": ["RealtimeAccountAlertPayload"],
    },
    "account.earnings": {
        "address": "account.earnings",
        "messages": ["RealtimeAccountEarningsPayload"],
    },
    "admin.markets": {
        "address": "admin.markets",
        "messages": ["RealtimeAdminMarketsPayload"],
    },
    "admin.bots": {"address": "admin.bots", "messages": ["RealtimeAdminBotsPayload"]},
    "admin.contracts": {
        "address": "admin.contracts",
        "messages": ["RealtimeAdminContractsPayload"],
    },
    "admin.commands": {
        "address": "admin.commands",
        "messages": ["RealtimeAdminCommandsPayload"],
    },
    "account.agents": {
        "address": "account.agents",
        "messages": ["RealtimeAccountAgentPayload"],
    },
    "account.deposits": {
        "address": "account.deposits",
        "messages": ["RealtimeAccountDepositPayload"],
    },
    "markets.prices": {
        "address": "markets.prices",
        "messages": ["RealtimeMarketsPricesPayload"],
    },
    "system.status": {
        "address": "system.status",
        "messages": ["RealtimeSystemStatusPayload"],
    },
    "account.performance": {
        "address": "account.performance",
        "messages": ["AccountPerformanceSnapshot"],
    },
    "account.fee-share-offers": {
        "address": "account.fee-share-offers",
        "messages": ["FeeShareOfferEvent"],
    },
    "account.squid-transfers": {
        "address": "account.squid-transfers",
        "messages": ["SquidTransferObservation"],
    },
    "account.xreserve-bridge": {
        "address": "account.xreserve-bridge",
        "messages": ["RealtimeXreserveBridgeStatePayload"],
    },
    "account.settlement": {
        "address": "account.settlement",
        "messages": ["RealtimeAccountSettlementPayload"],
    },
    "market.orderbook": {
        "address": "market.orderbook",
        "messages": ["RealtimeMarketOrderbookPayload"],
    },
    "pre_ipo.campaign": {
        "address": "pre_ipo.campaign",
        "messages": ["RealtimePreIpoCampaignPayload"],
    },
    "pre_ipo.allocation": {
        "address": "pre_ipo.allocation",
        "messages": ["RealtimePreIpoAllocationPayload"],
    },
}


class RealtimeChannelsApi:
    """Auto-generated subscribe helpers for every AsyncAPI channel."""

    def __init__(self, realtime: Any) -> None:
        self._realtime = realtime

    async def subscribe_market_trades(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.trades", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_book(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.book", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_ticker(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.ticker", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_price(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.price", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_funding(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.funding", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_status(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.status", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_candles(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.candles", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_orders(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.orders", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_fills(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.fills", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_durability(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.durability", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_positions(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.positions", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_pnl(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.pnl", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_margin(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.margin", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_balance(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.balance", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_withdrawals(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.withdrawals", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_reconciliation(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.reconciliation", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_alerts(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.alerts", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_earnings(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.earnings", market_id=market_id, account_id=account_id
        )

    async def subscribe_admin_markets(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "admin.markets", market_id=market_id, account_id=account_id
        )

    async def subscribe_admin_bots(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "admin.bots", market_id=market_id, account_id=account_id
        )

    async def subscribe_admin_contracts(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "admin.contracts", market_id=market_id, account_id=account_id
        )

    async def subscribe_admin_commands(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "admin.commands", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_agents(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.agents", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_deposits(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.deposits", market_id=market_id, account_id=account_id
        )

    async def subscribe_markets_prices(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "markets.prices", market_id=market_id, account_id=account_id
        )

    async def subscribe_system_status(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "system.status", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_performance(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.performance", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_fee_share_offers(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.fee-share-offers", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_squid_transfers(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.squid-transfers", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_xreserve_bridge(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.xreserve-bridge", market_id=market_id, account_id=account_id
        )

    async def subscribe_account_settlement(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "account.settlement", market_id=market_id, account_id=account_id
        )

    async def subscribe_market_orderbook(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "market.orderbook", market_id=market_id, account_id=account_id
        )

    async def subscribe_pre_ipo_campaign(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "pre_ipo.campaign", market_id=market_id, account_id=account_id
        )

    async def subscribe_pre_ipo_allocation(
        self,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        await self._realtime.subscribe(
            "pre_ipo.allocation", market_id=market_id, account_id=account_id
        )
