import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";
import { unknownCommandUseCase } from "./unknown-command-use-case.mjs";

const targetCurrency = "USD";
const currencyCode = /^[A-Z]{3}$/;
const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 6 });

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
