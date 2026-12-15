# @edel-finance/sdk

TypeScript client for Edel Markets on TestNet and MainNet.

## Pre-IPO campaigns

Check campaign terms and availability on the selected network.

```ts
import { EdelClient } from "@edel-finance/sdk";

const client = new EdelClient({ network: "testnet" });
const campaigns = await client.listPreIpoCampaigns();
for (const pool of campaigns) {
  console.log(pool.preIpoCampaignId, pool.status, pool.endAt);
}
```

For private data, use an authenticated client. Commit only an approved amount, expressed as an integer string in USDCx atoms. Save a unique key before sending `client.depositPreIpoCampaign(id, { amountAtoms }, key)`. Keep the same key and inputs on retries. Reconcile a `pending` receipt before making another deposit. Committed funds stay locked until settlement or cancellation.

On the realtime client, call `subscribePreIpoCampaign(id, onUpdate)` for public demand. For private allocations, send a fresh ticket with `authenticate(ticket)` and use `subscribePreIpoAllocation(accountId, onUpdate)`. The client waits for the matching `auth_ok`. Both helpers pass the payload and sequence to the callback, accept an optional third argument for replay and return an unsubscribe function. On reconnect, authenticate again. After `resync_required`, subscribe without a cursor and read a fresh snapshot.

Calling the unsubscribe function stops local callbacks and future resubscription. Close the socket to release the server-side subscription.

[Pre-IPO API, examples and error handling](https://docs.edel.finance/developers/pre-ipos)
