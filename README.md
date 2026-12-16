![Edel SDKs](./assets/banner.jpg)

# Edel SDKs

Official multi-language SDKs and embeddable Swap Widget for **Edel Markets** (MainNet and TestNet). Bindings are generated locally from pinned API contracts.

## Architecture

`edel-perps-backend` publishes canonical API contracts on every production release (`external-rest.openapi.json`, `asyncapi.json`, `realtime-streams.proto`, and `realtime-stream-contract.json`). On every successful production deploy, `sync-contracts.yml` pulls the tagged contracts into `contracts/`, verifies SHA-256 digests and release boundaries, and regenerates all language clients locally with zero external SaaS dependencies.

The manifest records the base release and any additional contract sources. Pre-IPO and referral operations are pinned separately until they ship in a release. Check the selected network for availability before using these methods.

Each SDK follows a 2-layer architecture.

1. **Handwritten clients** handle network selection, bearer authentication, idempotency, retries and WebSockets. Pre-IPO deposits require a key supplied by the caller.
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

### Pre-IPO campaigns and referral rewards

Start with a published campaign ID. It starts with `pic_`. Check the network, account, price, deadline, limits and fee before committing USDCx. A committed deposit stays locked until settlement or cancellation.

| Action                  | TypeScript                  | Python and Rust                |
| ----------------------- | --------------------------- | ------------------------------ |
| List campaigns          | `listPreIpoCampaigns`       | `list_pre_ipo_campaigns`       |
| Read terms              | `getPreIpoCampaign`         | `get_pre_ipo_campaign`         |
| Commit USDCx            | `depositPreIpoCampaign`     | `deposit_pre_ipo_campaign`     |
| Read allocations        | `getPreIpoAllocations`      | `get_pre_ipo_allocations`      |
| Read referral totals    | `getReferralSummary`        | `get_referral_summary`         |
| Read individual rewards | `getReferralAccruals`       | `get_referral_accruals`        |
| Watch demand            | `subscribePreIpoCampaign`   | `subscribe_pre_ipo_campaign`   |
| Watch allocations       | `subscribePreIpoAllocation` | `subscribe_pre_ipo_allocation` |

Pass amounts as exact integer strings in USDCx atoms. One USDCx is `"10000000000"` atoms. Save a unique key for each authorized deposit **before** sending it. Reuse that key and identical inputs on a retry. If the receipt says `pending`, reconcile the original request before submitting another deposit. For an organization, select its linked account explicitly. The following calls are alternatives for the same approved intent.

```ts
const receipt = await client.depositPreIpoCampaign(campaignId, { amountAtoms, accountId }, key);
```

```python
receipt = await client.deposit_pre_ipo_campaign(
    campaign_id, amount_atoms, account_id=account_id, idempotency_key=key
)
```

```rust
let receipt = client.deposit_pre_ipo_campaign(campaign_id, amount_atoms, key, Some(account_id)).await?;
```

Subscribe to `pre_ipo.campaign` with the campaign ID. For `pre_ipo.allocation`, mint a ticket with `POST /v2/realtime/ticket`, send it with `authenticate(ticket)` on a connected socket and wait for `auth_ok` for the requested account. Refresh the ticket after reconnecting.

Buffer stream updates during the initial REST read. Apply them in sequence. Resume at the last applied sequence plus one. If the stream returns `resync_required`, start a fresh subscription without a cursor and load the snapshot again. Only a final allocation determines the accepted amount, tokens and refund. [Read the integration guide](https://docs.edel.finance/developers/pre-ipos).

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
