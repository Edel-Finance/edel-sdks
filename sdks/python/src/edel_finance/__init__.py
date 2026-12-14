"""Thin handwritten core for the edel-finance Python SDK.

Provides MainNet and TestNet routing, bearer authentication, automatic
Idempotency-Key generation on mutating requests, bounded retries, typed REST
methods (async and sync), and an async WebSocket realtime client. Generated
OpenAPI 3.1 REST models and Protobuf stream models live under
`edel_finance.generated`.
"""

from __future__ import annotations

import asyncio
import json
import re
import time
import urllib.parse
import uuid
from collections.abc import AsyncIterator, Callable
from dataclasses import dataclass
from typing import Any, Literal

import httpx

from edel_finance.generated import (
    asyncapi_channels,
    proto_models,
    rest_models,
    rest_operations,
)
from edel_finance.generated.asyncapi_channels import (
    ASYNCAPI_CHANNELS,
    ASYNCAPI_CHANNEL_SPECS,
    RealtimeChannelsApi,
)
from edel_finance.generated.rest_operations import (
    OPENAPI_OPERATION_SPECS,
    AsyncOperationsApi,
    OpenApiOperationSpec,
    SyncOperationsApi,
    resolve_operation_path,
)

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

DEFAULT_MAX_SLIPPAGE_BPS = 100
MIN_SLIPPAGE_BPS = 1
MAX_SLIPPAGE_BPS = 5000
DEFAULT_QUOTE_TTL_SECONDS = 20
DEFAULT_SWAP_ATOM_DECIMALS = 10
DEFAULT_SWAP_DECIMALS = DEFAULT_SWAP_ATOM_DECIMALS
SWAP_INTEGRATOR_WILDCARD_ORIGIN = "*"
DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS: list[str] = [SWAP_INTEGRATOR_WILDCARD_ORIGIN]

_DECIMAL_AMOUNT_RE = re.compile(r"^\d+(?:\.\d+)?$")
_DIGITS_ONLY_RE = re.compile(r"^\d+$")


def _first_non_empty_str(*values: Any) -> str | None:
    for value in values:
        if isinstance(value, str):
            trimmed = value.strip()
            if trimmed:
                return trimmed
    return None


def _extract_allocation_receiver_party(allocation: Any) -> str | None:
    if not isinstance(allocation, dict):
        return None
    receiver = allocation.get("receiver")
    if not isinstance(receiver, dict):
        return None
    return _first_non_empty_str(receiver.get("owner"), receiver.get("id"))


def get_swap_settlement_party_id(order: dict[str, Any] | None) -> str | None:
    """Extract Edel Markets' authoritative RFQ settlement party ID from a swap order response.

    Accepts either an unwrapped swap order dict or an ``{"order": ...}`` response envelope.
    Integrators and headless bots never configure or pass Edel Markets' settlement party ID;
    always read it from the created swap order via this helper or
    ``order["allocationInstructions"]["receiver"]["owner"]``.
    """
    if not isinstance(order, dict):
        return None
    inner = order.get("order")
    target = inner if isinstance(inner, dict) else order
    return _first_non_empty_str(
        target.get("settlementPartyId"),
        order.get("settlementPartyId"),
        _extract_allocation_receiver_party(target.get("allocationInstructions")),
        _extract_allocation_receiver_party(order.get("allocationInstructions")),
        target.get("depositAddress"),
        order.get("depositAddress"),
    )


def normalize_swap_integrator_allowed_origins(
    origins: list[str] | tuple[str, ...] | None = None,
) -> list[str]:
    """Normalize partner Swaps ``allowedOrigins``.

    Returns ``["*"]`` when omitted, empty, or containing ``"*"``; otherwise returns
    trimmed, deduplicated origin strings preserving order.
    """
    if not origins:
        return [SWAP_INTEGRATOR_WILDCARD_ORIGIN]
    seen: set[str] = set()
    normalized: list[str] = []
    for raw in origins:
        if not isinstance(raw, str):
            continue
        trimmed = raw.strip()
        if not trimmed:
            continue
        if trimmed == SWAP_INTEGRATOR_WILDCARD_ORIGIN:
            return [SWAP_INTEGRATOR_WILDCARD_ORIGIN]
        if trimmed not in seen:
            seen.add(trimmed)
            normalized.append(trimmed)
    return normalized if normalized else [SWAP_INTEGRATOR_WILDCARD_ORIGIN]


