# edel-finance

Official Python SDK for Edel Markets (REST and Realtime WebSockets).

- Supports MainNet and TestNet environments.
- Includes async (`EdelClient`), sync (`SyncEdelClient`), and WebSocket (`EdelRealtimeClient`) clients.
- Generated OpenAPI 3.1 REST models and Protobuf realtime stream models live under `edel_finance.generated`.

## Pre-IPO campaigns

Use `list_pre_ipo_campaigns()` and `get_pre_ipo_campaign(campaign_id)` to check availability, fees and deadlines. Both the sync and async clients expose the same methods.

With an authenticated async client, pass the approved USDCx amount as a string of integer atoms. Persist a unique key before sending `await client.deposit_pre_ipo_campaign(campaign_id, amount_atoms, idempotency_key=key)`. An organization can select a linked account with `account_id=...`. Reuse the same inputs and key on retries. Committed funds stay locked until settlement or cancellation.

Use `subscribe_pre_ipo_campaign(campaign_id)` for public totals and `subscribe_pre_ipo_allocation(account_id)` for account updates. For private data, first send a fresh ticket with `await stream.authenticate(ticket)` and read `await stream.receive()` until the matching `auth_ok` arrives. Use `parse_pre_ipo_campaign(frame, campaign_id)` or `parse_pre_ipo_allocation(frame, account_id)` to select matching data. After reconnecting, authenticate again for private data and pass `from_sequence=last_sequence + 1` to resume. After `resync_required`, subscribe without a cursor and read a fresh snapshot.

[Pre-IPO API, examples and error handling](https://docs.edel.finance/developers/pre-ipos)
