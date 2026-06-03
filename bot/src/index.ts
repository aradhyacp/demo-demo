import "dotenv/config";
import { config } from "dotenv";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { StreamingPlan, type Chat } from "chat";
import { ChatManager } from "./chat-manager.js";
import { streamRaison } from "./ask-raison.js";
import { helpMessage } from "./commands.js";
import { BodyTooLargeError, jsonResponse, readBody, safeErrorMessage } from "./http-utils.js";
import { validateEnv } from "./validate-env.js";
import { WebhookBuffer } from "./webhook-buffer.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../.env") });

const PORT = Number(process.env.BOT_PORT || 3001);

function stripMention(text: string): string {
  return text.replace(/<at>.*?<\/at>/gi, "").trim();
}

// Decodes the channel/serviceUrl from a Teams threadId ("teams:<b64conv>:<b64url>").
// Lets us see at a glance whether a message arrived via real Teams
// (smba.trafficmanager.net) or the Azure "Test in Web Chat" pane
// (webchat.botframework.com) — replies only deliver for the former.
function decodeServiceUrl(threadId: string): string {
  try {
    const seg = threadId.split(":")[2];
    return seg ? Buffer.from(seg, "base64url").toString("utf8") : "?";
  } catch {
    return "?";
  }
}

async function processMessage(thread: import("chat").Thread, text: string): Promise<void> {
  // Remove the Teams @mention tag; everything else is sent to Raison as-is.
  const question = stripMention(text || "").trim();

  // Empty mention (just "@Raison" with no text) → short intro.
  if (!question) {
    await thread.post(helpMessage());
    return;
  }

  try {
    // Native typing indicator during the brief prompt-prefill before the first
    // token. No interim message — nothing left behind in the chat.
    void thread.startTyping().catch(() => {});

    // Every message — including "hi" — goes straight to the AI, verbatim.
    // Stream the answer: native token-by-token streaming in Teams 1:1 chats,
    // graceful single-message fallback elsewhere.
    await thread.post(new StreamingPlan(streamRaison(question)));
  } catch (err) {
    console.error("Handler error:", safeErrorMessage(err));
    // The apology can itself fail (e.g. replying to a Web Chat conversation that
    // this Teams adapter can't post to). Swallow that to avoid a second error dump.
    try {
      await thread.post("Sorry, something went wrong. Please try again.");
    } catch {
      /* ignore secondary delivery failure */
    }
  }
}

function registerHandlers(bot: Chat): void {
  bot.onNewMention(async (thread, message) => {
    console.log(`[@mention] "${message.text}" via ${decodeServiceUrl(thread.id)}`);
    await thread.subscribe();
    await processMessage(thread, message.text || "");
  });

  bot.onSubscribedMessage(async (thread, message) => {
    console.log(`[subscribed] "${message.text}" via ${decodeServiceUrl(thread.id)}`);
    await processMessage(thread, message.text || "");
  });
}

async function registerTeamsFromEnvIfPresent(chatManager: ChatManager): Promise<boolean> {
  const teamsAppId = process.env.TEAMS_APP_ID;
  const teamsAppPassword = process.env.TEAMS_APP_PASSWORD;
  if (!teamsAppId || !teamsAppPassword) return false;

  const teamsAppTenantId = process.env.TEAMS_APP_TENANT_ID;
  const appType = teamsAppTenantId ? "SingleTenant" : "MultiTenant";
  console.log(`Registering Teams adapter from .env credentials (${appType})`);

  await chatManager.register("teams", {
    appId: teamsAppId,
    appPassword: teamsAppPassword,
    ...(teamsAppTenantId ? { appTenantId: teamsAppTenantId, appType } : {}),
  });
  return true;
}

async function handleConnectionWebhook(
  req: IncomingMessage,
  res: ServerResponse,
  chatManager: ChatManager,
  port: number,
  connectionId: string,
): Promise<void> {
  try {
    const bot = chatManager.getCurrentBot();
    if (!bot) {
      jsonResponse(res, 503, { error: "Bot not initialized — adapter sync in progress" });
      return;
    }

    const compositeKey = chatManager.getCompositeKeyForConnection(connectionId);
    if (!compositeKey) {
      jsonResponse(res, 404, { error: `Connection ${connectionId} not found` });
      return;
    }

    let body: string;
    try {
      body = await readBody(req);
    } catch (err) {
      if (err instanceof BodyTooLargeError) {
        jsonResponse(res, 500, { error: "Request body too large" });
        return;
      }
      throw err;
    }

    const webReq = new Request(`http://localhost:${port}${req.url}`, {
      method: req.method,
      headers: req.headers as HeadersInit,
      body,
    });

    const webhooks = bot.webhooks as Record<string, (req: Request) => Promise<Response>>;
    const handler = webhooks[compositeKey];
    if (typeof handler !== "function") {
      jsonResponse(res, 404, { error: "No webhook handler for connection" });
      return;
    }

    const webRes = await handler(webReq);
    res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
    res.end(Buffer.from(await webRes.arrayBuffer()));
  } catch (err) {
    console.error("Connection webhook error: %s", safeErrorMessage(err));
    if (!res.headersSent) {
      jsonResponse(res, 500, { error: "Internal Server Error" });
    }
  }
}

