//! Official Rust SDK for Edel Markets (`edel-sdk`).
//!
//! Provides MainNet and TestNet routing, bearer authentication, automatic
//! `Idempotency-Key` UUID headers on mutating requests, bounded exponential
//! backoff retries, typed REST methods, a `tokio-tungstenite` realtime client,
//! and generated Protobuf schemas (`proto`) compiled from
//! `contracts/realtime-streams.proto` using `buffa`.

use futures_util::{SinkExt, StreamExt};
use reqwest::{Client, Method, StatusCode};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use serde_json::Value;
use std::time::Duration;
use thiserror::Error;
use tokio::net::TcpStream;
use tokio_tungstenite::{connect_async, tungstenite::Message, MaybeTlsStream, WebSocketStream};
use uuid::Uuid;

/// Auto-generated Protobuf realtime stream schemas compiled from
/// `contracts/realtime-streams.proto` via `buffa-build` (with zero-copy views
/// and canonical proto3 JSON).
#[allow(clippy::all)]
pub mod proto {
    include!(concat!(env!("OUT_DIR"), "/edel.perps.realtime.v1.mod.rs"));
}

/// Auto-generated OpenAPI 3.1 REST operation index and typed client bindings
/// compiled from `contracts/external-rest.openapi.json`.
#[allow(clippy::all)]
pub mod operations_gen {
    include!(concat!(env!("OUT_DIR"), "/openapi_operations.rs"));
}

/// Auto-generated AsyncAPI WebSocket channel index and typed subscribe helpers
/// compiled from `contracts/asyncapi.json`.
#[allow(clippy::all)]
pub mod channels_gen {
    include!(concat!(env!("OUT_DIR"), "/asyncapi_channels.rs"));
}

pub use channels_gen::{AsyncApiChannel, EdelRealtimeChannels, ASYNCAPI_CHANNELS};
pub use operations_gen::{
    find_openapi_operation, EdelOperationsClient, OpenApiOperation, OPENAPI_OPERATIONS,
};

#[derive(Debug, Default, Clone)]
pub struct OperationCallParams {
    pub path_params: std::collections::BTreeMap<String, String>,
    pub query: Vec<(String, String)>,
    pub body: Option<Value>,
    pub idempotency_key: Option<String>,
}

/// Percent-encodes a URL path segment or query component according to RFC 3986
/// unreserved characters (`ALPHA / DIGIT / "-" / "." / "_" / "~"`).
pub fn percent_encode_component(input: &str) -> String {
    use std::fmt::Write as _;

    let mut out = String::with_capacity(input.len());
    for &b in input.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char);
            }
            _ => {
                let _ = write!(out, "%{b:02X}");
            }
        }
    }
    out
}

fn encode_path_segment(name: &str, value: &str) -> Result<String, EdelError> {
    if value.is_empty() || value == "." || value == ".." {
        return Err(EdelError::InvalidParameter(format!(
            "invalid path parameter {name}: must not be empty or dot-segment"
        )));
    }
    Ok(percent_encode_component(value))
}

fn build_realtime_url(url: &str, ticket: Option<&str>) -> String {
    match ticket {
        Some(t) => {
            let sep = if url.contains('?') { '&' } else { '?' };
            format!("{url}{sep}ticket={}", percent_encode_component(t))
        }
        None => url.to_string(),
    }
}

pub fn resolve_operation_path(
    template: &str,
    path_params: &std::collections::BTreeMap<String, String>,
) -> Result<String, EdelError> {
    let mut out = String::with_capacity(template.len() + 16);
    let mut rest = template;
    while let Some(start) = rest.find('{') {
        out.push_str(&rest[..start]);
        let after = &rest[start + 1..];
        let Some(end) = after.find('}') else {
            return Err(EdelError::InvalidParameter(format!(
                "unclosed path template parameter in {template}"
            )));
        };
        let key = &after[..end];
        let val = path_params.get(key).ok_or_else(|| {
            EdelError::InvalidParameter(format!("missing required path parameter: {key}"))
        })?;
        out.push_str(&encode_path_segment(key, val)?);
        rest = &after[end + 1..];
    }
    out.push_str(rest);
    Ok(out)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EdelNetwork {
    Mainnet,
    Testnet,
}

impl EdelNetwork {
    pub fn rest_url(self) -> &'static str {
        match self {
            EdelNetwork::Mainnet => "https://mainnet.edel-api.xyz",
            EdelNetwork::Testnet => "https://testnet.edel-api.xyz",
        }
    }

    pub fn realtime_url(self) -> &'static str {
        match self {
            EdelNetwork::Mainnet => "wss://realtime-mainnet.edel-api.xyz/streams/v1/ws",
            EdelNetwork::Testnet => "wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
        }
    }
}

#[derive(Debug, Clone)]
pub struct EdelClientConfig {
    pub network: EdelNetwork,
    pub base_url: Option<String>,
    pub realtime_url: Option<String>,
    pub bearer_token: Option<String>,
    pub max_retries: u32,
    pub retry_base_delay: Duration,
}

impl Default for EdelClientConfig {
    fn default() -> Self {
        Self {
            network: EdelNetwork::Mainnet,
            base_url: None,
            realtime_url: None,
            bearer_token: None,
            max_retries: 3,
            retry_base_delay: Duration::from_millis(250),
        }
    }
}

pub const DEFAULT_MAX_SLIPPAGE_BPS: u32 = 100;
pub const MIN_SLIPPAGE_BPS: u32 = 1;
pub const MAX_SLIPPAGE_BPS: u32 = 5_000;
pub const DEFAULT_QUOTE_TTL_SECONDS: u64 = 20;
pub const DEFAULT_SWAP_ATOM_DECIMALS: u32 = 10;
pub const DEFAULT_SWAP_DECIMALS: u32 = DEFAULT_SWAP_ATOM_DECIMALS;
pub const SWAP_ATOMS_PER_UNIT: u64 = 10_000_000_000;
pub const SWAP_INTEGRATOR_WILDCARD_ORIGIN: &str = "*";

fn non_empty_trimmed_str(value: Option<&Value>) -> Option<String> {
    value
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
}

fn extract_allocation_receiver_party(container: &Value) -> Option<String> {
    let receiver = container.get("allocationInstructions")?.get("receiver")?;
    non_empty_trimmed_str(receiver.get("owner"))
        .or_else(|| non_empty_trimmed_str(receiver.get("id")))
}

/// Extract Edel Markets' authoritative RFQ settlement party ID from a swap order response.
///
/// Accepts either a bare swap order JSON object or an `{ "order": ... }` response envelope.
/// Integrators and headless bots never configure or pass Edel Markets' settlement party ID on
/// quote or order creation requests; always read it from the created swap order via this helper.
pub fn swap_settlement_party_id(order: &Value) -> Option<String> {
    let inner = order
        .get("order")
        .filter(|v| v.is_object())
        .unwrap_or(order);
    non_empty_trimmed_str(inner.get("settlementPartyId"))
        .or_else(|| non_empty_trimmed_str(order.get("settlementPartyId")))
        .or_else(|| extract_allocation_receiver_party(inner))
        .or_else(|| extract_allocation_receiver_party(order))
        .or_else(|| non_empty_trimmed_str(inner.get("depositAddress")))
        .or_else(|| non_empty_trimmed_str(order.get("depositAddress")))
}

