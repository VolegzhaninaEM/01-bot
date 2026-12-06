import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";

const commandDefinitions = [
  { command: "start", description: "Показать список команд" },
  { command: "weather", parameters: "<город>", description: "Прогноз погоды на три дня" },
  { command: "convert", parameters: "<сумма> <код валюты>", description: "Перевести сумму в доллары США" },
];

const commandList = commandDefinitions.map(({ command, parameters, description }) => {
  const usage = parameters ? `/${command} ${parameters}` : `/${command}`;
  return `${usage} — ${description}.`;
}).join("\n");

export const botCommandMenu = commandDefinitions.map(({ command, parameters, description }) => ({
  command,
  description: parameters ? `${description} · ${parameters}` : description,
}));

const targetCurrency = "USD";
const currencyCode = /^[A-Z]{3}$/;
const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 6 });

export const unknownCommandUseCase = {
  execute() {
    return `Извини, я не понимаю эту команду. Пожалуйста, введи одну из команд.\n\n${commandList}`;
  },
};

export const startUseCase = {
  execute(args = "") {
    if (args) return unknownCommandUseCase.execute();

    return `Привет! Вот доступные команды.\n\n${commandList}`;
  },
};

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

export const convertUseCase = {
  async execute(args) {
    const [amountText, from = "", extra] = args.toUpperCase().split(/\s+/);
    const amount = Number(amountText.replace(",", "."));
    const validAmount = /^[+-]?\d+(?:[.,]\d+)?$/.test(amountText) && Number.isFinite(amount);
    if (!validAmount || !currencyCode.test(from) || extra) {
      return unknownCommandUseCase.execute();
    }

    const quote = from === targetCurrency
      ? { rate: 1 }
      : await frankfurterApiClient.getRate(from, targetCurrency).catch(() => undefined);
    if (quote === undefined) {
      return "Курс сейчас недоступен. Попробуй позже.";
    }
    if (quote === null) {
      return "Курс для этой пары валют не найден. Проверь коды валют.";
    }

    const converted = amount * quote.rate;
    if (!Number.isFinite(converted)) {
      return "Сумма слишком велика для конвертации.";
    }

    const result = `${numberFormat.format(amount)} ${from} ≈ ${numberFormat.format(converted)} ${targetCurrency}`;
    return quote.date ? `${result}\nКурс на ${quote.date}.` : result;
  },
};