def decimal_to_atoms(amount: str, decimals: int = DEFAULT_SWAP_ATOM_DECIMALS) -> str:
    """Convert a decimal amount string (e.g. '100' or '0.25') to integer atom units (default 10^10)."""
    trimmed = amount.strip()
    if not _DECIMAL_AMOUNT_RE.match(trimmed):
        raise ValueError(f"Invalid decimal swap amount: {amount}")
    if decimals < 0:
        raise ValueError(f"decimals must be non-negative (got {decimals})")
    parts = trimmed.split(".", 1)
    whole = parts[0]
    frac = parts[1] if len(parts) > 1 else ""
    padded_frac = frac[:decimals].ljust(decimals, "0") if decimals > 0 else ""
    combined = f"{whole}{padded_frac}".lstrip("0")
    return combined or "0"


def atoms_to_decimal(atoms: str, decimals: int = DEFAULT_SWAP_ATOM_DECIMALS) -> str:
    """Convert a base integer atom string (default 10^10) to a trimmed decimal string."""
    trimmed = atoms.strip()
    if not _DIGITS_ONLY_RE.match(trimmed) or decimals <= 0:
        return trimmed
    padded = trimmed.zfill(decimals + 1)
    whole = padded[:-decimals]
    frac = padded[-decimals:].rstrip("0")
    return f"{whole}.{frac}" if frac else whole


def validate_max_slippage_bps(bps: int | None = None) -> int:
    """Validate maxSlippageBps (1..5000), defaulting to 100 bps (1.0%)."""
    effective = DEFAULT_MAX_SLIPPAGE_BPS if bps is None else bps
    if isinstance(effective, bool) or not isinstance(effective, int):
        raise ValueError(
            f"maxSlippageBps must be an integer between {MIN_SLIPPAGE_BPS} and {MAX_SLIPPAGE_BPS}"
        )
    if effective < MIN_SLIPPAGE_BPS or effective > MAX_SLIPPAGE_BPS:
        raise ValueError(
            f"maxSlippageBps must be between {MIN_SLIPPAGE_BPS} and {MAX_SLIPPAGE_BPS} (got {effective})"
        )
    return effective


def _resolve_integrator_id(body: dict[str, Any]) -> str | None:
    for key in ("businessId", "business_id", "integratorId", "integrator_id"):
        raw = body.get(key)
        if isinstance(raw, str) and raw.strip():
            return raw.strip()
    return None


def _with_default_slippage(body: dict[str, Any]) -> dict[str, Any]:
    raw_bps = body.get("maxSlippageBps")
    if raw_bps is None:
        raw_bps = body.get("slippageBps")
    normalized = {
        k: v
        for k, v in body.items()
        if k
        not in (
            "businessId",
            "business_id",
            "integrator_id",
            "integratorId",
            "fromAmount",
            "from_amount",
            "amount_atoms",
        )
    }
    raw_amount_atoms = body.get("amountAtoms")
    if raw_amount_atoms is None:
        raw_amount_atoms = body.get("amount_atoms")
    if isinstance(raw_amount_atoms, str) and raw_amount_atoms.strip():
        normalized["amountAtoms"] = raw_amount_atoms.strip()
    else:
        raw_from_amount = body.get("fromAmount")
        if raw_from_amount is None:
            raw_from_amount = body.get("from_amount")
        if isinstance(raw_from_amount, str) and raw_from_amount.strip():
            normalized["amountAtoms"] = decimal_to_atoms(
                raw_from_amount, DEFAULT_SWAP_ATOM_DECIMALS
            )
    normalized["maxSlippageBps"] = validate_max_slippage_bps(raw_bps)
    resolved_integrator = _resolve_integrator_id(body)
    if resolved_integrator is not None:
        normalized["integratorId"] = resolved_integrator
    return normalized


