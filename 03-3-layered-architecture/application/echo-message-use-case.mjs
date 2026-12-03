import { telegramApiClient } from "../adapter/telegram-api-client.mjs";

const REPLY_DELAY_MS = 5000;

export const echoMessageUseCase = {
  async execute({ chatId, text }) {
    if (!text?.trim()) return;

    await new Promise((resolve) => setTimeout(resolve, REPLY_DELAY_MS));

    await telegramApiClient.sendMessage({
      chatId,
      prefix: "😜Ха-ха! Я за тобой повторяю:",
      text,
    });
  },
};
