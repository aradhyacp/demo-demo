# Chat SDK Demo Bot

A minimal Microsoft Teams bot that validates the Teams ↔ Chat SDK integration described in `internal_docs/TEAMS_BOT_DEEP_DIVE.md`.

The bot responds to four commands (`hi`, `hello`, `ping`, `markdown`) through the Chat SDK pipeline: Azure Bot Service → webhook → `@chat-adapter/teams` → `onNewMention` / `onSubscribedMessage` → `thread.post`.

## Prerequisites

- **Node.js** 20 or later
- **pnpm** ([install](https://pnpm.io/installation))
- **Azure Bot** resource with Microsoft Teams channel enabled
- **Public HTTPS tunnel** for local development (e.g. [ngrok](https://ngrok.com/))

## Installation

```bash
pnpm install
```

## Environment Setup

1. Copy the example file (or edit the existing `.env`):

```bash
cp .env.example .env
```

2. Fill in the values in `.env`:

| Variable | Description |
|---|---|
| `TEAMS_APP_ID` | Microsoft App ID from Azure Bot → Configuration |
| `TEAMS_APP_PASSWORD` | Client secret **value** from App Registration → Certificates & secrets |
| `TEAMS_APP_TENANT_ID` | Azure AD Tenant ID (recommended; enables SingleTenant mode) |
| `BOT_PORT` | HTTP port for webhooks (default: `3001`) |

## Running Locally

### 1. Start the bot

```bash
pnpm dev
```

You should see:

```
Bot listening on http://localhost:3001
Health:             GET  http://localhost:3001/health
Connection webhook: POST http://localhost:3001/api/webhooks/{connectionId}
Legacy Teams:       POST http://localhost:3001/api/teams
```

Verify health:

```bash
curl http://localhost:3001/health
```

### 2. Expose the bot publicly

Azure Bot Service requires a public HTTPS messaging endpoint. For local development:

```bash
ngrok http 3001
```

Copy the HTTPS URL (e.g. `https://abc123.ngrok-free.app`).

## Teams Registration and Azure

### Create Azure Bot

1. Open [Create Azure Bot](https://portal.azure.com/#create/Microsoft.AzureBot) in Azure Portal.
2. Choose **SingleTenant** (recommended) or MultiTenant.
3. Note the **Microsoft App ID** → set as `TEAMS_APP_ID`.
4. In the linked **App Registration** → **Certificates & secrets**, create a client secret and copy the **Value** → set as `TEAMS_APP_PASSWORD`.
5. Copy **Tenant ID** from Azure Active Directory → Overview → set as `TEAMS_APP_TENANT_ID`.
6. On the Bot resource → **Channels**, add **Microsoft Teams**.

### Set Messaging Endpoint

In Azure Bot → **Configuration**, set the messaging endpoint to:

```
https://<your-public-host>/api/teams
```

For ngrok:

```
https://abc123.ngrok-free.app/api/teams
```

The bot also supports the per-connection route (preferred for multi-workspace):

```
POST /api/webhooks/{connectionId}
```

For the `.env`-only setup, the connection id is `teams`, so:

```
https://<your-public-host>/api/webhooks/teams
```

### Bot Registration (Teams App Package)

1. Update `bot/teams-app/manifest.json`:
   - Set `id`, `bots[0].botId`, and `webApplicationInfo.id` to your `TEAMS_APP_ID`.
2. Build the sideload package:

```bash
node bot/teams-app/build-package.mjs
```

3. In Teams: **Apps** → **Manage your apps** → **Upload a custom app** → select `bot/teams-app/demo-teams-app.zip`.
4. Add the bot to a team channel or personal chat.

## Webhook Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/teams` | POST | Legacy platform webhook (documented in Azure setup) |
| `/api/webhooks/{connectionId}` | POST | Per-connection webhook (preferred) |
| `/health` | GET | Health check |

### Adapter Configuration

Teams credentials from `.env` are registered via `registerTeamsFromEnvIfPresent()` at startup. The adapter key is `teams:teams` (platform `teams`, connection id `teams`).

The `@chat-adapter/teams` adapter is created with:

- `appId` ← `TEAMS_APP_ID`
- `appPassword` ← `TEAMS_APP_PASSWORD`
- `appTenantId` ← `TEAMS_APP_TENANT_ID` (optional but recommended)
- `appType` ← `SingleTenant` when tenant id is set, else `MultiTenant`

Inbound JWT validation is handled inside `@chat-adapter/teams`.

## Testing

### In Microsoft Teams

1. Ensure the bot is running (`pnpm dev`) and ngrok points to port 3001.
2. Confirm Azure messaging endpoint matches your ngrok URL + `/api/teams`.
3. @mention the bot in a channel or send a message in a subscribed thread.

### Example Messages

| Send | Expected response |
|---|---|
| `@Demo Bot hi` | `Hello 👋` |
| `@Demo Bot hello` | `Hi there 👋` |
| `@Demo Bot ping` | `pong` |
| `@Demo Bot markdown` | Markdown-formatted message with headings, bold, italic, list, code, and block quote |

After the first @mention, follow-up messages in the same thread work without re-mentioning (in-memory thread subscription; resets when the bot restarts):

```
ping
markdown
```

### Architecture Flow

```
Teams @mention
  → Azure Bot Service POST /api/teams
  → bot.webhooks["teams:teams"]  (@chat-adapter/teams: JWT + Activity parse)
  → onNewMention → thread.subscribe()
  → handleCommand() → thread.post(response)
  → Bot Connector → Teams
```

## Production Build

```bash
pnpm build
pnpm start
```

## Project Structure

```
bot/
  src/
    index.ts           # HTTP server, webhooks, Chat SDK handlers
    chat-manager.ts    # Chat SDK lifecycle + Teams adapter
    commands.ts        # Static command responses
    http-utils.ts      # Body parsing, JSON responses
    validate-env.ts    # Startup env warnings
    webhook-buffer.ts  # Buffers webhooks during adapter rebuild
  teams-app/
    manifest.json      # Teams app manifest
    build-package.mjs  # Builds sideload zip
```
