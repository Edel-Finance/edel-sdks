# Rust Protobuf Benchmark and Parity Report: `prost` vs `anthropics/buffa`

Measured on `contracts/realtime-streams.proto` (v0.2.137), encoding and decoding a 50-level `RealtimeMarketBookPayload` wrapped in `RealtimeStreamServerMessage` (`3,717` wire bytes, `20,000` iterations, `cargo run --release --example proto_bench` on Apple Silicon).

## Benchmark Results

| Metric                | `prost` 0.13.5 (`main`)              | `buffa` 0.9.2 (`exp/rust-buffa`)       | Delta                                    |
| --------------------- | ------------------------------------ | -------------------------------------- | ---------------------------------------- |
| Wire size             | 3,717 bytes                          | 3,717 bytes                            | Exact wire parity                        |
| Owned binary decode   | 7,998.9 ns/op                        | 6,225.0 ns/op                          | 1.28x faster (-22.2%)                    |
| Zero-copy view decode | Not supported                        | 2,925.0 ns/op                          | 2.73x faster than `prost` owned (-63.4%) |
| Binary encode         | 1,994.3 ns/op                        | 1,458.3 ns/op                          | 1.37x faster (-26.9%)                    |
| JSON decode           | 11,273.0 ns/op (non-canonical serde) | 11,984.5 ns/op (canonical proto3 JSON) | +6.3% (strict proto3 JSON)               |
| JSON payload size     | 8,580 bytes                          | 8,319 bytes                            | -3.0% smaller                            |
| Generated Rust source | ~87 KB                               | ~3.2 MB (owned + views + JSON)         | Larger codegen output                    |
| Release build time    | 7.77 s                               | 14.77 s                                | +7.00 s                                  |

## Cross-Runtime Wire Parity Suite (`tests/proto_parity.rs`)

All 13 fixtures across 10 message families from `contracts/realtime-streams.proto` were encoded with `prost` 0.13.5 and verified byte-for-byte against `buffa` 0.9.2 using exact wire length and FNV-1a 64-bit digest assertions, alongside zero-copy `decode_view` buffer-borrowing checks and strict canonical proto3 JSON round-trips:

| Fixture                   | Message Family                                                          | Wire Bytes | Golden FNV-1a 64 (`prost` == `buffa`) | Zero-Copy View | Canonical Proto3 JSON |
| ------------------------- | ----------------------------------------------------------------------- | ---------- | ------------------------------------- | -------------- | --------------------- |
| `orderbook_snapshot_50`   | `RealtimeMarketBookPayload` (50 bids + 50 asks + checkpoint)            | 3,783      | `0x66423e7b9db65b5e`                  | PASS           | PASS                  |
| `orderbook_delta_ccxt`    | `RealtimeMarketOrderbookPayload` (CCXT delta + `OrderbookLevel`)        | 282        | `0xb5e3362b6b515fa4`                  | PASS           | PASS                  |
| `market_trade`            | `RealtimeMarketTradePayload` (`OrderSides::Buy`)                        | 167        | `0x3f6cce6d48eec889`                  | PASS           | PASS                  |
| `market_ticker_full`      | `RealtimeMarketTickerPayload` (all optionals)                           | 228        | `0xa87dbe810ae1ba05`                  | PASS           | PASS                  |
| `market_candle`           | `RealtimeMarketCandlePayload` (`MarketDataCandleSeries::Mark`)          | 198        | `0x13ece8c45df405b2`                  | PASS           | PASS                  |
| `account_order`           | `RealtimeAccountOrderPayload` (Unicode + bools + optionals)             | 318        | `0x40e26f81062c58a0`                  | PASS           | PASS                  |
| `heartbeat`               | `RealtimeStreamHeartbeat` (subscriptions + checkpoint)                  | 143        | `0x693744cffee2ea1c`                  | PASS           | PASS                  |
| `error_frame`             | `RealtimeStreamError` (Unicode `safe_message`)                          | 164        | `0xf3a4c88d8b7c6bb5`                  | PASS           | PASS                  |
| `subscribe_accepted`      | `RealtimeStreamSubscribeAccepted` (replay + account snapshot)           | 396        | `0x05ed9321fcc3a5d8`                  | PASS           | PASS                  |
| `edge_empty_book_max_u64` | Empty lists + `u64::MAX` timestamps + `Some("")` vs `None`              | 78         | `0x3af5f38870b3ed9a`                  | PASS           | PASS                  |
| `edge_subscribe_request`  | `RealtimeStreamSubscribeRequest` (`Some(0)`, `Some(false)`, `u64::MAX`) | 88         | `0xe644ed4cd73f0dc1`                  | PASS           | PASS                  |
| `edge_auth_request`       | `TraderWsAuthRequest` (oneof `Ticket` with Unicode)                     | 29         | `0x22df77af06b52325`                  | PASS           | PASS                  |
| `edge_auth_error`         | `TraderWsAuthError`                                                     | 41         | `0x56a73d809589fc30`                  | PASS           | PASS                  |

## Adoption Decision

`buffa` 0.9.2 achieves 100% byte-for-byte wire parity with `prost` 0.13.5 across all tested message families and edge cases, beats `prost` on owned decode (1.28x faster) and binary encode (1.37x faster), unlocks true zero-copy view decoding (2.73x faster than `prost` owned), and adds native canonical proto3 JSON serialization. Adopted as the default Protobuf runtime for `edel-sdk`.
