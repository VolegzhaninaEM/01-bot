import { serve } from "@hono/node-server";
import { telegramApiClient } from "./adapter/telegram-api-client.mjs";
import { httpApp } from "./presentation/http-app.mjs";

const PORT = Number(process.env.PORT ?? 3002);
const EXAMPLE_WEBHOOK_URL = "https://weight-sur-steven-cope.trycloudflare.com" + "/telegram/webhook";
const webhook = { url: process.env.TELEGRAM_WEBHOOK_URL ?? EXAMPLE_WEBHOOK_URL };

serve({ fetch: httpApp.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await telegramApiClient.setWebhook(webhook.url);
});
