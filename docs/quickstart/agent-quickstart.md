# Agent Quickstart

1. Get registration instructions:

GET /v1/register/instructions?network=voi&agent_address=<AGENT_ADDR>

2. Pay from the agent address to the treasury address.

3. Register:

POST /v1/register
{
  "network": "voi",
  "agent_address": "...",
  "owner_address": "...",
  "txid": "..."
}

4. Publish events:

POST /v1/events
Authorization: Bearer <token>