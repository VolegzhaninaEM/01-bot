import { convertUseCase } from "../application/convert-use-case.mjs";
import { dogUseCase } from "../application/dog-use-case.mjs";
import { startUseCase } from "../application/start-use-case.mjs";
import { telegramDeliveryUseCase } from "../application/telegram-delivery-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";
import { weatherUseCase } from "../application/weather-use-case.mjs";

const commandPattern = /^\/(?<name>\w+)(?:@\w+)?(?:\s+(?<args>.*))?$/s;

async function getCommandReply(message) {
  const rawText = typeof message.text === "string" ? message.text : "";
  const text = rawText.trim();
  if (text === "/") return startUseCase.execute(undefined, { includeDogCommand: false });

  const command = commandPattern.exec(text)?.groups;
  const args = command?.args?.replace(/\s+/g, " ") ?? "";

  switch (command?.name.toLowerCase()) {
    case "start":
      return startUseCase.execute(message.from?.first_name);
    case "weather":
      return weatherUseCase.execute(args);
    case "convert":
      return convertUseCase.execute(args);
    case "dog":
      return rawText.startsWith("/dog") ? dogUseCase.execute(args) : unknownCommandUseCase.execute();
    default:
      return unknownCommandUseCase.execute();
  }
}

export function registerTelegramBot(webhookUrl) {
  return telegramDeliveryUseCase.register(webhookUrl);
}

export function registerTelegramWebhookRoute(app) {
  app.post("/telegram/webhook", handleTelegramWebhook);
}

async function handleTelegramWebhook(c) {
  const authorization = telegramDeliveryUseCase.authorizeWebhook(
    c.req.header("X-Telegram-Bot-Api-Secret-Token"),
  );
  if (authorization === "unavailable") return c.json({ message: "Webhook unavailable" }, 503);
  if (authorization === "forbidden") return c.json({ message: "Forbidden" }, 403);

  const update = await c.req.json().catch(() => null);
  const message = update?.message;
  if (message?.chat?.id != null) {
    const chatId = message.chat.id;
    getCommandReply(message)
      .then((reply) => telegramDeliveryUseCase.sendReply({ chatId, reply }))
      .catch((error) => {
        console.error(`Не удалось ответить на апдейт ${update.update_id}`, error.message);
      });
  }

  return c.body(null);
}
