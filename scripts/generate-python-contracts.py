#!/usr/bin/env python3
"""Deterministic, zero-SaaS local Python model generator from Edel contracts.

Reads:
  - contracts/external-rest.openapi.json -> sdks/python/src/edel_finance/generated/rest_models.py
  - contracts/realtime-streams.proto     -> sdks/python/src/edel_finance/generated/proto_models.py
"""

from __future__ import annotations

import json
import keyword
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CONTRACTS_DIR = ROOT / "contracts"
OUT_DIR = ROOT / "sdks/python/src/edel_finance/generated"


def _safe_field_name(name: str) -> str:
    clean = re.sub(r"[^a-zA-Z0-9_]", "_", name)
    if not clean or clean[0].isdigit():
        clean = f"f_{clean}"
    if keyword.iskeyword(clean) or clean in {
        "model_config",
        "model_fields",
        "schema",
        "copy",
        "dict",
        "json",
    }:
        clean = f"{clean}_"
    return clean


def _schema_to_py_type(schema: dict[str, Any], known: set[str]) -> str:
    if not isinstance(schema, dict):
        return "Any"
    if "$ref" in schema:
        ref_name = schema["$ref"].split("/")[-1]
        return ref_name if ref_name in known else "Any"
    if "anyOf" in schema:
        parts = []
        nullable = False
        for item in schema["anyOf"]:
            if isinstance(item, dict) and item.get("type") == "null":
                nullable = True
            else:
                parts.append(_schema_to_py_type(item, known))
        unique = list(dict.fromkeys(parts)) or ["Any"]
        base = " | ".join(unique)
        return f"{base} | None" if nullable else base
    if "oneOf" in schema:
        parts = [_schema_to_py_type(item, known) for item in schema["oneOf"]]
        return " | ".join(dict.fromkeys(parts)) or "Any"
    if "enum" in schema:
        vals = [v for v in schema["enum"] if isinstance(v, (str, int, bool))]
        if vals:
            return f"Literal[{', '.join(repr(v) for v in vals)}]"
        return "Any"

    t = schema.get("type")
    if isinstance(t, list):
        non_null = [x for x in t if x != "null"]
        nullable = "null" in t
        inner = (
            _schema_to_py_type({**schema, "type": non_null[0]}, known)
            if non_null
            else "Any"
        )
        return f"{inner} | None" if nullable else inner
    if t == "string":
        return "str"
    if t == "integer":
        return "int"
    if t == "number":
        return "float"
    if t == "boolean":
        return "bool"
    if t == "array":
        items = schema.get("items", {})
        return f"list[{_schema_to_py_type(items, known)}]"
    if t == "object":
        addl = schema.get("additionalProperties")
        if isinstance(addl, dict):
            return f"dict[str, {_schema_to_py_type(addl, known)}]"
        return "dict[str, Any]"
    return "Any"


