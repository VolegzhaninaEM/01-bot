import { serve } from "@hono/node-server";
import { PORT, TELEGRAM_WEBHOOK_URL } from "./token.mjs";
import { httpApp } from "./presentation/http-app.mjs";
import { registerTelegramBot } from "./presentation/telegram-webhook-router.mjs";

serve({ fetch: httpApp.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await registerTelegramBot(TELEGRAM_WEBHOOK_URL);
});
