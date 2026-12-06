from __future__ import annotations

import json
import keyword
import re
import urllib.parse
from pathlib import Path
from typing import Any

import httpx
import pytest

from edel_finance import (
    ASYNCAPI_CHANNELS,
    OPENAPI_OPERATION_SPECS,
    EdelClient,
    EdelRealtimeClient,
    SyncEdelClient,
)

CONTRACTS_DIR = Path(__file__).resolve().parents[3] / "contracts"
OPENAPI_SPEC = json.loads(
    (CONTRACTS_DIR / "external-rest.openapi.json").read_text(encoding="utf-8")
)
ASYNCAPI_SPEC = json.loads(
    (CONTRACTS_DIR / "asyncapi.json").read_text(encoding="utf-8")
)

HTTP_METHODS = ("get", "post", "put", "patch", "delete")
MUTATING_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})


def _to_snake(name: str) -> str:
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", name)
    s = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1_\2", s)
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    if keyword.iskeyword(s):
        s = f"{s}_"
    return s


def _collect_spec_operations() -> list[dict[str, Any]]:
    ops: list[dict[str, Any]] = []
    for path_template, path_item in OPENAPI_SPEC.get("paths", {}).items():
        if not isinstance(path_item, dict):
            continue
        for method in HTTP_METHODS:
            op = path_item.get(method)
            if isinstance(op, dict) and op.get("operationId"):
                ops.append(
                    {
                        "operation_id": str(op["operationId"]),
                        "method_name": _to_snake(str(op["operationId"])),
                        "method": method.upper(),
                        "path": path_template,
                        "has_body": bool(op.get("requestBody")),
                    }
                )
    return ops


@pytest.mark.asyncio
async def test_async_client_covers_and_mock_invokes_all_openapi_operations() -> None:
    spec_ops = _collect_spec_operations()
    assert len(spec_ops) > 0

    missing = [
        op["operation_id"]
        for op in spec_ops
        if op["operation_id"] not in OPENAPI_OPERATION_SPECS
    ]
    assert missing == []

    recorded: list[dict[str, Any]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        recorded.append(
            {
                "method": request.method,
                "path": request.url.path,
                "query": dict(request.url.params),
                "headers": dict(request.headers),
                "body": request.content.decode("utf-8") if request.content else None,
            }
        )
        return httpx.Response(
            200,
            json={"ok": True, "method": request.method, "path": request.url.path},
        )

    transport = httpx.MockTransport(handler)
    async with EdelClient(
        network="mainnet",
        bearer_token="py_contract_token",
        transport=transport,
    ) as client:
        for op in spec_ops:
            method_fn = getattr(client.operations, op["method_name"])
            assert callable(method_fn)

            path_params: dict[str, str] = {}

            def _sub(match: re.Match[str]) -> str:
                key = match.group(1)
                val = f"test_{key}"
                path_params[key] = val
                return urllib.parse.quote(val, safe="")

            expected_path = re.sub(r"\{([^}]+)\}", _sub, op["path"])
            body = {"sample": op["operation_id"]} if op["has_body"] else None

            res = await method_fn(
                path_params=path_params,
                params={"contractTest": "1"},
                json_body=body,
            )

            req = recorded[-1]
            assert req["method"] == op["method"]
            assert req["path"] == expected_path
            assert req["query"].get("contractTest") == "1"
            assert req["headers"].get("authorization") == "Bearer py_contract_token"
            if op["method"] in MUTATING_METHODS:
                assert req["headers"].get("idempotency-key")
            if op["has_body"]:
                assert json.loads(req["body"]) == body
            assert res == {"ok": True, "method": op["method"], "path": expected_path}

        direct = await client.call_operation(spec_ops[0]["operation_id"])
        assert direct["ok"] is True

    assert len(recorded) == len(spec_ops) + 1


def test_sync_client_covers_and_mock_invokes_all_openapi_operations() -> None:
    spec_ops = _collect_spec_operations()
    recorded: list[dict[str, Any]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        recorded.append({"method": request.method, "path": request.url.path})
        return httpx.Response(
            200,
            json={"ok": True, "method": request.method, "path": request.url.path},
        )

    transport = httpx.MockTransport(handler)
    with SyncEdelClient(
        network="testnet",
        bearer_token="py_sync_token",
        transport=transport,
    ) as client:
        for op in spec_ops:
            method_fn = getattr(client.operations, op["method_name"])
            path_params = {
                key: f"test_{key}" for key in re.findall(r"\{([^}]+)\}", op["path"])
            }
            expected_path = re.sub(
                r"\{([^}]+)\}",
                lambda m: urllib.parse.quote(path_params[m.group(1)], safe=""),
                op["path"],
            )
            res = method_fn(
                path_params=path_params,
                json_body={"sample": op["operation_id"]} if op["has_body"] else None,
            )
            assert res == {"ok": True, "method": op["method"], "path": expected_path}

    assert len(recorded) == len(spec_ops)


@pytest.mark.asyncio
async def test_realtime_client_covers_and_mock_subscribes_all_asyncapi_channels() -> (
    None
):
    spec_channels = list(ASYNCAPI_SPEC.get("channels", {}).keys())
    assert len(spec_channels) > 0

    missing = [ch for ch in spec_channels if ch not in ASYNCAPI_CHANNELS]
    assert missing == []

    sent_frames: list[dict[str, Any]] = []
    incoming_queue: list[str] = [
        json.dumps({"channel": ch, "payload": {"ok": True, "channel": ch}})
        for ch in spec_channels
    ]

    class MockWebSocket:
        async def send(self, raw: str) -> None:
            sent_frames.append(json.loads(raw))

        async def recv(self) -> str:
            return incoming_queue.pop(0)

        async def close(self) -> None:
            return None

    async def fake_connect(_url: str) -> MockWebSocket:
        return MockWebSocket()

    rt = EdelRealtimeClient(
        url="wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
        ticket="py_ws_ticket",
        connect_fn=fake_connect,
    )
    await rt.connect()

    for ch in spec_channels:
        helper_name = f"subscribe_{_to_snake(ch)}"
        helper = getattr(rt.channels, helper_name)
        assert callable(helper)
        await helper(market_id="BTC-USD", account_id="acc_test")

    subscribed = [
        frame["channel"]
        for frame in sent_frames
        if "type" not in frame
        and frame.get("version") == "realtime-subscribe/v1"
        and "requestId" in frame
        and frame.get("marketId") == "BTC-USD"
        and frame.get("accountId") == "acc_test"
    ]
    assert subscribed == spec_channels

    for ch in spec_channels:
        msg = await rt.receive()
        assert msg["channel"] == ch
        assert msg["payload"]["ok"] is True

    await rt.subscribe_channel(spec_channels[0], market_id="ETH-USD")
    await rt.close()