def generate_rest_models() -> int:
    spec = json.loads(
        (CONTRACTS_DIR / "external-rest.openapi.json").read_text(encoding="utf-8")
    )
    schemas: dict[str, Any] = spec.get("components", {}).get("schemas", {})
    known = set(schemas.keys())

    lines: list[str] = [
        '"""Auto-generated Pydantic v2 models from contracts/external-rest.openapi.json.',
        "",
        "Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.",
        '"""',
        "",
        "from __future__ import annotations",
        "",
        "from typing import Any, Literal",
        "",
        "from pydantic import BaseModel, ConfigDict, Field",
        "",
    ]

    count = 0
    for name, schema in schemas.items():
        if not isinstance(schema, dict):
            continue
        if schema.get("type") == "object" or "properties" in schema:
            props = schema.get("properties", {})
            required = set(schema.get("required", []))
            lines.append(f"class {name}(BaseModel):")
            lines.append(
                '    model_config = ConfigDict(extra="allow", populate_by_name=True)'
            )
            if not props:
                lines.append("    pass")
            else:
                for prop_name, prop_schema in props.items():
                    py_name = _safe_field_name(prop_name)
                    py_type = _schema_to_py_type(prop_schema, known)
                    is_req = prop_name in required
                    alias_part = f'alias="{prop_name}"' if py_name != prop_name else ""
                    if is_req:
                        if alias_part:
                            lines.append(
                                f"    {py_name}: {py_type} = Field({alias_part})"
                            )
                        else:
                            lines.append(f"    {py_name}: {py_type}")
                    else:
                        opt_type = (
                            py_type
                            if py_type.endswith("| None")
                            else f"{py_type} | None"
                        )
                        if alias_part:
                            lines.append(
                                f"    {py_name}: {opt_type} = Field(default=None, {alias_part})"
                            )
                        else:
                            lines.append(f"    {py_name}: {opt_type} = None")
            lines.append("")
            count += 1
        else:
            py_type = _schema_to_py_type(schema, known)
            lines.append(f"{name} = {py_type}")
            lines.append("")
            count += 1

    # Emit compact endpoint index
    paths = spec.get("paths", {})
    lines.append("OPENAPI_OPERATIONS: dict[str, tuple[str, str]] = {")
    for path_str, path_item in paths.items():
        if not isinstance(path_item, dict):
            continue
        for method in ("get", "post", "put", "patch", "delete"):
            op = path_item.get(method)
            if isinstance(op, dict) and op.get("operationId"):
                op_id = op["operationId"]
                lines.append(f'    "{op_id}": ("{method.upper()}", "{path_str}"),')
    lines.append("}")
    lines.append("")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "rest_models.py").write_text("\n".join(lines), encoding="utf-8")
    return count


PROTO_SCALAR_MAP = {
    "string": "str",
    "bytes": "bytes",
    "bool": "bool",
    "int32": "int",
    "int64": "int",
    "uint32": "int",
    "uint64": "int",
    "sint32": "int",
    "sint64": "int",
    "fixed32": "int",
    "fixed64": "int",
    "sfixed32": "int",
    "sfixed64": "int",
    "float": "float",
    "double": "float",
}