async function handlePlatformWebhook(
  req: IncomingMessage,
  res: ServerResponse,
  chatManager: ChatManager,
  port: number,
  platform: string,
): Promise<void> {
  try {
    const bot = chatManager.getCurrentBot();
    if (!bot) {
      jsonResponse(res, 503, { error: "Bot not initialized — adapter sync in progress" });
      return;
    }

    const adapters = chatManager.getAdaptersByPlatform(platform);
    if (adapters.length === 0) {
      jsonResponse(res, 404, { error: `${platform} adapter not connected` });
      return;
    }

    let body: string;
    try {
      body = await readBody(req);
    } catch (err) {
      if (err instanceof BodyTooLargeError) {
        jsonResponse(res, 500, { error: "Request body too large" });
        return;
      }
      throw err;
    }

    let lastResponse: Response | null = null;

    for (const { compositeKey } of adapters) {
      const webReq = new Request(`http://localhost:${port}${req.url}`, {
        method: req.method,
        headers: req.headers as HeadersInit,
        body,
      });

      const webhooks = bot.webhooks as Record<string, (req: Request) => Promise<Response>>;
      if (typeof webhooks[compositeKey] !== "function") continue;

      const webRes = await webhooks[compositeKey](webReq);
      lastResponse = webRes;

      if (webRes.status < 400) {
        console.log(`Webhook handled by connection (${compositeKey})`);
        res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
        res.end(Buffer.from(await webRes.arrayBuffer()));
        return;
      }
    }

    if (lastResponse) {
      res.writeHead(lastResponse.status, Object.fromEntries(lastResponse.headers.entries()));
      res.end(Buffer.from(await lastResponse.arrayBuffer()));
    } else {
      jsonResponse(res, 404, { error: "No webhook handler available" });
    }
  } catch (err) {
    console.error("Platform webhook error:", safeErrorMessage(err));
    if (!res.headersSent) {
      jsonResponse(res, 500, { error: "Internal Server Error" });
    }
  }
}

function startServer(chatManager: ChatManager): void {
  const webhookBuffer = new WebhookBuffer(chatManager);

  chatManager.onRebuildComplete(() => {
    void webhookBuffer.drain((req, res) => handleWebhookRequest(req, res, chatManager));
  });

  async function handleWebhookRequest(
    req: IncomingMessage,
    res: ServerResponse,
    manager: ChatManager,
  ): Promise<void> {
    const connWebhookMatch = req.method === "POST" && req.url?.match(/^\/api\/webhooks\/([^/]+)$/);
    if (connWebhookMatch) {
      await handleConnectionWebhook(req, res, manager, PORT, connWebhookMatch[1]);
      return;
    }

    if (req.method === "POST" && req.url === "/api/teams") {
      await handlePlatformWebhook(req, res, manager, PORT, "teams");
      return;
    }

    jsonResponse(res, 404, { error: "Not found" });
  }

  const server = createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      const transitioning = chatManager.isTransitioning();
      const status = transitioning ? 503 : 200;
      jsonResponse(res, status, {
        ok: !transitioning,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        adapters: chatManager.getAdaptersByPlatform("teams").map((a) => a.compositeKey),
      });
      return;
    }

    if (webhookBuffer.shouldBuffer()) {
      await webhookBuffer.enqueue(req, res);
      return;
    }

    await handleWebhookRequest(req, res, chatManager);
  });

  server.listen(PORT, () => {
    console.log(`Raison listening on http://localhost:${PORT}`);
    console.log(`Health:             GET  http://localhost:${PORT}/health`);
    console.log(`Connection webhook: POST http://localhost:${PORT}/api/webhooks/{connectionId}`);
    console.log(`Legacy Teams:       POST http://localhost:${PORT}/api/teams`);
  });

  const shutdown = async (): Promise<void> => {
    console.log("Shutting down...");
    await chatManager.shutdown();
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

async function main(): Promise<void> {
  validateEnv();
  console.log("Initializing Raison...");

  const chatManager = new ChatManager(registerHandlers);
  await registerTeamsFromEnvIfPresent(chatManager);

  if (chatManager.getAdaptersByPlatform("teams").length === 0) {
    console.warn("No Teams adapter registered. Set TEAMS_APP_ID and TEAMS_APP_PASSWORD in .env");
  }

  startServer(chatManager);
  console.log("Raison service ready");
}

main().catch((err: unknown) => {
  console.error("Fatal error:", safeErrorMessage(err));
  process.exit(1);
});
