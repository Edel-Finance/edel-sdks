use edel_sdk::{
    parse_pre_ipo_allocation, parse_pre_ipo_campaign, EdelClient, EdelClientConfig, EdelError,
    EdelNetwork, EdelRealtimeClient, PreIpoAllocationMode, PreIpoDepositStatus, PreIpoStatus,
    ReferralAccrual,
};
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use std::time::Duration;
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader};
use tokio::net::TcpListener;
use tokio_tungstenite::tungstenite::Message;

const ID: &str = "pic_11111111-2222-4333-8444-555555555555";
const AMOUNT: &str = "10000000000000001";
const KEY: &str = "persisted-deposit-key";

fn sample() -> Value {
    serde_json::from_str(include_str!("../../fixtures/pre-ipo.json")).unwrap()
}

#[test]
fn protobuf_pre_ipo_slots_match_the_stream_schema() {
    use buffa::Message as _;
    use edel_sdk::proto::{self, __buffa::oneof::realtime_stream_data_message::Payload};

    let fixture = sample();
    for (tag, payload) in [
        (
            0x82,
            Payload::PreIpoCampaign(Box::new(
                serde_json::from_value(fixture["campaignUpdate"].clone()).unwrap(),
            )),
        ),
        (
            0x8a,
            Payload::PreIpoAllocation(Box::new(
                serde_json::from_value(fixture["allocation"].clone()).unwrap(),
            )),
        ),
    ] {
        let frame = proto::RealtimeStreamDataMessage {
            payload: Some(payload),
            ..Default::default()
        };
        let bytes = frame.encode_to_vec();
        assert_eq!(&bytes[..2], &[tag, 0x03]);
        let decoded = proto::RealtimeStreamDataMessage::decode_from_slice(&bytes).unwrap();
        assert_eq!(decoded, frame);
        match decoded.payload.unwrap() {
            Payload::PreIpoCampaign(event) => assert_eq!(event.participant_count, 2),
            Payload::PreIpoAllocation(event) => assert_eq!(event.committed_usdcx_atoms, AMOUNT),
            _ => panic!("unexpected stream payload"),
        }
    }
}

