import { unknownCommandPresenter } from "../presentation/unknown-command-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

export const unknownCommandUseCase = {
  execute({ chatId }) {
    const reply = unknownCommandPresenter.hint();
    return telegramDeliveryUseCase.sendReply({ chatId, reply });
  },
};