def _normalize_create_swap_order_body(
    body: dict[str, Any], idempotency_key: str | None = None
) -> tuple[dict[str, Any], str]:
    raw_idem = (
        idempotency_key
        if isinstance(idempotency_key, str) and idempotency_key.strip()
        else body.get("idempotencyKey") or body.get("idempotency_key")
    )
    effective_idem = (
        raw_idem.strip()
        if isinstance(raw_idem, str) and raw_idem.strip()
        else f"idem_{uuid.uuid4()}"
    )
    raw_quote_id = body.get("quoteId") or body.get("quote_id") or ""
    raw_sender = (
        body.get("senderPartyId")
        or body.get("sender_party_id")
        or body.get("recipientAddress")
        or body.get("recipient_address")
        or ""
    )
    sender_party_id = raw_sender.strip() if isinstance(raw_sender, str) else ""
    raw_bps = body.get("maxSlippageBps")
    if raw_bps is None:
        raw_bps = body.get("max_slippage_bps")
    if raw_bps is None:
        raw_bps = body.get("slippageBps")
    payload: dict[str, Any] = {
        "quoteId": raw_quote_id,
        "idempotencyKey": effective_idem,
        "senderPartyId": sender_party_id,
        "maxSlippageBps": validate_max_slippage_bps(raw_bps),
    }
    raw_receiver = body.get("receiverPartyId")
    if raw_receiver is None:
        raw_receiver = body.get("receiver_party_id")
    if isinstance(raw_receiver, str) and raw_receiver.strip():
        trimmed_receiver = raw_receiver.strip()
        if trimmed_receiver != sender_party_id:
            payload["receiverPartyId"] = trimmed_receiver
    raw_min_out = body.get("minAmountOutAtoms")
    if raw_min_out is None:
        raw_min_out = body.get("min_amount_out_atoms")
    if isinstance(raw_min_out, str) and raw_min_out.strip():
        payload["minAmountOutAtoms"] = raw_min_out.strip()
    resolved_integrator = _resolve_integrator_id(body)
    if resolved_integrator is not None:
        payload["integratorId"] = resolved_integrator
    return payload, effective_idem


def _normalize_submit_swap_order_body(
    body: dict[str, Any] | None,
) -> dict[str, Any]:
    source = body or {}
    raw_ids = source.get("userAllocationContractIds")
    if raw_ids is None:
        raw_ids = source.get("user_allocation_contract_ids")
    contract_ids = [
        item.strip()
        for item in (raw_ids if isinstance(raw_ids, list) else [])
        if isinstance(item, str) and item.strip()
    ]
    raw_expires = source.get("userAllocationExpiresAtEpochMs")
    if raw_expires is None:
        raw_expires = source.get("user_allocation_expires_at_epoch_ms")
    payload: dict[str, Any] = {
        "userAllocationContractIds": contract_ids,
        "userAllocationExpiresAtEpochMs": (
            int(raw_expires) if raw_expires is not None else 0
        ),
    }
    raw_bps = source.get("maxSlippageBps")
    if raw_bps is None:
        raw_bps = source.get("max_slippage_bps")
    if raw_bps is not None:
        payload["maxSlippageBps"] = validate_max_slippage_bps(raw_bps)
    raw_min_out = source.get("minAmountOutAtoms")
    if raw_min_out is None:
        raw_min_out = source.get("min_amount_out_atoms")
    if isinstance(raw_min_out, str) and raw_min_out.strip():
        payload["minAmountOutAtoms"] = raw_min_out.strip()
    return payload


def _normalize_organization_swaps_settings_body(
    body: dict[str, Any],
) -> dict[str, Any]:
    fee_bps = body.get("integratorFeeBps")
    if fee_bps is None:
        fee_bps = body.get("integrator_fee_bps")
    if "beneficiaryPartyId" in body:
        raw_beneficiary = body.get("beneficiaryPartyId")
    else:
        raw_beneficiary = body.get("beneficiary_party_id")
    if isinstance(raw_beneficiary, str):
        beneficiary_party_id: str | None = raw_beneficiary.strip() or None
    else:
        beneficiary_party_id = None
    raw_origins = body.get("allowedOrigins")
    if raw_origins is None:
        raw_origins = body.get("allowed_origins")
    allowed_origins = normalize_swap_integrator_allowed_origins(
        raw_origins if isinstance(raw_origins, (list, tuple)) else None
    )
    payload: dict[str, Any] = {
        "integratorFeeBps": fee_bps,
        "beneficiaryPartyId": beneficiary_party_id,
        "allowedOrigins": allowed_origins,
    }
    raw_integrator = _resolve_integrator_id(body)
    if raw_integrator is not None:
        payload["integratorId"] = raw_integrator
    return payload


class EdelApiError(Exception):
    """Structured error returned by the Edel Markets HTTP API."""

    def __init__(
        self, status: int, code: str, message: str, details: Any = None
    ) -> None:
        super().__init__(f"[{status}] {code}: {message}")
        self.status = status
        self.code = code
        self.message = message
        self.details = details


