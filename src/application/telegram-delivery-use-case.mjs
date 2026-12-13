import { timingSafeEqual } from "node:crypto";
import { config } from "../config.mjs";
import { telegramApiClient, validWebhookSecret } from "../adapters/telegram-api-client.mjs";
import { botCommandMenu } from "./bot-command-menu.mjs";

const expectedSecret = Buffer.from(config.telegramWebhookSecret);

export const telegramDeliveryUseCase = {
  register(webhookUrl) {
    return Promise.all([
      telegramApiClient.setWebhook(webhookUrl),
      telegramApiClient.setMyCommands(botCommandMenu),
    ]);
  },

  authorizeWebhook(secret) {
    if (!validWebhookSecret) return "unavailable";

    const received = Buffer.from(secret ?? "");
    const authorized = received.length === expectedSecret.length && timingSafeEqual(received, expectedSecret);
    return authorized ? "authorized" : "forbidden";
  },

  sendReply({ chatId, reply }) {
    return telegramApiClient.sendReply({ chatId, reply });
  },
};
