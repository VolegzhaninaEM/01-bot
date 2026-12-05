import { Hono } from "hono";
import { telegramWebhookRouter } from "./telegram-webhook-router.mjs";

export const httpApp = new Hono({ getPath: (request) => new URL(request.url).pathname });

httpApp.notFound((c) =>
  c.json({ message: "Not Found", code: 404 }, 404, {
    "Content-Type": "application/json; charset=utf-8",
  }),
);
httpApp.route("/telegram", telegramWebhookRouter);
