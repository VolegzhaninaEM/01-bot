import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { telegramApiClient, validWebhookSecret, webhookSecret } from "../adapters/telegram-api-client.mjs";
import {
  botCommandMenu,
  convertUseCase,
  startUseCase,
  unknownCommandUseCase,
  weatherUseCase,
} from "../application/bot-commands-use-case.mjs";

const expectedWebhookSecret = Buffer.from(webhookSecret);
const commandPattern = /^\/(?<name>\w+)(?:@\w+)?(?:\s+(?<args>.*))?$/s;

async function getCommandReply(text) {
  if (text.trim() === "/") return startUseCase.execute();

  const command = commandPattern.exec(text)?.groups;
  const args = command?.args?.trim() ?? "";

  switch (command?.name) {
    case "start":
      return startUseCase.execute(args);
    case "weather":
      return weatherUseCase.execute(args);
    case "convert":
      return convertUseCase.execute(args);
    default:
      return unknownCommandUseCase.execute();
  }
}

export function registerTelegramBot(webhookUrl) {
  return Promise.all([
    telegramApiClient.setWebhook(webhookUrl),
    telegramApiClient.setMyCommands(botCommandMenu),
  ]);
}

export const telegramWebhookRouter = new Hono({ getPath: (request) => new URL(request.url).pathname });

telegramWebhookRouter.notFound((c) =>
  c.json({ message: "Not Found", code: 404 }, 404, {
    "Content-Type": "application/json; charset=utf-8",
  }),
);

telegramWebhookRouter.post("/telegram/webhook", async (c) => {
  if (!validWebhookSecret) return c.json({ message: "Webhook unavailable" }, 503);

  const receivedSecret = Buffer.from(c.req.header("X-Telegram-Bot-Api-Secret-Token") ?? "");
  if (
    receivedSecret.length !== expectedWebhookSecret.length ||
    !timingSafeEqual(receivedSecret, expectedWebhookSecret)
  ) {
    return c.json({ message: "Forbidden" }, 403);
  }

  const update = await c.req.json();
  const message = update?.message;
  if (message?.chat?.id != null && typeof message.text === "string") {
    const chatId = message.chat.id;
    getCommandReply(message.text)
      .then((text) => telegramApiClient.sendMessage({ chatId, text }))
      .catch((error) => {
        console.error(`Не удалось ответить на апдейт ${update.update_id}`, error.message);
      });
  }

  return c.body(null);
});
