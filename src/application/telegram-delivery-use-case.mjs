import { timingSafeEqual } from "node:crypto";
import { config } from "../config.mjs";
import { telegramApiClient, validWebhookSecret } from "../adapters/telegram-api-client.mjs";

const expectedSecret = Buffer.from(config.telegramWebhookSecret);

export const telegramDeliveryUseCase = {
  register(webhookUrl, commands) {
    return Promise.all([
      telegramApiClient.setWebhook(webhookUrl),
      telegramApiClient.setMyCommands(commands),
    ]);
  },

  authorizeWebhook(secret) {
    if (!validWebhookSecret) return "unavailable";

    const received = Buffer.from(secret ?? "");
    const authorized = received.length === expectedSecret.length && timingSafeEqual(received, expectedSecret);
    return authorized ? "authorized" : "forbidden";
  },

  sendReply({ chatId, reply, draft }) {
    return telegramApiClient.sendReply({ chatId, reply, draft });
  },
};
