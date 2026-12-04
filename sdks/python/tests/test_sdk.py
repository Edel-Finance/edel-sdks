from __future__ import annotations

import json
from typing import Any

import httpx
import pytest

from edel_finance import (
    NETWORK_ENDPOINTS,
    EdelApiError,
    EdelClient,
    EdelRealtimeClient,
    SyncEdelClient,
    build_subscribe_frame,
    proto_models,
    rest_models,
)


def test_network_endpoints_mainnet_and_testnet_only() -> None:
    assert sorted(NETWORK_ENDPOINTS.keys()) == ["mainnet", "testnet"]
    assert NETWORK_ENDPOINTS["mainnet"].rest_url == "https://mainnet.edel-api.xyz"
    assert NETWORK_ENDPOINTS["testnet"].rest_url == "https://testnet.edel-api.xyz"


@pytest.mark.asyncio
async def test_async_client_auth_idempotency_and_retries() -> None:
    seen_headers: list[dict[str, str]] = []
    attempt = 0

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal attempt
        attempt += 1
        seen_headers.append(dict(request.headers))
        if attempt == 1:
            return httpx.Response(503, json={"code": "unavailable", "message": "try again"})
        return httpx.Response(200, json={"orderId": "ord_py_1", "status": "quoted"})

    transport = httpx.MockTransport(handler)
    async with EdelClient(
        network="testnet",
        api_key="py_secret",
        max_retries=2,
        retry_base_delay=0.001,
        transport=transport,
    ) as client:
        res = await client.create_swap_order(
            {"quoteId": "q_1", "recipientAddress": "canton::bob"}
        )

    assert res["orderId"] == "ord_py_1"
    assert len(seen_headers) == 2
    assert seen_headers[0]["authorization"] == "Bearer py_secret"
    assert seen_headers[0]["idempotency-key"]
    assert seen_headers[0]["idempotency-key"] == seen_headers[1]["idempotency-key"]


@pytest.mark.asyncio
async def test_async_client_non_retryable_400_raises() -> None:
    attempts = 0

    def handler(_request: httpx.Request) -> httpx.Response:
        nonlocal attempts
        attempts += 1
        return httpx.Response(400, json={"code": "bad_request", "message": "Invalid pair"})

    transport = httpx.MockTransport(handler)
    async with EdelClient(max_retries=3, retry_base_delay=0.001, transport=transport) as client:
        with pytest.raises(EdelApiError) as exc_info:
            await client.get_swap_quote({"fromAsset": "CC", "toAsset": "USDCx", "fromAmount": "0"})

    assert exc_info.value.status == 400
    assert exc_info.value.code == "bad_request"
    assert attempts == 1


def test_sync_client_market_and_swap_methods() -> None:
    visited: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        visited.append(str(request.url))
        if request.url.path == "/v2/markets":
            return httpx.Response(200, json=[{"symbol": "CC/USDCx"}])
        if request.url.path == "/v2/swap/pairs":
            return httpx.Response(200, json=[{"pairId": "CC-USDCx"}])
        if request.url.path == "/v2/swap/orders/ord_7":
            return httpx.Response(200, json={"orderId": "ord_7", "status": "settled"})
        return httpx.Response(200, json={})

    transport = httpx.MockTransport(handler)
    with SyncEdelClient(transport=transport) as client:
        assert client.get_markets()[0]["symbol"] == "CC/USDCx"
        assert client.get_swap_pairs()[0]["pairId"] == "CC-USDCx"
        assert client.get_swap_order("ord_7")["status"] == "settled"

    assert visited == [
        "https://mainnet.edel-api.xyz/v2/markets",
        "https://mainnet.edel-api.xyz/v2/swap/pairs",
        "https://mainnet.edel-api.xyz/v2/swap/orders/ord_7",
    ]


@pytest.mark.asyncio
async def test_realtime_client_connect_subscribe_and_receive() -> None:
    sent: list[str] = []
    incoming = [json.dumps({"type": "data", "channel": "market.book", "sequence": 7})]

    class FakeWs:
        async def send(self, payload: str) -> None:
            sent.append(payload)

        async def recv(self) -> str:
            return incoming.pop(0)

        async def close(self) -> None:
            return None

    async def fake_connect(url: str) -> FakeWs:
        assert "ticket=tk_py" in url
        return FakeWs()

    rt = EdelRealtimeClient(
        url="wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
        ticket="tk_py",
        connect_fn=fake_connect,
    )
    await rt.connect()
    await rt.subscribe("market.book", market_id="CC-USDCx")
    msg = await rt.receive()
    await rt.close()

    assert len(sent) == 1
    frame = json.loads(sent[0])
    assert frame["type"] == "subscribe"
    assert frame["market_id"] == "CC-USDCx"
    assert msg["sequence"] == 7


def test_generated_rest_and_proto_models() -> None:
    err = rest_models.ExternalRestError(
        version="v1",
        requestId="req_1",
        code="rate_limited",
        safeMessage="Slow down",
        retryable=True,
        recoveryActions=["retry_after"],
        occurredAtEpochMs=1733350000000,
    )
    assert err.code == "rate_limited"
    assert err.retryable is True
    assert len(rest_models.OPENAPI_OPERATIONS) > 100

    book = proto_models.RealtimeMarketBookPayload(
        market_id="CC-USDCx",
        snapshot_sequence=99,
        bids=[
            proto_models.RealtimeMarketBookPayloadBidsItem(
                price_atoms="420000",
                price="0.42",
                size_atoms="100000000",
                size="100.0",
            )
        ],
    )
    dumped = book.model_dump_json()
    restored = proto_models.RealtimeMarketBookPayload.model_validate_json(dumped)
    assert restored.market_id == "CC-USDCx"
    assert restored.snapshot_sequence == 99
    assert restored.bids[0].price == "0.42"
    assert proto_models.OrderSides.ORDER_SIDES_BUY == 1

    frame = json.loads(build_subscribe_frame("market.ticker", market_id="CC-USDCx"))
    assert frame["version"] == "realtime-contract/v1"
