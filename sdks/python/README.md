# edel-finance

Official Python SDK for Edel Markets (REST and Realtime WebSockets).

- Supports MainNet and TestNet environments.
- Includes async (`EdelClient`), sync (`SyncEdelClient`), and WebSocket (`EdelRealtimeClient`) clients.
- Generated OpenAPI 3.1 REST models and Protobuf realtime stream models live under `edel_finance.generated`.
- **Auto-resolved RFQ settlement party ID**: Never pass Edel Markets' RFQ settlement party ID when creating swap orders. Read it directly from the backend order via `get_swap_settlement_party_id(order)` (`order["allocationInstructions"]["receiver"]["owner"]`).
- **Partner Swaps settings**: Use `get_organization_swaps_settings` and `update_organization_swaps_settings` with `integratorFeeBps` and `beneficiaryPartyId`. `allowedOrigins` is optional and defaults automatically to `["*"]`.
