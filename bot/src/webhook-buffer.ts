import type { IncomingMessage, ServerResponse } from "node:http";
import type { ChatManager } from "./chat-manager.js";
import { jsonResponse } from "./http-utils.js";

interface BufferedRequest {
  req: IncomingMessage;
  res: ServerResponse;
  enqueuedAt: number;
}

const MAX_BUFFER_SIZE = 100;
const BUFFER_TIMEOUT_MS = 5000;

export class WebhookBuffer {
  private queue: BufferedRequest[] = [];

  constructor(private readonly chatManager: ChatManager) {}

  shouldBuffer(): boolean {
    return this.chatManager.isTransitioning();
  }

  async enqueue(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (this.queue.length >= MAX_BUFFER_SIZE) {
      jsonResponse(res, 503, { error: "BUFFER_FULL" });
      res.setHeader("Retry-After", "1");
      return;
    }

    this.queue.push({ req, res, enqueuedAt: Date.now() });

    await new Promise<void>((resolve) => {
      const check = (): void => {
        const entry = this.queue.find((e) => e.req === req);
        if (!entry) {
          resolve();
          return;
        }
        if (Date.now() - entry.enqueuedAt > BUFFER_TIMEOUT_MS) {
          const idx = this.queue.indexOf(entry);
          if (idx >= 0) this.queue.splice(idx, 1);
          if (!res.headersSent) {
            jsonResponse(res, 503, { error: "TRANSITION_TIMEOUT" });
            res.setHeader("Retry-After", "1");
          }
          resolve();
          return;
        }
        if (!this.shouldBuffer()) {
          resolve();
          return;
        }
        setTimeout(check, 100);
      };
      check();
    });
  }

  async drain(
    handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>,
  ): Promise<void> {
    const pending = [...this.queue];
    this.queue = [];

    for (const { req, res } of pending) {
      if (!res.headersSent) {
        await handler(req, res);
      }
    }
  }
}
