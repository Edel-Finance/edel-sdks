use std::env;
use std::fs;
use std::path::PathBuf;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?);
    let proto_src = manifest_dir.join("../../contracts/realtime-streams.proto");
    println!("cargo:rerun-if-changed={}", proto_src.display());

    let out_dir = PathBuf::from(env::var("OUT_DIR")?);
    let staged_proto = out_dir.join("realtime-streams.proto");

    // Normalize the v0.2.137 upstream `repeated repeated string` orderbook level syntax
    // into a valid proto3 wrapper message without modifying the pinned contract file.
    let raw = fs::read_to_string(&proto_src)?;
    let normalized = if raw.contains("repeated repeated string") {
        let mut out = String::with_capacity(raw.len() + 128);
        for line in raw.lines() {
            if let Some(rest) = line.trim_start().strip_prefix("repeated repeated string ") {
                let indent = &line[..line.len() - line.trim_start().len()];
                out.push_str(indent);
                out.push_str("repeated OrderbookLevel ");
                out.push_str(rest);
                out.push('\n');
            } else {
                out.push_str(line);
                out.push('\n');
            }
        }
        out.push_str("\nmessage OrderbookLevel {\n  repeated string values = 1;\n}\n");
        out
    } else {
        raw
    };
    fs::write(&staged_proto, normalized)?;

    let protoc = protoc_bin_vendored::protoc_bin_path()?;
    env::set_var("PROTOC", protoc);

    let mut config = prost_build::Config::new();
    config.type_attribute(".", "#[derive(serde::Serialize, serde::Deserialize)]");
    config.compile_protos(&[&staged_proto], &[&out_dir])?;

    Ok(())
}
