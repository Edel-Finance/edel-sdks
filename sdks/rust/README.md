# edel-sdk

Async Rust client for Edel Markets on TestNet and MainNet.

## Pre-IPO campaigns

Use `client.list_pre_ipo_campaigns().await?` and `client.get_pre_ipo_campaign(id).await?` to check availability, fees and deadlines. With an authenticated client, pass the approved USDCx amount as a string of integer atoms. Persist a unique key before sending `client.deposit_pre_ipo_campaign(id, amount_atoms, key, None).await?`. An organization can select a linked account with `Some(account_id)`. Reuse the same inputs and key on retries. Committed funds stay locked until settlement or cancellation.

Use `subscribe_pre_ipo_campaign(id, None)` for public totals and `subscribe_pre_ipo_allocation(account_id, None)` for account updates. For private data, first call `authenticate(ticket).await?` on an open socket and read `next_json_frame()` until the matching `auth_ok` arrives. Use `parse_pre_ipo_campaign(&frame, id)?` or `parse_pre_ipo_allocation(&frame, account_id)?` to select matching data. After reconnecting, supply a fresh ticket for private data and pass `Some(next_sequence)` to resume. After `resync_required`, subscribe with `None` and read a fresh snapshot.

[Pre-IPO API, examples and error handling](https://docs.edel.finance/developers/pre-ipos)
