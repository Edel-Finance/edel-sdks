#!/usr/bin/env node

/**
 * Orchestrates contract integrity verification and zero-SaaS multi-language SDK generation.
 *
 * Generators (100% open-source, executed locally):
 *   - TypeScript REST:  @hey-api/openapi-ts
 *   - Python REST:      openapi-python-client
 *   - Rust REST:        progenitor (via cargo-progenitor / build script)
 *   - Realtime Proto:   buf generate (local protoc-gen-es, betterproto, prost)
 *
 * Usage:
 *   node scripts/generate-sdks.mjs --verify-only
 *   node scripts/generate-sdks.mjs [--skip-missing-tools]
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const CONTRACTS_DIR = join(ROOT, "contracts");
const MANIFEST_PATH = join(CONTRACTS_DIR, "manifest.json");

const FORBIDDEN_PATTERNS = [
  { name: "DevNet reference", regex: /\bdevnet\b/i },
  { name: "Prediction Markets reference", regex: /\bprediction[_\s-]?market/i },
];

function sha256File(filePath) {
  const hash = createHash("sha256");
  hash.update(readFileSync(filePath));
  return hash.digest("hex");
}

function verifyContracts() {
  if (!existsSync(MANIFEST_PATH)) {
    throw new Error(`Missing contract manifest at ${MANIFEST_PATH}`);
  }

  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  if (!manifest.source?.releaseTag || !manifest.source?.commitSha) {
    throw new Error("Contract manifest must specify source.releaseTag and source.commitSha");
  }

  const files = manifest.files ?? {};
  const entries = Object.entries(files);
  if (entries.length === 0) {
    throw new Error("Contract manifest lists no contract files");
  }

  for (const [filename, meta] of entries) {
    const filePath = join(CONTRACTS_DIR, filename);
    if (!existsSync(filePath)) {
      throw new Error(`Contract file missing: contracts/${filename}`);
    }

    const actualSha = sha256File(filePath);
    if (actualSha !== meta.sha256) {
      throw new Error(
        `SHA-256 mismatch for contracts/${filename}: expected ${meta.sha256}, got ${actualSha}`,
      );
    }

    const content = readFileSync(filePath, "utf8");
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(content)) {
        throw new Error(
          `Contract boundary violation in contracts/${filename}: matched ${rule.name}`,
        );
      }
    }
  }

  const { repository, releaseTag, commitSha, supplements = [] } = manifest.source;
  const sources = [`${repository}@${releaseTag} (${commitSha.slice(0, 12)})`];
  for (const supplement of supplements) {
    if (!supplement.name || !/^[0-9a-f]{40}$/.test(supplement.commitSha)) {
      throw new Error("Every supplemental contract source needs a name and a full commit SHA");
    }
    sources.push(`${supplement.name} (${supplement.commitSha.slice(0, 12)})`);
  }
  console.log(`[contracts] Verified ${entries.length} contract files from ${sources.join(", ")}`);
  return manifest;
}

function commandExists(cmd) {
  const res = spawnSync("which", [cmd], { stdio: "ignore" });
  return res.status === 0;
}

function runStep(label, cmd, args, { skipMissingTools }) {
  if (!commandExists(cmd)) {
    const msg = `[generate] Tool "${cmd}" not found on PATH for step "${label}"`;
    if (skipMissingTools) {
      console.warn(`${msg} (skipping because --skip-missing-tools is set)`);
      return;
    }
    throw new Error(msg);
  }

  console.log(`[generate] Running ${label}: ${cmd} ${args.join(" ")}`);
  const res = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error(`Step "${label}" failed with exit code ${res.status}`);
  }
}

function main() {
  const args = new Set(process.argv.slice(2));
  const verifyOnly = args.has("--verify-only");
  const skipMissingTools = args.has("--skip-missing-tools");

  verifyContracts();

  if (verifyOnly) {
    console.log("[contracts] Verification complete (--verify-only).");
    return;
  }

  const openapiPath = join(CONTRACTS_DIR, "external-rest.openapi.json");

  mkdirSync(join(ROOT, "sdks/typescript/src/generated"), { recursive: true });
  mkdirSync(join(ROOT, "sdks/python/src/edel_finance/generated"), { recursive: true });
  mkdirSync(join(ROOT, "sdks/rust/src/generated"), { recursive: true });

  // 1. Realtime Protobuf bindings via 100% local Buf CLI
  runStep("Protobuf bindings (buf local)", "buf", ["generate"], { skipMissingTools });

  // 2. TypeScript REST client via @hey-api/openapi-ts and contract operation/channel wrappers
  runStep(
    "TypeScript REST client (@hey-api/openapi-ts)",
    "pnpm",
    [
      "--filter",
      "@edel-finance/sdk",
      "exec",
      "openapi-ts",
      "-i",
      openapiPath,
      "-o",
      join(ROOT, "sdks/typescript/src/generated/rest"),
    ],
    { skipMissingTools },
  );
  runStep("TypeScript OpenAPI + AsyncAPI bindings", "node", ["scripts/generate-ts-contracts.mjs"], {
    skipMissingTools,
  });

  // 3. Python REST + Protobuf + AsyncAPI bindings
  runStep(
    "Python contract bindings (generate-python-contracts.py)",
    "python3",
    ["scripts/generate-python-contracts.py"],
    { skipMissingTools },
  );

  // 4. Rust REST client via progenitor CLI
  runStep(
    "Rust REST client (progenitor)",
    "cargo",
    [
      "progenitor",
      "-i",
      openapiPath,
      "-o",
      join(ROOT, "sdks/rust/src/generated/rest"),
      "-n",
      "edel-sdk-rest",
      "-v",
      "0.1.0",
    ],
    { skipMissingTools },
  );

  console.log("[generate] All SDK generation steps completed.");
}

main();
