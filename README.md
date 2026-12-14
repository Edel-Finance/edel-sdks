![Edel SDKs](./assets/banner.jpg)

# Edel SDKs

Official multi-language SDKs and embeddable Swap Widget for **Edel Markets** (MainNet and TestNet), generated with 100% open-source local tooling directly from production backend contracts.

## Architecture

`edel-perps-backend` publishes canonical API contracts on every production release (`external-rest.openapi.json`, `asyncapi.json`, `realtime-streams.proto`, and `realtime-stream-contract.json`). On every successful production deploy, `sync-contracts.yml` pulls the tagged contracts into `contracts/`, verifies SHA-256 digests and release boundaries, and regenerates all language clients locally with zero external SaaS dependencies.

Each SDK follows a 2-layer architecture:

1. **Thin handwritten core (~150 lines)**: MainNet/TestNet routing, bearer authentication, automatic `Idempotency-Key` UUID injection on mutating calls, bounded exponential backoff retries, and resilient WebSocket heartbeats/reconnects.
2. **100% auto-generated bindings**: REST operations and types from OpenAPI 3.1 (`@hey-api/openapi-ts`, `openapi-python-client`, `progenitor`), plus realtime schemas from Protobuf (`buf generate` with local `protoc-gen-es`, `betterproto`, and `prost`).

```mermaid
flowchart LR
  Backend["edel-perps-backend (Production Release)"] --> Contracts["OpenAPI 3.1 + AsyncAPI 3.1 + Protobuf"]
  Contracts --> Pipeline["edel-sdks (Local buf + OpenAPI Generators)"]
  Pipeline --> TS["TypeScript (@edel-finance/sdk)"]
  Pipeline --> PY["Python (edel-finance)"]
  Pipeline --> RS["Rust (edel-sdk)"]
  Pipeline --> Widget["Swap Widget (@edel-finance/swap-widget)"]
```

## Supported Networks

| Network | REST Base URL                  | Realtime WebSocket URL                              |
| ------- | ------------------------------ | --------------------------------------------------- |
| MainNet | `https://mainnet.edel-api.xyz` | `wss://realtime-mainnet.edel-api.xyz/streams/v1/ws` |
| TestNet | `https://testnet.edel-api.xyz` | `wss://realtime-testnet.edel-api.xyz/streams/v1/ws` |

## Quickstart

### TypeScript (`@edel-finance/sdk`)

```ts
import { EdelClient } from "@edel-finance/sdk";

const client = new EdelClient({
  network: "mainnet",
  apiKey: process.env.EDEL_API_KEY,
});

const markets = await client.request("/v1/markets");
console.log(markets);

const ws = client.realtime();
ws.onMessage((frame) => console.log("stream frame:", frame));
ws.connect();
```

### Python (`edel-finance`)

```python
import asyncio
import os
from edel_finance import EdelClient

async def main() -> None:
    async with EdelClient(network="mainnet", api_key=os.environ.get("EDEL_API_KEY")) as client:
        markets = await client.request("GET", "/v1/markets")
        print(markets)

asyncio.run(main())
```

### Rust (`edel-sdk`)

```rust
use edel_sdk::{EdelClient, EdelClientConfig, EdelNetwork};
use reqwest::Method;
use serde_json::Value;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = EdelClient::new(EdelClientConfig {
        network: EdelNetwork::Mainnet,
        bearer_token: std::env::var("EDEL_API_KEY").ok(),
        ..Default::default()
    });

    let markets: Value = client.request::<(), Value>(Method::GET, "/v1/markets", None, None).await?;
    println!("{markets}");
    Ok(())
}
```

### Embeddable Swap Widget (`@edel-finance/swap-widget`)

Supports React (`EdelSwapWidget` with Supa Wallet `@edel-finance/swap-widget/supa` and Loop Wallet `@edel-finance/swap-widget/loop`), Shadow DOM `<edel-swap-widget>` Web Component, and standalone hosted iframe embedding (`https://swaps.edel.finance/embed`) with typed `postMessage` events for non-React frameworks. See [`ui/swap-widget/README.md`](./ui/swap-widget/README.md) for examples and interactive Storybook commands.

#### React Component

```tsx
import { EdelSwapWidget } from "@edel-finance/swap-widget";

export function SwapPage() {
  return (
    <EdelSwapWidget
      network="mainnet"
      businessId="your-business-id"
      defaultFrom="CC"
      defaultTo="USDCx"
      theme="dark"
    />
  );
}
```

#### 3-Line Standalone iframe Embed

```html
<iframe
  src="https://swaps.edel.finance/embed?network=mainnet&businessId=your-business-id&from=CC&to=USDCx&theme=dark"
  title="Edel Swap Widget" width="100%" height="560" allow="clipboard-write"
  style="border:0;border-radius:18px;overflow:hidden;max-width:440px;">
</iframe>
```

## Swap RFQ Settlement Party and Partner Settings

- **Auto-resolved RFQ settlement party ID**: Integrators and headless bots never configure or pass Edel Markets' RFQ settlement party ID. The backend determines it automatically for the active network and returns it on every created swap order (`order.settlementPartyId` / `order.allocationInstructions.receiver.owner`). Use `resolveSwapSettlementPartyId(order)` (TypeScript), `get_swap_settlement_party_id(order)` (Python), or `swap_settlement_party_id(&order)` (Rust). Optional `receiverPartyId` on order creation is strictly the user destination wallet for swap output.
- **Zero required partner origins**: Partner Swaps settings only require `integratorFeeBps` and `beneficiaryPartyId`. `allowedOrigins` is optional and defaults automatically to `["*"]` across `updateOrganizationSwapsSettings` (TypeScript), `update_organization_swaps_settings` (Python and Rust), and the Swap Widget.

## Local Development

```bash
# Verify contract SHA-256 digests and boundary guards
node scripts/generate-sdks.mjs --verify-only

# Regenerate all SDK bindings locally
node scripts/generate-sdks.mjs
```

## Repository Layout

- `contracts/`: Production API contracts synced from `Edel-Finance/edel-perps-backend` (`v0.2.137`) and `manifest.json`.
- `sdks/typescript/`: `@edel-finance/sdk` package.
- `sdks/python/`: `edel-finance` package.
- `sdks/rust/`: `edel-sdk` crate (plus `exp/rust-buffa` benchmark branch for evaluating `anthropics/buffa` against `prost`).
- `ui/swap-widget/`: `@edel-finance/swap-widget` React component, Web Component, and iframe embed specification.
- `scripts/generate-sdks.mjs`: Contract verifier and local codegen orchestrator.
- `buf.yaml` / `buf.gen.yaml`: Local Buf CLI configuration for Protobuf generation.
