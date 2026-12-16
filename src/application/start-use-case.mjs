import { startPresenter } from "../presentation/start-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const startUseCase = {
  execute({ chatId, firstName }) {
    const reply = startPresenter.greeting(firstName);
    return telegramDeliveryUseCase.sendReply({ chatId, reply });
  },
};
