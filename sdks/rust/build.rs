use serde_json::Value;
use std::env;
use std::fmt::Write as _;
use std::fs;
use std::path::{Path, PathBuf};

fn to_snake_case(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 8);
    let chars: Vec<char> = input.chars().collect();
    for (i, &c) in chars.iter().enumerate() {
        if c.is_ascii_alphanumeric() {
            if c.is_ascii_uppercase() {
                let prev_lower_or_digit =
                    i > 0 && (chars[i - 1].is_ascii_lowercase() || chars[i - 1].is_ascii_digit());
                let next_lower = i + 1 < chars.len() && chars[i + 1].is_ascii_lowercase();
                if i > 0
                    && !out.ends_with('_')
                    && (prev_lower_or_digit || (chars[i - 1].is_ascii_uppercase() && next_lower))
                {
                    out.push('_');
                }
                out.push(c.to_ascii_lowercase());
            } else {
                out.push(c);
            }
        } else if !out.is_empty() && !out.ends_with('_') {
            out.push('_');
        }
    }
    let trimmed = out.trim_matches('_').to_string();
    match trimmed.as_str() {
        "type" | "match" | "move" | "ref" | "self" | "super" | "crate" | "fn" | "let" | "in"
        | "as" | "async" | "await" | "loop" | "mod" | "pub" | "use" => format!("r#{trimmed}"),
        _ => trimmed,
    }
}

fn to_pascal_case(input: &str) -> String {
    input
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|part| !part.is_empty())
        .map(|part| {
            let mut chars = part.chars();
            match chars.next() {
                Some(first) => {
                    let mut s = String::new();
                    s.push(first.to_ascii_uppercase());
                    s.push_str(&chars.as_str().to_ascii_lowercase());
                    s
                }
                None => String::new(),
            }
        })
        .collect()
}

fn extract_path_params(path: &str) -> Vec<String> {
    let mut params = Vec::new();
    let mut rest = path;
    while let Some(start) = rest.find('{') {
        let after = &rest[start + 1..];
        if let Some(end) = after.find('}') {
            params.push(after[..end].to_string());
            rest = &after[end + 1..];
        } else {
            break;
        }
    }
    params
}

fn generate_openapi_operations(
    openapi_path: &Path,
    out_dir: &Path,
) -> Result<(), Box<dyn std::error::Error>> {
    println!("cargo:rerun-if-changed={}", openapi_path.display());
    let raw = fs::read_to_string(openapi_path)?;
    let spec: Value = serde_json::from_str(&raw)?;

    let mut ops: Vec<(String, String, String, String, Vec<String>, bool)> = Vec::new();
    if let Some(paths) = spec.get("paths").and_then(Value::as_object) {
        for (path_template, path_item) in paths {
            let Some(item_obj) = path_item.as_object() else {
                continue;
            };
            for method in ["get", "post", "put", "patch", "delete"] {
                let Some(op) = item_obj.get(method).and_then(Value::as_object) else {
                    continue;
                };
                let Some(op_id) = op.get("operationId").and_then(Value::as_str) else {
                    continue;
                };
                let method_name = to_snake_case(op_id);
                let path_params = extract_path_params(path_template);
                let has_body = op.contains_key("requestBody");
                ops.push((
                    op_id.to_string(),
                    method_name,
                    method.to_ascii_uppercase(),
                    path_template.to_string(),
                    path_params,
                    has_body,
                ));
            }
        }
    }

    let mut code = String::with_capacity(64 * 1024);
    code.push_str("// Auto-generated from contracts/external-rest.openapi.json by build.rs.\n\n");
    code.push_str("#[derive(Debug, Clone, Copy, PartialEq, Eq)]\n");
    code.push_str("pub struct OpenApiOperation {\n");
    code.push_str("    pub operation_id: &'static str,\n");
    code.push_str("    pub method_name: &'static str,\n");
    code.push_str("    pub method: &'static str,\n");
    code.push_str("    pub path: &'static str,\n");
    code.push_str("    pub path_params: &'static [&'static str],\n");
    code.push_str("    pub has_body: bool,\n");
    code.push_str("}\n\n");

    code.push_str("pub const OPENAPI_OPERATIONS: &[OpenApiOperation] = &[\n");
    for (op_id, method_name, method, path_template, path_params, has_body) in &ops {
        let params_lit = path_params
            .iter()
            .map(|p| format!("{p:?}"))
            .collect::<Vec<_>>()
            .join(", ");
        let _ = writeln!(
            code,
            "    OpenApiOperation {{ operation_id: {op_id:?}, method_name: {method_name:?}, method: {method:?}, path: {path_template:?}, path_params: &[{params_lit}], has_body: {has_body} }},"
        );
    }
    code.push_str("];\n\n");

    code.push_str("pub fn find_openapi_operation(operation_id: &str) -> Option<&'static OpenApiOperation> {\n");
    code.push_str("    OPENAPI_OPERATIONS.iter().find(|op| op.operation_id == operation_id)\n");
    code.push_str("}\n\n");

    code.push_str("pub struct EdelOperationsClient<'a> {\n");
    code.push_str("    client: &'a crate::EdelClient,\n");
    code.push_str("}\n\n");

    code.push_str("impl<'a> EdelOperationsClient<'a> {\n");
    code.push_str("    pub fn new(client: &'a crate::EdelClient) -> Self {\n");
    code.push_str("        Self { client }\n");
    code.push_str("    }\n\n");
    code.push_str("    pub async fn call(\n");
    code.push_str("        &self,\n");
    code.push_str("        operation_id: &str,\n");
    code.push_str("        params: crate::OperationCallParams,\n");
    code.push_str("    ) -> Result<serde_json::Value, crate::EdelError> {\n");
    code.push_str("        self.client.call_operation(operation_id, params).await\n");
    code.push_str("    }\n\n");

    for (op_id, method_name, _method, _path_template, _path_params, _has_body) in &ops {
        let _ = writeln!(
            code,
            "    pub async fn {method_name}(&self, params: crate::OperationCallParams) -> Result<serde_json::Value, crate::EdelError> {{\n        self.client.call_operation({op_id:?}, params).await\n    }}\n"
        );
    }

    code.push_str("}\n");

    fs::write(out_dir.join("openapi_operations.rs"), code)?;
    Ok(())
}

