import { serve } from "@hono/node-server";
import * as localConfig from "../token.mjs";
import { httpApp } from "./presentation/http-app.mjs";
import { registerTelegramBot } from "./presentation/telegram-webhook-router.mjs";

const PORT = Number(process.env.PORT ?? 3002);
const webhookUrl = (process.env.TELEGRAM_WEBHOOK_URL ?? localConfig.TELEGRAM_WEBHOOK_URL)?.trim();

serve({ fetch: httpApp.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await registerTelegramBot(webhookUrl);
});
