import { dogApiClient } from "../adapters/dog-api-client.mjs";
import { dogPresenter } from "../presentation/dog-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const dogUseCase = {
  async execute({ chatId }) {
    let photo;
    try {
      photo = await dogApiClient.getRandomImage();
    } catch (error) {
      console.error("Не удалось получить фото от Dog CEO:", error.message);
      return telegramDeliveryUseCase.sendReply({ chatId, reply: dogPresenter.unavailable() });
    }

    try {
      await telegramDeliveryUseCase.sendReply({ chatId, reply: { photo } });
    } catch (error) {
      console.error("Не удалось отправить фото в Telegram:", error.message);
      return telegramDeliveryUseCase.sendReply({ chatId, reply: dogPresenter.photoNotSent() });
    }
  },
};
