import { dogApiClient } from "../adapters/dog-api-client.mjs";
import { dogPresenter } from "../presentation/dog-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const dogUseCase = {
  async execute({ chatId }) {
    let photo;
    try {
      photo = await dogApiClient.getRandomImage();
    } catch (error) {
      const reply = error.name === "TimeoutError" ? dogPresenter.timedOut() : dogPresenter.unavailable();
      return telegramDeliveryUseCase.sendReply({ chatId, reply });
    }
    return telegramDeliveryUseCase.sendReply({ chatId, reply: { photo } });
  },
};
