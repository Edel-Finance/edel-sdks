# Rust Protobuf Benchmark: `prost` vs `anthropics/buffa` (`exp/rust-buffa`)

Measured on `contracts/realtime-streams.proto` (v0.2.137), encoding and decoding a 50-level `RealtimeMarketBookPayload` wrapped in `RealtimeStreamServerMessage` (`3,717` wire bytes, `20,000` iterations, `cargo run --release --example proto_bench` on Apple Silicon).

## Benchmark Results

| Metric | `prost` 0.13.5 (`main`) | `buffa` 0.9.2 (`exp/rust-buffa`) | Delta |
| --- | --- | --- | --- |
| Wire size | 3,717 bytes | 3,717 bytes | Exact wire parity |
| Owned binary decode | 9,566.1 ns/op | 7,516.5 ns/op | 1.27x faster (-21.4%) |
| Zero-copy view decode | Not supported | 2,962.3 ns/op | 3.23x faster than `prost` owned (-69.0%) |
| Binary encode | 2,072.7 ns/op | 1,456.0 ns/op | 1.42x faster (-29.8%) |
| JSON decode | 11,072.7 ns/op (non-canonical serde) | 12,838.5 ns/op (canonical proto3 JSON) | +15.9% (strict proto3 JSON) |
| JSON payload size | 8,580 bytes | 8,319 bytes | -3.0% smaller |
| Generated Rust source | ~87 KB | ~3.2 MB (owned + views + JSON) | Larger codegen output |
| Release build time | 13.11 s | 17.32 s | +4.21 s |

## Bugs and Ergonomics Notes

- Zero runtime or codegen bugs hit on `contracts/realtime-streams.proto` with `buffa` 0.9.2 (`buffa-build` + `buffa-types` + `protoc-bin-vendored`).
- Canonical proto3 JSON (`camelCase` field names, stringified `uint64`, flattened oneofs, `null_as_default`) works natively without custom serde wrappers.
- Zero-copy views (`RealtimeStreamServerMessageView::decode_view`) borrow `&str` directly from the WebSocket frame buffer, cutting per-frame decode latency by 69% for high-frequency market makers.
- Struct literals require `..Default::default()` because of `#[doc(hidden)] pub __buffa_unknown_fields: UnknownFields`, and oneof message variants are `Box<T>` (which keeps enum stack size small).
