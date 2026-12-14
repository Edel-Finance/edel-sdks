from __future__ import annotations

import json
from typing import Any

import httpx
import pytest

from edel_finance import (
    DEFAULT_MAX_SLIPPAGE_BPS,
    DEFAULT_QUOTE_TTL_SECONDS,
    DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS,
    NETWORK_ENDPOINTS,
    SWAP_INTEGRATOR_WILDCARD_ORIGIN,
    EdelApiError,
    EdelClient,
    EdelRealtimeClient,
    SyncEdelClient,
    build_subscribe_frame,
    get_swap_settlement_party_id,
    normalize_swap_integrator_allowed_origins,
    proto_models,
    rest_models,
    validate_max_slippage_bps,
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
            return httpx.Response(
                503, json={"code": "unavailable", "message": "try again"}
            )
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
        return httpx.Response(
            400, json={"code": "bad_request", "message": "Invalid pair"}
        )

    transport = httpx.MockTransport(handler)
    async with EdelClient(
        max_retries=3, retry_base_delay=0.001, transport=transport
    ) as client:
        with pytest.raises(EdelApiError) as exc_info:
            await client.get_swap_quote(
                {"fromAsset": "CC", "toAsset": "USDCx", "fromAmount": "0"}
            )

    assert exc_info.value.status == 400
    assert exc_info.value.code == "bad_request"
    assert attempts == 1


def test_sync_client_market_and_swap_methods() -> None:
    visited: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        visited.append(str(request.url))
        if request.url.path == "/v2/markets":
            return httpx.Response(200, json=[{"symbol": "CC/USDCx"}])
        if request.url.path == "/v2/swaps/pairs":
            return httpx.Response(200, json=[{"pairId": "CC-USDCx"}])
        if request.url.path == "/v2/swaps/orders/ord_7":
            return httpx.Response(200, json={"orderId": "ord_7", "status": "settled"})
        return httpx.Response(200, json={})

    transport = httpx.MockTransport(handler)
    with SyncEdelClient(transport=transport) as client:
        assert client.get_markets()[0]["symbol"] == "CC/USDCx"
        assert client.get_swap_pairs()[0]["pairId"] == "CC-USDCx"
        assert client.get_swap_order("ord_7")["status"] == "settled"

    assert visited == [
        "https://mainnet.edel-api.xyz/v2/markets",
        "https://mainnet.edel-api.xyz/v2/swaps/pairs",
        "https://mainnet.edel-api.xyz/v2/swaps/orders/ord_7",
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
    assert frame["version"] == "realtime-subscribe/v1"
    assert "type" not in frame
    assert "requestId" in frame
    assert frame["channel"] == "market.book"
    assert frame["marketId"] == "CC-USDCx"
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
    assert frame["version"] == "realtime-subscribe/v1"
    assert "type" not in frame
    assert "requestId" in frame
    assert frame["marketId"] == "CC-USDCx"


@pytest.mark.asyncio
async def test_hardened_swap_slippage_submit_and_earnings_async_and_sync() -> None:
    assert DEFAULT_MAX_SLIPPAGE_BPS == 100
    assert DEFAULT_QUOTE_TTL_SECONDS == 20
    assert validate_max_slippage_bps(None) == 100
    assert validate_max_slippage_bps(1) == 1
    assert validate_max_slippage_bps(5000) == 5000
    with pytest.raises(ValueError):
        validate_max_slippage_bps(0)
    with pytest.raises(ValueError):
        validate_max_slippage_bps(5001)

    seen: list[tuple[str, str, dict[str, Any] | None]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode()) if request.content else None
        seen.append((request.method, str(request.url), body))
        if request.url.path == "/v2/swaps/quotes":
            return httpx.Response(
                200,
                json={
                    "quoteId": "q_py_hardened",
                    "minAmountOutAtoms": "41382000",
                    "maxSlippageBps": body["maxSlippageBps"],
                    "priceImpactBps": 14,
                    "estimatedSeconds": 8,
                    "ttlSeconds": 20,
                },
            )
        if request.url.path == "/v2/swaps/orders/swap_py_1/submit":
            assert request.headers.get("idempotency-key")
            return httpx.Response(200, json={"swapId": "swap_py_1", "status": "locked"})
        if request.url.path == "/v2/swaps/earnings":
            return httpx.Response(
                200, json={"integratorId": "supernova", "swapCount": 42}
            )
        return httpx.Response(200, json={})

    async with EdelClient(transport=httpx.MockTransport(handler)) as client:
        quote = await client.get_swap_quote(
            {"fromAsset": "CC", "toAsset": "USDCx", "fromAmount": "100"}
        )
        assert quote["maxSlippageBps"] == 100
        assert quote["minAmountOutAtoms"] == "41382000"
        assert quote["estimatedSeconds"] == 8
        assert quote["ttlSeconds"] == 20

        submitted = await client.submit_swap_order(
            "swap_py_1",
            {
                "userAllocationContractIds": ["cid_py_1"],
                "userAllocationExpiresAtEpochMs": 1_760_000_300_000,
            },
        )
        assert submitted["status"] == "locked"

        earnings = await client.get_swap_earnings(
            integrator_id="supernova", asset="USDCx"
        )
        assert earnings["swapCount"] == 42

    with SyncEdelClient(transport=httpx.MockTransport(handler)) as sync_client:
        sync_sub = sync_client.submit_swap_order(
            "swap_py_1",
            {
                "user_allocation_contract_ids": ["cid_py_2"],
                "user_allocation_expires_at_epoch_ms": 1_760_000_300_000,
            },
        )
        assert sync_sub["status"] == "locked"
        sync_earn = sync_client.get_swap_earnings(integrator_id="supernova")
        assert sync_earn["integratorId"] == "supernova"

    assert seen[0] == (
        "POST",
        "https://mainnet.edel-api.xyz/v2/swaps/quotes",
        {
            "fromAsset": "CC",
            "toAsset": "USDCx",
            "amountAtoms": "1000000000000",
            "maxSlippageBps": 100,
        },
    )
    assert seen[1][0] == "POST"
    assert seen[1][1] == "https://mainnet.edel-api.xyz/v2/swaps/orders/swap_py_1/submit"
    assert seen[1][2] == {
        "userAllocationContractIds": ["cid_py_1"],
        "userAllocationExpiresAtEpochMs": 1_760_000_300_000,
    }
    assert seen[2][0] == "GET"
    assert (
        seen[2][1]
        == "https://mainnet.edel-api.xyz/v2/swaps/earnings?integratorId=supernova&asset=USDCx"
    )


@pytest.mark.asyncio
async def test_create_swap_order_serializes_strict_rest_contract() -> None:
    allowed_keys = {
        "quoteId",
        "idempotencyKey",
        "senderPartyId",
        "receiverPartyId",
        "maxSlippageBps",
        "minAmountOutAtoms",
        "integratorId",
    }
    bodies: list[dict[str, Any]] = []
    idem_headers: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        bodies.append(json.loads(request.content.decode("utf-8")))
        idem_headers.append(request.headers.get("idempotency-key", ""))
        return httpx.Response(200, json={"orderId": "ord_recv_py", "status": "quoted"})

    party_id = f"alice::1220{'a' * 64}"
    async with EdelClient(transport=httpx.MockTransport(handler)) as client:
        await client.create_swap_order(
            {
                "quoteId": "q_1",
                "recipientAddress": "self",
                "receiver_party_id": party_id,
                "refundAddress": "canton::refund",
            }
        )
        await client.create_swap_order(
            {
                "quoteId": "q_2",
                "senderPartyId": party_id,
                "receiver_party_id": party_id,
            }
        )
        await client.create_swap_order(
            {
                "quoteId": "q_3",
                "recipientAddress": "self",
            }
        )

    for idx, body in enumerate(bodies):
        assert set(body.keys()).issubset(allowed_keys)
        assert "recipientAddress" not in body
        assert "refundAddress" not in body
        assert body["idempotencyKey"] == idem_headers[idx]

    assert bodies[0]["senderPartyId"] == "self"
    assert bodies[0]["receiverPartyId"] == party_id
    assert "receiver_party_id" not in bodies[0]
    assert bodies[1]["senderPartyId"] == party_id
    assert "receiverPartyId" not in bodies[1]
    assert "receiver_party_id" not in bodies[1]
    assert "receiverPartyId" not in bodies[2]


@pytest.mark.asyncio
async def test_business_id_maps_to_integrator_id_and_takes_precedence() -> None:
    captured_bodies: list[dict[str, Any]] = []
    captured_urls: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        captured_urls.append(str(request.url))
        if request.content:
            captured_bodies.append(json.loads(request.content.decode("utf-8")))
        return httpx.Response(200, json={"ok": True})

    async with EdelClient(transport=httpx.MockTransport(handler)) as client:
        await client.get_swap_quote(
            {
                "fromAsset": "CC",
                "toAsset": "USDCx",
                "fromAmount": "10",
                "business_id": "edel-internal",
                "integrator_id": "legacy-partner",
            }
        )
        await client.get_swap_quote(
            {
                "fromAsset": "CC",
                "toAsset": "USDCx",
                "fromAmount": "10",
                "integrator_id": "legacy-partner",
            }
        )
        await client.create_swap_order(
            {
                "quoteId": "q_biz",
                "senderPartyId": "self",
                "business_id": "edel-internal",
                "integrator_id": "legacy-partner",
            }
        )
        await client.get_swap_earnings(
            business_id="edel-internal",
            integrator_id="legacy-partner",
            asset="USDCx",
        )

    assert captured_bodies[0]["integratorId"] == "edel-internal"
    assert "business_id" not in captured_bodies[0]
    assert "businessId" not in captured_bodies[0]
    assert "integrator_id" not in captured_bodies[0]

    assert captured_bodies[1]["integratorId"] == "legacy-partner"
    assert "integrator_id" not in captured_bodies[1]

    assert captured_bodies[2]["integratorId"] == "edel-internal"
    assert "business_id" not in captured_bodies[2]

    assert (
        captured_urls[3]
        == "https://mainnet.edel-api.xyz/v2/swaps/earnings?integratorId=edel-internal&asset=USDCx"
    )


def test_swap_atom_conversions_default_to_10_canton_decimals() -> None:
    from edel_finance import (
        DEFAULT_SWAP_ATOM_DECIMALS,
        DEFAULT_SWAP_DECIMALS,
        atoms_to_decimal,
        decimal_to_atoms,
    )

    assert DEFAULT_SWAP_ATOM_DECIMALS == 10
    assert DEFAULT_SWAP_DECIMALS == 10
    assert decimal_to_atoms("100") == "1000000000000"
    assert atoms_to_decimal("10000000000") == "1"
    assert atoms_to_decimal("1000000000000") == "100"


@pytest.mark.asyncio
async def test_async_swap_history_auth_and_list_orders() -> None:
    calls: list[dict[str, Any]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(
            {
                "method": request.method,
                "url": str(request.url),
                "headers": dict(request.headers),
                "body": (
                    json.loads(request.content.decode("utf-8"))
                    if request.content
                    else None
                ),
            }
        )
        if request.url.path == "/v2/swaps/history/challenge":
            return httpx.Response(
                200,
                json={
                    "challengeToken": "chal_tok_1",
                    "message": "Sign in to Edel Swap History",
                    "expiresAtEpochMs": 1_800_000_300_000,
                },
            )
        if request.url.path == "/v2/swaps/history/verify":
            return httpx.Response(
                200,
                json={
                    "token": "hist_tok_1",
                    "partyId": "alice::1220abcd",
                    "expiresAtEpochMs": 1_800_600_000_000,
                },
            )
        return httpx.Response(
            200,
            json={"orders": [], "accruedIntegratorFeeAtoms": "0"},
        )

    async with EdelClient(transport=httpx.MockTransport(handler)) as client:
        chal = await client.create_swap_history_challenge("  alice::1220abcd  ")
        assert chal["challengeToken"] == "chal_tok_1"
        assert calls[0]["method"] == "POST"
        assert calls[0]["body"] == {"partyId": "alice::1220abcd"}

        verified = await client.verify_swap_history_challenge(
            party_id=" alice::1220abcd ",
            public_key=" pub_hex ",
            signature=" sig_hex ",
            challenge_token=" chal_tok_1 ",
        )
        assert verified["token"] == "hist_tok_1"
        assert calls[1]["method"] == "POST"
        assert calls[1]["body"] == {
            "partyId": "alice::1220abcd",
            "publicKey": "pub_hex",
            "signature": "sig_hex",
            "challengeToken": "chal_tok_1",
        }

        listed = await client.list_swap_orders(
            business_id="partner-1",
            party_id=" alice::1220abcd ",
            status="settled",
            limit=25,
            history_token=" hist_tok_1 ",
        )
        assert listed == {"orders": [], "accruedIntegratorFeeAtoms": "0"}
        assert calls[2]["method"] == "GET"
        assert (
            calls[2]["url"]
            == "https://mainnet.edel-api.xyz/v2/swaps/orders?integratorId=partner-1&partyId=alice%3A%3A1220abcd&status=settled&limit=25"
        )
        assert calls[2]["headers"]["x-edel-swap-history-token"] == "hist_tok_1"


def test_sync_swap_history_auth_and_list_orders() -> None:
    calls: list[dict[str, Any]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(
            {
                "method": request.method,
                "url": str(request.url),
                "headers": dict(request.headers),
                "body": (
                    json.loads(request.content.decode("utf-8"))
                    if request.content
                    else None
                ),
            }
        )
        return httpx.Response(200, json={"ok": True})

    with SyncEdelClient(transport=httpx.MockTransport(handler)) as client:
        client.create_swap_history_challenge("alice::sync")
        client.verify_swap_history_challenge(
            "alice::sync", "pub_sync", "sig_sync", "chal_sync"
        )
        client.list_swap_orders(
            party_id="alice::sync",
            history_token="tok_sync",
        )

    assert calls[0]["body"] == {"partyId": "alice::sync"}
    assert calls[1]["body"] == {
        "partyId": "alice::sync",
        "publicKey": "pub_sync",
        "signature": "sig_sync",
        "challengeToken": "chal_sync",
    }
    assert (
        calls[2]["url"]
        == "https://mainnet.edel-api.xyz/v2/swaps/orders?partyId=alice%3A%3Async"
    )
    assert calls[2]["headers"]["x-edel-swap-history-token"] == "tok_sync"


def test_get_swap_settlement_party_id_and_normalize_allowed_origins() -> None:
    assert SWAP_INTEGRATOR_WILDCARD_ORIGIN == "*"
    assert DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS == ["*"]

    assert get_swap_settlement_party_id(None) is None
    assert get_swap_settlement_party_id({}) is None
    assert (
        get_swap_settlement_party_id(
            {
                "order": {
                    "settlementPartyId": "  edel-rfq::1220direct  ",
                    "allocationInstructions": {
                        "receiver": {
                            "owner": "edel-rfq::1220owner",
                            "id": "edel-rfq::id",
                        }
                    },
                }
            }
        )
        == "edel-rfq::1220direct"
    )
    assert (
        get_swap_settlement_party_id(
            {
                "order": {
                    "allocationInstructions": {
                        "receiver": {"owner": "  edel-rfq::1220mainnet  ", "id": ""}
                    }
                }
            }
        )
        == "edel-rfq::1220mainnet"
    )
    assert (
        get_swap_settlement_party_id(
            {
                "order": {"swapId": "swap_1"},
                "allocationInstructions": {
                    "receiver": {"owner": None, "id": "  edel-rfq::1220id  "}
                },
            }
        )
        == "edel-rfq::1220id"
    )
    assert (
        get_swap_settlement_party_id({"depositAddress": "  edel-rfq::1220dep  "})
        == "edel-rfq::1220dep"
    )

    assert normalize_swap_integrator_allowed_origins() == ["*"]
    assert normalize_swap_integrator_allowed_origins(None) == ["*"]
    assert normalize_swap_integrator_allowed_origins([]) == ["*"]
    assert normalize_swap_integrator_allowed_origins(["  ", ""]) == ["*"]
    assert normalize_swap_integrator_allowed_origins(["*"]) == ["*"]
    assert normalize_swap_integrator_allowed_origins(
        ["https://partner.example", " * "]
    ) == ["*"]
    assert normalize_swap_integrator_allowed_origins(
        (" https://a.example ", "https://b.example", "https://a.example", " ")
    ) == ["https://a.example", "https://b.example"]


@pytest.mark.asyncio
async def test_organization_swaps_settings_async_and_sync() -> None:
    calls: list[dict[str, Any]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8")) if request.content else None
        calls.append(
            {
                "method": request.method,
                "url": str(request.url),
                "headers": dict(request.headers),
                "body": body,
            }
        )
        if request.method == "GET":
            return httpx.Response(
                200,
                json={
                    "organizationId": "org/lattice-1",
                    "integratorFeeBps": 25,
                    "beneficiaryPartyId": "lattice::1220treasury",
                    "allowedOrigins": ["*"],
                },
            )
        return httpx.Response(
            200,
            json={
                "organizationId": "org/lattice-1",
                "integratorFeeBps": body["integratorFeeBps"],
                "beneficiaryPartyId": body["beneficiaryPartyId"],
                "allowedOrigins": body["allowedOrigins"],
            },
        )

    async with EdelClient(
        api_key="org_key", transport=httpx.MockTransport(handler)
    ) as client:
        current = await client.get_organization_swaps_settings("org/lattice-1")
        assert current["allowedOrigins"] == ["*"]

        updated_default = await client.update_organization_swaps_settings(
            "org/lattice-1",
            {
                "integratorFeeBps": 25,
                "beneficiaryPartyId": " lattice::1220treasury ",
            },
            idempotency_key="idem_py_settings_1",
        )
        assert updated_default["allowedOrigins"] == ["*"]

        updated_empty = await client.update_organization_swaps_settings(
            "org/lattice-1",
            {
                "integrator_fee_bps": 0,
                "beneficiary_party_id": None,
                "allowed_origins": [],
            },
        )
        assert updated_empty["allowedOrigins"] == ["*"]

        updated_explicit = await client.update_organization_swaps_settings(
            "org/lattice-1",
            {
                "integrator_fee_bps": 15,
                "beneficiary_party_id": "lattice::1220payout",
                "allowed_origins": [
                    " https://app.lattice.xyz ",
                    "https://app.lattice.xyz",
                    "http://localhost:3000",
                ],
                "integrator_id": " lattice-bot ",
            },
        )
        assert updated_explicit["allowedOrigins"] == [
            "https://app.lattice.xyz",
            "http://localhost:3000",
        ]

    with SyncEdelClient(
        api_key="org_key", transport=httpx.MockTransport(handler)
    ) as sync_client:
        sync_current = sync_client.get_organization_swaps_settings("org/lattice-1")
        assert sync_current["integratorFeeBps"] == 25
        sync_updated = sync_client.update_organization_swaps_settings(
            "org/lattice-1",
            {
                "integratorFeeBps": 20,
                "beneficiaryPartyId": "lattice::1220sync",
            },
        )
        assert sync_updated["allowedOrigins"] == ["*"]

    expected_url = (
        "https://mainnet.edel-api.xyz/v2/organizations/org%2Flattice-1/swaps/settings"
    )
    assert calls[0]["method"] == "GET"
    assert calls[0]["url"] == expected_url
    assert calls[1]["method"] == "PUT"
    assert calls[1]["url"] == expected_url
    assert calls[1]["headers"]["idempotency-key"] == "idem_py_settings_1"
    assert calls[1]["body"] == {
        "integratorFeeBps": 25,
        "beneficiaryPartyId": "lattice::1220treasury",
        "allowedOrigins": ["*"],
    }
    assert calls[2]["body"] == {
        "integratorFeeBps": 0,
        "beneficiaryPartyId": None,
        "allowedOrigins": ["*"],
    }
    assert calls[3]["body"] == {
        "integratorFeeBps": 15,
        "beneficiaryPartyId": "lattice::1220payout",
        "allowedOrigins": ["https://app.lattice.xyz", "http://localhost:3000"],
        "integratorId": "lattice-bot",
    }
    assert calls[4]["method"] == "GET"
    assert calls[5]["method"] == "PUT"
    assert calls[5]["body"] == {
        "integratorFeeBps": 20,
        "beneficiaryPartyId": "lattice::1220sync",
        "allowedOrigins": ["*"],
    }
