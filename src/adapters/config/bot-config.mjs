import * as local from "../../../token.mjs";

export const telegramToken = local.TELEGRAM_TOKEN;
export const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET ?? local.TELEGRAM_WEBHOOK_SECRET ?? "";

export function getWeatherApiKey() {
  return process.env.WEATHER_API_KEY ?? local.WEATHER_API_KEY;
}
