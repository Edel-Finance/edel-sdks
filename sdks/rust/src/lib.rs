//! Thin handwritten core for `edel-sdk`.
//!
//! Provides MainNet and TestNet routing, bearer authentication, automatic
//! `Idempotency-Key` UUID headers on mutating requests, bounded exponential
//! backoff retries, and realtime WebSocket subscription frame builders.
//! Auto-generated REST endpoints (progenitor) and Protobuf schemas (prost)
//! are emitted into `src/generated/`.

use reqwest::{Client, Method, StatusCode};
use serde::{de::DeserializeOwned, Serialize};
use serde_json::Value;
use std::time::Duration;
use thiserror::Error;
use uuid::Uuid;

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
                        .unwrap_or_else(|| status.canonical_reason().unwrap_or("API error").to_string());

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
    pub fn new(channel: impl Into<String>, market_id: Option<String>, account_id: Option<String>) -> Self {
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

fn is_mutating(method: &Method) -> bool {
    matches!(
        *method,
        Method::POST | Method::PUT | Method::PATCH | Method::DELETE
    )
}

fn is_retryable(status: StatusCode) -> bool {
    matches!(
        status.as_u16(),
        408 | 429 | 500 | 502 | 503 | 504
    )
}
