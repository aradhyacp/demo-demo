import { Chat } from "chat";
import { createTeamsAdapter } from "@chat-adapter/teams";
import { createMemoryState } from "@chat-adapter/state-memory";
import { safeErrorMessage } from "./http-utils.js";

export type HandlerRegistrar = (bot: Chat) => void;

export interface AdapterEntry {
  platform: string;
  connectionId: string;
  config: Record<string, string>;
}

const REQUIRED_CREDENTIALS: Record<string, string[]> = {
  teams: ["appId", "appPassword"],
};

function compositeKey(platform: string, connectionId: string): string {
  return `${platform}:${connectionId}`;
}

export class ChatManager {
  private currentBot: Chat | null = null;
  private adapters = new Map<string, AdapterEntry>();
  private transitioning = false;
  private rebuildCompleteCallbacks: Array<() => void> = [];

  constructor(private readonly registerHandlers: HandlerRegistrar) {}

  getCurrentBot(): Chat | null {
    return this.currentBot;
  }

  isTransitioning(): boolean {
    return this.transitioning;
  }

  onRebuildComplete(callback: () => void): void {
    this.rebuildCompleteCallbacks.push(callback);
  }

  getAdaptersByPlatform(platform: string): Array<{ compositeKey: string; connectionId: string }> {
    const result: Array<{ compositeKey: string; connectionId: string }> = [];
    for (const [key, entry] of this.adapters) {
      if (entry.platform === platform) {
        result.push({
          compositeKey: key,
          connectionId: entry.connectionId,
        });
      }
    }
    return result;
  }

  getCompositeKeyForConnection(connectionId: string): string | null {
    for (const [key, entry] of this.adapters) {
      if (entry.connectionId === connectionId) {
        return key;
      }
    }
    return null;
  }

  async register(
    platform: string,
    config: Record<string, string>,
    connectionId = platform,
  ): Promise<void> {
    const required = REQUIRED_CREDENTIALS[platform];
    if (required) {
      for (const field of required) {
        if (!config[field]) {
          throw new Error(`Missing required credential "${field}" for platform "${platform}"`);
        }
      }
    }

    const key = compositeKey(platform, connectionId);
    this.adapters.set(key, { platform, connectionId, config });
    await this.rebuild();
  }

  async shutdown(): Promise<void> {
    if (this.currentBot) {
      await this.currentBot.shutdown();
      this.currentBot = null;
    }
  }

  private async rebuild(): Promise<void> {
    this.transitioning = true;

    try {
      if (this.currentBot) {
        await this.currentBot.shutdown();
        this.currentBot = null;
      }

      const adapterInstances: Record<string, unknown> = {};

      for (const [key, entry] of this.adapters) {
        if (entry.platform === "teams") {
          adapterInstances[key] = createTeamsAdapter({
            appId: entry.config.appId,
            appPassword: entry.config.appPassword,
            appTenantId: entry.config.appTenantId,
            appType: "SingleTenant",
          });
        }
      }

      const newBot = new Chat({
        userName: "demo",
        adapters: adapterInstances as Record<string, import("chat").Adapter>,
        state: createMemoryState(),
      });

      this.registerHandlers(newBot);
      this.currentBot = newBot;

      try {
        await newBot.initialize();
      } catch (err) {
        console.warn(
          "ChatManager: Chat.initialize() failed (adapters still registered):",
          safeErrorMessage(err),
        );
      }
    } finally {
      this.transitioning = false;
      for (const callback of this.rebuildCompleteCallbacks) {
        callback();
      }
    }
  }
}