/// Normalize partner Swaps `allowedOrigins`.
///
/// Returns `vec!["*"]` when omitted, empty, or containing `"*"`; otherwise returns
/// trimmed, deduplicated origin strings preserving order.
pub fn normalize_swap_integrator_allowed_origins(origins: Option<&[String]>) -> Vec<String> {
    let Some(items) = origins else {
        return vec![SWAP_INTEGRATOR_WILDCARD_ORIGIN.to_string()];
    };
    let mut seen = std::collections::HashSet::new();
    let mut normalized = Vec::new();
    for raw in items {
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            continue;
        }
        if trimmed == SWAP_INTEGRATOR_WILDCARD_ORIGIN {
            return vec![SWAP_INTEGRATOR_WILDCARD_ORIGIN.to_string()];
        }
        if seen.insert(trimmed.to_string()) {
            normalized.push(trimmed.to_string());
        }
    }
    if normalized.is_empty() {
        vec![SWAP_INTEGRATOR_WILDCARD_ORIGIN.to_string()]
    } else {
        normalized
    }
}

/// Convert a decimal amount string (e.g. `"100"` or `"0.25"`) into integer atom
/// units (`10^decimals`, default `10^10`) without floating-point loss.
pub fn decimal_to_atoms(amount: &str, decimals: u32) -> Result<String, EdelError> {
    let trimmed = amount.trim();
    if trimmed.is_empty() {
        return Err(EdelError::InvalidParameter(format!(
            "Invalid decimal swap amount: {amount}"
        )));
    }
    let mut parts = trimmed.split('.');
    let whole = parts.next().unwrap_or("");
    let frac = parts.next().unwrap_or("");
    if parts.next().is_some()
        || whole.is_empty()
        || !whole.bytes().all(|b| b.is_ascii_digit())
        || !frac.bytes().all(|b| b.is_ascii_digit())
        || (trimmed.contains('.') && frac.is_empty())
    {
        return Err(EdelError::InvalidParameter(format!(
            "Invalid decimal swap amount: {amount}"
        )));
    }
    let dec = decimals as usize;
    let mut padded_frac = String::with_capacity(dec);
    if dec > 0 {
        let take = frac.len().min(dec);
        padded_frac.push_str(&frac[..take]);
        for _ in take..dec {
            padded_frac.push('0');
        }
    }
    let combined = format!("{whole}{padded_frac}");
    let stripped = combined.trim_start_matches('0');
    Ok(if stripped.is_empty() {
        "0".to_string()
    } else {
        stripped.to_string()
    })
}

/// Convert a base integer atom string (`10^decimals`, default `10^10`) into a
/// trimmed human-readable decimal string.
pub fn atoms_to_decimal(atoms: &str, decimals: u32) -> String {
    let trimmed = atoms.trim();
    if trimmed.is_empty() || !trimmed.bytes().all(|b| b.is_ascii_digit()) || decimals == 0 {
        return trimmed.to_string();
    }
    let dec = decimals as usize;
    let padded = if trimmed.len() <= dec {
        format!("{}{}", "0".repeat(dec + 1 - trimmed.len()), trimmed)
    } else {
        trimmed.to_string()
    };
    let split_idx = padded.len() - dec;
    let whole = &padded[..split_idx];
    let frac = padded[split_idx..].trim_end_matches('0');
    if frac.is_empty() {
        whole.to_string()
    } else {
        format!("{whole}.{frac}")
    }
}

pub fn validate_max_slippage_bps(bps: Option<u32>) -> Result<u32, EdelError> {
    let effective = bps.unwrap_or(DEFAULT_MAX_SLIPPAGE_BPS);
    if !(MIN_SLIPPAGE_BPS..=MAX_SLIPPAGE_BPS).contains(&effective) {
        return Err(EdelError::InvalidParameter(format!(
            "maxSlippageBps must be between {MIN_SLIPPAGE_BPS} and {MAX_SLIPPAGE_BPS} (got {effective})"
        )));
    }
    Ok(effective)
}

