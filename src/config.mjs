const environment = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
  publicUrl: process.env.PUBLIC_URL,
  weatherApiKey: process.env.WEATHER_API_KEY,
  port: process.env.PORT,
};

const missingVariables = Object.entries(environment)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => key.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase());

if (missingVariables.length > 0) {
  throw new Error(`Missing or empty environment variables: ${missingVariables.join(", ")}`);
}

export const config = Object.freeze({
  ...environment,
  port: Number(environment.port),
});
