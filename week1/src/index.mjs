import { serve } from "@hono/node-server";
import { registerTelegramBot, telegramWebhookRouter } from "./presentation/telegram-webhook-router.mjs";

const PORT = Number(process.env.PORT ?? 3002);
const EXAMPLE_WEBHOOK_URL = "https://journal-collectables-closes-relative.trycloudflare.com" + "/telegram/webhook";
const webhook = { url: process.env.TELEGRAM_WEBHOOK_URL ?? EXAMPLE_WEBHOOK_URL };

serve({ fetch: telegramWebhookRouter.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await registerTelegramBot(webhook.url);
});
