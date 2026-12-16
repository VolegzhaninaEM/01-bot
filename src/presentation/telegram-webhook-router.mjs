import { convertUseCase } from "../application/convert-use-case.mjs";
import { dogUseCase } from "../application/dog-use-case.mjs";
import { jokeUseCase } from "../application/joke-use-case.mjs";
import { startUseCase } from "../application/start-use-case.mjs";
import { telegramDeliveryUseCase } from "../application/telegram-delivery-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";
import { weatherUseCase } from "../application/weather-use-case.mjs";
import { botCommandMenu, commandsWithExamples } from "./bot-command-menu.mjs";

const TELEGRAM_WEBHOOK_PATH = "/telegram/webhook";
const commandPattern = /^\/(?<name>\w+)(?:@\w+)?(?:\s+(?<args>.*))?$/s;
const decimalAmount = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/;

function parseConvertArgs(args) {
  const [amountText, from, to, ...extraArgs] = args.split(/\s+/);
  const amount = decimalAmount.test(amountText) ? Number(amountText.replace(",", ".")) : undefined;
  return { amount, from, to, hasExtraArgs: extraArgs.length > 0 };
}

async function dispatchCommand(message) {
  const chatId = message.chat.id;
  const text = typeof message.text === "string" ? message.text.trim() : "";
  const command = commandPattern.exec(text === "/" ? "/start" : text)?.groups;
  const args = command?.args?.replace(/\s+/g, " ") ?? "";
  const name = command?.name.toLowerCase();
  const example = args === "" && message.chat.type === "private"
    ? commandsWithExamples.find(({ command }) => command === name)?.example
    : undefined;
  const draft = example ? { label: "Заполнить команду", text: example } : undefined;

  switch (name) {
    case "start":
      return startUseCase.execute({ chatId, firstName: message.from?.first_name });
    case "weather":
      return weatherUseCase.execute({ chatId, city: args, draft });
    case "convert":
      return convertUseCase.execute({
        chatId,
        draft,
        ...parseConvertArgs(args),
      });
    case "joke": {
      const [category, extraArg] = args.split(" ");
      return jokeUseCase.execute({ chatId, category, hasExtraArgs: extraArg !== undefined, draft });
    }
    case "dog":
      return dogUseCase.execute({ chatId });
    default:
      return unknownCommandUseCase.execute({ chatId });
  }
}

export function registerTelegramBot(publicUrl) {
  const baseUrl = publicUrl?.trim().replace(/\/+$/, "");
  const webhookUrl = baseUrl ? `${baseUrl}${TELEGRAM_WEBHOOK_PATH}` : undefined;
  return telegramDeliveryUseCase.register(webhookUrl, botCommandMenu);
}

export function registerTelegramWebhookRoute(app) {
  app.post(TELEGRAM_WEBHOOK_PATH, handleTelegramWebhook);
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
    dispatchCommand(message).catch((error) => {
      console.error(`Не удалось ответить на апдейт ${update.update_id}`, error.message);
    });
  }

  return c.body(null);
}
