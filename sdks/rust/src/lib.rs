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
        for &b in val.as_bytes() {
            match b {
                b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                    out.push(b as char);
                }
                _ => {
                    out.push_str(&format!("%{b:02X}"));
                }
            }
        }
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
    pub from_amount: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub slippage_bps: Option<u32>,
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
    pub expires_at_epoch_ms: u64,
    pub ttl_seconds: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateSwapOrderRequest {
    pub quote_id: String,
    pub recipient_address: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub refund_address: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_slippage_bps: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub integrator_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub client_order_id: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubmitSwapOrderRequest {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub signed_payload: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tx_hash: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sender_address: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub metadata: Option<Value>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwapEarningsQuery {
    pub integrator_id: Option<String>,
    pub from_epoch_ms: Option<u64>,
    pub to_epoch_ms: Option<u64>,
    pub asset: Option<String>,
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
        let encoded = symbol.replace('/', "%2F");
        self.request::<(), Value>(
            Method::GET,
            &format!("/v2/markets/{encoded}/book"),
            None,
            None,
        )
        .await
    }

    pub async fn get_swap_pairs(&self) -> Result<Value, EdelError> {
        self.request::<(), Value>(Method::GET, "/v2/swap/pairs", None, None)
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
        self.request(
            Method::POST,
            "/v2/swap/quotes",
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
        let mut normalized = req.clone();
        let bps = validate_max_slippage_bps(req.max_slippage_bps)?;
        normalized.max_slippage_bps = Some(bps);
        self.request(
            Method::POST,
            "/v2/swap/orders",
            Some(&normalized),
            idempotency_key,
        )
        .await
    }

    pub async fn get_swap_order(&self, order_id: &str) -> Result<Value, EdelError> {
        self.request::<(), Value>(
            Method::GET,
            &format!("/v2/swap/orders/{order_id}"),
            None,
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
        self.request(
            Method::POST,
            &format!("/v2/swaps/orders/{swap_id}/submit"),
            Some(req),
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
            if let Some(ref id) = q.integrator_id {
                params.push(format!("integratorId={id}"));
            }
            if let Some(from) = q.from_epoch_ms {
                params.push(format!("fromEpochMs={from}"));
            }
            if let Some(to) = q.to_epoch_ms {
                params.push(format!("toEpochMs={to}"));
            }
            if let Some(ref asset) = q.asset {
                params.push(format!("asset={asset}"));
            }
            if !params.is_empty() {
                path.push('?');
                path.push_str(&params.join("&"));
            }
        }
        self.request::<(), Value>(Method::GET, &path, None, None)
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
                .map(|(k, v)| format!("{k}={v}"))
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
pub struct RealtimeSubscribeFrame {
    #[serde(rename = "type")]
    pub frame_type: &'static str,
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
            frame_type: "subscribe",
            version: "realtime-contract/v1",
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
        let target = match ticket {
            Some(t) => format!("{url}?ticket={t}"),
            None => url.to_string(),
        };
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

                let body = if req.starts_with("POST /v2/swap/quotes ") {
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
                    tx_hash: Some("0xrshash".to_string()),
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
}
