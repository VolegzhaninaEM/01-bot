import * as config from "../../../token.mjs";

export const weatherApiClient = {
  async getForecast(city) {
    const key = process.env.WEATHER_API_KEY ?? config.WEATHER_API_KEY;
    if (!key) throw new Error("WEATHER_API_KEY is missing");

    const url = new URL("https://api.weatherapi.com/v1/forecast.json");
    url.search = new URLSearchParams({ key, q: city, days: "3", aqi: "no", alerts: "yes", lang: "ru" });
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const data = await response.json();

    if (data.error?.code === 1006) return null;
    if (!response.ok || !data.location?.name || !data.forecast?.forecastday?.length) {
      throw new Error("WeatherAPI did not return a forecast");
    }

    return {
      location: [data.location.name, data.location.country].filter(Boolean).join(", "),
      days: data.forecast.forecastday.map(({ date, day }) => ({
        date,
        minimum: day.mintemp_c,
        maximum: day.maxtemp_c,
        condition: day.condition.text,
      })),
      alerts: (data.alerts?.alert ?? []).map(({ headline }) => headline).filter(Boolean),
    };
  },
};
