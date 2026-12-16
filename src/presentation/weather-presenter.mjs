const example = "/weather Минск";
const usage = `Формат: /weather <город>\nНапример: ${example}`;

export const weatherPresenter = {
  missingCity() {
    return `🤔 Не указан город.\n${usage}`;
  },

  cityNotFound(city) {
    return `❌ Не нашёл город «${city}».\n${usage}`;
  },

  unavailable() {
    return "⚠️ Сервис погоды сейчас недоступен, попробуй позже.";
  },

  currentWeather(weather) {
    const { name, country, localTime, condition, temperature, feelsLike, windSpeed, humidity } = weather;
    return [
      `🌤 ${name}, ${country} (${localTime})`,
      `${condition}, ${temperature}°C (ощущается как ${feelsLike}°C)`,
      `Ветер ${windSpeed} км/ч, влажность ${humidity}%`,
    ].join("\n");
  },
};