def generate_proto_models() -> tuple[int, int]:
    src = (CONTRACTS_DIR / "realtime-streams.proto").read_text(encoding="utf-8")
    lines_raw = src.splitlines()

    enums: list[tuple[str, list[tuple[str, int]]]] = []
    messages: list[tuple[str, list[tuple[str, str, bool, bool]]]] = []

    stack: list[tuple[str, str]] = []  # (kind, name)
    current_enum: tuple[str, list[tuple[str, int]]] | None = None
    msg_fields: dict[str, list[tuple[str, str, bool, bool]]] = {}

    for raw in lines_raw:
        line = raw.split("//", 1)[0].strip()
        if not line or line.startswith(("syntax", "package", "reserved")):
            continue

        m_enum = re.match(r"^enum\s+(\w+)\s*\{$", line)
        if m_enum:
            name = m_enum.group(1)
            stack.append(("enum", name))
            current_enum = (name, [])
            continue

        m_msg = re.match(r"^message\s+(\w+)\s*\{$", line)
        if m_msg:
            name = m_msg.group(1)
            stack.append(("message", name))
            msg_fields.setdefault(name, [])
            continue

        m_oneof = re.match(r"^oneof\s+(\w+)\s*\{$", line)
        if m_oneof:
            stack.append(("oneof", m_oneof.group(1)))
            continue

        if line == "}":
            if stack:
                kind, name = stack.pop()
                if kind == "enum" and current_enum is not None:
                    enums.append(current_enum)
                    current_enum = None
                elif kind == "message":
                    messages.append((name, msg_fields.get(name, [])))
            continue

        if stack and stack[-1][0] == "enum" and current_enum is not None:
            m_val = re.match(r"^(\w+)\s*=\s*(\d+)\s*;$", line)
            if m_val:
                current_enum[1].append((m_val.group(1), int(m_val.group(2))))
            continue

        # Find enclosing message
        enclosing_msg = next((n for k, n in reversed(stack) if k == "message"), None)
        if enclosing_msg is None:
            continue

        in_oneof = bool(stack and stack[-1][0] == "oneof")

        # Handle v0.2.137 `repeated repeated string bids = 3;`
        m_rr = re.match(r"^repeated\s+repeated\s+(\w+)\s+(\w+)\s*=\s*\d+\s*;$", line)
        if m_rr:
            inner_t = PROTO_SCALAR_MAP.get(m_rr.group(1), m_rr.group(1))
            msg_fields[enclosing_msg].append(
                (m_rr.group(2), f"list[list[{inner_t}]]", False, True)
            )
            continue

        m_field = re.match(
            r"^(optional\s+|repeated\s+)?(\w+)\s+(\w+)\s*=\s*\d+\s*;$", line
        )
        if m_field:
            mod = (m_field.group(1) or "").strip()
            ftype = m_field.group(2)
            fname = m_field.group(3)
            py_base = PROTO_SCALAR_MAP.get(ftype, ftype)
            is_repeated = mod == "repeated"
            is_optional = mod == "optional" or in_oneof or ftype not in PROTO_SCALAR_MAP
            if is_repeated:
                py_t = f"list[{py_base}]"
            else:
                py_t = py_base
            msg_fields[enclosing_msg].append((fname, py_t, is_optional, is_repeated))

    out: list[str] = [
        '"""Auto-generated Pydantic v2 models from contracts/realtime-streams.proto.',
        "",
        "Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.",
        '"""',
        "",
        "from __future__ import annotations",
        "",
        "from enum import IntEnum",
        "from typing import Any",
        "",
        "from pydantic import BaseModel, ConfigDict, Field",
        "",
    ]

    for ename, vals in enums:
        out.append(f"class {ename}(IntEnum):")
        for k, v in vals:
            out.append(f"    {k} = {v}")
        out.append("")

    seen_msgs: set[str] = set()
    for mname, fields in messages:
        if mname in seen_msgs:
            continue
        seen_msgs.add(mname)
        out.append(f"class {mname}(BaseModel):")
        out.append(
            '    model_config = ConfigDict(extra="allow", populate_by_name=True)'
        )
        if not fields:
            out.append("    pass")
        else:
            for fname, py_t, is_opt, is_rep in fields:
                safe = _safe_field_name(fname)
                alias_arg = f', alias="{fname}"' if safe != fname else ""
                if is_rep:
                    out.append(
                        f"    {safe}: {py_t} = Field(default_factory=list{alias_arg})"
                    )
                elif is_opt or py_t.startswith('"'):
                    out.append(
                        f"    {safe}: {py_t} | None = Field(default=None{alias_arg})"
                    )
                elif py_t == "str":
                    out.append(f'    {safe}: str = Field(default=""{alias_arg})')
                elif py_t == "int":
                    out.append(f"    {safe}: int = Field(default=0{alias_arg})")
                elif py_t == "float":
                    out.append(f"    {safe}: float = Field(default=0.0{alias_arg})")
                elif py_t == "bool":
                    out.append(f"    {safe}: bool = Field(default=False{alias_arg})")
                else:
                    out.append(
                        f"    {safe}: {py_t} | None = Field(default=None{alias_arg})"
                    )
        out.append("")

    for mname in sorted(seen_msgs):
        out.append(f"{mname}.model_rebuild()")
    out.append("")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "__init__.py").write_text(
        '"""Auto-generated REST and Protobuf models for edel-finance."""\n',
        encoding="utf-8",
    )
    (OUT_DIR / "proto_models.py").write_text("\n".join(out), encoding="utf-8")
    return len(enums), len(seen_msgs)


def _to_snake(name: str) -> str:
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", name)
    s = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1_\2", s)
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    if keyword.iskeyword(s):
        s = f"{s}_"
    return s


