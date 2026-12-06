use edel_sdk::{
    resolve_operation_path, AsyncApiChannel, EdelClient, EdelClientConfig, EdelNetwork,
    EdelRealtimeClient, OperationCallParams, ASYNCAPI_CHANNELS, OPENAPI_OPERATIONS,
};
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::PathBuf;
use std::time::Duration;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;
use tokio_tungstenite::tungstenite::Message;

fn contracts_dir() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../contracts")
}

#[tokio::test]
async fn covers_and_mock_invokes_all_openapi_operations() {
    let raw = fs::read_to_string(contracts_dir().join("external-rest.openapi.json"))
        .expect("read external-rest.openapi.json");
    let spec: Value = serde_json::from_str(&raw).expect("parse OpenAPI spec");

    let mut spec_ops: Vec<(String, String, String, bool)> = Vec::new();
    for (path_template, path_item) in spec["paths"].as_object().expect("paths object") {
        let Some(item_obj) = path_item.as_object() else {
            continue;
        };
        for method in ["get", "post", "put", "patch", "delete"] {
            let Some(op) = item_obj.get(method).and_then(Value::as_object) else {
                continue;
            };
            let op_id = op["operationId"].as_str().expect("operationId string");
            spec_ops.push((
                op_id.to_string(),
                method.to_ascii_uppercase(),
                path_template.to_string(),
                op.contains_key("requestBody"),
            ));
        }
    }

    assert!(!spec_ops.is_empty());

    let sdk_op_ids: BTreeSet<&str> = OPENAPI_OPERATIONS
        .iter()
        .map(|op| op.operation_id)
        .collect();
    let missing: Vec<&str> = spec_ops
        .iter()
        .map(|(id, _, _, _)| id.as_str())
        .filter(|id| !sdk_op_ids.contains(id))
        .collect();
    assert!(
        missing.is_empty(),
        "Missing OpenAPI operations in Rust SDK: {missing:?}"
    );

    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let addr = listener.local_addr().expect("local_addr");
    let total_expected = spec_ops.len() + 1;

    let server = tokio::spawn(async move {
        let mut handled = 0usize;
        while handled < total_expected {
            let (mut socket, _) = listener.accept().await.expect("accept");
            let mut buf = vec![0u8; 16384];
            let n = socket.read(&mut buf).await.expect("read");
            if n == 0 {
                continue;
            }
            let req_str = String::from_utf8_lossy(&buf[..n]).to_string();
            let first_line = req_str.lines().next().unwrap_or("");
            let mut parts = first_line.split_whitespace();
            let method = parts.next().unwrap_or("GET").to_string();
            let target = parts.next().unwrap_or("/").to_string();
            let path_only = target.split('?').next().unwrap_or("/").to_string();
            let lower = req_str.to_ascii_lowercase();
            assert!(
                lower.contains("authorization: bearer rust_contract_token"),
                "missing bearer header on {method} {target}"
            );
            if matches!(method.as_str(), "POST" | "PUT" | "PATCH" | "DELETE") {
                assert!(
                    lower.contains("idempotency-key:"),
                    "missing Idempotency-Key header on {method} {target}"
                );
            }

            let body = json!({
                "ok": true,
                "method": method,
                "path": path_only,
            })
            .to_string();
            let resp = format!(
                "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                body.len(),
                body
            );
            socket.write_all(resp.as_bytes()).await.expect("write");
            handled += 1;
        }
    });

    let client = EdelClient::new(EdelClientConfig {
        network: EdelNetwork::Mainnet,
        base_url: Some(format!("http://{addr}")),
        realtime_url: None,
        bearer_token: Some("rust_contract_token".to_string()),
        max_retries: 0,
        retry_base_delay: Duration::from_millis(1),
    });

    for (op_id, method, path_template, has_body) in &spec_ops {
        let mut path_params = BTreeMap::new();
        let mut rest = path_template.as_str();
        while let Some(start) = rest.find('{') {
            let after = &rest[start + 1..];
            if let Some(end) = after.find('}') {
                let key = &after[..end];
                path_params.insert(key.to_string(), format!("test_{key}"));
                rest = &after[end + 1..];
            } else {
                break;
            }
        }
        let expected_path = resolve_operation_path(path_template, &path_params).expect("resolve");
        let params = OperationCallParams {
            path_params,
            query: vec![("contractTest".to_string(), "1".to_string())],
            body: if *has_body {
                Some(json!({ "sample": op_id }))
            } else {
                None
            },
            idempotency_key: None,
        };

        let res = client
            .call_operation(op_id, params)
            .await
            .unwrap_or_else(|e| panic!("operation {op_id} failed: {e}"));
        assert_eq!(res["ok"], Value::Bool(true));
        assert_eq!(res["method"], Value::String(method.clone()));
        assert_eq!(res["path"], Value::String(expected_path));
    }

    // Also verify typed generated operations client method
    let health = client
        .operations()
        .get_service_health(OperationCallParams::default())
        .await
        .expect("get_service_health");
    assert_eq!(health["ok"], Value::Bool(true));

    server.await.expect("server join");
}

