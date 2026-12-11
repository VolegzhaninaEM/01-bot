import { serve } from "@hono/node-server";
import { httpApp } from "./presentation/http-app.mjs";
import { registerTelegramBot } from "./presentation/telegram-webhook-router.mjs";

const PORT = Number(process.env.PORT ?? 3002);
// Для локального запуска вставь сюда HTTPS-адрес туннеля.
const LOCAL_WEBHOOK_URL = "https://legislation-visibility-dogs-conclusions.trycloudflare.com";
const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL ??
  (LOCAL_WEBHOOK_URL && new URL("/telegram/webhook", LOCAL_WEBHOOK_URL).href);

serve({ fetch: httpApp.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await registerTelegramBot(webhookUrl);
});
