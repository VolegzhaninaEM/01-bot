import * as telegramConfig from "../../token.mjs";

export const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET ?? telegramConfig.TELEGRAM_WEBHOOK_SECRET ?? "";
export const validWebhookSecret = /^[A-Za-z0-9_-]{1,256}$/.test(webhookSecret);

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${telegramConfig.TELEGRAM_TOKEN}`,

  async setWebhook(webhookUrl) {
    if (!validWebhookSecret) {
      console.error("Set TELEGRAM_WEBHOOK_SECRET in the environment or token.mjs to 1–256 letters, digits, underscores, or hyphens.");
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/setWebhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ url: webhookUrl, secret_token: webhookSecret }),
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

  async getUpdates(offset) {
    const response = await fetch(
      `${this.apiUrl}/getUpdates?timeout=30&offset=${offset}`,
    );
    const { result } = await response.json();
    return result;
  },

  async sendMessage({ chatId, prefix, text }) {
    const fullText = `${prefix}\n${text}`;
    const texts = [...fullText].length <= 4096 ? [fullText] : [prefix, text];

    for (const replyText of texts) {
      const response = await fetch(`${this.apiUrl}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: replyText,
        }),
      });

      if (!response.ok) {
        throw new Error(`sendMessage: HTTP ${response.status}`);
      }
    }
  },
};
