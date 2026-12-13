import { startPresenter } from "../presentation/start-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const startUseCase = {
  execute({ chatId, firstName, includeDogCommand }) {
    const reply = startPresenter.greeting(firstName, { includeDogCommand });
    return telegramDeliveryUseCase.sendReply({ chatId, reply });
  },
};