#[derive(Debug, Error)]
pub enum EdelError {
    #[error("HTTP transport error: {0}")]
    Transport(#[from] reqwest::Error),

    #[error("API error ({status}) [{code}]: {message}")]
    Api {
        status: u16,
        code: String,
        message: String,
        body: Option<Value>,
    },

    #[error("Failed to decode response JSON: {0}")]
    Decode(#[from] serde_json::Error),

    #[error("WebSocket error: {0}")]
    WebSocket(#[from] tokio_tungstenite::tungstenite::Error),

    #[error("Invalid parameter: {0}")]
    InvalidParameter(String),
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwapQuoteRequest {
    pub from_asset: String,
    pub to_asset: String,
    /// Human-readable input amount (converted to 1e10 `amountAtoms` when `amount_atoms` is omitted).
    #[serde(default, skip_serializing)]
    pub from_amount: String,
    /// Optional explicit input amount in base atomic units (1e10 scale).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub amount_atoms: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub slippage_bps: Option<u32>,
    /// Business / integrator identifier for fee attribution; serialized as `integratorId` on the wire.
    #[serde(default, skip_serializing)]
    pub business_id: Option<String>,
    /// Backwards-compatible alias for `business_id`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub integrator_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub integrator_fee_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub recipient_address: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwapQuote {
    pub quote_id: String,
    pub from_asset: String,
    pub to_asset: String,
    pub from_amount: String,
    pub to_amount: String,
    pub rate: String,
    pub min_received: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub min_amount_out_atoms: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    pub price_impact_bps: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub estimated_seconds: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub quoted_at_epoch_ms: Option<u64>,
    pub expires_at_epoch_ms: u64,
    pub ttl_seconds: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateSwapOrderRequest {
    pub quote_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub idempotency_key: Option<String>,
    #[serde(default)]
    pub sender_party_id: String,
    /// Backwards-compatible alias for `sender_party_id`; never serialized on the wire.
    #[serde(default, skip_serializing)]
    pub recipient_address: String,
    /// Optional Canton Party ID of the user destination wallet to receive swap output.
    /// Omit (or leave identical to `sender_party_id`) to settle swap output back to the sender.
    /// Never pass Edel Markets' RFQ settlement party ID here; the backend determines Edel's
    /// settlement party automatically for the active network and returns it on the created order
    /// (read via [`swap_settlement_party_id`]).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub receiver_party_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub min_amount_out_atoms: Option<String>,
    /// Business / integrator identifier for fee attribution; serialized as `integratorId` on the wire.
    #[serde(default, skip_serializing)]
    pub business_id: Option<String>,
    /// Backwards-compatible alias for `business_id`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub integrator_id: Option<String>,
    /// Deprecated: unused by the strict v2 swaps API; never serialized on the wire.
    #[serde(default, skip_serializing)]
    pub refund_address: Option<String>,
    /// Deprecated: unused by the strict v2 swaps API; never serialized on the wire.
    #[serde(default, skip_serializing)]
    pub client_order_id: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubmitSwapOrderRequest {
    pub user_allocation_contract_ids: Vec<String>,
    pub user_allocation_expires_at_epoch_ms: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub min_amount_out_atoms: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwapEarningsQuery {
    pub business_id: Option<String>,
    pub integrator_id: Option<String>,
    pub from_epoch_ms: Option<u64>,
    pub to_epoch_ms: Option<u64>,
    pub asset: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateSwapHistoryChallengeRequest {
    pub party_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct CreateSwapHistoryChallengeResponse {
    pub challenge_token: String,
    pub message: String,
    pub expires_at_epoch_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VerifySwapHistoryRequest {
    pub party_id: String,
    pub public_key: String,
    pub signature: String,
    pub challenge_token: String,
}

pub type VerifySwapHistoryChallengeRequest = VerifySwapHistoryRequest;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct VerifySwapHistoryResponse {
    pub token: String,
    pub party_id: String,
    pub expires_at_epoch_ms: u64,
}

pub type VerifySwapHistoryChallengeResponse = VerifySwapHistoryResponse;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ListSwapOrdersQuery {
    pub business_id: Option<String>,
    pub integrator_id: Option<String>,
    pub party_id: Option<String>,
    pub status: Option<String>,
    pub limit: Option<u32>,
    #[serde(skip_serializing)]
    pub history_token: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOrganizationSwapsSettingsRequest {
    /// Partner integrator fee markup in basis points.
    pub integrator_fee_bps: u16,
    /// Canton Party ID receiving partner fee payouts/withdrawals, or `None` to clear.
    pub beneficiary_party_id: Option<String>,
    /// Optional allowed browser origins. Omit or leave empty to default automatically to `["*"]`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub allowed_origins: Option<Vec<String>>,
    /// Optional partner or business integrator identifier override.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub integrator_id: Option<String>,
}

pub struct EdelClient {
    http: Client,
    base_url: String,
    realtime_url: String,
    bearer_token: Option<String>,
    max_retries: u32,
    retry_base_delay: Duration,
}

impl EdelClient {
    pub fn new(config: EdelClientConfig) -> Self {
        let base_url = config
            .base_url
            .unwrap_or_else(|| config.network.rest_url().to_string())
            .trim_end_matches('/')
            .to_string();
        let realtime_url = config
            .realtime_url
            .unwrap_or_else(|| config.network.realtime_url().to_string());

        Self {
            http: Client::new(),
            base_url,
            realtime_url,
            bearer_token: config.bearer_token,
            max_retries: config.max_retries,
            retry_base_delay: config.retry_base_delay,
        }
    }

    pub fn base_url(&self) -> &str {
        &self.base_url
    }

    pub fn realtime_url(&self) -> &str {
        &self.realtime_url
    }

    pub async fn request<B, R>(
        &self,
        method: Method,
        path: &str,
        body: Option<&B>,
        idempotency_key: Option<String>,
    ) -> Result<R, EdelError>
    where
        B: Serialize + ?Sized,
        R: DeserializeOwned,
    {
        self.request_with_headers(method, path, body, None, idempotency_key)
            .await
    }

    pub async fn request_with_headers<B, R>(
        &self,
        method: Method,
        path: &str,
        body: Option<&B>,
        extra_headers: Option<&[(&str, &str)]>,
        idempotency_key: Option<String>,
    ) -> Result<R, EdelError>
    where
        B: Serialize + ?Sized,
        R: DeserializeOwned,
    {
        let normalized_path = if path.starts_with('/') {
            path.to_string()
        } else {
            format!("/{path}")
        };
        let url = format!("{}{}", self.base_url, normalized_path);
        let key = if is_mutating(&method) {
            Some(idempotency_key.unwrap_or_else(|| Uuid::new_v4().to_string()))
        } else {
            None
        };

        for attempt in 0..=self.max_retries {
            let mut req = self
                .http
                .request(method.clone(), &url)
                .header("Accept", "application/json");

            if let Some(headers) = extra_headers {
                for (name, value) in headers {
                    req = req.header(*name, *value);
                }
            }
            if let Some(ref token) = self.bearer_token {
                req = req.bearer_auth(token);
            }
            if let Some(ref idem) = key {
                req = req.header("Idempotency-Key", idem);
            }
            if let Some(payload) = body {
                req = req.json(payload);
            }

            match req.send().await {
                Ok(resp) => {
                    let status = resp.status();
                    let text = resp.text().await?;
                    if status.is_success() {
                        let parsed = serde_json::from_str::<R>(&text)?;
                        return Ok(parsed);
                    }

                    let parsed_body = serde_json::from_str::<Value>(&text).ok();
                    let code = parsed_body
                        .as_ref()
                        .and_then(|v| v.get("code"))
                        .and_then(|v| v.as_str())
                        .map(String::from)
                        .unwrap_or_else(|| format!("http_{}", status.as_u16()));
                    let message = parsed_body
                        .as_ref()
                        .and_then(|v| v.get("message"))
                        .and_then(|v| v.as_str())
                        .map(String::from)
                        .unwrap_or_else(|| {
                            status.canonical_reason().unwrap_or("API error").to_string()
                        });

                    if !is_retryable(status) || attempt == self.max_retries {
                        return Err(EdelError::Api {
                            status: status.as_u16(),
                            code,
                            message,
                            body: parsed_body,
                        });
                    }
                }
                Err(err) => {
                    if attempt == self.max_retries {
                        return Err(EdelError::Transport(err));
                    }
                }
            }

            let backoff = self.retry_base_delay.saturating_mul(1u32 << attempt);
            tokio::time::sleep(backoff).await;
        }

        unreachable!("retry loop always returns on final attempt")
    }

    pub async fn get_markets(&self) -> Result<Value, EdelError> {
        self.request::<(), Value>(Method::GET, "/v2/markets", None, None)
            .await
    }

    pub async fn get_tickers(&self) -> Result<Value, EdelError> {
        self.request::<(), Value>(Method::GET, "/v2/tickers", None, None)
            .await
    }

    pub async fn get_order_book(&self, symbol: &str) -> Result<Value, EdelError> {
        let encoded = encode_path_segment("symbol", symbol)?;
        self.request::<(), Value>(
            Method::GET,
            &format!("/v2/markets/{encoded}/book"),
            None,
            None,
        )
        .await
    }

    pub async fn get_swap_pairs(&self) -> Result<Value, EdelError> {
        self.request::<(), Value>(Method::GET, "/v2/swaps/pairs", None, None)
            .await
    }

    pub async fn get_swap_quote(
        &self,
        req: &SwapQuoteRequest,
        idempotency_key: Option<String>,
    ) -> Result<Value, EdelError> {
        let mut normalized = req.clone();
        let bps = validate_max_slippage_bps(req.max_slippage_bps.or(req.slippage_bps))?;
        normalized.max_slippage_bps = Some(bps);
        normalized.amount_atoms = match req
            .amount_atoms
            .as_deref()
            .map(str::trim)
            .filter(|value| !value.is_empty())
        {
            Some(explicit) => Some(explicit.to_string()),
            None if !req.from_amount.trim().is_empty() => Some(decimal_to_atoms(
                &req.from_amount,
                DEFAULT_SWAP_ATOM_DECIMALS,
            )?),
            None => None,
        };
        normalized.integrator_id = req
            .business_id
            .as_deref()
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty())
            .or_else(|| {
                req.integrator_id
                    .as_deref()
                    .map(|value| value.trim().to_string())
                    .filter(|value| !value.is_empty())
            });
        normalized.business_id = None;
        self.request(
            Method::POST,
            "/v2/swaps/quotes",
            Some(&normalized),
            idempotency_key,
        )
        .await
    }

    pub async fn create_swap_order(
        &self,
        req: &CreateSwapOrderRequest,
        idempotency_key: Option<String>,
    ) -> Result<Value, EdelError> {
        let bps = validate_max_slippage_bps(req.max_slippage_bps)?;
        let effective_idem = idempotency_key
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty())
            .or_else(|| {
                req.idempotency_key
                    .as_deref()
                    .map(|value| value.trim().to_string())
                    .filter(|value| !value.is_empty())
            })
            .unwrap_or_else(|| format!("idem_{}", Uuid::new_v4()));
        let sender_party_id = if !req.sender_party_id.trim().is_empty() {
            req.sender_party_id.trim().to_string()
        } else {
            req.recipient_address.trim().to_string()
        };
        let receiver_party_id = req
            .receiver_party_id
            .as_deref()
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty() && value != &sender_party_id);
        let min_amount_out_atoms = req
            .min_amount_out_atoms
            .as_deref()
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty());
        let integrator_id = req
            .business_id
            .as_deref()
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty())
            .or_else(|| {
                req.integrator_id
                    .as_deref()
                    .map(|value| value.trim().to_string())
                    .filter(|value| !value.is_empty())
            });

        let normalized = CreateSwapOrderRequest {
            quote_id: req.quote_id.clone(),
            idempotency_key: Some(effective_idem.clone()),
            sender_party_id,
            recipient_address: String::new(),
            receiver_party_id,
            max_slippage_bps: Some(bps),
            min_amount_out_atoms,
            business_id: None,
            integrator_id,
            refund_address: None,
            client_order_id: None,
        };
        self.request(
            Method::POST,
            "/v2/swaps/orders",
            Some(&normalized),
            Some(effective_idem),
        )
        .await
    }

    pub async fn get_swap_order(&self, order_id: &str) -> Result<Value, EdelError> {
        let encoded = encode_path_segment("order_id", order_id)?;
        self.request::<(), Value>(
            Method::GET,
            &format!("/v2/swaps/orders/{encoded}"),
            None,
            None,
        )
        .await
    }

    pub async fn list_swap_orders(
        &self,
        query: Option<&ListSwapOrdersQuery>,
    ) -> Result<Value, EdelError> {
        let mut path = "/v2/swaps/orders".to_string();
        let mut history_token: Option<&str> = None;
        if let Some(q) = query {
            let mut params: Vec<String> = Vec::new();
            let resolved_integrator_id = q
                .business_id
                .as_deref()
                .map(str::trim)
                .filter(|value| !value.is_empty())
                .or_else(|| {
                    q.integrator_id
                        .as_deref()
                        .map(str::trim)
                        .filter(|value| !value.is_empty())
                });
            if let Some(id) = resolved_integrator_id {
                params.push(format!("integratorId={}", percent_encode_component(id)));
            }
            if let Some(party_id) = q
                .party_id
                .as_deref()
                .map(str::trim)
                .filter(|value| !value.is_empty())
            {
                params.push(format!("partyId={}", percent_encode_component(party_id)));
            }
            if let Some(status) = q
                .status
                .as_deref()
                .map(str::trim)
                .filter(|value| !value.is_empty())
            {
                params.push(format!("status={}", percent_encode_component(status)));
            }
            if let Some(limit) = q.limit {
                params.push(format!("limit={limit}"));
            }
            if !params.is_empty() {
                path.push('?');
                path.push_str(&params.join("&"));
            }
            history_token = q
                .history_token
                .as_deref()
                .map(str::trim)
                .filter(|value| !value.is_empty());
        }
        if let Some(token) = history_token {
            let headers = [("X-Edel-Swap-History-Token", token)];
            self.request_with_headers::<(), Value>(Method::GET, &path, None, Some(&headers), None)
                .await
        } else {
            self.request::<(), Value>(Method::GET, &path, None, None)
                .await
        }
    }

    pub async fn create_swap_history_challenge(
        &self,
        party_id: &str,
    ) -> Result<CreateSwapHistoryChallengeResponse, EdelError> {
        let payload = CreateSwapHistoryChallengeRequest {
            party_id: party_id.trim().to_string(),
        };
        self.request(
            Method::POST,
            "/v2/swaps/history/challenge",
            Some(&payload),
            None,
        )
        .await
    }

    pub async fn verify_swap_history_challenge(
        &self,
        req: &VerifySwapHistoryRequest,
    ) -> Result<VerifySwapHistoryResponse, EdelError> {
        let payload = VerifySwapHistoryRequest {
            party_id: req.party_id.trim().to_string(),
            public_key: req.public_key.trim().to_string(),
            signature: req.signature.trim().to_string(),
            challenge_token: req.challenge_token.trim().to_string(),
        };
        self.request(
            Method::POST,
            "/v2/swaps/history/verify",
            Some(&payload),
            None,
        )
        .await
    }

    pub async fn submit_swap_order(
        &self,
        swap_id: &str,
        req: &SubmitSwapOrderRequest,
        idempotency_key: Option<String>,
    ) -> Result<Value, EdelError> {
        let encoded = encode_path_segment("swap_id", swap_id)?;
        let max_slippage_bps = match req.max_slippage_bps {
            Some(bps) => Some(validate_max_slippage_bps(Some(bps))?),
            None => None,
        };
        let normalized = SubmitSwapOrderRequest {
            user_allocation_contract_ids: req
                .user_allocation_contract_ids
                .iter()
                .map(|id| id.trim().to_string())
                .filter(|id| !id.is_empty())
                .collect(),
            user_allocation_expires_at_epoch_ms: req.user_allocation_expires_at_epoch_ms,
            max_slippage_bps,
            min_amount_out_atoms: req
                .min_amount_out_atoms
                .as_deref()
                .map(|value| value.trim().to_string())
                .filter(|value| !value.is_empty()),
        };
        self.request(
            Method::POST,
            &format!("/v2/swaps/orders/{encoded}/submit"),
            Some(&normalized),
            idempotency_key,
        )
        .await
    }

    pub async fn get_swap_earnings(
        &self,
        query: Option<&SwapEarningsQuery>,
    ) -> Result<Value, EdelError> {
        let mut path = "/v2/swaps/earnings".to_string();
        if let Some(q) = query {
            let mut params: Vec<String> = Vec::new();
            let resolved_integrator_id = q
                .business_id
                .as_deref()
                .map(str::trim)
                .filter(|value| !value.is_empty())
                .or(q.integrator_id.as_deref());
            if let Some(id) = resolved_integrator_id {
                params.push(format!("integratorId={}", percent_encode_component(id)));
            }
            if let Some(from) = q.from_epoch_ms {
                params.push(format!("fromEpochMs={from}"));
            }
            if let Some(to) = q.to_epoch_ms {
                params.push(format!("toEpochMs={to}"));
            }
            if let Some(ref asset) = q.asset {
                params.push(format!("asset={}", percent_encode_component(asset)));
            }
            if !params.is_empty() {
                path.push('?');
                path.push_str(&params.join("&"));
            }
        }
        self.request::<(), Value>(Method::GET, &path, None, None)
            .await
    }

    pub async fn get_organization_swaps_settings(
        &self,
        organization_id: &str,
    ) -> Result<Value, EdelError> {
        let encoded = encode_path_segment("organization_id", organization_id)?;
        self.request::<(), Value>(
            Method::GET,
            &format!("/v2/organizations/{encoded}/swaps/settings"),
            None,
            None,
        )
        .await
    }

    pub async fn update_organization_swaps_settings(
        &self,
        organization_id: &str,
        req: &UpdateOrganizationSwapsSettingsRequest,
    ) -> Result<Value, EdelError> {
        let encoded = encode_path_segment("organization_id", organization_id)?;
        let beneficiary_party_id = req
            .beneficiary_party_id
            .as_deref()
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(str::to_string);
        let allowed_origins =
            normalize_swap_integrator_allowed_origins(req.allowed_origins.as_deref());
        let integrator_id = req
            .integrator_id
            .as_deref()
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(str::to_string);
        let normalized = UpdateOrganizationSwapsSettingsRequest {
            integrator_fee_bps: req.integrator_fee_bps,
            beneficiary_party_id,
            allowed_origins: Some(allowed_origins),
            integrator_id,
        };
        self.request(
            Method::PUT,
            &format!("/v2/organizations/{encoded}/swaps/settings"),
            Some(&normalized),
            None,
        )
        .await
    }

    pub fn operations(&self) -> EdelOperationsClient<'_> {
        EdelOperationsClient::new(self)
    }

    pub async fn call_operation(
        &self,
        operation_id: &str,
        params: OperationCallParams,
    ) -> Result<Value, EdelError> {
        let op = find_openapi_operation(operation_id).ok_or_else(|| {
            EdelError::InvalidParameter(format!("unknown operationId: {operation_id}"))
        })?;
        let mut path = resolve_operation_path(op.path, &params.path_params)?;
        if !params.query.is_empty() {
            let query_str = params
                .query
                .iter()
                .map(|(k, v)| {
                    format!(
                        "{}={}",
                        percent_encode_component(k),
                        percent_encode_component(v)
                    )
                })
                .collect::<Vec<_>>()
                .join("&");
            path.push('?');
            path.push_str(&query_str);
        }
        let method = Method::from_bytes(op.method.as_bytes()).map_err(|e| {
            EdelError::InvalidParameter(format!("invalid HTTP method {}: {e}", op.method))
        })?;
        self.request(method, &path, params.body.as_ref(), params.idempotency_key)
            .await
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RealtimeSubscribeFrame {
    pub version: &'static str,
    pub request_id: String,
    pub channel: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub market_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub account_id: Option<String>,
}

impl RealtimeSubscribeFrame {
    pub fn new(
        channel: impl Into<String>,
        market_id: Option<String>,
        account_id: Option<String>,
    ) -> Self {
        Self {
            version: "realtime-subscribe/v1",
            request_id: Uuid::new_v4().to_string(),
            channel: channel.into(),
            market_id,
            account_id,
        }
    }
}

pub struct EdelRealtimeClient {
    ws: WebSocketStream<MaybeTlsStream<TcpStream>>,
}

impl EdelRealtimeClient {
    pub async fn connect(url: &str, ticket: Option<&str>) -> Result<Self, EdelError> {
        let target = build_realtime_url(url, ticket);
        let (ws, _) = connect_async(&target).await?;
        Ok(Self { ws })
    }

    pub async fn subscribe(&mut self, frame: &RealtimeSubscribeFrame) -> Result<(), EdelError> {
        let payload = serde_json::to_string(frame)?;
        self.ws.send(Message::Text(payload.into())).await?;
        Ok(())
    }

    pub async fn subscribe_channel(
        &mut self,
        channel: AsyncApiChannel,
        market_id: Option<&str>,
        account_id: Option<&str>,
    ) -> Result<(), EdelError> {
        let frame = RealtimeSubscribeFrame::new(
            channel.as_str(),
            market_id.map(str::to_string),
            account_id.map(str::to_string),
        );
        self.subscribe(&frame).await
    }

    pub fn channels(&mut self) -> EdelRealtimeChannels<'_> {
        EdelRealtimeChannels::new(self)
    }

    pub async fn next_json_frame(&mut self) -> Option<Result<Value, EdelError>> {
        while let Some(msg) = self.ws.next().await {
            match msg {
                Ok(Message::Text(txt)) => {
                    return Some(serde_json::from_str::<Value>(&txt).map_err(EdelError::from));
                }
                Ok(Message::Close(_)) => return None,
                Ok(_) => continue,
                Err(e) => return Some(Err(EdelError::from(e))),
            }
        }
        None
    }

    pub async fn close(mut self) -> Result<(), EdelError> {
        self.ws.close(None).await?;
        Ok(())
    }
}

fn is_mutating(method: &Method) -> bool {
    matches!(
        *method,
        Method::POST | Method::PUT | Method::PATCH | Method::DELETE
    )
}

fn is_retryable(status: StatusCode) -> bool {
    matches!(status.as_u16(), 408 | 429 | 500 | 502 | 503 | 504)
}

#[cfg(test)]
mod tests {
    use super::*;
    use buffa::{Message as BuffaMessage, MessageView as BuffaMessageView};
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    use tokio::net::TcpListener;

    #[test]
    fn network_endpoints_are_mainnet_and_testnet_only() {
        assert_eq!(
            EdelNetwork::Mainnet.rest_url(),
            "https://mainnet.edel-api.xyz"
        );
        assert_eq!(
            EdelNetwork::Testnet.rest_url(),
            "https://testnet.edel-api.xyz"
        );
        assert_eq!(
            EdelNetwork::Mainnet.realtime_url(),
            "wss://realtime-mainnet.edel-api.xyz/streams/v1/ws"
        );
    }

    #[test]
    fn buffa_binary_zero_copy_view_and_canonical_json_round_trip() {
        let book = proto::RealtimeMarketBookPayload {
            market_id: "CC-USDCx".to_string(),
            snapshot_sequence: 42,
            bids: vec![
                proto::realtime_market_book_payload::RealtimeMarketBookPayloadBidsItem {
                    price_atoms: "420000".to_string(),
                    price: "0.42".to_string(),
                    size_atoms: "100000000".to_string(),
                    size: "100.0".to_string(),
                    ..Default::default()
                },
            ],
            asks: vec![
                proto::realtime_market_book_payload::RealtimeMarketBookPayloadAsksItem {
                    price_atoms: "430000".to_string(),
                    price: "0.43".to_string(),
                    size_atoms: "50000000".to_string(),
                    size: "50.0".to_string(),
                    ..Default::default()
                },
            ],
            ..Default::default()
        };

        let server_msg = proto::RealtimeStreamServerMessage {
            message: Some(
                proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                    proto::RealtimeStreamDataMessage {
                        version: "realtime-contract/v1".to_string(),
                        message_id: "msg-rust-1".to_string(),
                        r#type: "data".to_string(),
                        channel: "market.book".to_string(),
                        sequence: 42,
                        occurred_at_epoch_ms: 1733350000000,
                        visibility: "public".to_string(),
                        market_id: Some("CC-USDCx".to_string()),
                        account_id: None,
                        environment: Some("mainnet".to_string()),
                        checkpoint: Default::default(),
                        payload: Some(
                            proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketBook(
                                Box::new(book),
                            ),
                        ),
                        ..Default::default()
                    },
                )),
            ),
            ..Default::default()
        };

        let encoded = server_msg.encode_to_vec();
        assert!(encoded.len() > 20);

        // 1. Owned decode parity
        let decoded = proto::RealtimeStreamServerMessage::decode_from_slice(&encoded)
            .expect("buffa owned decode must succeed");
        assert_eq!(decoded, server_msg);

        // 2. Zero-copy view decode (borrows strings directly from wire buffer)
        let view = proto::RealtimeStreamServerMessageView::decode_view(&encoded)
            .expect("buffa zero-copy view decode must succeed");
        match view.message {
            Some(proto::realtime_stream_server_message::MessageView::Data(ref data_view)) => {
                assert_eq!(data_view.sequence, 42);
                assert_eq!(data_view.market_id, Some("CC-USDCx"));
                match data_view.payload {
                    Some(proto::realtime_stream_data_message::PayloadView::MarketBook(
                        ref book_view,
                    )) => {
                        assert_eq!(book_view.market_id, "CC-USDCx");
                        assert_eq!(book_view.bids.len(), 1);
                        assert_eq!(book_view.bids[0].price, "0.42");
                    }
                    _ => panic!("expected MarketBook view payload"),
                }
            }
            _ => panic!("expected Data message view"),
        }

        // 3. Canonical proto3 JSON round-trip (camelCase keys, stringified uint64)
        let json = serde_json::to_string(&server_msg).expect("canonical proto3 JSON serialize");
        assert!(json.contains("\"marketBook\""));
        assert!(json.contains("\"snapshotSequence\":\"42\""));
        let from_json: proto::RealtimeStreamServerMessage =
            serde_json::from_str(&json).expect("canonical proto3 JSON deserialize");
        assert_eq!(from_json, server_msg);
    }

    #[tokio::test]
    async fn rest_client_injects_auth_idempotency_and_retries_503() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut idem_keys = Vec::new();
            for attempt in 0..2 {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = vec![0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                assert!(
                    req.contains("authorization: Bearer rust_secret")
                        || req.contains("Authorization: Bearer rust_secret")
                );
                for line in req.lines() {
                    if line.to_ascii_lowercase().starts_with("idempotency-key:") {
                        idem_keys.push(line.split(':').nth(1).unwrap().trim().to_string());
                    }
                }
                let (status_line, body) = if attempt == 0 {
                    (
                        "HTTP/1.1 503 Service Unavailable",
                        r#"{"code":"unavailable","message":"try again"}"#,
                    )
                } else {
                    (
                        "HTTP/1.1 200 OK",
                        r#"{"orderId":"ord_rs_1","status":"quoted"}"#,
                    )
                };
                let response = format!(
                    "{status_line}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                socket.write_all(response.as_bytes()).await.unwrap();
            }
            idem_keys
        });

        let client = EdelClient::new(EdelClientConfig {
            network: EdelNetwork::Testnet,
            base_url: Some(format!("http://{addr}")),
            bearer_token: Some("rust_secret".to_string()),
            max_retries: 2,
            retry_base_delay: Duration::from_millis(5),
            ..Default::default()
        });

        let order = client
            .create_swap_order(
                &CreateSwapOrderRequest {
                    quote_id: "q_1".to_string(),
                    recipient_address: "canton::alice".to_string(),
                    ..Default::default()
                },
                None,
            )
            .await
            .expect("retry should succeed");

        assert_eq!(order["orderId"], "ord_rs_1");
        let keys = server.await.unwrap();
        assert_eq!(keys.len(), 2);
        assert_eq!(keys[0], keys[1]);
    }

    #[tokio::test]
    async fn hardened_swap_slippage_submit_and_earnings() {
        assert_eq!(DEFAULT_MAX_SLIPPAGE_BPS, 100);
        assert_eq!(DEFAULT_QUOTE_TTL_SECONDS, 20);
        assert_eq!(validate_max_slippage_bps(None).unwrap(), 100);
        assert_eq!(validate_max_slippage_bps(Some(1)).unwrap(), 1);
        assert_eq!(validate_max_slippage_bps(Some(5000)).unwrap(), 5000);
        assert!(validate_max_slippage_bps(Some(0)).is_err());
        assert!(validate_max_slippage_bps(Some(5001)).is_err());

        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut seen_requests = Vec::new();
            for _ in 0..3 {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = vec![0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                seen_requests.push(req.clone());

                let body = if req.starts_with("POST /v2/swaps/quotes ") {
                    assert!(req.contains("\"maxSlippageBps\":100"));
                    r#"{"quoteId":"q_rs_1","minAmountOutAtoms":"41382000","maxSlippageBps":100,"priceImpactBps":14,"estimatedSeconds":8,"ttlSeconds":20}"#
                } else if req.starts_with("POST /v2/swaps/orders/swap_rs_1/submit ") {
                    r#"{"swapId":"swap_rs_1","status":"locked","txHash":"0xrshash"}"#
                } else if req
                    .starts_with("GET /v2/swaps/earnings?integratorId=supernova&asset=USDCx ")
                {
                    r#"{"integratorId":"supernova","swapCount":12}"#
                } else {
                    panic!("unexpected request: {req}");
                };

                let response = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                socket.write_all(response.as_bytes()).await.unwrap();
            }
            seen_requests
        });

        let client = EdelClient::new(EdelClientConfig {
            network: EdelNetwork::Mainnet,
            base_url: Some(format!("http://{addr}")),
            ..Default::default()
        });

        let quote = client
            .get_swap_quote(
                &SwapQuoteRequest {
                    from_asset: "CC".to_string(),
                    to_asset: "USDCx".to_string(),
                    from_amount: "100".to_string(),
                    ..Default::default()
                },
                None,
            )
            .await
            .unwrap();
        assert_eq!(quote["maxSlippageBps"], 100);
        assert_eq!(quote["minAmountOutAtoms"], "41382000");
        assert_eq!(quote["estimatedSeconds"], 8);
        assert_eq!(quote["ttlSeconds"], 20);

        let submitted = client
            .submit_swap_order(
                "swap_rs_1",
                &SubmitSwapOrderRequest {
                    user_allocation_contract_ids: vec!["cid_rs_1".to_string()],
                    user_allocation_expires_at_epoch_ms: 1_760_000_000_000,
                    ..Default::default()
                },
                None,
            )
            .await
            .unwrap();
        assert_eq!(submitted["status"], "locked");

        let earnings = client
            .get_swap_earnings(Some(&SwapEarningsQuery {
                integrator_id: Some("supernova".to_string()),
                asset: Some("USDCx".to_string()),
                ..Default::default()
            }))
            .await
            .unwrap();
        assert_eq!(earnings["swapCount"], 12);

        let seen = server.await.unwrap();
        assert_eq!(seen.len(), 3);
    }

    #[test]
    fn percent_encoding_and_path_segment_validation_prevent_injection() {
        assert_eq!(
            percent_encode_component("../admin?x=1&y=2#frag%20"),
            "..%2Fadmin%3Fx%3D1%26y%3D2%23frag%2520"
        );
        assert!(encode_path_segment("order_id", ".").is_err());
        assert!(encode_path_segment("order_id", "..").is_err());
        assert!(encode_path_segment("order_id", "").is_err());
        assert_eq!(
            encode_path_segment("order_id", "../secret").unwrap(),
            "..%2Fsecret"
        );

        let mut dot_params = std::collections::BTreeMap::new();
        dot_params.insert("id".to_string(), "..".to_string());
        assert!(resolve_operation_path("/v2/orders/{id}", &dot_params).is_err());

        let ws_url = build_realtime_url(
            "wss://realtime-mainnet.edel-api.xyz/streams/v1/ws",
            Some("tok&role=admin#frag?x=1%20"),
        );
        assert_eq!(
            ws_url,
            "wss://realtime-mainnet.edel-api.xyz/streams/v1/ws?ticket=tok%26role%3Dadmin%23frag%3Fx%3D1%2520"
        );
    }

    #[tokio::test]
    async fn rest_endpoints_percent_encode_path_and_query_parameters() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut request_lines = Vec::new();
            for _ in 0..5 {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = vec![0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                let first_line = req.lines().next().unwrap_or("").to_string();
                request_lines.push(first_line);

                let body = r#"{"ok":true}"#;
                let response = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                socket.write_all(response.as_bytes()).await.unwrap();
            }
            request_lines
        });

        let client = EdelClient::new(EdelClientConfig {
            network: EdelNetwork::Testnet,
            base_url: Some(format!("http://{addr}")),
            max_retries: 0,
            ..Default::default()
        });

        // Dot segments are rejected before sending any HTTP request
        assert!(client.get_swap_order("..").await.is_err());
        assert!(client.get_order_book(".").await.is_err());
        assert!(client
            .submit_swap_order("..", &SubmitSwapOrderRequest::default(), None)
            .await
            .is_err());

        client
            .get_order_book("CC/USDCx?depth=1#x")
            .await
            .expect("encoded order book request");
        client
            .get_swap_order("../admin?force=1#frag")
            .await
            .expect("encoded swap order request");
        client
            .submit_swap_order("../evil%2F1", &SubmitSwapOrderRequest::default(), None)
            .await
            .expect("encoded submit swap order request");
        client
            .get_swap_earnings(Some(&SwapEarningsQuery {
                integrator_id: Some("a&b=c#d".to_string()),
                asset: Some("CC/USDCx?x=1%20".to_string()),
                ..Default::default()
            }))
            .await
            .expect("encoded earnings request");

        let no_path_param_op = OPENAPI_OPERATIONS
            .iter()
            .find(|op| !op.path.contains('{'))
            .expect("at least one OpenAPI operation without path params");
        client
            .call_operation(
                no_path_param_op.operation_id,
                OperationCallParams {
                    query: vec![("k&1".to_string(), "v=2#frag%20".to_string())],
                    ..Default::default()
                },
            )
            .await
            .expect("encoded call_operation query request");

        let lines = server.await.unwrap();
        assert_eq!(
            lines[0],
            "GET /v2/markets/CC%2FUSDCx%3Fdepth%3D1%23x/book HTTP/1.1"
        );
        assert_eq!(
            lines[1],
            "GET /v2/swaps/orders/..%2Fadmin%3Fforce%3D1%23frag HTTP/1.1"
        );
        assert_eq!(
            lines[2],
            "POST /v2/swaps/orders/..%2Fevil%252F1/submit HTTP/1.1"
        );
        assert_eq!(
            lines[3],
            "GET /v2/swaps/earnings?integratorId=a%26b%3Dc%23d&asset=CC%2FUSDCx%3Fx%3D1%2520 HTTP/1.1"
        );
        assert!(
            lines[4].ends_with("?k%261=v%3D2%23frag%2520 HTTP/1.1"),
            "unexpected call_operation request line: {}",
            lines[4]
        );
    }

