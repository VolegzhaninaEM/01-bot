const decimalFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 21 });
const resultFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const example = "/convert 100 USD EUR";
const usage = `Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: ${example}`;

export const convertPresenter = {
  invalidRequest() {
    return `🤔 Не понял запрос.\n${usage}`;
  },

  requestWithDraft() {
    return {
      text: usage,
      draft: { label: "Заполнить команду", text: example },
    };
  },

  amountTooLarge() {
    return `🤔 Сумма слишком велика для пересчёта.\n${usage}`;
  },

  unknownCurrency(currency) {
    return `❌ Не знаю такую валюту (${currency}).\n${usage}`;
  },

  ratesUnavailable() {
    return "⚠️ Сервис курсов сейчас недоступен, попробуй позже.";
  },

  converted({ amount, converted, from, to, date, rate }) {
    const source = decimalFormat.format(amount);
    const target = resultFormat.format(converted);
    const exchangeRate = decimalFormat.format(rate);
    return `💱 ${source} ${from} = ${target} ${to}\nКурс на ${date}: 1 ${from} = ${exchangeRate} ${to}`;
  },
};
