import { TELEGRAM_TOKEN } from "../../token.mjs";

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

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
