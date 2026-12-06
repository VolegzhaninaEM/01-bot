import { dogApiClient } from "../adapters/dog-api-client.mjs";
import { unknownCommandUseCase } from "./unknown-command-use-case.mjs";

export const dogUseCase = {
  async execute(args) {
    if (args) return unknownCommandUseCase.execute();

    try {
      const photo = await dogApiClient.getRandomImage();
      return { photo };
    } catch (error) {
      if (error.name === "TimeoutError") {
        return "Фото собаки загружается слишком долго. Попробуй ещё раз.";
      }
      return "Не удалось получить фото собаки. Попробуй позже.";
    }
  },
};