#[tokio::test]
async fn covers_and_mock_subscribes_all_asyncapi_channels() {
    let raw = fs::read_to_string(contracts_dir().join("asyncapi.json")).expect("read asyncapi");
    let spec: Value = serde_json::from_str(&raw).expect("parse asyncapi");
    let spec_channels: Vec<String> = spec["channels"]
        .as_object()
        .expect("channels object")
        .keys()
        .cloned()
        .collect();

    assert!(!spec_channels.is_empty());

    let sdk_channels: BTreeSet<&str> = ASYNCAPI_CHANNELS.iter().copied().collect();
    let missing: Vec<&str> = spec_channels
        .iter()
        .map(String::as_str)
        .filter(|ch| !sdk_channels.contains(ch))
        .collect();
    assert!(
        missing.is_empty(),
        "Missing AsyncAPI channels in Rust SDK: {missing:?}"
    );
    assert_eq!(AsyncApiChannel::ALL.len(), spec_channels.len());

    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind ws");
    let addr = listener.local_addr().expect("ws addr");
    let expected_count = spec_channels.len();

    let server = tokio::spawn(async move {
        let (stream, _) = listener.accept().await.expect("accept ws");
        let mut ws = tokio_tungstenite::accept_async(stream)
            .await
            .expect("ws handshake");

        let mut subscribed: Vec<String> = Vec::with_capacity(expected_count);
        while subscribed.len() < expected_count {
            let Some(Ok(Message::Text(txt))) = ws.next().await else {
                panic!("unexpected ws close before all subscriptions received");
            };
            let frame: Value = serde_json::from_str(&txt).expect("parse subscribe frame");
            assert!(frame.get("type").is_none());
            assert_eq!(frame["version"], "realtime-subscribe/v1");
            assert!(frame["requestId"].is_string());
            assert_eq!(frame["marketId"], "BTC-USD");
            assert_eq!(frame["accountId"], "acc_test");
            let ch = frame["channel"].as_str().expect("channel").to_string();
            let reply = json!({
                "channel": ch,
                "payload": { "ok": true, "channel": ch }
            });
            ws.send(Message::Text(reply.to_string().into()))
                .await
                .expect("send reply");
            subscribed.push(ch);
        }

        let _ = ws.close(None).await;
        subscribed
    });

    let ws_url = format!("ws://{addr}/streams/v1/ws");
    let mut rt = EdelRealtimeClient::connect(&ws_url, Some("rust_ws_ticket"))
        .await
        .expect("connect ws");

    for ch_name in &spec_channels {
        let ch = AsyncApiChannel::from_name(ch_name).expect("valid channel enum");
        rt.subscribe_channel(ch, Some("BTC-USD"), Some("acc_test"))
            .await
            .expect("subscribe");
        let frame = rt
            .next_json_frame()
            .await
            .expect("some frame")
            .expect("ok frame");
        assert_eq!(frame["channel"], Value::String(ch_name.clone()));
        assert_eq!(frame["payload"]["ok"], Value::Bool(true));
    }

    let _ = rt.close().await;
    let received_channels = server.await.expect("ws server join");
    assert_eq!(received_channels, spec_channels);
}
