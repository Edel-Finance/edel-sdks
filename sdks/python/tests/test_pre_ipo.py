import inspect
import json
from pathlib import Path
from typing import Any

import httpx
import pytest
from pydantic import ValidationError

from edel_finance import (
    EdelApiError,
    EdelClient,
    EdelRealtimeClient,
    PreIpoInvestmentAccrual,
    SyncEdelClient,
    TradingFeeAccrual,
    parse_pre_ipo_allocation,
    parse_pre_ipo_campaign,
)

SAMPLE = json.loads((Path(__file__).parents[2] / "fixtures/pre-ipo.json").read_text())
ID = SAMPLE["campaign"]["preIpoCampaignId"]
AMOUNT = SAMPLE["receipt"]["amountAtoms"]
KEY = "persisted-deposit-key"
BASE = "/v2/pre-ipo/campaigns"


async def result(value: Any) -> Any:
    return await value if inspect.isawaitable(value) else value


@pytest.mark.parametrize("client_type", [EdelClient, SyncEdelClient])
@pytest.mark.parametrize("persona", ["app", "trader", "organization"])
async def test_typed_pre_ipo_and_referrals(client_type, persona):
    seen = []
    account = "sub/investor+1" if persona == "organization" else None
    expected_body = {"amountAtoms": AMOUNT}
    if account:
        expected_body["accountId"] = account
    responses = iter(
        [
            (200, [SAMPLE["campaign"]]),
            (200, SAMPLE["campaign"]),
            (503, {"code": "pre_ipo_unavailable"}),
            (201, SAMPLE["receipt"]),
            (200, [SAMPLE["allocation"]]),
            (200, SAMPLE["summary"]),
            (200, SAMPLE["accruals"]),
        ]
    )

    def handler(request):
        assert request.headers["authorization"] == f"Bearer {persona}"
        if request.method == "POST":
            assert request.headers["idempotency-key"] == KEY
            assert json.loads(request.content) == expected_body
        assert dict(request.url.params) == (
            {"accountId": account} if account and len(seen) >= 4 else {}
        )
        seen.append((request.method, request.url.path))
        status, body = next(responses)
        return httpx.Response(status, json=body)

    auth = {"bearer_token": persona} if persona == "app" else {"api_key": persona}
    client = client_type(
        network="testnet",
        retry_base_delay=0,
        max_retries=1,
        transport=httpx.MockTransport(handler),
        **auth,
    )
    try:
        campaigns = await result(client.list_pre_ipo_campaigns())
        campaign = await result(client.get_pre_ipo_campaign(ID))
        assert campaigns == [campaign]
        assert campaign.model_dump() == SAMPLE["campaign"]
        assert campaign.launchMarketConfig.lotSizeAtoms == "1000000"
        receipt = await result(
            client.deposit_pre_ipo_campaign(
                ID, AMOUNT, account_id=account, idempotency_key=KEY
            )
        )
        assert receipt.model_dump() == SAMPLE["receipt"]
        allocations = await result(client.get_pre_ipo_allocations(account_id=account))
        assert allocations[0].final is True
        assert allocations[0].model_dump() == SAMPLE["allocation"]
        summary = await result(client.get_referral_summary(account_id=account))
        assert summary.model_dump() == SAMPLE["summary"]
        accruals = await result(client.get_referral_accruals(account_id=account))
        assert isinstance(accruals[0], TradingFeeAccrual)
        assert isinstance(accruals[1], PreIpoInvestmentAccrual)
        assert [a.model_dump() for a in accruals] == SAMPLE["accruals"]
        assert seen == [
            ("GET", BASE),
            ("GET", f"{BASE}/{ID}"),
            ("POST", f"{BASE}/{ID}/deposits"),
            ("POST", f"{BASE}/{ID}/deposits"),
            ("GET", "/v2/pre-ipo/allocations"),
            ("GET", "/v2/referrals/summary"),
            ("GET", "/v2/referrals/accruals"),
        ]
    finally:
        if isinstance(client, EdelClient):
            await client.aclose()
        else:
            client.close()


def test_invalid_inputs_never_send_and_pending_is_distinct_from_refusal():
    seen = []

    def handler(request):
        seen.append(request)
        if len(seen) == 1:
            return httpx.Response(201, json={**SAMPLE["receipt"], "status": "pending"})
        return httpx.Response(409, json={"code": "pre_ipo_idempotency_conflict"})

    with SyncEdelClient(transport=httpx.MockTransport(handler)) as client:
        for invalid in ["", "0", "01", "-1", "2.5", "1e2", "1" * 39, 1, None]:
            with pytest.raises(ValueError, match="amount_atoms"):
                client.deposit_pre_ipo_campaign(ID, invalid, idempotency_key=KEY)
        for invalid in ["", " ", "line\nbreak", "α", "a" * 129]:
            with pytest.raises(ValueError, match="idempotency_key"):
                client.deposit_pre_ipo_campaign(ID, AMOUNT, idempotency_key=invalid)
            with pytest.raises(ValueError, match="account_id"):
                client.get_pre_ipo_allocations(account_id=invalid)
        with pytest.raises(ValueError, match="pre_ipo_campaign_id"):
            client.get_pre_ipo_campaign("..")
        assert not seen
        pending = client.deposit_pre_ipo_campaign(ID, AMOUNT, idempotency_key=KEY)
        assert pending.status == "pending"
        with pytest.raises(EdelApiError) as error:
            client.deposit_pre_ipo_campaign(ID, "1", idempotency_key=KEY)
        assert error.value.code == "pre_ipo_idempotency_conflict"
        assert len(seen) == 2


