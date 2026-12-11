import { weatherApiClient } from "../adapters/weather-api-client.mjs";

const usage = "Формат: /weather <город>\nНапример: /weather Минск";

export const weatherUseCase = {
  async execute(city) {
    if (!city) return `🤔 Не указан город.\n${usage}`;

    const weather = await weatherApiClient.getCurrentWeather(city).catch(() => undefined);
    if (weather === undefined) {
      return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
    }
    if (weather === null) {
      return `❌ Не нашёл город «${city}».\n${usage}`;
    }

    const { name, country, localTime, condition, temperature, feelsLike, windSpeed, humidity } = weather;
    return [
      `🌤 ${name}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${windSpeed} км/ч, влажность ${humidity}%`,
    ].join("\n");
  },
};