def generate_rest_operations() -> int:
    spec = json.loads(
        (CONTRACTS_DIR / "external-rest.openapi.json").read_text(encoding="utf-8")
    )
    ops: list[dict[str, Any]] = []
    for path_str, path_item in spec.get("paths", {}).items():
        if not isinstance(path_item, dict):
            continue
        for method in ("get", "post", "put", "patch", "delete"):
            op = path_item.get(method)
            if not isinstance(op, dict) or not op.get("operationId"):
                continue
            op_id = str(op["operationId"])
            path_params = re.findall(r"\{([^}]+)\}", path_str)
            ops.append(
                {
                    "operation_id": op_id,
                    "method_name": _to_snake(op_id),
                    "method": method.upper(),
                    "path": path_str,
                    "path_params": path_params,
                    "has_body": bool(op.get("requestBody")),
                }
            )

    lines: list[str] = [
        '"""Auto-generated OpenAPI operation bindings from contracts/external-rest.openapi.json.',
        "",
        "Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.",
        '"""',
        "",
        "from __future__ import annotations",
        "",
        "import re",
        "import urllib.parse",
        "from dataclasses import dataclass",
        "from typing import Any",
        "",
        "",
        "@dataclass(frozen=True)",
        "class OpenApiOperationSpec:",
        "    operation_id: str",
        "    method_name: str",
        "    method: str",
        "    path: str",
        "    path_params: tuple[str, ...]",
        "    has_body: bool",
        "",
        "",
        "OPENAPI_OPERATION_SPECS: dict[str, OpenApiOperationSpec] = {",
    ]

    for op in ops:
        params_tuple = ", ".join(repr(p) for p in op["path_params"])
        if len(op["path_params"]) == 1:
            params_tuple += ","
        lines.append(
            f'    "{op["operation_id"]}": OpenApiOperationSpec('
            f'operation_id="{op["operation_id"]}", '
            f'method_name="{op["method_name"]}", '
            f'method="{op["method"]}", '
            f'path="{op["path"]}", '
            f"path_params=({params_tuple}), "
            f'has_body={op["has_body"]}),'
        )

    lines.extend(
        [
            "}",
            "",
            "",
            "def resolve_operation_path(",
            "    template: str, path_params: dict[str, Any] | None = None",
            ") -> str:",
            "    params = path_params or {}",
            "",
            "    def _replace(match: re.Match[str]) -> str:",
            "        key = match.group(1)",
            "        if key not in params or params[key] is None:",
            '            raise ValueError(f"Missing required path parameter: {key}")',
            '        return urllib.parse.quote(str(params[key]), safe="")',
            "",
            '    return re.sub(r"\\{([^}]+)\\}", _replace, template)',
            "",
            "",
            "class AsyncOperationsApi:",
            '    """Auto-generated async methods for every OpenAPI operation."""',
            "",
            "    def __init__(self, client: Any) -> None:",
            "        self._client = client",
            "",
            "    async def call(",
            "        self,",
            "        operation_id: str,",
            "        *,",
            "        path_params: dict[str, Any] | None = None,",
            "        params: dict[str, Any] | None = None,",
            "        json_body: Any = None,",
            "        headers: dict[str, str] | None = None,",
            "        idempotency_key: str | None = None,",
            "    ) -> Any:",
            "        spec = OPENAPI_OPERATION_SPECS[operation_id]",
            "        resolved = resolve_operation_path(spec.path, path_params)",
            "        return await self._client.request(",
            "            spec.method,",
            "            resolved,",
            "            json_body=json_body,",
            "            params=params,",
            "            headers=headers,",
            "            idempotency_key=idempotency_key,",
            "        )",
            "",
        ]
    )

    for op in ops:
        lines.extend(
            [
                f"    async def {op['method_name']}(",
                "        self,",
                "        *,",
                "        path_params: dict[str, Any] | None = None,",
                "        params: dict[str, Any] | None = None,",
                "        json_body: Any = None,",
                "        headers: dict[str, str] | None = None,",
                "        idempotency_key: str | None = None,",
                "    ) -> Any:",
                "        return await self.call(",
                f'            "{op["operation_id"]}",',
                "            path_params=path_params,",
                "            params=params,",
                "            json_body=json_body,",
                "            headers=headers,",
                "            idempotency_key=idempotency_key,",
                "        )",
                "",
            ]
        )

    lines.extend(
        [
            "class SyncOperationsApi:",
            '    """Auto-generated synchronous methods for every OpenAPI operation."""',
            "",
            "    def __init__(self, client: Any) -> None:",
            "        self._client = client",
            "",
            "    def call(",
            "        self,",
            "        operation_id: str,",
            "        *,",
            "        path_params: dict[str, Any] | None = None,",
            "        params: dict[str, Any] | None = None,",
            "        json_body: Any = None,",
            "        headers: dict[str, str] | None = None,",
            "        idempotency_key: str | None = None,",
            "    ) -> Any:",
            "        spec = OPENAPI_OPERATION_SPECS[operation_id]",
            "        resolved = resolve_operation_path(spec.path, path_params)",
            "        return self._client.request(",
            "            spec.method,",
            "            resolved,",
            "            json_body=json_body,",
            "            params=params,",
            "            headers=headers,",
            "            idempotency_key=idempotency_key,",
            "        )",
            "",
        ]
    )

    for op in ops:
        lines.extend(
            [
                f"    def {op['method_name']}(",
                "        self,",
                "        *,",
                "        path_params: dict[str, Any] | None = None,",
                "        params: dict[str, Any] | None = None,",
                "        json_body: Any = None,",
                "        headers: dict[str, str] | None = None,",
                "        idempotency_key: str | None = None,",
                "    ) -> Any:",
                "        return self.call(",
                f'            "{op["operation_id"]}",',
                "            path_params=path_params,",
                "            params=params,",
                "            json_body=json_body,",
                "            headers=headers,",
                "            idempotency_key=idempotency_key,",
                "        )",
                "",
            ]
        )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "rest_operations.py").write_text("\n".join(lines), encoding="utf-8")
    return len(ops)