    #[test]
    fn create_swap_order_request_serializes_strict_fields_only() {
        let party_id = format!("alice::1220{}", "a".repeat(64));
        let with_receiver = CreateSwapOrderRequest {
            quote_id: "q_1".to_string(),
            idempotency_key: Some("idem_1".to_string()),
            sender_party_id: "canton::sender".to_string(),
            recipient_address: "canton::legacy".to_string(),
            receiver_party_id: Some(party_id.clone()),
            refund_address: Some("canton::refund".to_string()),
            client_order_id: Some("cli_1".to_string()),
            ..Default::default()
        };
        let with_json = serde_json::to_value(&with_receiver).unwrap();
        assert_eq!(with_json["senderPartyId"], "canton::sender");
        assert_eq!(with_json["idempotencyKey"], "idem_1");
        assert_eq!(with_json["receiverPartyId"], party_id);
        assert!(with_json.get("recipientAddress").is_none());
        assert!(with_json.get("refundAddress").is_none());
        assert!(with_json.get("clientOrderId").is_none());

        let without_receiver = CreateSwapOrderRequest {
            quote_id: "q_2".to_string(),
            sender_party_id: "canton::sender".to_string(),
            receiver_party_id: None,
            ..Default::default()
        };
        let without_json = serde_json::to_value(&without_receiver).unwrap();
        assert!(without_json.get("receiverPartyId").is_none());
        assert!(without_json.get("recipientAddress").is_none());
    }

