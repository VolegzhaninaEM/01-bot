import { getWeatherApiKey } from "./config/bot-config.mjs";

export const weatherApiClient = {
  async getCurrentWeather(city) {
    const weatherApiKey = getWeatherApiKey();
    if (!weatherApiKey) throw new Error("WEATHER_API_KEY is missing");

    const url = new URL("https://api.weatherapi.com/v1/current.json");
    url.search = new URLSearchParams({ key: weatherApiKey, q: city, lang: "ru" });
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const data = await response.json();

    if (data?.error?.code === 1006) return null;
    if (!response.ok) throw new Error("WeatherAPI did not return current weather");

    const { name, country, localtime: localTime } = data?.location ?? {};
    const { condition, temp_c: temperature, feelslike_c: feelsLike, wind_kph: windSpeed, humidity } =
      data?.current ?? {};
    if (![name, country, localTime, condition?.text].every((value) => typeof value === "string" && value) ||
        ![temperature, feelsLike, windSpeed, humidity].every(Number.isFinite)) {
      throw new Error("WeatherAPI returned incomplete current weather");
    }

    return { name, country, localTime, condition: condition.text, temperature, feelsLike, windSpeed, humidity };
  },
};
