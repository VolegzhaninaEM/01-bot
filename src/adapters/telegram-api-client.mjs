import { config } from "../config.mjs";

const photoTimeoutMs = 5000;

export const validWebhookSecret = /^[A-Za-z0-9_-]{1,256}$/.test(config.telegramWebhookSecret);

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${config.telegramToken}`,

  async setWebhook(webhookUrl) {
    if (!webhookUrl) {
      console.log("Set PUBLIC_URL to register the Telegram webhook.");
      return;
    }

    if (!validWebhookSecret) {
      console.error("Set TELEGRAM_WEBHOOK_SECRET to 1–256 letters, digits, underscores, or hyphens.");
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/setWebhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ url: webhookUrl, secret_token: config.telegramWebhookSecret }),
      });
      const result = await response.json();

      if (!response.ok || !result?.ok) {
        console.error(`Telegram rejected setWebhook: ${result?.description ?? response.status}`);
      } else {
        console.log("Telegram webhook registered", result);
      }

      return result;
    } catch (error) {
      console.error("Could not register the Telegram webhook:", error.message);
    }
  },

  async setMyCommands(commands) {
    try {
      const response = await fetch(`${this.apiUrl}/setMyCommands`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ commands }),
      });
      const result = await response.json();

      if (!response.ok || !result?.ok) {
        throw new Error(result?.description ?? `HTTP ${response.status}`);
      }

      console.log("Telegram command menu registered");
    } catch (error) {
      console.error("Could not register Telegram commands:", error.message);
    }
  },

  async sendReply({ chatId, reply }) {
    const isText = typeof reply === "string";
    const method = isText ? "sendMessage" : "sendPhoto";
    const payload = isText ? { text: reply } : { photo: reply.photo };
    const response = await fetch(`${this.apiUrl}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, ...payload }),
      signal: isText ? undefined : AbortSignal.timeout(photoTimeoutMs),
    });

    const result = await response.json().catch(() => undefined);
    if (!response.ok || result?.ok !== true) {
      const description = typeof result?.description === "string" ? result.description.trim() : "";
      const fallback = response.ok
        ? "expected a Telegram response with ok: true"
        : response.statusText || "Telegram rejected the request";
      throw Object.assign(new Error(`${method}: HTTP ${response.status}: ${description || fallback}`), {
        code: "TELEGRAM_REPLY_FAILED",
        status: response.status,
      });
    }
  },
};
