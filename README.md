# Raison Chat SDK Demo Bot

Raison is a demo Microsoft Teams bot built with the Chat SDK and `@chat-adapter/teams`. It is an AI assistant that answers questions in two domains:

- Negotiation course (Socratic tutor)
- Studying abroad / ISCOM mobility (advisor)

Replies stream in 1:1 chats when Teams supports it and fall back to a single message elsewhere.

## Recent Updates

- Rebranded as Raison.
- Responses now come from Azure OpenAI (Azure AI Foundry) with two embedded knowledge bases.
- Streaming replies via the Chat SDK `StreamingPlan`.
- Updated Teams app assets in `bot/teams-app`.

## Behavior

- Any @mention text is forwarded to the AI; an empty @mention returns a short help message.
- Messages are routed directly to the AI; there are no command keywords.
- The first @mention subscribes the thread; follow-up messages are handled without re-mention until restart.
- State is in memory only; restarting clears subscriptions.
- Webhooks are exposed for a platform endpoint and per-connection endpoints.
- The health endpoint returns uptime, memory, and connected adapters.

## Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | GET | Health and adapter state |
| `/api/teams` | POST | Teams platform webhook |
| `/api/webhooks/{connectionId}` | POST | Per-connection webhook |

## Requirements

- Node.js 20+
- pnpm
- Teams bot registration and a reachable HTTPS webhook endpoint
- Azure OpenAI / Azure AI Foundry resource with a deployed model

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `TEAMS_APP_ID` | yes | Teams app id used by the Teams adapter |
| `TEAMS_APP_PASSWORD` | yes | Teams app secret used by the Teams adapter |
| `TEAMS_APP_TENANT_ID` | no | Enables SingleTenant mode when provided |
| `BOT_PORT` | no | HTTP port for webhooks (default 3001) |
| `AZURE_FOUNDRY_API_KEY_FR` | yes | Azure OpenAI API key |
| `AZURE_FOUNDRY_RESOURCE_NAME_FR` | yes | Azure OpenAI resource name |
| `AZURE_OPENAI_GPT_4_1` | yes | Azure OpenAI deployment name |
| `AZURE_OPENAI_ENDPOINT` | no | Optional endpoint override |
| `AZURE_OPENAI_API_VERSION` | no | Optional API version override (default 2024-10-21) |

## Scripts

```bash
pnpm install
pnpm dev
```

```bash
pnpm build
pnpm start
```

## Teams App Assets

The Teams app manifest and icon build script live in `bot/teams-app`. The build script renders icons from `logo.svg` and produces `demo-teams-app.zip`.

## Project Structure

```
bot/
  src/
    index.ts           # HTTP server, webhooks, Chat SDK handlers
    chat-manager.ts    # Chat SDK lifecycle + Teams adapter
    ask-raison.ts      # Azure OpenAI client + knowledge bases
    commands.ts        # Help message text
    http-utils.ts      # Body parsing, JSON responses
    validate-env.ts    # Startup env warnings
    webhook-buffer.ts  # Buffers webhooks during adapter rebuild
  teams-app/
    manifest.json      # Teams app manifest
    build-package.mjs  # Builds sideload zip
```