class FakeSocket:
    def __init__(self):
        self.sent = []
        self.frames = [
            "ping",
            {"op": "auth_ok", "accountId": "other"},
            {"op": "auth_ok", "accountId": "mine"},
            {"op": "private_subscriptions_dropped"},
        ]

    async def connect(self, url):
        assert url == "wss://example.test/streams/v1/ws"
        return self

    async def send(self, raw):
        self.sent.append(json.loads(raw))

    async def recv(self):
        return json.dumps(self.frames.pop(0))

    async def __aiter__(self):
        while self.frames:
            yield await self.recv()

    async def close(self):
        pass


async def test_allocation_requires_current_authenticated_account():
    socket = FakeSocket()
    stream = EdelRealtimeClient(
        "wss://example.test/streams/v1/ws", connect_fn=socket.connect
    )
    with pytest.raises(RuntimeError, match="not connected"):
        await stream.authenticate("ticket")
    await stream.connect()
    with pytest.raises(ValueError, match="ticket"):
        await stream.authenticate(" ")
    with pytest.raises(ValueError, match="pre_ipo_campaign_id"):
        await stream.subscribe_pre_ipo_campaign("*")
    for invalid in [True, -1, 0, 0.1, 2**53]:
        with pytest.raises(ValueError, match="from_sequence"):
            await stream.subscribe_pre_ipo_campaign(ID, from_sequence=invalid)
    await stream.subscribe_pre_ipo_campaign(ID)
    await stream.authenticate("fresh")
    assert await stream.receive() == "ping"
    await stream.receive()
    with pytest.raises(RuntimeError, match="auth_ok"):
        await stream.subscribe_pre_ipo_allocation("mine")
    await stream.receive()
    await stream.subscribe_pre_ipo_allocation("mine", from_sequence=41)
    assert len(socket.sent) == 3
    public, auth, private = socket.sent
    assert auth == {"op": "auth", "ticket": "fresh"}
    for sub in (public, private):
        assert sub.pop("requestId")
        assert sub.pop("version") == "realtime-subscribe/v1"
    assert public == {"channel": "pre_ipo.campaign", "marketId": ID}
    assert private == {
        "channel": "pre_ipo.allocation",
        "accountId": "mine",
        "fromSequence": 41,
    }
    assert [f async for f in stream.listen()] == [
        {"op": "private_subscriptions_dropped"}
    ]
    with pytest.raises(RuntimeError, match="auth_ok"):
        await stream.subscribe_pre_ipo_allocation("mine")
    await stream.close()


def test_generated_stream_models_preserve_campaign_and_allocation_fields():
    from edel_finance.generated.proto_models import RealtimeStreamDataMessage

    campaign = RealtimeStreamDataMessage.model_validate(
        {"pre_ipo_campaign": {"pre_ipo_campaign_id": ID, "participant_count": 2}}
    )
    assert campaign.pre_ipo_campaign.pre_ipo_campaign_id == ID
    assert campaign.pre_ipo_campaign.participant_count == 2
    allocation = RealtimeStreamDataMessage.model_validate(
        {"pre_ipo_allocation": {"committed_usdcx_atoms": AMOUNT, "final": True}}
    )
    assert allocation.pre_ipo_allocation.committed_usdcx_atoms == AMOUNT
    assert allocation.pre_ipo_allocation.final is True


def test_updates_match_topic_visibility_and_target_and_keep_atoms_exact():
    data = {"version": "realtime-stream/v1", "type": "data", "sequence": 41}
    public = {
        **data,
        "channel": "pre_ipo.campaign",
        "marketId": ID,
        "visibility": "public",
        "payload": SAMPLE["campaignUpdate"],
    }
    private = {
        **data,
        "channel": "pre_ipo.allocation",
        "accountId": "mine",
        "visibility": "private",
        "payload": SAMPLE["allocation"],
    }
    assert parse_pre_ipo_campaign(public, ID).model_dump() == SAMPLE["campaignUpdate"]
    assert (
        parse_pre_ipo_allocation(private, "mine").model_dump() == SAMPLE["allocation"]
    )
    for frame in [
        None,
        "ping",
        {},
        {**public, "sequence": None},
        {**public, "sequence": "41"},
        {**private, "sequence": 0},
        {**public, "type": "subscribed"},
        {**private, "visibility": "public"},
    ]:
        assert parse_pre_ipo_campaign(frame, ID) is None
        assert parse_pre_ipo_allocation(frame, "mine") is None
    assert parse_pre_ipo_allocation(private, "other") is None
    assert parse_pre_ipo_campaign(public, "other") is None
    mismatch = {**public["payload"], "preIpoCampaignId": ID.replace("1111", "2222")}
    assert parse_pre_ipo_campaign({**public, "payload": mismatch}, ID) is None
    malformed = {**private["payload"], "purchaseFeeAtoms": 0}
    with pytest.raises(ValidationError):
        parse_pre_ipo_allocation({**private, "payload": malformed}, "mine")