async fn run_persona(persona: &'static str, account: Option<&'static str>) {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let base = "/v2/pre-ipo/campaigns";
    let query = if account.is_some() {
        "?accountId=sub%2Finvestor%2B1"
    } else {
        ""
    };
    let server = tokio::spawn(async move {
        let fixture = sample();
        let post = format!("POST {base}/{ID}/deposits");
        let mut pending = fixture["receipt"].clone();
        pending["status"] = json!("pending");
        for (request, status, response) in [
            (format!("GET {base}"), 200, json!([fixture["campaign"]])),
            (format!("GET {base}/{ID}"), 200, fixture["campaign"].clone()),
            (post.clone(), 503, json!({"code":"pre_ipo_unavailable"})),
            (post.clone(), 201, pending),
            (post.clone(), 201, fixture["receipt"].clone()),
            (
                format!("GET /v2/pre-ipo/allocations{query}"),
                200,
                json!([fixture["allocation"]]),
            ),
            (
                format!("GET /v2/referrals/summary{query}"),
                200,
                fixture["summary"].clone(),
            ),
            (
                format!("GET /v2/referrals/accruals{query}"),
                200,
                fixture["accruals"].clone(),
            ),
            (
                post,
                409,
                json!({"code":"pre_ipo_idempotency_conflict","message":"Conflict"}),
            ),
        ] {
            let (socket, _) = listener.accept().await.unwrap();
            let mut socket = BufReader::new(socket);
            let mut line = String::new();
            socket.read_line(&mut line).await.unwrap();
            assert_eq!(line.trim(), format!("{request} HTTP/1.1"));
            let mut headers = std::collections::BTreeMap::new();
            loop {
                line.clear();
                socket.read_line(&mut line).await.unwrap();
                if line.trim().is_empty() {
                    break;
                }
                let (name, value) = line.trim().split_once(": ").unwrap();
                headers.insert(name.to_ascii_lowercase(), value.to_owned());
            }
            assert_eq!(headers["authorization"], format!("Bearer {persona}"));
            if request.starts_with("POST") {
                assert_eq!(headers["idempotency-key"], KEY);
                let mut payload = vec![0; headers["content-length"].parse().unwrap()];
                socket.read_exact(&mut payload).await.unwrap();
                let mut expected = json!({"amountAtoms": if status==409 {"1"} else {AMOUNT}});
                if let Some(id) = account {
                    expected["accountId"] = json!(id);
                }
                assert_eq!(serde_json::from_slice::<Value>(&payload).unwrap(), expected);
            }
            let body = response.to_string();
            let reply = format!(
                "HTTP/1.1 {status} Test\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            );
            socket.get_mut().write_all(reply.as_bytes()).await.unwrap();
        }
    });

    let client = EdelClient::new(EdelClientConfig {
        network: EdelNetwork::Testnet,
        base_url: Some(format!("http://{address}")),
        bearer_token: Some(persona.to_string()),
        max_retries: 1,
        retry_base_delay: Duration::ZERO,
        ..Default::default()
    });
    let campaigns = client.list_pre_ipo_campaigns().await.unwrap();
    let campaign = client.get_pre_ipo_campaign(ID).await.unwrap();
    assert_eq!(campaign.pre_ipo_campaign_id, ID);
    assert_eq!(campaign.raise_goal_atoms, "10000000000000000");
    assert_eq!(
        campaign.allocation_mode,
        PreIpoAllocationMode::ProRataOversubscribed
    );
    assert_eq!(campaign.launch_market_config.lot_size_atoms, "1000000");
    assert!(campaign.max_deposit_per_account_atoms.is_none());
    assert_eq!(campaigns, vec![campaign]);
    for status in [PreIpoDepositStatus::Pending, PreIpoDepositStatus::Committed] {
        let receipt = client
            .deposit_pre_ipo_campaign(ID, AMOUNT, KEY, account)
            .await
            .unwrap();
        assert_eq!(receipt.amount_atoms, AMOUNT);
        assert_eq!(receipt.status, status);
    }
    let allocations = client.get_pre_ipo_allocations(account).await.unwrap();
    let allocation = &allocations[0];
    assert!(allocation.r#final);
    assert_eq!(allocation.committed_usdcx_atoms, AMOUNT);
    assert_eq!(allocation.status, PreIpoStatus::SettledLaunched);
    assert_eq!(allocation.purchase_fee_atoms, "0");
    let summary = client.get_referral_summary(account).await.unwrap();
    assert_eq!(summary.trading_fee_rewards.paid_atoms, "100");
    assert_eq!(summary.pre_ipo_investment_rewards.paid_atoms, "0");
    let accruals = client.get_referral_accruals(account).await.unwrap();
    assert!(matches!(&accruals[0], ReferralAccrual::TradingFee { details, .. } if details.paid));
    assert!(
        matches!(&accruals[1], ReferralAccrual::PreIpoInvestment { pre_ipo_campaign_id, details }
        if pre_ipo_campaign_id == ID && !details.paid && details.payable_atoms == "500000000000000")
    );
    let refusal = client.deposit_pre_ipo_campaign(ID, "1", KEY, account).await;
    assert!(
        matches!(refusal, Err(EdelError::Api{status:409,code,..}) if code=="pre_ipo_idempotency_conflict")
    );
    server.await.unwrap();
}

#[tokio::test]
async fn all_personas_use_exact_amounts_and_stable_retries() {
    for (persona, account) in [
        ("app", None),
        ("trader", None),
        ("organization", Some("sub/investor+1")),
    ] {
        tokio::time::timeout(Duration::from_secs(8), run_persona(persona, account))
            .await
            .unwrap();
    }
}

#[tokio::test]
async fn invalid_inputs_do_not_send_requests() {
    let client = EdelClient::new(EdelClientConfig {
        base_url: Some("http://127.0.0.1:0".into()),
        max_retries: 0,
        ..Default::default()
    });
    for invalid in ["", "0", "01", "-1", "1.1", "1e2", &"1".repeat(39)] {
        assert!(matches!(
            client
                .deposit_pre_ipo_campaign(ID, invalid, KEY, None)
                .await,
            Err(EdelError::InvalidParameter(_))
        ));
    }
    for invalid in ["", " ", "line\nbreak", "α", &"a".repeat(129)] {
        assert!(matches!(
            client
                .deposit_pre_ipo_campaign(ID, AMOUNT, invalid, None)
                .await,
            Err(EdelError::InvalidParameter(_))
        ));
        assert!(matches!(
            client
                .deposit_pre_ipo_campaign(ID, AMOUNT, KEY, Some(invalid))
                .await,
            Err(EdelError::InvalidParameter(_))
        ));
        assert!(matches!(
            client.get_pre_ipo_allocations(Some(invalid)).await,
            Err(EdelError::InvalidParameter(_))
        ));
    }
    assert!(matches!(
        client.get_pre_ipo_campaign("..").await,
        Err(EdelError::InvalidParameter(_))
    ));
}

#[tokio::test]
async fn private_subscription_requires_a_fresh_matching_binding() {
    tokio::time::timeout(Duration::from_secs(8), async {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        let server = tokio::spawn(async move {
            let (socket, _) = listener.accept().await.unwrap();
            let mut ws = tokio_tungstenite::accept_async(socket).await.unwrap();
            for expected in [
                json!({"channel":"pre_ipo.campaign","marketId":ID}),
                json!({"op":"auth","ticket":"fresh"}),
                json!({"channel":"pre_ipo.allocation","accountId":"mine","fromSequence":41}),
            ] {
                let text = ws.next().await.unwrap().unwrap().into_text().unwrap();
                let mut frame: Value = serde_json::from_str(&text).unwrap();
                if expected["channel"].is_string() {
                    let obj = frame.as_object_mut().unwrap();
                    assert_eq!(obj.remove("version").unwrap(), "realtime-subscribe/v1");
                    assert!(obj.remove("requestId").unwrap().is_string());
                }
                assert_eq!(frame, expected);
                if expected["op"] == "auth" {
                    for account_id in ["other", "mine"] {
                        let reply = json!({"op":"auth_ok","accountId":account_id});
                        ws.send(Message::Text(reply.to_string().into()))
                            .await
                            .unwrap();
                    }
                }
            }
            let drop = json!({"op":"private_subscriptions_dropped"});
            ws.send(Message::Text(drop.to_string().into()))
                .await
                .unwrap();
            ws.send(Message::Text("invalid json".into())).await.unwrap();
        });
        let mut stream = EdelRealtimeClient::connect(&format!("ws://{address}"), None)
            .await
            .unwrap();
        assert!(stream.authenticate(" ").await.is_err());
        assert!(stream.subscribe_pre_ipo_campaign("*", None).await.is_err());
        for invalid in [0, 1 << 53] {
            assert!(stream
                .subscribe_pre_ipo_campaign(ID, Some(invalid))
                .await
                .is_err());
        }
        stream.subscribe_pre_ipo_campaign(ID, None).await.unwrap();
        stream.authenticate("fresh").await.unwrap();
        stream.next_json_frame().await.unwrap().unwrap();
        assert!(stream
            .subscribe_pre_ipo_allocation("mine", None)
            .await
            .is_err());
        stream.next_json_frame().await.unwrap().unwrap();
        stream
            .subscribe_pre_ipo_allocation("mine", Some(41))
            .await
            .unwrap();
        stream.next_json_frame().await.unwrap().unwrap();
        assert!(stream
            .subscribe_pre_ipo_allocation("mine", None)
            .await
            .is_err());
        assert!(matches!(stream.next_json_frame().await, Some(Err(_))));
        server.await.unwrap();
    })
    .await
    .unwrap();
}

#[test]
fn parse_only_scoped_data_and_preserve_atom_strings() {
    let fixture = sample();
    let mut public = json!({
        "version":"realtime-stream/v1", "type":"data", "channel":"pre_ipo.campaign",
        "marketId":ID, "visibility":"public", "sequence":41, "payload":fixture["campaignUpdate"]
    });
    let mut private = json!({
        "version":"realtime-stream/v1", "type":"data", "channel":"pre_ipo.allocation",
        "accountId":"mine", "visibility":"private", "sequence":41, "payload":fixture["allocation"]
    });
    let update = parse_pre_ipo_campaign(&public, ID).unwrap().unwrap();
    assert_eq!(update.oversubscription_ratio_bps, "20000");
    assert_eq!(update.participant_count, 2);
    let allocation = parse_pre_ipo_allocation(&private, "mine").unwrap().unwrap();
    assert_eq!(allocation.committed_usdcx_atoms, AMOUNT);
    assert!(parse_pre_ipo_campaign(&public, "other").unwrap().is_none());
    for bad_sequence in [json!("41"), json!(null), json!(0), json!(1u64 << 53)] {
        let mut malformed = public.clone();
        malformed["sequence"] = bad_sequence;
        assert!(parse_pre_ipo_campaign(&malformed, ID).unwrap().is_none());
    }
    assert!(parse_pre_ipo_allocation(&private, "other")
        .unwrap()
        .is_none());
    public["payload"]["preIpoCampaignId"] = json!(ID.replace("1111", "2222"));
    assert!(parse_pre_ipo_campaign(&public, ID).unwrap().is_none());
    private["payload"]["purchaseFeeAtoms"] = json!(0);
    assert!(parse_pre_ipo_allocation(&private, "mine").is_err());
    private["visibility"] = json!("public");
    public["type"] = json!("subscribed");
    for frame in [json!(null), public, private] {
        assert!(parse_pre_ipo_campaign(&frame, ID).unwrap().is_none());
        assert!(parse_pre_ipo_allocation(&frame, "mine").unwrap().is_none());
    }
}