fn generate_asyncapi_channels(
    asyncapi_path: &Path,
    out_dir: &Path,
) -> Result<(), Box<dyn std::error::Error>> {
    println!("cargo:rerun-if-changed={}", asyncapi_path.display());
    let raw = fs::read_to_string(asyncapi_path)?;
    let spec: Value = serde_json::from_str(&raw)?;

    let mut channels: Vec<(String, String, String)> = Vec::new();
    if let Some(ch_obj) = spec.get("channels").and_then(Value::as_object) {
        for ch_name in ch_obj.keys() {
            channels.push((
                ch_name.to_string(),
                to_pascal_case(ch_name),
                to_snake_case(ch_name),
            ));
        }
    }

    let mut code = String::with_capacity(8 * 1024);
    code.push_str("// Auto-generated from contracts/asyncapi.json by build.rs.\n\n");

    code.push_str("pub const ASYNCAPI_CHANNELS: &[&str] = &[\n");
    for (name, _, _) in &channels {
        let _ = writeln!(code, "    {name:?},");
    }
    code.push_str("];\n\n");

    code.push_str("#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]\n");
    code.push_str("pub enum AsyncApiChannel {\n");
    for (_, variant, _) in &channels {
        let _ = writeln!(code, "    {variant},");
    }
    code.push_str("}\n\n");

    code.push_str("impl AsyncApiChannel {\n");
    code.push_str("    pub const ALL: &'static [AsyncApiChannel] = &[\n");
    for (_, variant, _) in &channels {
        let _ = writeln!(code, "        AsyncApiChannel::{variant},");
    }
    code.push_str("    ];\n\n");

    code.push_str("    pub const fn as_str(self) -> &'static str {\n");
    code.push_str("        match self {\n");
    for (name, variant, _) in &channels {
        let _ = writeln!(code, "            AsyncApiChannel::{variant} => {name:?},");
    }
    code.push_str("        }\n");
    code.push_str("    }\n\n");

    code.push_str("    pub fn from_name(name: &str) -> Option<Self> {\n");
    code.push_str("        match name {\n");
    for (name, variant, _) in &channels {
        let _ = writeln!(
            code,
            "            {name:?} => Some(AsyncApiChannel::{variant}),"
        );
    }
    code.push_str("            _ => None,\n");
    code.push_str("        }\n");
    code.push_str("    }\n");
    code.push_str("}\n\n");

    code.push_str("pub struct EdelRealtimeChannels<'a> {\n");
    code.push_str("    realtime: &'a mut crate::EdelRealtimeClient,\n");
    code.push_str("}\n\n");

    code.push_str("impl<'a> EdelRealtimeChannels<'a> {\n");
    code.push_str("    pub fn new(realtime: &'a mut crate::EdelRealtimeClient) -> Self {\n");
    code.push_str("        Self { realtime }\n");
    code.push_str("    }\n\n");

    for (_, variant, snake) in &channels {
        let _ = writeln!(
            code,
            "    pub async fn subscribe_{snake}(\n        &mut self,\n        market_id: Option<&str>,\n        account_id: Option<&str>,\n    ) -> Result<(), crate::EdelError> {{\n        self.realtime.subscribe_channel(AsyncApiChannel::{variant}, market_id, account_id).await\n    }}\n"
        );
    }

    code.push_str("}\n");

    fs::write(out_dir.join("asyncapi_channels.rs"), code)?;
    Ok(())
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?);
    let bundled_contracts = manifest_dir.join("contracts");
    let contracts_dir = if bundled_contracts.is_dir() {
        bundled_contracts
    } else {
        manifest_dir.join("../../contracts")
    };
    let proto_src = contracts_dir.join("realtime-streams.proto");
    println!("cargo:rerun-if-changed={}", proto_src.display());

    let out_dir = PathBuf::from(env::var("OUT_DIR")?);

    generate_openapi_operations(&contracts_dir.join("external-rest.openapi.json"), &out_dir)?;
    generate_asyncapi_channels(&contracts_dir.join("asyncapi.json"), &out_dir)?;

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

    buffa_build::Config::new()
        .files(&[&staged_proto])
        .includes(&[&out_dir])
        .generate_views(true)
        .generate_json(true)
        .compile()?;

    Ok(())
}
