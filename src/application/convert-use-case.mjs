import { frankfurterApiClient, UNKNOWN_CURRENCY } from "../adapters/frankfurter-api-client.mjs";

const currencyCode = /^[A-Za-z]{3}$/;
const decimalAmount = /^\+?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/;
const integerFormat = new Intl.NumberFormat("en-US");
const resultScale = 4;
// Telegram must fit both formatted amounts and the rate in one reply.
const maxAmountLength = 1000;
const usage = "Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR";
const unavailable = "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";

function parseDecimal(text) {
  const [mantissa, exponent = "0"] = text.replace(",", ".").split("e");
  const [whole, fraction = ""] = mantissa.split(".");
  const units = BigInt(whole + fraction);
  const scale = fraction.length - Number(exponent);
  if (scale < 0) return { units: units * 10n ** BigInt(-scale), scale: 0 };

  return { units, scale };
}

function formatDecimal(units, scale) {
  const digits = units.toString().padStart(scale + 1, "0");
  const decimalPoint = digits.length - scale;
  const whole = integerFormat.format(BigInt(digits.slice(0, decimalPoint)));
  const fraction = digits.slice(decimalPoint).replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
}

function formatConvertedAmount(amount, rate) {
  const units = amount.units * rate.units;
  const scale = amount.scale + rate.scale;
  if (scale <= resultScale) return formatDecimal(units, scale);

  const divisor = 10n ** BigInt(scale - resultScale);
  return formatDecimal((units + divisor / 2n) / divisor, resultScale);
}

export const convertUseCase = {
  async execute(args) {
    const [amountText, fromCode = "", toCode = "", extra] = args.split(/\s+/);
    if (!decimalAmount.test(amountText) || !currencyCode.test(fromCode) || !currencyCode.test(toCode) || extra) {
      return `🤔 Не понял запрос.\n${usage}`;
    }
    if (amountText.length > maxAmountLength) {
      return `🤔 Слишком длинная сумма. Введи сумму длиной до ${maxAmountLength} символов.\n${usage}`;
    }

    const amount = parseDecimal(amountText);
    if (amount.units === 0n) return `🤔 Не понял запрос.\n${usage}`;

    const from = fromCode.toUpperCase();
    const to = toCode.toUpperCase();
    let quote;
    try {
      quote = await frankfurterApiClient.getRate(from, to);
    } catch (error) {
      if (error.code === UNKNOWN_CURRENCY) {
        return `❌ Не знаю такую валюту (${error.currency}).\n${usage}`;
      }
      console.error(`Не удалось получить курс ${from}/${to}: ${error.message}`);
      return unavailable;
    }

    const converted = formatConvertedAmount(amount, parseDecimal(String(quote.rate)));
    const result = `💱 ${formatDecimal(amount.units, amount.scale)} ${from} = ${converted} ${to}`;
    return `${result}\nКурс на ${quote.date}: 1 ${from} = ${quote.rate} ${to}`;
  },
};
