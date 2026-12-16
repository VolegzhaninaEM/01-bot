import { frankfurterApiClient, UNKNOWN_CURRENCY } from "../adapters/frankfurter-api-client.mjs";
import { convertPresenter } from "../presentation/convert-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

const currencyCode = /^[A-Za-z]{3}$/;

export const convertUseCase = {
  async execute({ chatId, amount, from, to, hasExtraArgs, offerDraft }) {
    const reply = offerDraft
      ? convertPresenter.requestWithDraft()
      : await getConversionReply({ amount, from, to, hasExtraArgs });
    await telegramDeliveryUseCase.sendReply({ chatId, reply });
  },
};

async function getConversionReply({ amount, from, to, hasExtraArgs }) {
  if (!Number.isFinite(amount) || amount <= 0 ||
      typeof from !== "string" || !currencyCode.test(from) ||
      typeof to !== "string" || !currencyCode.test(to) || hasExtraArgs) {
    return convertPresenter.invalidRequest();
  }

  from = from.toUpperCase();
  to = to.toUpperCase();
  let quote;
  try {
    quote = await frankfurterApiClient.getRate(from, to);
  } catch (error) {
    if (error.code === UNKNOWN_CURRENCY) return convertPresenter.unknownCurrency(error.currency);

    console.error(`Не удалось получить курс ${from}/${to}: ${error.message}`);
    return convertPresenter.ratesUnavailable();
  }

  const { date, rate } = quote;
  const converted = amount * rate;
  if (!Number.isFinite(converted)) return convertPresenter.amountTooLarge();

  return convertPresenter.converted({ amount, converted, from, to, date, rate });
}
