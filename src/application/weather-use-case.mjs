import { CITY_NOT_FOUND, weatherApiClient } from "../adapters/weather-api-client.mjs";

const usage = "Формат: /weather <город>\nНапример: /weather Минск";

export const weatherUseCase = {
  async execute(city) {
    if (!city) return `🤔 Не указан город.\n${usage}`;

    let weather;
    try {
      weather = await weatherApiClient.getCurrentWeather(city);
    } catch (error) {
      if (error.code === CITY_NOT_FOUND) return `❌ Не нашёл город «${city}».\n${usage}`;

      console.error(error.message);
      return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
    }

    const { name, country, localTime, condition, temperature, feelsLike, windSpeed, humidity } = weather;
    return [
      `🌤 ${name}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${windSpeed} км/ч, влажность ${humidity}%`,
    ].join("\n");
  },
};
