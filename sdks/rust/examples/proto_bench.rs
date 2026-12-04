use edel_sdk::proto;
use prost::Message;
use std::hint::black_box;
use std::time::Instant;

fn build_orderbook_frame(levels: usize) -> proto::RealtimeStreamServerMessage {
    let mut bids = Vec::with_capacity(levels);
    let mut asks = Vec::with_capacity(levels);
    for i in 0..levels {
        bids.push(proto::realtime_market_book_payload::RealtimeMarketBookPayloadBidsItem {
            price_atoms: format!("{}", 420_000 - i * 10),
            price: format!("0.{}", 420_000 - i * 10),
            size_atoms: format!("{}", 10_000_000 + i * 1_000),
            size: format!("{}.0", 10 + i),
        });
        asks.push(proto::realtime_market_book_payload::RealtimeMarketBookPayloadAsksItem {
            price_atoms: format!("{}", 420_100 + i * 10),
            price: format!("0.{}", 420_100 + i * 10),
            size_atoms: format!("{}", 10_000_000 + i * 1_000),
            size: format!("{}.0", 10 + i),
        });
    }

    proto::RealtimeStreamServerMessage {
        message: Some(proto::realtime_stream_server_message::Message::Data(
            proto::RealtimeStreamDataMessage {
                version: "realtime-contract/v1".to_string(),
                message_id: "msg-bench-book-1".to_string(),
                r#type: "data".to_string(),
                channel: "market.book".to_string(),
                sequence: 123_456,
                occurred_at_epoch_ms: 1_733_350_000_000,
                visibility: "public".to_string(),
                market_id: Some("CC-USDCx".to_string()),
                account_id: None,
                environment: Some("mainnet".to_string()),
                checkpoint: None,
                payload: Some(proto::realtime_stream_data_message::Payload::MarketBook(
                    proto::RealtimeMarketBookPayload {
                        market_id: "CC-USDCx".to_string(),
                        snapshot_sequence: 123_456,
                        bids,
                        asks,
                    },
                )),
            },
        )),
    }
}

fn main() {
    let msg = build_orderbook_frame(50);
    let wire = msg.encode_to_vec();
    let iterations: u64 = 20_000;

    // Warmup
    for _ in 0..1_000 {
        let decoded = proto::RealtimeStreamServerMessage::decode(black_box(wire.as_slice())).unwrap();
        black_box(decoded);
    }

    let t0 = Instant::now();
    for _ in 0..iterations {
        let decoded = proto::RealtimeStreamServerMessage::decode(black_box(wire.as_slice())).unwrap();
        black_box(decoded);
    }
    let decode_elapsed = t0.elapsed();

    let t1 = Instant::now();
    for _ in 0..iterations {
        let bytes = black_box(&msg).encode_to_vec();
        black_box(bytes);
    }
    let encode_elapsed = t1.elapsed();

    let json = serde_json::to_string(&msg).unwrap();
    let t2 = Instant::now();
    for _ in 0..iterations {
        let parsed: proto::RealtimeStreamServerMessage =
            serde_json::from_str(black_box(json.as_str())).unwrap();
        black_box(parsed);
    }
    let json_elapsed = t2.elapsed();

    println!("runtime=prost");
    println!("wire_bytes={}", wire.len());
    println!("json_bytes={}", json.len());
    println!("iterations={iterations}");
    println!(
        "decode_owned_ns_per_op={:.1}",
        decode_elapsed.as_nanos() as f64 / iterations as f64
    );
    println!(
        "encode_ns_per_op={:.1}",
        encode_elapsed.as_nanos() as f64 / iterations as f64
    );
    println!(
        "json_decode_ns_per_op={:.1}",
        json_elapsed.as_nanos() as f64 / iterations as f64
    );
}