def generate_asyncapi_channels() -> int:
    spec = json.loads((CONTRACTS_DIR / "asyncapi.json").read_text(encoding="utf-8"))
    channels = spec.get("channels", {})

    lines: list[str] = [
        '"""Auto-generated AsyncAPI channel bindings from contracts/asyncapi.json.',
        "",
        "Do not edit by hand. Regenerate with `python3 scripts/generate-python-contracts.py`.",
        '"""',
        "",
        "from __future__ import annotations",
        "",
        "from typing import Any",
        "",
        "ASYNCAPI_CHANNELS: tuple[str, ...] = (",
    ]

    for ch in channels:
        lines.append(f'    "{ch}",')
    lines.append(")")
    lines.append("")
    lines.append("ASYNCAPI_CHANNEL_SPECS: dict[str, dict[str, Any]] = {")
    for ch, meta in channels.items():
        addr = meta.get("address", ch)
        msgs = list((meta.get("messages") or {}).keys())
        lines.append(f'    "{ch}": {{"address": "{addr}", "messages": {msgs!r}}},')
    lines.append("}")
    lines.append("")
    lines.append("")
    lines.append("class RealtimeChannelsApi:")
    lines.append(
        '    """Auto-generated subscribe helpers for every AsyncAPI channel."""'
    )
    lines.append("")
    lines.append("    def __init__(self, realtime: Any) -> None:")
    lines.append("        self._realtime = realtime")
    lines.append("")

    for ch in channels:
        method_name = f"subscribe_{_to_snake(ch)}"
        lines.extend(
            [
                f"    async def {method_name}(",
                "        self,",
                "        *,",
                "        market_id: str | None = None,",
                "        account_id: str | None = None,",
                "    ) -> None:",
                f'        await self._realtime.subscribe("{ch}", market_id=market_id, account_id=account_id)',
                "",
            ]
        )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "asyncapi_channels.py").write_text("\n".join(lines), encoding="utf-8")
    return len(channels)


if __name__ == "__main__":
    rest_count = generate_rest_models()
    op_count = generate_rest_operations()
    ch_count = generate_asyncapi_channels()
    enum_count, msg_count = generate_proto_models()
    print(
        f"[python-codegen] Generated {rest_count} REST schemas, {op_count} OpenAPI operations, {ch_count} AsyncAPI channels, {enum_count} proto enums, {msg_count} proto messages."
    )