def _build_headers(
    token: str | None,
    upper_method: str,
    headers: dict[str, str] | None,
    idempotency_key: str | None,
) -> dict[str, str]:
    req_headers: dict[str, str] = {"Accept": "application/json"}
    if headers:
        req_headers.update(headers)
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    if upper_method in _MUTATING_METHODS:
        req_headers["Idempotency-Key"] = idempotency_key or str(uuid.uuid4())
    return req_headers


def _extract_api_error(response: httpx.Response, payload: Any) -> EdelApiError:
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
    return EdelApiError(response.status_code, err_code, err_msg, payload)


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
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        defaults = NETWORK_ENDPOINTS[network]
        self.network: EdelNetwork = network
        self.base_url = (base_url or defaults.rest_url).rstrip("/")
        self.realtime_url = realtime_url or defaults.realtime_url
        self._token = bearer_token or api_key
        self._max_retries = max_retries
        self._retry_base_delay = retry_base_delay
        self._http = httpx.AsyncClient(
            base_url=self.base_url,
            timeout=timeout,
            transport=transport,
        )
        self.operations = AsyncOperationsApi(self)

    async def call_operation(
        self,
        operation_id: str,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.operations.call(
            operation_id,
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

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
        req_headers = _build_headers(
            self._token, upper_method, headers, idempotency_key
        )
        clean_params = {k: v for k, v in (params or {}).items() if v is not None}

        last_exc: Exception | None = None
        for attempt in range(self._max_retries + 1):
            try:
                response = await self._http.request(
                    upper_method,
                    path if path.startswith("/") else f"/{path}",
                    json=json_body,
                    params=clean_params or None,
                    headers=req_headers,
                )
                payload = _safe_json(response.text)
                if response.is_success:
                    return payload

                api_err = _extract_api_error(response, payload)
                if (
                    response.status_code not in _RETRYABLE_STATUSES
                    or attempt == self._max_retries
                ):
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

    # ---- Typed Market Data & Trading Methods ----

    async def get_markets(
        self, *, market_type: Literal["spot", "perps"] | None = None
    ) -> Any:
        path = f"/v2/{market_type}/markets" if market_type else "/v2/markets"
        return await self.request("GET", path)

    async def get_tickers(
        self,
        *,
        market_type: Literal["spot", "perps"] | None = None,
        symbol: str | None = None,
    ) -> Any:
        path = f"/v2/{market_type}/tickers" if market_type else "/v2/tickers"
        return await self.request("GET", path, params={"symbol": symbol})

    async def get_order_book(
        self,
        symbol: str,
        *,
        limit: int | None = None,
        market_type: Literal["spot", "perps"] | None = None,
    ) -> Any:
        encoded = urllib.parse.quote(symbol, safe="")
        prefix = f"/v2/{market_type}/markets" if market_type else "/v2/markets"
        return await self.request(
            "GET", f"{prefix}/{encoded}/book", params={"limit": limit}
        )

    async def get_trades(
        self,
        symbol: str,
        *,
        limit: int | None = None,
        since: int | None = None,
    ) -> Any:
        encoded = urllib.parse.quote(symbol, safe="")
        return await self.request(
            "GET",
            f"/v2/markets/{encoded}/trades",
            params={"limit": limit, "since": since},
        )

    async def get_candles(
        self,
        symbol: str,
        *,
        timeframe: str | None = None,
        limit: int | None = None,
    ) -> Any:
        encoded = urllib.parse.quote(symbol, safe="")
        return await self.request(
            "GET",
            f"/v2/markets/{encoded}/candles",
            params={"timeframe": timeframe, "limit": limit},
        )

    async def place_order(
        self, body: dict[str, Any], *, idempotency_key: str | None = None
    ) -> Any:
        return await self.request(
            "POST", "/v2/orders", json_body=body, idempotency_key=idempotency_key
        )

    async def cancel_order(
        self, order_id: str, *, idempotency_key: str | None = None
    ) -> Any:
        encoded = urllib.parse.quote(order_id, safe="")
        return await self.request(
            "POST", f"/v2/orders/{encoded}/cancel", idempotency_key=idempotency_key
        )

    # ---- Typed Swap RFQ Methods ----

    async def get_swap_pairs(self) -> Any:
        return await self.request("GET", "/v2/swaps/pairs")

    async def get_swap_quote(
        self, body: dict[str, Any], *, idempotency_key: str | None = None
    ) -> Any:
        return await self.request(
            "POST",
            "/v2/swaps/quotes",
            json_body=_with_default_slippage(body),
            idempotency_key=idempotency_key,
        )

    async def create_swap_order(
        self, body: dict[str, Any], *, idempotency_key: str | None = None
    ) -> Any:
        """Create a swap order from a quote.

        Optional ``receiverPartyId`` is strictly the user destination wallet receiving swap output
        (omit to settle back to ``senderPartyId``). Never pass Edel Markets' RFQ settlement party
        ID; the backend determines it automatically for the active network and returns it on the
        order (read via ``get_swap_settlement_party_id(order)`` or
        ``order["allocationInstructions"]["receiver"]["owner"]``).
        """
        payload, effective_idem = _normalize_create_swap_order_body(
            body, idempotency_key=idempotency_key
        )
        return await self.request(
            "POST",
            "/v2/swaps/orders",
            json_body=payload,
            idempotency_key=effective_idem,
        )

    async def get_swap_order(self, order_id: str) -> Any:
        encoded = urllib.parse.quote(order_id, safe="")
        return await self.request("GET", f"/v2/swaps/orders/{encoded}")

    async def list_swap_orders(
        self,
        *,
        business_id: str | None = None,
        integrator_id: str | None = None,
        party_id: str | None = None,
        status: str | None = None,
        limit: int | None = None,
        history_token: str | None = None,
    ) -> Any:
        resolved_integrator = (
            business_id.strip()
            if isinstance(business_id, str) and business_id.strip()
            else (
                integrator_id.strip()
                if isinstance(integrator_id, str) and integrator_id.strip()
                else None
            )
        )
        resolved_party_id = (
            party_id.strip() if isinstance(party_id, str) and party_id.strip() else None
        )
        resolved_history_token = (
            history_token.strip()
            if isinstance(history_token, str) and history_token.strip()
            else None
        )
        headers = (
            {"X-Edel-Swap-History-Token": resolved_history_token}
            if resolved_history_token
            else None
        )
        return await self.request(
            "GET",
            "/v2/swaps/orders",
            params={
                "integratorId": resolved_integrator,
                "partyId": resolved_party_id,
                "status": status,
                "limit": limit,
            },
            headers=headers,
        )

    async def create_swap_history_challenge(
        self,
        party_id: str,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.request(
            "POST",
            "/v2/swaps/history/challenge",
            json_body={"partyId": party_id.strip()},
            idempotency_key=idempotency_key,
        )

    async def verify_swap_history_challenge(
        self,
        party_id: str,
        public_key: str,
        signature: str,
        challenge_token: str,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        return await self.request(
            "POST",
            "/v2/swaps/history/verify",
            json_body={
                "partyId": party_id.strip(),
                "publicKey": public_key.strip(),
                "signature": signature.strip(),
                "challengeToken": challenge_token.strip(),
            },
            idempotency_key=idempotency_key,
        )

    async def submit_swap_order(
        self,
        swap_id: str,
        body: dict[str, Any] | None = None,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        encoded = urllib.parse.quote(swap_id, safe="")
        return await self.request(
            "POST",
            f"/v2/swaps/orders/{encoded}/submit",
            json_body=_normalize_submit_swap_order_body(body),
            idempotency_key=idempotency_key,
        )

    async def get_swap_earnings(
        self,
        *,
        business_id: str | None = None,
        integrator_id: str | None = None,
        from_epoch_ms: int | None = None,
        to_epoch_ms: int | None = None,
        asset: str | None = None,
    ) -> Any:
        resolved_integrator = (
            business_id.strip()
            if isinstance(business_id, str) and business_id.strip()
            else integrator_id
        )
        return await self.request(
            "GET",
            "/v2/swaps/earnings",
            params={
                "integratorId": resolved_integrator,
                "fromEpochMs": from_epoch_ms,
                "toEpochMs": to_epoch_ms,
                "asset": asset,
            },
        )

    async def get_organization_swaps_settings(self, organization_id: str) -> Any:
        encoded = urllib.parse.quote(organization_id, safe="")
        return await self.request("GET", f"/v2/organizations/{encoded}/swaps/settings")

    async def update_organization_swaps_settings(
        self,
        organization_id: str,
        body: dict[str, Any],
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        """Update partner Swaps settings for an organization.

        Only ``integratorFeeBps`` (or ``integrator_fee_bps``) and ``beneficiaryPartyId``
        (or ``beneficiary_party_id``) are required. ``allowedOrigins`` (or ``allowed_origins``)
        is optional and defaults automatically to ``["*"]`` when omitted or empty.
        """
        encoded = urllib.parse.quote(organization_id, safe="")
        return await self.request(
            "PUT",
            f"/v2/organizations/{encoded}/swaps/settings",
            json_body=_normalize_organization_swaps_settings_body(body),
            idempotency_key=idempotency_key,
        )

    def realtime(self, *, ticket: str | None = None) -> EdelRealtimeClient:
        return EdelRealtimeClient(url=self.realtime_url, ticket=ticket)


class SyncEdelClient:
    """Synchronous HTTP client for Edel Markets REST endpoints."""

    def __init__(
        self,
        *,
        network: EdelNetwork = "mainnet",
        base_url: str | None = None,
        api_key: str | None = None,
        bearer_token: str | None = None,
        max_retries: int = 3,
        retry_base_delay: float = 0.25,
        timeout: float = 15.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        defaults = NETWORK_ENDPOINTS[network]
        self.network: EdelNetwork = network
        self.base_url = (base_url or defaults.rest_url).rstrip("/")
        self._token = bearer_token or api_key
        self._max_retries = max_retries
        self._retry_base_delay = retry_base_delay
        self._http = httpx.Client(
            base_url=self.base_url, timeout=timeout, transport=transport
        )
        self.operations = SyncOperationsApi(self)

    def call_operation(
        self,
        operation_id: str,
        *,
        path_params: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        headers: dict[str, str] | None = None,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.operations.call(
            operation_id,
            path_params=path_params,
            params=params,
            json_body=json_body,
            headers=headers,
            idempotency_key=idempotency_key,
        )

    def __enter__(self) -> SyncEdelClient:
        return self

    def __exit__(self, *args: Any) -> None:
        self.close()

    def close(self) -> None:
        self._http.close()

    def request(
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
        req_headers = _build_headers(
            self._token, upper_method, headers, idempotency_key
        )
        clean_params = {k: v for k, v in (params or {}).items() if v is not None}

        last_exc: Exception | None = None
        for attempt in range(self._max_retries + 1):
            try:
                response = self._http.request(
                    upper_method,
                    path if path.startswith("/") else f"/{path}",
                    json=json_body,
                    params=clean_params or None,
                    headers=req_headers,
                )
                payload = _safe_json(response.text)
                if response.is_success:
                    return payload

                api_err = _extract_api_error(response, payload)
                if (
                    response.status_code not in _RETRYABLE_STATUSES
                    or attempt == self._max_retries
                ):
                    raise api_err
                last_exc = api_err
            except EdelApiError:
                raise
            except httpx.HTTPError as exc:
                if attempt == self._max_retries:
                    raise
                last_exc = exc

            time.sleep(self._retry_base_delay * (2**attempt))

        assert last_exc is not None
        raise last_exc

    def get_markets(
        self, *, market_type: Literal["spot", "perps"] | None = None
    ) -> Any:
        path = f"/v2/{market_type}/markets" if market_type else "/v2/markets"
        return self.request("GET", path)

    def get_tickers(
        self, *, market_type: Literal["spot", "perps"] | None = None
    ) -> Any:
        path = f"/v2/{market_type}/tickers" if market_type else "/v2/tickers"
        return self.request("GET", path)

    def get_order_book(self, symbol: str, *, limit: int | None = None) -> Any:
        encoded = urllib.parse.quote(symbol, safe="")
        return self.request(
            "GET", f"/v2/markets/{encoded}/book", params={"limit": limit}
        )

    def get_swap_pairs(self) -> Any:
        return self.request("GET", "/v2/swaps/pairs")

    def get_swap_quote(
        self, body: dict[str, Any], *, idempotency_key: str | None = None
    ) -> Any:
        return self.request(
            "POST",
            "/v2/swaps/quotes",
            json_body=_with_default_slippage(body),
            idempotency_key=idempotency_key,
        )

    def create_swap_order(
        self, body: dict[str, Any], *, idempotency_key: str | None = None
    ) -> Any:
        """Create a swap order from a quote.

        Optional ``receiverPartyId`` is strictly the user destination wallet receiving swap output
        (omit to settle back to ``senderPartyId``). Never pass Edel Markets' RFQ settlement party
        ID; the backend determines it automatically for the active network and returns it on the
        order (read via ``get_swap_settlement_party_id(order)`` or
        ``order["allocationInstructions"]["receiver"]["owner"]``).
        """
        payload, effective_idem = _normalize_create_swap_order_body(
            body, idempotency_key=idempotency_key
        )
        return self.request(
            "POST",
            "/v2/swaps/orders",
            json_body=payload,
            idempotency_key=effective_idem,
        )

    def get_swap_order(self, order_id: str) -> Any:
        encoded = urllib.parse.quote(order_id, safe="")
        return self.request("GET", f"/v2/swaps/orders/{encoded}")

    def list_swap_orders(
        self,
        *,
        business_id: str | None = None,
        integrator_id: str | None = None,
        party_id: str | None = None,
        status: str | None = None,
        limit: int | None = None,
        history_token: str | None = None,
    ) -> Any:
        resolved_integrator = (
            business_id.strip()
            if isinstance(business_id, str) and business_id.strip()
            else (
                integrator_id.strip()
                if isinstance(integrator_id, str) and integrator_id.strip()
                else None
            )
        )
        resolved_party_id = (
            party_id.strip() if isinstance(party_id, str) and party_id.strip() else None
        )
        resolved_history_token = (
            history_token.strip()
            if isinstance(history_token, str) and history_token.strip()
            else None
        )
        headers = (
            {"X-Edel-Swap-History-Token": resolved_history_token}
            if resolved_history_token
            else None
        )
        return self.request(
            "GET",
            "/v2/swaps/orders",
            params={
                "integratorId": resolved_integrator,
                "partyId": resolved_party_id,
                "status": status,
                "limit": limit,
            },
            headers=headers,
        )

    def create_swap_history_challenge(
        self,
        party_id: str,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.request(
            "POST",
            "/v2/swaps/history/challenge",
            json_body={"partyId": party_id.strip()},
            idempotency_key=idempotency_key,
        )

    def verify_swap_history_challenge(
        self,
        party_id: str,
        public_key: str,
        signature: str,
        challenge_token: str,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        return self.request(
            "POST",
            "/v2/swaps/history/verify",
            json_body={
                "partyId": party_id.strip(),
                "publicKey": public_key.strip(),
                "signature": signature.strip(),
                "challengeToken": challenge_token.strip(),
            },
            idempotency_key=idempotency_key,
        )

    def submit_swap_order(
        self,
        swap_id: str,
        body: dict[str, Any] | None = None,
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        encoded = urllib.parse.quote(swap_id, safe="")
        return self.request(
            "POST",
            f"/v2/swaps/orders/{encoded}/submit",
            json_body=_normalize_submit_swap_order_body(body),
            idempotency_key=idempotency_key,
        )

    def get_swap_earnings(
        self,
        *,
        business_id: str | None = None,
        integrator_id: str | None = None,
        from_epoch_ms: int | None = None,
        to_epoch_ms: int | None = None,
        asset: str | None = None,
    ) -> Any:
        resolved_integrator = (
            business_id.strip()
            if isinstance(business_id, str) and business_id.strip()
            else integrator_id
        )
        return self.request(
            "GET",
            "/v2/swaps/earnings",
            params={
                "integratorId": resolved_integrator,
                "fromEpochMs": from_epoch_ms,
                "toEpochMs": to_epoch_ms,
                "asset": asset,
            },
        )

    def get_organization_swaps_settings(self, organization_id: str) -> Any:
        encoded = urllib.parse.quote(organization_id, safe="")
        return self.request("GET", f"/v2/organizations/{encoded}/swaps/settings")

    def update_organization_swaps_settings(
        self,
        organization_id: str,
        body: dict[str, Any],
        *,
        idempotency_key: str | None = None,
    ) -> Any:
        """Update partner Swaps settings for an organization.

        Only ``integratorFeeBps`` (or ``integrator_fee_bps``) and ``beneficiaryPartyId``
        (or ``beneficiary_party_id``) are required. ``allowedOrigins`` (or ``allowed_origins``)
        is optional and defaults automatically to ``["*"]`` when omitted or empty.
        """
        encoded = urllib.parse.quote(organization_id, safe="")
        return self.request(
            "PUT",
            f"/v2/organizations/{encoded}/swaps/settings",
            json_body=_normalize_organization_swaps_settings_body(body),
            idempotency_key=idempotency_key,
        )


class EdelRealtimeClient:
    """Async WebSocket client for Edel Markets realtime streams."""

    def __init__(
        self,
        url: str,
        *,
        ticket: str | None = None,
        connect_fn: Callable[..., Any] | None = None,
    ) -> None:
        self.url = url
        self.ticket = ticket
        self._connect_fn = connect_fn
        self._ws: Any = None
        self.channels = RealtimeChannelsApi(self)

    @property
    def target_url(self) -> str:
        if not self.ticket:
            return self.url
        sep = "&" if "?" in self.url else "?"
        return f"{self.url}{sep}ticket={urllib.parse.quote(self.ticket, safe='')}"

    async def connect(self) -> None:
        if self._connect_fn is not None:
            self._ws = await self._connect_fn(self.target_url)
            return
        import websockets

        self._ws = await websockets.connect(self.target_url)

    async def subscribe(
        self,
        channel: str,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        if self._ws is None:
            raise RuntimeError("Realtime WebSocket is not connected")
        await self._ws.send(
            build_subscribe_frame(channel, market_id=market_id, account_id=account_id)
        )

    async def subscribe_channel(
        self,
        channel: str,
        *,
        market_id: str | None = None,
        account_id: str | None = None,
    ) -> None:
        if channel not in ASYNCAPI_CHANNEL_SPECS:
            raise ValueError(f"Unknown AsyncAPI channel: {channel}")
        await self.subscribe(channel, market_id=market_id, account_id=account_id)

    async def ping(self) -> None:
        if self._ws is None:
            raise RuntimeError("Realtime WebSocket is not connected")
        await self._ws.send(json.dumps({"type": "ping", "ts": int(time.time() * 1000)}))

    async def receive(self) -> Any:
        if self._ws is None:
            raise RuntimeError("Realtime WebSocket is not connected")
        raw = await self._ws.recv()
        return _safe_json(raw) if isinstance(raw, str) else raw

    async def listen(self) -> AsyncIterator[Any]:
        if self._ws is None:
            raise RuntimeError("Realtime WebSocket is not connected")
        async for raw in self._ws:
            yield _safe_json(raw) if isinstance(raw, str) else raw

    async def close(self) -> None:
        if self._ws is not None:
            await self._ws.close()
            self._ws = None


def build_subscribe_frame(
    channel: str,
    *,
    market_id: str | None = None,
    account_id: str | None = None,
) -> str:
    """Build a realtime-subscribe/v1 WebSocket subscribe frame."""
    frame: dict[str, Any] = {
        "version": "realtime-subscribe/v1",
        "requestId": str(uuid.uuid4()),
        "channel": channel,
    }
    if market_id is not None:
        frame["marketId"] = market_id
    if account_id is not None:
        frame["accountId"] = account_id
    return json.dumps(frame)


def _safe_json(raw: str) -> Any:
    if not raw:
        return None
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return raw


__all__ = [
    "ASYNCAPI_CHANNELS",
    "ASYNCAPI_CHANNEL_SPECS",
    "AsyncOperationsApi",
    "DEFAULT_MAX_SLIPPAGE_BPS",
    "DEFAULT_QUOTE_TTL_SECONDS",
    "DEFAULT_SWAP_ATOM_DECIMALS",
    "DEFAULT_SWAP_DECIMALS",
    "DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS",
    "EdelApiError",
    "EdelClient",
    "EdelEndpoints",
    "EdelNetwork",
    "EdelRealtimeClient",
    "MAX_SLIPPAGE_BPS",
    "MIN_SLIPPAGE_BPS",
    "NETWORK_ENDPOINTS",
    "OPENAPI_OPERATION_SPECS",
    "OpenApiOperationSpec",
    "RealtimeChannelsApi",
    "SWAP_INTEGRATOR_WILDCARD_ORIGIN",
    "SyncEdelClient",
    "SyncOperationsApi",
    "asyncapi_channels",
    "atoms_to_decimal",
    "build_subscribe_frame",
    "decimal_to_atoms",
    "get_swap_settlement_party_id",
    "normalize_swap_integrator_allowed_origins",
    "proto_models",
    "resolve_operation_path",
    "rest_models",
    "rest_operations",
    "validate_max_slippage_bps",
]