    #[tokio::test]
    async fn business_id_serializes_as_integrator_id_and_takes_precedence() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut captured: Vec<(String, String)> = Vec::new();
            for _ in 0..3 {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = [0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                let first_line = req.lines().next().unwrap_or("").to_string();
                let body = req.split("\r\n\r\n").nth(1).unwrap_or("").to_string();
                captured.push((first_line, body));
                let resp_body = r#"{"ok":true}"#;
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    resp_body.len(),
                    resp_body
                );
                socket.write_all(resp.as_bytes()).await.unwrap();
            }
            captured
        });

        let client = EdelClient::new(EdelClientConfig {
            base_url: Some(format!("http://{addr}")),
            ..Default::default()
        });

        client
            .get_swap_quote(
                &SwapQuoteRequest {
                    from_asset: "CC".to_string(),
                    to_asset: "USDCx".to_string(),
                    from_amount: "10".to_string(),
                    business_id: Some("edel-internal".to_string()),
                    integrator_id: Some("legacy-partner".to_string()),
                    ..Default::default()
                },
                None,
            )
            .await
            .unwrap();

        client
            .create_swap_order(
                &CreateSwapOrderRequest {
                    quote_id: "q_biz_1".to_string(),
                    sender_party_id: "self".to_string(),
                    business_id: Some("edel-internal".to_string()),
                    integrator_id: Some("legacy-partner".to_string()),
                    ..Default::default()
                },
                None,
            )
            .await
            .unwrap();

        client
            .get_swap_earnings(Some(&SwapEarningsQuery {
                business_id: Some("edel-internal".to_string()),
                integrator_id: Some("legacy-partner".to_string()),
                asset: Some("USDCx".to_string()),
                ..Default::default()
            }))
            .await
            .unwrap();

        let captured = server.await.unwrap();
        let quote_json: Value = serde_json::from_str(&captured[0].1).unwrap();
        assert_eq!(quote_json["integratorId"], "edel-internal");
        assert!(quote_json.get("businessId").is_none());

        let order_json: Value = serde_json::from_str(&captured[1].1).unwrap();
        assert_eq!(order_json["integratorId"], "edel-internal");
        assert!(order_json.get("businessId").is_none());

        assert_eq!(
            captured[2].0,
            "GET /v2/swaps/earnings?integratorId=edel-internal&asset=USDCx HTTP/1.1"
        );
        assert_eq!(quote_json["amountAtoms"], "100000000000");
        assert!(quote_json.get("fromAmount").is_none());
    }

    #[test]
    fn swap_atom_conversions_use_10_canton_decimals() {
        assert_eq!(DEFAULT_SWAP_ATOM_DECIMALS, 10);
        assert_eq!(DEFAULT_SWAP_DECIMALS, 10);
        assert_eq!(SWAP_ATOMS_PER_UNIT, 10_000_000_000);
        assert_eq!(
            decimal_to_atoms("100", DEFAULT_SWAP_ATOM_DECIMALS).unwrap(),
            "1000000000000"
        );
        assert_eq!(
            atoms_to_decimal("10000000000", DEFAULT_SWAP_ATOM_DECIMALS),
            "1"
        );
        assert_eq!(
            atoms_to_decimal("1000000000000", DEFAULT_SWAP_ATOM_DECIMALS),
            "100"
        );
    }

    #[tokio::test]
    async fn swap_history_auth_and_list_orders_with_party_id_and_token() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut captured: Vec<(String, String, String)> = Vec::new();
            let responses = [
                r#"{"challengeToken":"chal_rs_1","message":"Sign in to Edel Swap History","expiresAtEpochMs":1800000300000}"#,
                r#"{"token":"hist_rs_1","partyId":"alice::1220abcd","expiresAtEpochMs":1800600000000}"#,
                r#"{"orders":[],"accruedIntegratorFeeAtoms":"0"}"#,
            ];
            for resp_body in responses {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = [0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                let first_line = req.lines().next().unwrap_or("").to_string();
                let head = req.split("\r\n\r\n").next().unwrap_or("").to_string();
                let body = req.split("\r\n\r\n").nth(1).unwrap_or("").to_string();
                captured.push((first_line, head, body));
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    resp_body.len(),
                    resp_body
                );
                socket.write_all(resp.as_bytes()).await.unwrap();
            }
            captured
        });

        let client = EdelClient::new(EdelClientConfig {
            base_url: Some(format!("http://{addr}")),
            ..Default::default()
        });

        let challenge = client
            .create_swap_history_challenge("  alice::1220abcd  ")
            .await
            .unwrap();
        assert_eq!(challenge.challenge_token, "chal_rs_1");
        assert_eq!(challenge.expires_at_epoch_ms, 1_800_000_300_000);

        let verified = client
            .verify_swap_history_challenge(&VerifySwapHistoryRequest {
                party_id: " alice::1220abcd ".to_string(),
                public_key: " pub_hex ".to_string(),
                signature: " sig_hex ".to_string(),
                challenge_token: " chal_rs_1 ".to_string(),
            })
            .await
            .unwrap();
        assert_eq!(verified.token, "hist_rs_1");
        assert_eq!(verified.party_id, "alice::1220abcd");

        let listed = client
            .list_swap_orders(Some(&ListSwapOrdersQuery {
                business_id: Some("partner-1".to_string()),
                party_id: Some(" alice::1220abcd ".to_string()),
                status: Some("settled".to_string()),
                limit: Some(25),
                history_token: Some(" hist_rs_1 ".to_string()),
                ..Default::default()
            }))
            .await
            .unwrap();
        assert_eq!(listed["accruedIntegratorFeeAtoms"], "0");

        let captured = server.await.unwrap();
        assert_eq!(captured[0].0, "POST /v2/swaps/history/challenge HTTP/1.1");
        let chal_body: Value = serde_json::from_str(&captured[0].2).unwrap();
        assert_eq!(chal_body["partyId"], "alice::1220abcd");

        assert_eq!(captured[1].0, "POST /v2/swaps/history/verify HTTP/1.1");
        let verify_body: Value = serde_json::from_str(&captured[1].2).unwrap();
        assert_eq!(verify_body["partyId"], "alice::1220abcd");
        assert_eq!(verify_body["publicKey"], "pub_hex");
        assert_eq!(verify_body["signature"], "sig_hex");
        assert_eq!(verify_body["challengeToken"], "chal_rs_1");

        assert_eq!(
            captured[2].0,
            "GET /v2/swaps/orders?integratorId=partner-1&partyId=alice%3A%3A1220abcd&status=settled&limit=25 HTTP/1.1"
        );
        assert!(captured[2]
            .1
            .to_ascii_lowercase()
            .contains("x-edel-swap-history-token: hist_rs_1"));
    }

    #[test]
    fn swap_settlement_party_id_and_normalize_allowed_origins() {
        assert_eq!(swap_settlement_party_id(&serde_json::json!(null)), None);
        assert_eq!(swap_settlement_party_id(&serde_json::json!({})), None);

        let explicit = serde_json::json!({
            "order": {
                "settlementPartyId": "  edel-rfq::1220explicit  ",
                "allocationInstructions": {
                    "receiver": { "owner": "edel-rfq::1220owner", "id": "edel-rfq::1220id" }
                }
            }
        });
        assert_eq!(
            swap_settlement_party_id(&explicit).as_deref(),
            Some("edel-rfq::1220explicit")
        );

        let from_envelope_owner = serde_json::json!({
            "order": {
                "allocationInstructions": {
                    "receiver": { "owner": "  edel-rfq::1220mainnet  ", "id": "" }
                }
            }
        });
        assert_eq!(
            swap_settlement_party_id(&from_envelope_owner).as_deref(),
            Some("edel-rfq::1220mainnet")
        );

        let from_top_level_id = serde_json::json!({
            "order": { "swapId": "swap_rs_1" },
            "allocationInstructions": {
                "receiver": { "owner": null, "id": "  edel-rfq::1220id  " }
            }
        });
        assert_eq!(
            swap_settlement_party_id(&from_top_level_id).as_deref(),
            Some("edel-rfq::1220id")
        );

        let from_deposit = serde_json::json!({
            "depositAddress": "  edel-rfq::1220deposit  "
        });
        assert_eq!(
            swap_settlement_party_id(&from_deposit).as_deref(),
            Some("edel-rfq::1220deposit")
        );

        assert_eq!(
            normalize_swap_integrator_allowed_origins(None),
            vec!["*".to_string()]
        );
        assert_eq!(
            normalize_swap_integrator_allowed_origins(Some(&[])),
            vec!["*".to_string()]
        );
        assert_eq!(
            normalize_swap_integrator_allowed_origins(Some(&["  ".to_string(), "".to_string()])),
            vec!["*".to_string()]
        );
        assert_eq!(
            normalize_swap_integrator_allowed_origins(Some(&[
                "https://partner.example".to_string(),
                " * ".to_string()
            ])),
            vec!["*".to_string()]
        );
        assert_eq!(
            normalize_swap_integrator_allowed_origins(Some(&[
                " https://app.example ".to_string(),
                "https://swap.example".to_string(),
                "https://app.example".to_string(),
            ])),
            vec![
                "https://app.example".to_string(),
                "https://swap.example".to_string()
            ]
        );
    }

    #[tokio::test]
    async fn organization_swaps_settings_default_wildcard_and_explicit_origins() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();

        let server = tokio::spawn(async move {
            let mut captured: Vec<(String, String)> = Vec::new();
            let responses = [
                r#"{"organizationId":"org/lattice","integratorFeeBps":25,"beneficiaryPartyId":"lattice::1220treasury","allowedOrigins":["*"]}"#,
                r#"{"organizationId":"org/lattice","integratorFeeBps":30,"beneficiaryPartyId":"lattice::1220treasury","allowedOrigins":["*"]}"#,
                r#"{"organizationId":"org/lattice","integratorFeeBps":0,"beneficiaryPartyId":null,"allowedOrigins":["*"]}"#,
                r#"{"organizationId":"org/lattice","integratorFeeBps":15,"beneficiaryPartyId":"lattice::1220payout","allowedOrigins":["https://app.lattice.xyz","http://localhost:3000"]}"#,
            ];
            for resp_body in responses {
                let (mut socket, _) = listener.accept().await.unwrap();
                let mut buf = [0u8; 4096];
                let n = socket.read(&mut buf).await.unwrap();
                let req = String::from_utf8_lossy(&buf[..n]).to_string();
                let first_line = req.lines().next().unwrap_or("").to_string();
                let body = req.split("\r\n\r\n").nth(1).unwrap_or("").to_string();
                captured.push((first_line, body));
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    resp_body.len(),
                    resp_body
                );
                socket.write_all(resp.as_bytes()).await.unwrap();
            }
            captured
        });

        let client = EdelClient::new(EdelClientConfig {
            base_url: Some(format!("http://{addr}")),
            ..Default::default()
        });

        // Path traversal segment is rejected before any HTTP call
        assert!(client.get_organization_swaps_settings("..").await.is_err());

        let current = client
            .get_organization_swaps_settings("org/lattice")
            .await
            .unwrap();
        assert_eq!(current["allowedOrigins"], serde_json::json!(["*"]));

        // Omitting allowed_origins sends ["*"]
        client
            .update_organization_swaps_settings(
                "org/lattice",
                &UpdateOrganizationSwapsSettingsRequest {
                    integrator_fee_bps: 30,
                    beneficiary_party_id: Some("  lattice::1220treasury  ".to_string()),
                    allowed_origins: None,
                    integrator_id: None,
                },
            )
            .await
            .unwrap();

        // Empty allowed_origins sends ["*"] and preserves null beneficiaryPartyId
        client
            .update_organization_swaps_settings(
                "org/lattice",
                &UpdateOrganizationSwapsSettingsRequest {
                    integrator_fee_bps: 0,
                    beneficiary_party_id: None,
                    allowed_origins: Some(vec![]),
                    integrator_id: None,
                },
            )
            .await
            .unwrap();

        // Explicit origins are trimmed, deduplicated, and preserved
        client
            .update_organization_swaps_settings(
                "org/lattice",
                &UpdateOrganizationSwapsSettingsRequest {
                    integrator_fee_bps: 15,
                    beneficiary_party_id: Some("lattice::1220payout".to_string()),
                    allowed_origins: Some(vec![
                        " https://app.lattice.xyz ".to_string(),
                        "https://app.lattice.xyz".to_string(),
                        "http://localhost:3000".to_string(),
                    ]),
                    integrator_id: Some(" lattice-bot ".to_string()),
                },
            )
            .await
            .unwrap();

        let captured = server.await.unwrap();
        assert_eq!(
            captured[0].0,
            "GET /v2/organizations/org%2Flattice/swaps/settings HTTP/1.1"
        );
        assert_eq!(
            captured[1].0,
            "PUT /v2/organizations/org%2Flattice/swaps/settings HTTP/1.1"
        );
        let body1: Value = serde_json::from_str(&captured[1].1).unwrap();
        assert_eq!(
            body1,
            serde_json::json!({
                "integratorFeeBps": 30,
                "beneficiaryPartyId": "lattice::1220treasury",
                "allowedOrigins": ["*"]
            })
        );

        let body2: Value = serde_json::from_str(&captured[2].1).unwrap();
        assert_eq!(
            body2,
            serde_json::json!({
                "integratorFeeBps": 0,
                "beneficiaryPartyId": null,
                "allowedOrigins": ["*"]
            })
        );

        let body3: Value = serde_json::from_str(&captured[3].1).unwrap();
        assert_eq!(
            body3,
            serde_json::json!({
                "integratorFeeBps": 15,
                "beneficiaryPartyId": "lattice::1220payout",
                "allowedOrigins": ["https://app.lattice.xyz", "http://localhost:3000"],
                "integratorId": "lattice-bot"
            })
        );
    }
}
