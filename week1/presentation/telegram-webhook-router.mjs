import { Hono } from "hono";
import { convertUseCase } from "../application/convert-use-case.mjs";
import { dogUseCase } from "../application/dog-use-case.mjs";
import { startUseCase } from "../application/start-use-case.mjs";
import { telegramDeliveryUseCase } from "../application/telegram-delivery-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";
import { weatherUseCase } from "../application/weather-use-case.mjs";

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
    case "dog":
      return dogUseCase.execute(args);
    default:
      return unknownCommandUseCase.execute();
  }
}

export function registerTelegramBot(webhookUrl) {
  return telegramDeliveryUseCase.register(webhookUrl);
}

export const telegramWebhookRouter = new Hono({ getPath: (request) => new URL(request.url).pathname });

telegramWebhookRouter.notFound((c) =>
  c.json({ message: "Not Found", code: 404 }, 404, {
    "Content-Type": "application/json; charset=utf-8",
  }),
);

telegramWebhookRouter.post("/telegram/webhook", async (c) => {
  const authorization = telegramDeliveryUseCase.authorizeWebhook(
    c.req.header("X-Telegram-Bot-Api-Secret-Token"),
  );
  if (authorization === "unavailable") return c.json({ message: "Webhook unavailable" }, 503);
  if (authorization === "forbidden") return c.json({ message: "Forbidden" }, 403);

  const update = await c.req.json();
  const message = update?.message;
  if (message?.chat?.id != null && typeof message.text === "string") {
    const chatId = message.chat.id;
    getCommandReply(message.text)
      .then((reply) => telegramDeliveryUseCase.sendReply({ chatId, reply }))
      .catch((error) => {
        console.error(`Не удалось ответить на апдейт ${update.update_id}`, error.message);
      });
  }

  return c.body(null);
});
