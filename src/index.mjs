import { serve } from "@hono/node-server";
import { config } from "./config.mjs";
import { httpApp } from "./presentation/http-app.mjs";
import { registerTelegramBot } from "./presentation/telegram-webhook-router.mjs";

serve({ fetch: httpApp.fetch, port: config.port }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);
  await registerTelegramBot(config.publicUrl);
});
