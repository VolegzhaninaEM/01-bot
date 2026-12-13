import { Hono } from "hono";
import { registerTelegramWebhookRoute } from "./telegram-webhook-router.mjs";

export const httpApp =
    new Hono({ getPath: (request) =>
            new URL(request.url).pathname });

httpApp.get("/health", (c) => c.json({ status: "ok" }, 200));

httpApp.notFound((c) =>
  c.json({ message: "Not Found", code: 404 }, 404, {
    "Content-Type": "application/json; charset=utf-8",
  }),
);

registerTelegramWebhookRoute(httpApp);
