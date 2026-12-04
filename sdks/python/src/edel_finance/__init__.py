"""Thin handwritten core for the edel-finance Python SDK.

Provides MainNet and TestNet routing, bearer authentication, automatic
Idempotency-Key generation on mutating requests, bounded retries, and
realtime WebSocket stream helpers. Generated REST models and Protobuf
stream types live under edel_finance.generated.
"""

from __future__ import annotations

import asyncio
import json
import uuid
from dataclasses import dataclass
from typing import Any, Literal

import httpx

EdelNetwork = Literal["mainnet", "testnet"]


@dataclass(frozen=True)
class EdelEndpoints:
    rest_url: str
    realtime_url: str


NETWORK_ENDPOINTS: dict[EdelNetwork, EdelEndpoints] = {
    "mainnet": EdelEndpoints(
        rest_url="https://mainnet.edel-api.xyz",
        realtime_url="wss://realtime-mainnet.edel-api.xyz/streams/v1/ws",
    ),
    "testnet": EdelEndpoints(
        rest_url="https://testnet.edel-api.xyz",
        realtime_url="wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
    ),
}

_MUTATING_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})
_RETRYABLE_STATUSES = frozenset({408, 429, 500, 502, 503, 504})


class EdelApiError(Exception):
    """Structured error returned by the Edel Markets HTTP API."""

    def __init__(self, status: int, code: str, message: str, details: Any = None) -> None:
        super().__init__(f"[{status}] {code}: {message}")
        self.status = status
        self.code = code
        self.message = message
        self.details = details


class EdelClient:
    """Async HTTP client for Edel Markets REST endpoints."""

    def __init__(
        self,
        *,
        network: EdelNetwork = "mainnet",
        base_url: str | None = None,
        realtime_url: str | None = None,
        api_key: str | None = None,
        bearer_token: str | None = None,
        max_retries: int = 3,
        retry_base_delay: float = 0.25,
        timeout: float = 15.0,
    ) -> None:
        defaults = NETWORK_ENDPOINTS[network]
        self.network: EdelNetwork = network
        self.base_url = (base_url or defaults.rest_url).rstrip("/")
        self.realtime_url = realtime_url or defaults.realtime_url
        self._token = bearer_token or api_key
        self._max_retries = max_retries
        self._retry_base_delay = retry_base_delay
        self._http = httpx.AsyncClient(base_url=self.base_url, timeout=timeout)

    async def __aenter__(self) -> EdelClient:
        return self

    async def __aexit__(self, *args: Any) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        await self._http.aclose()

    async def request(
        self,
        method: str,
        path: str,
        *,
        json_body: Any = None,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        upper_method = method.upper()
        req_headers: dict[str, str] = {"Accept": "application/json"}
        if headers:
            req_headers.update(headers)
        if self._token:
            req_headers["Authorization"] = f"Bearer {self._token}"
        if upper_method in _MUTATING_METHODS:
            req_headers["Idempotency-Key"] = idempotency_key or str(uuid.uuid4())

        last_exc: Exception | None = None
        for attempt in range(self._max_retries + 1):
            try:
                response = await self._http.request(
                    upper_method,
                    path if path.startswith("/") else f"/{path}",
                    json=json_body,
                    params=params,
                    headers=req_headers,
                )
                payload = _safe_json(response.text)
                if response.is_success:
                    return payload

                err_code = (
                    str(payload["code"])
                    if isinstance(payload, dict) and "code" in payload
                    else f"http_{response.status_code}"
                )
                err_msg = (
                    str(payload["message"])
                    if isinstance(payload, dict) and "message" in payload
                    else response.reason_phrase or f"HTTP {response.status_code}"
                )
                api_err = EdelApiError(response.status_code, err_code, err_msg, payload)
                if response.status_code not in _RETRYABLE_STATUSES or attempt == self._max_retries:
                    raise api_err
                last_exc = api_err
            except EdelApiError:
                raise
            except httpx.HTTPError as exc:
                if attempt == self._max_retries:
                    raise
                last_exc = exc

            await asyncio.sleep(self._retry_base_delay * (2**attempt))

        assert last_exc is not None
        raise last_exc


def build_subscribe_frame(
    channel: str,
    *,
    market_id: str | None = None,
    account_id: str | None = None,
) -> str:
    """Build a realtime-contract/v1 WebSocket subscribe frame."""
    frame: dict[str, Any] = {
        "type": "subscribe",
        "version": "realtime-contract/v1",
        "request_id": str(uuid.uuid4()),
        "channel": channel,
    }
    if market_id is not None:
        frame["market_id"] = market_id
    if account_id is not None:
        frame["account_id"] = account_id
    return json.dumps(frame)


def _safe_json(raw: str) -> Any:
    if not raw:
        return None
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return raw


__all__ = [
    "EdelApiError",
    "EdelClient",
    "EdelEndpoints",
    "EdelNetwork",
    "NETWORK_ENDPOINTS",
    "build_subscribe_frame",
]
