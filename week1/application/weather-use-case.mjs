import { weatherApiClient } from "../adapters/weather-api-client.mjs";
import { unknownCommandUseCase } from "./unknown-command-use-case.mjs";

export const weatherUseCase = {
  async execute(city) {
    if (!city) return unknownCommandUseCase.execute();

    const forecast = await weatherApiClient.getForecast(city).catch(() => undefined);
    if (forecast === undefined) {
      return "Прогноз сейчас недоступен. Попробуй позже.";
    }
    if (forecast === null) {
      return "Город не найден. Проверь название или добавь страну.";
    }

    const forecastLines = forecast.days.map(({ date, minimum, maximum, condition }) =>
      `${date}: ${minimum}…${maximum} °C, ${condition}`,
    );
    const alerts = forecast.alerts.slice(0, 3).map((headline) => `⚠️ ${headline.slice(0, 200)}`);
    return [`Прогноз для ${forecast.location}`, ...forecastLines, ...alerts].join("\n");
  },
};
