import { timingSafeEqual } from "node:crypto";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import * as telegramConfig from "../token.mjs";

const PORT = Number(process.env.PORT ?? 3002);
const EXAMPLE_WEBHOOK_URL = "https://chief-nuclear-hide-played.trycloudflare.com" + "/telegram/webhook";
const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL ?? EXAMPLE_WEBHOOK_URL;
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET ?? telegramConfig.TELEGRAM_WEBHOOK_SECRET ?? "";
const validWebhookSecret = /^[A-Za-z0-9_-]{1,256}$/.test(webhookSecret);
const expectedWebhookSecret = Buffer.from(webhookSecret);
const jsonHeaders = { "Content-Type": "application/json; charset=utf-8" };

const technologies = [
  { id: 1, name: "JavaScript", category: "Language" },
  { id: 2, name: "Node.js", category: "Runtime" },
  { id: 3, name: "HTTP", category: "Protocol" },
  { id: 4, name: "Telegram Bot API", category: "API" },
];

const schedule = [
  { date: "2026-12-01", topic: "JavaScript" },
  { date: "2026-12-05", topic: "Node.js" },
  { date: "2026-12-07", topic: "HTTP" },
  { date: "2026-12-09", topic: "Telegram Bot API" },
];

function isCalendarDate(value) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    new Date(value).toJSON()?.slice(0, 10) === value
  );
}

const app = new Hono({ getPath: (request) => new URL(request.url).pathname });

app.notFound((c) =>
  c.json({ message: "Not Found", code: 404}, 404, jsonHeaders),
);

app.get("/echo", (c) => {
  const value = c.req.query("value") ?? "";

  return c.text(value);
});

app.get("/technologies", (c) => c.json(technologies, 200, jsonHeaders));

app.get("/schedule", (c) => {
  const from = c.req.query("from");
  const to = c.req.query("to");
  const invalidDate = [from, to].some(
    (value) => value !== undefined && !isCalendarDate(value),
  );

  if (invalidDate || (from && to && from > to)) {
    return c.json(
      { error: "Use valid dates in YYYY-MM-DD format, with from no later than to." },
      400,
      jsonHeaders,
    );
  }

  const filteredSchedule = schedule.filter(
    ({ date }) => (!from || date >= from) && (!to || date <= to),
  );

  return c.json(filteredSchedule, 200, jsonHeaders);
});

app.post("/telegram/webhook", async (c) => {
  if (!validWebhookSecret) return c.json({ message: "Webhook unavailable" }, 503);

  const receivedSecret = Buffer.from(c.req.header("X-Telegram-Bot-Api-Secret-Token") ?? "");
  if (
    receivedSecret.length !== expectedWebhookSecret.length ||
    !timingSafeEqual(receivedSecret, expectedWebhookSecret)
  ) {
    return c.json({ message: "Forbidden" }, 403);
  }

  const body = await c.req.json();
  console.log("webhook", JSON.stringify(body, null, 2));
  return c.json({ message: "Webhook" });
});

serve({ fetch: app.fetch, port: PORT }, async ({ port }) => {
  console.log(`Server is listening on port ${port}`);

  if (!validWebhookSecret) {
    console.error("Set TELEGRAM_WEBHOOK_SECRET in the environment or token.mjs to 1–256 letters, digits, underscores, or hyphens.");
    return;
  }

//  if (webhookUrl === EXAMPLE_WEBHOOK_URL) return;

  try {
    const response = await fetch(`https://api.telegram.org/bot${telegramConfig.TELEGRAM_TOKEN}/setWebhook`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ url: webhookUrl, secret_token: webhookSecret }),
    });
    const result = await response.json();

    if (!response.ok || !result?.ok) {
      console.error(`Telegram rejected setWebhook: ${result?.description ?? response.status}`);
      return;
    }

    console.log("Telegram webhook registered", result);
  } catch (error) {
    console.error("Could not register the Telegram webhook:", error.message);
  }
});
