use buffa::{EnumValue, Message, MessageField, MessageView};
use edel_sdk::proto;
use serde::{de::DeserializeOwned, Serialize};

fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut hash: u64 = 0xcbf29ce484222325;
    for &b in bytes {
        hash ^= b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

fn assert_borrowed_from_wire(s: &str, wire: &[u8], label: &str) {
    if s.is_empty() {
        return;
    }
    let start = wire.as_ptr() as usize;
    let end = start + wire.len();
    let ptr = s.as_ptr() as usize;
    assert!(
        ptr >= start && ptr + s.len() <= end,
        "{label}: expected zero-copy borrow from wire buffer, got external allocation"
    );
}

fn assert_parity_and_json<M>(
    name: &str,
    msg: &M,
    expected_prost_len: usize,
    expected_prost_fnv1a: u64,
) -> Vec<u8>
where
    M: Message + Default + PartialEq + std::fmt::Debug + Serialize + DeserializeOwned,
{
    let wire = msg.encode_to_vec();
    assert_eq!(
        wire.len(),
        expected_prost_len,
        "{name}: wire length differs from prost 0.13.5"
    );
    assert_eq!(
        fnv1a_64(&wire),
        expected_prost_fnv1a,
        "{name}: wire bytes FNV-1a digest differs from prost 0.13.5"
    );

    let decoded =
        M::decode_from_slice(&wire).unwrap_or_else(|e| panic!("{name}: owned decode failed: {e}"));
    assert_eq!(&decoded, msg, "{name}: owned decode mismatch");

    let re_encoded = decoded.encode_to_vec();
    assert_eq!(re_encoded, wire, "{name}: re-encode not deterministic");

    let json = serde_json::to_string(msg)
        .unwrap_or_else(|e| panic!("{name}: canonical proto3 JSON serialize failed: {e}"));
    let from_json: M = serde_json::from_str(&json)
        .unwrap_or_else(|e| panic!("{name}: canonical proto3 JSON deserialize failed: {e}"));
    assert_eq!(
        &from_json, msg,
        "{name}: canonical proto3 JSON round-trip mismatch"
    );

    wire
}

fn build_orderbook_snapshot_50() -> proto::RealtimeStreamServerMessage {
    let mut bids = Vec::with_capacity(50);
    let mut asks = Vec::with_capacity(50);
    for i in 0..50usize {
        bids.push(
            proto::realtime_market_book_payload::RealtimeMarketBookPayloadBidsItem {
                price_atoms: format!("{}", 420_000 - i * 10),
                price: format!("0.{}", 420_000 - i * 10),
                size_atoms: format!("{}", 10_000_000 + i * 1_000),
                size: format!("{}.0", 10 + i),
                ..Default::default()
            },
        );
        asks.push(
            proto::realtime_market_book_payload::RealtimeMarketBookPayloadAsksItem {
                price_atoms: format!("{}", 420_100 + i * 10),
                price: format!("0.{}", 420_100 + i * 10),
                size_atoms: format!("{}", 10_000_000 + i * 1_000),
                size: format!("{}.0", 10 + i),
                ..Default::default()
            },
        );
    }

    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-book-50".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.book".to_string(),
                    sequence: 900_001,
                    occurred_at_epoch_ms: 1_733_350_000_123,
                    visibility: "public".to_string(),
                    market_id: Some("CC-USDCx".to_string()),
                    account_id: None,
                    environment: Some("mainnet".to_string()),
                    checkpoint: MessageField::some(
                        proto::realtime_stream_data_message::RealtimeStreamDataMessageCheckpoint {
                            kind: "read_model".to_string(),
                            journal_sequence: Some(55_123),
                            journal_record_hash: Some("0xdeadbeef01".to_string()),
                            read_model_sequence: Some(900_001),
                            read_model_digest: Some("sha256:abc123".to_string()),
                            source_event_id: Some("evt-book-50".to_string()),
                            ..Default::default()
                        },
                    ),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketBook(
                            Box::new(proto::RealtimeMarketBookPayload {
                                market_id: "CC-USDCx".to_string(),
                                snapshot_sequence: 900_001,
                                bids,
                                asks,
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_orderbook_delta_ccxt() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-ob-delta".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.orderbook".to_string(),
                    sequence: 900_002,
                    occurred_at_epoch_ms: 1_733_350_000_456,
                    visibility: "public".to_string(),
                    market_id: Some("CC-USDCx".to_string()),
                    account_id: None,
                    environment: Some("mainnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketOrderbook(
                            Box::new(proto::RealtimeMarketOrderbookPayload {
                                symbol: "CC/USDCx:USDCx".to_string(),
                                r#type: "delta".to_string(),
                                bids: vec![
                                    proto::OrderbookLevel {
                                        values: vec!["0.4200".to_string(), "150.5".to_string()],
                                        ..Default::default()
                                    },
                                    proto::OrderbookLevel {
                                        values: vec!["0.4190".to_string(), "0".to_string()],
                                        ..Default::default()
                                    },
                                ],
                                asks: vec![proto::OrderbookLevel {
                                    values: vec!["0.4210".to_string(), "88.25".to_string()],
                                    ..Default::default()
                                }],
                                timestamp: 1_733_350_000_456,
                                datetime: "2026-12-05T02:00:00.456Z".to_string(),
                                nonce: 900_002,
                                previous_nonce: 900_001,
                                checksum: 3_981_234_567,
                                info: MessageField::some(
                                    proto::realtime_market_orderbook_payload::RealtimeMarketOrderbookPayloadInfo {
                                        market_id: "CC-USDCx".to_string(),
                                        bids: vec![
                                            proto::realtime_market_orderbook_payload::realtime_market_orderbook_payload_info::RealtimeMarketOrderbookPayloadInfoBidsItem {
                                                price_atoms: "420000".to_string(),
                                                size_atoms: "150500000".to_string(),
                                                ..Default::default()
                                            },
                                        ],
                                        asks: vec![
                                            proto::realtime_market_orderbook_payload::realtime_market_orderbook_payload_info::RealtimeMarketOrderbookPayloadInfoAsksItem {
                                                price_atoms: "421000".to_string(),
                                                size_atoms: "88250000".to_string(),
                                                ..Default::default()
                                            },
                                        ],
                                        ..Default::default()
                                    },
                                ),
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_market_trade() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-trade-1".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.trades".to_string(),
                    sequence: 44_210,
                    occurred_at_epoch_ms: 1_733_350_111_222,
                    visibility: "public".to_string(),
                    market_id: Some("BTC-USD".to_string()),
                    account_id: None,
                    environment: Some("mainnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketTrade(
                            Box::new(proto::RealtimeMarketTradePayload {
                                trade_id: "trd-998877".to_string(),
                                market_id: "BTC-USD".to_string(),
                                price_atoms: "98500000000".to_string(),
                                size_atoms: "250000".to_string(),
                                taker_side: EnumValue::Known(proto::OrderSides::Buy),
                                event_id: Some("evt-trade-998877".to_string()),
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_market_ticker_full() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-ticker-full".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.ticker".to_string(),
                    sequence: 77_001,
                    occurred_at_epoch_ms: 1_733_350_222_333,
                    visibility: "public".to_string(),
                    market_id: Some("ETH-USD".to_string()),
                    account_id: None,
                    environment: Some("testnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketTicker(
                            Box::new(proto::RealtimeMarketTickerPayload {
                                market_id: "ETH-USD".to_string(),
                                last_trade_id: "trd-eth-42".to_string(),
                                last_price_atoms: "3450000000".to_string(),
                                last_size_atoms: "1200000".to_string(),
                                volume24h_quote_atoms: Some("12500000000000".to_string()),
                                open_interest_base_atoms: Some("4500000000".to_string()),
                                open_interest_quote_atoms: Some("15525000000000".to_string()),
                                change24h_bps: Some("245".to_string()),
                                high24h_atoms: Some("3510000000".to_string()),
                                low24h_atoms: Some("3380000000".to_string()),
                                predicted_funding_rate_bps: Some("12".to_string()),
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_market_candle() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-candle-1".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.candles".to_string(),
                    sequence: 88_120,
                    occurred_at_epoch_ms: 1_733_350_300_000,
                    visibility: "public".to_string(),
                    market_id: Some("SOL-USD".to_string()),
                    account_id: None,
                    environment: Some("mainnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketCandle(
                            Box::new(proto::RealtimeMarketCandlePayload {
                                market_id: "SOL-USD".to_string(),
                                series: EnumValue::Known(proto::MarketDataCandleSeries::Mark),
                                timeframe: "1m".to_string(),
                                bucket_start_epoch_ms: 1_733_350_260_000,
                                open: "215.10".to_string(),
                                high: "216.45".to_string(),
                                low: "214.80".to_string(),
                                close: "216.12".to_string(),
                                volume: "18420.5".to_string(),
                                source: "engine".to_string(),
                                trade_count: Some(1_234),
                                orderbook_mid_price_open: Some("215.11".to_string()),
                                orderbook_mid_price_close: Some("216.11".to_string()),
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_account_order() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "msg-parity-order-1".to_string(),
                    r#type: "data".to_string(),
                    channel: "account.orders".to_string(),
                    sequence: 501,
                    occurred_at_epoch_ms: 1_733_350_400_999,
                    visibility: "private".to_string(),
                    market_id: Some("CC-USDCx".to_string()),
                    account_id: Some("acct-mm-001".to_string()),
                    environment: Some("mainnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::AccountOrder(
                            Box::new(proto::RealtimeAccountOrderPayload {
                                order_id: "ord-123456".to_string(),
                                account_id: "acct-mm-001".to_string(),
                                market_id: "CC-USDCx".to_string(),
                                command_type: "PLACE_ORDER".to_string(),
                                cancel_reason: Some("POST_ONLY_CROSS".to_string()),
                                side: Some(EnumValue::Known(proto::OrderSides::Sell)),
                                price_atoms: Some("421500".to_string()),
                                quantity_atoms: Some("50000000".to_string()),
                                remaining_quantity_atoms: Some("25000000".to_string()),
                                status: Some("PARTIALLY_FILLED".to_string()),
                                origin: Some("API_KEY".to_string()),
                                filled_quantity_atoms: Some("25000000".to_string()),
                                order_type: Some("LIMIT".to_string()),
                                post_only: Some(true),
                                reduce_only: Some(false),
                                event_type: Some("ORDER_UPDATED".to_string()),
                                time_in_force: Some("GTC".to_string()),
                                client_order_id: Some("cli-orden-αβγ-東京-🚀".to_string()),
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_heartbeat() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Heartbeat(Box::new(
                proto::RealtimeStreamHeartbeat {
                    version: "realtime-contract/v1".to_string(),
                    message_id: "hb-9001".to_string(),
                    r#type: "heartbeat".to_string(),
                    channel: "system.heartbeat".to_string(),
                    sequence: 9001,
                    occurred_at_epoch_ms: 1_733_350_500_000,
                    subscriptions: vec![
                        proto::realtime_stream_heartbeat::RealtimeStreamHeartbeatSubscriptionsItem {
                            channel: "market.candles".to_string(),
                            series: Some(EnumValue::Known(proto::MarketDataCandleSeries::Trade)),
                            market_id: Some("CC-USDCx".to_string()),
                            account_id: None,
                            environment: Some("mainnet".to_string()),
                            next_sequence: 45_000,
                            checkpoint: MessageField::some(
                                proto::realtime_stream_heartbeat::realtime_stream_heartbeat_subscriptions_item::RealtimeStreamHeartbeatSubscriptionsItemCheckpoint {
                                    kind: "journal".to_string(),
                                    journal_sequence: Some(44_999),
                                    journal_record_hash: Some("hash-44999".to_string()),
                                    read_model_sequence: None,
                                    read_model_digest: None,
                                    source_event_id: None,
                                    ..Default::default()
                                },
                            ),
                            ..Default::default()
                        },
                    ],
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_error_frame() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Error(Box::new(
                proto::RealtimeStreamError {
                    version: "realtime-contract/v1".to_string(),
                    request_id: "req-err-77".to_string(),
                    code: "SEQUENCE_GAP".to_string(),
                    channel: Some("market.book".to_string()),
                    safe_message: "Gap detected: resync required — 日本語 / español / café"
                        .to_string(),
                    retryable: true,
                    recovery_action: "RESUBSCRIBE_WITH_SNAPSHOT".to_string(),
                    occurred_at_epoch_ms: 1_733_350_600_789,
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    }
}

fn build_subscribe_accepted() -> proto::RealtimeStreamServerMessage {
    proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::SubscriptionAccepted(
                Box::new(proto::RealtimeStreamSubscribeAccepted {
                    version: "realtime-contract/v1".to_string(),
                    request_id: "req-sub-1".to_string(),
                    channel: "account.orders".to_string(),
                    series: None,
                    visibility: "private".to_string(),
                    market_id: Some("CC-USDCx".to_string()),
                    account_id: Some("acct-1".to_string()),
                    environment: Some("mainnet".to_string()),
                    next_sequence: 100,
                    heartbeat_interval_ms: 15_000,
                    replay: MessageField::some(
                        proto::realtime_stream_subscribe_accepted::RealtimeStreamSubscribeAcceptedReplay {
                            mode: "snapshot_and_tail".to_string(),
                            snapshot_sequence: Some(99),
                            gap_error_code: "SEQUENCE_GAP".to_string(),
                            resync_error_code: "RESYNC_REQUIRED".to_string(),
                            watermark_journal_sequence: Some(99),
                            snapshot: vec![
                                proto::realtime_stream_subscribe_accepted::realtime_stream_subscribe_accepted_replay::RealtimeStreamSubscribeAcceptedReplaySnapshotItem {
                                    order_id: "ord-snap-1".to_string(),
                                    account_id: "acct-1".to_string(),
                                    market_id: "CC-USDCx".to_string(),
                                    command_type: "PLACE_ORDER".to_string(),
                                    cancel_reason: None,
                                    side: Some(EnumValue::Known(proto::OrderSides::Buy)),
                                    price_atoms: Some("420000".to_string()),
                                    quantity_atoms: Some("10000000".to_string()),
                                    remaining_quantity_atoms: Some("10000000".to_string()),
                                    status: Some("OPEN".to_string()),
                                    origin: Some("WEB".to_string()),
                                    filled_quantity_atoms: Some("0".to_string()),
                                    order_type: Some("LIMIT".to_string()),
                                    post_only: Some(true),
                                    reduce_only: Some(false),
                                    event_type: Some("ORDER_OPENED".to_string()),
                                    time_in_force: Some("GTC".to_string()),
                                    client_order_id: Some("snap-cid-1".to_string()),
                                    ..Default::default()
                                },
                            ],
                            position_watermark_journal_sequence: Some(99),
                            position_snapshot: vec![],
                            trade_snapshot: vec![],
                            ..Default::default()
                        },
                    ),
                    account_snapshot: MessageField::some(
                        proto::realtime_stream_subscribe_accepted::RealtimeStreamSubscribeAcceptedAccountSnapshot {
                            account_id: "acct-1".to_string(),
                            state: "ACTIVE".to_string(),
                            cash_balance_atoms: "1000000000".to_string(),
                            equity_atoms: "1050000000".to_string(),
                            available_for_orders_atoms: "900000000".to_string(),
                            maintenance_requirement_atoms: "25000000".to_string(),
                            bad_debt_atoms: "0".to_string(),
                            liquidation_candidate: false,
                            positions: vec!["CC-USDCx".to_string()],
                            initial_margin_atoms: Some("100000000".to_string()),
                            position_initial_margin_atoms: Some("75000000".to_string()),
                            order_reserve_atoms: Some("25000000".to_string()),
                            ..Default::default()
                        },
                    ),
                    limit: Some(50),
                    ..Default::default()
                }),
            ),
        ),
        ..Default::default()
    }
}

fn build_edge_cases() -> (
    proto::RealtimeStreamServerMessage,
    proto::RealtimeStreamSubscribeRequest,
    proto::TraderWsAuthRequest,
    proto::RealtimeStreamServerMessage,
) {
    let empty_book_max_u64 = proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::Data(Box::new(
                proto::RealtimeStreamDataMessage {
                    version: String::new(),
                    message_id: "edge-max-u64".to_string(),
                    r#type: "data".to_string(),
                    channel: "market.book".to_string(),
                    sequence: u64::MAX,
                    occurred_at_epoch_ms: u64::MAX - 1,
                    visibility: "public".to_string(),
                    market_id: Some(String::new()),
                    account_id: None,
                    environment: Some("mainnet".to_string()),
                    checkpoint: Default::default(),
                    payload: Some(
                        proto::__buffa::oneof::realtime_stream_data_message::Payload::MarketBook(
                            Box::new(proto::RealtimeMarketBookPayload {
                                market_id: String::new(),
                                snapshot_sequence: 0,
                                bids: vec![],
                                asks: vec![],
                                ..Default::default()
                            }),
                        ),
                    ),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    };

    let sub_req = proto::RealtimeStreamSubscribeRequest {
        version: "realtime-contract/v1".to_string(),
        request_id: "req-edge-0".to_string(),
        channel: "market.candles".to_string(),
        series: Some(EnumValue::Known(proto::MarketDataCandleSeries::Index)),
        market_id: Some("CC-USDCx".to_string()),
        account_id: None,
        environment: Some("mainnet".to_string()),
        snapshot_sequence: Some(0),
        from_sequence: Some(u64::MAX),
        replay_from_projection: Some(false),
        limit: Some(0),
        ..Default::default()
    };

    let auth_req = proto::TraderWsAuthRequest {
        op: "auth".to_string(),
        credential: Some(
            proto::__buffa::oneof::trader_ws_auth_request::Credential::Ticket(
                "ws-ticket-unicode-✓".to_string(),
            ),
        ),
        ..Default::default()
    };

    let auth_err = proto::RealtimeStreamServerMessage {
        message: Some(
            proto::__buffa::oneof::realtime_stream_server_message::Message::AuthError(Box::new(
                proto::TraderWsAuthError {
                    op: "auth".to_string(),
                    code: "TICKET_EXPIRED".to_string(),
                    realtime_ticket_failure: Some("expired_at_edge".to_string()),
                    ..Default::default()
                },
            )),
        ),
        ..Default::default()
    };

    (empty_book_max_u64, sub_req, auth_req, auth_err)
}

#[test]
fn parity_orderbook_snapshot_50_wire_and_zero_copy_view() {
    let msg = build_orderbook_snapshot_50();
    let wire = assert_parity_and_json("orderbook_snapshot_50", &msg, 3783, 0x66423e7b9db65b5e);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            assert_eq!(data.sequence, 900_001);
            assert_eq!(data.market_id, Some("CC-USDCx"));
            assert_borrowed_from_wire(data.message_id, &wire, "book50.message_id");
            assert_eq!(data.checkpoint.kind, "read_model");
            assert_eq!(data.checkpoint.journal_sequence, Some(55_123));
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::MarketBook(ref book)) => {
                    assert_eq!(book.bids.len(), 50);
                    assert_eq!(book.asks.len(), 50);
                    assert_eq!(book.bids[0].price, "0.420000");
                    assert_borrowed_from_wire(book.bids[0].price, &wire, "book50.bids[0].price");
                    assert_eq!(book.asks[49].price_atoms, "420590");
                }
                _ => panic!("expected MarketBook view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_orderbook_delta_ccxt_wire_and_zero_copy_view() {
    let msg = build_orderbook_delta_ccxt();
    let wire = assert_parity_and_json("orderbook_delta_ccxt", &msg, 282, 0xb5e3362b6b515fa4);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::MarketOrderbook(ref ob)) => {
                    assert_eq!(ob.symbol, "CC/USDCx:USDCx");
                    assert_borrowed_from_wire(ob.symbol, &wire, "ob_delta.symbol");
                    assert_eq!(ob.r#type, "delta");
                    assert_eq!(ob.bids.len(), 2);
                    assert_eq!(ob.bids[0].values[0], "0.4200");
                    assert_eq!(ob.nonce, 900_002);
                    assert_eq!(ob.previous_nonce, 900_001);
                    assert_eq!(ob.checksum, 3_981_234_567);
                    assert_eq!(ob.info.market_id, "CC-USDCx");
                }
                _ => panic!("expected MarketOrderbook view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_market_trade_wire_and_zero_copy_view() {
    let msg = build_market_trade();
    let wire = assert_parity_and_json("market_trade", &msg, 167, 0x3f6cce6d48eec889);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::MarketTrade(ref trade)) => {
                    assert_eq!(trade.trade_id, "trd-998877");
                    assert_borrowed_from_wire(trade.trade_id, &wire, "trade.trade_id");
                    assert_eq!(trade.taker_side, EnumValue::Known(proto::OrderSides::Buy));
                    assert_eq!(trade.event_id, Some("evt-trade-998877"));
                }
                _ => panic!("expected MarketTrade view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_market_ticker_wire_and_zero_copy_view() {
    let msg = build_market_ticker_full();
    let wire = assert_parity_and_json("market_ticker_full", &msg, 228, 0xa87dbe810ae1ba05);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::MarketTicker(
                    ref ticker,
                )) => {
                    assert_eq!(ticker.market_id, "ETH-USD");
                    assert_borrowed_from_wire(ticker.last_price_atoms, &wire, "ticker.last_price");
                    assert_eq!(ticker.predicted_funding_rate_bps, Some("12"));
                }
                _ => panic!("expected MarketTicker view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_market_candle_wire_and_zero_copy_view() {
    let msg = build_market_candle();
    let wire = assert_parity_and_json("market_candle", &msg, 198, 0x13ece8c45df405b2);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::MarketCandle(
                    ref candle,
                )) => {
                    assert_eq!(
                        candle.series,
                        EnumValue::Known(proto::MarketDataCandleSeries::Mark)
                    );
                    assert_eq!(candle.trade_count, Some(1_234));
                    assert_borrowed_from_wire(candle.close, &wire, "candle.close");
                }
                _ => panic!("expected MarketCandle view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_account_order_wire_and_zero_copy_view() {
    let msg = build_account_order();
    let wire = assert_parity_and_json("account_order", &msg, 318, 0x40e26f81062c58a0);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref data)) => {
            match data.payload {
                Some(proto::realtime_stream_data_message::PayloadView::AccountOrder(ref order)) => {
                    assert_eq!(order.order_id, "ord-123456");
                    assert_eq!(order.side, Some(EnumValue::Known(proto::OrderSides::Sell)));
                    assert_eq!(order.post_only, Some(true));
                    assert_eq!(order.reduce_only, Some(false));
                    assert_eq!(order.client_order_id, Some("cli-orden-αβγ-東京-🚀"));
                    assert_borrowed_from_wire(
                        order.client_order_id.unwrap(),
                        &wire,
                        "order.client_order_id",
                    );
                }
                _ => panic!("expected AccountOrder view"),
            }
        }
        _ => panic!("expected Data view"),
    }
}

#[test]
fn parity_heartbeat_and_error_frame_wire_and_zero_copy_view() {
    let hb = build_heartbeat();
    let hb_wire = assert_parity_and_json("heartbeat", &hb, 143, 0x693744cffee2ea1c);
    let hb_view = proto::RealtimeStreamServerMessageView::decode_view(&hb_wire).unwrap();
    match hb_view.message {
        Some(proto::realtime_stream_server_message::MessageView::Heartbeat(ref h)) => {
            assert_eq!(h.sequence, 9001);
            assert_eq!(h.subscriptions.len(), 1);
            assert_eq!(h.subscriptions[0].next_sequence, 45_000);
            assert_borrowed_from_wire(h.subscriptions[0].channel, &hb_wire, "hb.sub.channel");
        }
        _ => panic!("expected Heartbeat view"),
    }

    let err = build_error_frame();
    let err_wire = assert_parity_and_json("error_frame", &err, 164, 0xf3a4c88d8b7c6bb5);
    let err_view = proto::RealtimeStreamServerMessageView::decode_view(&err_wire).unwrap();
    match err_view.message {
        Some(proto::realtime_stream_server_message::MessageView::Error(ref e)) => {
            assert!(e.retryable);
            assert_eq!(e.code, "SEQUENCE_GAP");
            assert_eq!(
                e.safe_message,
                "Gap detected: resync required — 日本語 / español / café"
            );
            assert_borrowed_from_wire(e.safe_message, &err_wire, "err.safe_message");
        }
        _ => panic!("expected Error view"),
    }
}

#[test]
fn parity_subscribe_accepted_wire_and_zero_copy_view() {
    let msg = build_subscribe_accepted();
    let wire = assert_parity_and_json("subscribe_accepted", &msg, 396, 0x05ed9321fcc3a5d8);

    let view = proto::RealtimeStreamServerMessageView::decode_view(&wire).unwrap();
    match view.message {
        Some(proto::realtime_stream_server_message::MessageView::SubscriptionAccepted(ref sub)) => {
            assert_eq!(sub.next_sequence, 100);
            assert_eq!(sub.replay.snapshot.len(), 1);
            assert_eq!(sub.replay.snapshot[0].order_id, "ord-snap-1");
            assert_borrowed_from_wire(
                sub.replay.snapshot[0].order_id,
                &wire,
                "sub.replay.snapshot[0].order_id",
            );
            assert_eq!(sub.account_snapshot.equity_atoms, "1050000000");
        }
        _ => panic!("expected SubscriptionAccepted view"),
    }
}

#[test]
fn parity_edge_cases_and_canonical_proto3_json() {
    let (empty_book_max_u64, sub_req, auth_req, auth_err) = build_edge_cases();

    let wire_empty = assert_parity_and_json(
        "edge_empty_book_max_u64",
        &empty_book_max_u64,
        78,
        0x3af5f38870b3ed9a,
    );
    let empty_view = proto::RealtimeStreamServerMessageView::decode_view(&wire_empty).unwrap();
    match empty_view.message {
        Some(proto::realtime_stream_server_message::MessageView::Data(ref d)) => {
            assert_eq!(d.sequence, u64::MAX);
            assert_eq!(d.occurred_at_epoch_ms, u64::MAX - 1);
            assert_eq!(d.market_id, Some(""));
            assert_eq!(d.account_id, None);
        }
        _ => panic!("expected Data view for edge_empty_book_max_u64"),
    }

    // Verify canonical proto3 JSON encodes u64::MAX as a quoted decimal string
    let json_max = serde_json::to_string(&empty_book_max_u64).unwrap();
    assert!(json_max.contains("\"18446744073709551615\""));
    assert!(json_max.contains("\"occurredAtEpochMs\":\"18446744073709551614\""));

    let wire_sub =
        assert_parity_and_json("edge_subscribe_request", &sub_req, 88, 0xe644ed4cd73f0dc1);
    let sub_view = proto::RealtimeStreamSubscribeRequestView::decode_view(&wire_sub).unwrap();
    assert_eq!(sub_view.snapshot_sequence, Some(0));
    assert_eq!(sub_view.from_sequence, Some(u64::MAX));
    assert_eq!(sub_view.replay_from_projection, Some(false));
    assert_eq!(sub_view.limit, Some(0));

    let wire_auth_req =
        assert_parity_and_json("edge_auth_request", &auth_req, 29, 0x22df77af06b52325);
    let auth_req_view = proto::TraderWsAuthRequestView::decode_view(&wire_auth_req).unwrap();
    match auth_req_view.credential {
        Some(proto::trader_ws_auth_request::CredentialView::Ticket(t)) => {
            assert_eq!(t, "ws-ticket-unicode-✓");
            assert_borrowed_from_wire(t, &wire_auth_req, "auth_req.ticket");
        }
        _ => panic!("expected Ticket credential view"),
    }

    let wire_auth_err =
        assert_parity_and_json("edge_auth_error", &auth_err, 41, 0x56a73d809589fc30);
    let auth_err_view =
        proto::RealtimeStreamServerMessageView::decode_view(&wire_auth_err).unwrap();
    match auth_err_view.message {
        Some(proto::realtime_stream_server_message::MessageView::AuthError(ref e)) => {
            assert_eq!(e.code, "TICKET_EXPIRED");
            assert_eq!(e.realtime_ticket_failure, Some("expired_at_edge"));
            assert_borrowed_from_wire(
                e.realtime_ticket_failure.unwrap(),
                &wire_auth_err,
                "auth_err.realtime_ticket_failure",
            );
        }
        _ => panic!("expected AuthError view"),
    }
}
