import { CITY_NOT_FOUND, weatherApiClient } from "../adapters/weather-api-client.mjs";
import { weatherPresenter } from "../presentation/weather-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const weatherUseCase = {
  async execute({ chatId, city, draft }) {
    const reply = await getWeatherReply(city);
    await telegramDeliveryUseCase.sendReply({ chatId, reply, draft });
  },
};

async function getWeatherReply(city) {
  if (!city) return weatherPresenter.missingCity();

  let weather;
  try {
    weather = await weatherApiClient.getCurrentWeather(city);
  } catch (error) {
    if (error.code === CITY_NOT_FOUND) return weatherPresenter.cityNotFound(city);

    console.error(error.message);
    return weatherPresenter.unavailable();
  }

  return weatherPresenter.currentWeather(weather);
}
