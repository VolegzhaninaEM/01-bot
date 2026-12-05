import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { validWebhookSecret, webhookSecret } from "../adapter/telegram-api-client.mjs";
import {echoMessageUseCase} from "../application/echo-message-use-case.mjs";

const expectedWebhookSecret = Buffer.from(webhookSecret);

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  if (!validWebhookSecret) return c.json({ message: "Webhook unavailable" }, 503);

  const receivedSecret = Buffer.from(c.req.header("X-Telegram-Bot-Api-Secret-Token") ?? "");
  if (
    receivedSecret.length !== expectedWebhookSecret.length ||
    !timingSafeEqual(receivedSecret, expectedWebhookSecret)
  ) {
    return c.json({ message: "Forbidden" }, 403);
  }

  const update = await c.req.json();
  const { message } = update;
  echoMessageUseCase
      .execute({
        chatId: message.chat.id,
        text: message.text,
      })
      .catch((error) => {
        console.error(
            `Не удалось ответить на апдейт ${update.update_id}`,
            error.message,
        );
      });

  return c.json({ message: "Webhook" });
});
