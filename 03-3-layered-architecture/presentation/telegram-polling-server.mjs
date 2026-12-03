import { telegramApiClient } from "../adapter/telegram-api-client.mjs";
import { echoMessageUseCase } from "../application/echo-message-use-case.mjs";

export const telegramPollingServer = {
  offset: 0,
  polling: false,

  start() {
    setInterval(() => this.poll(), 5000);
  },

  async poll() {
    if (this.polling) return;
    this.polling = true;

    try {
      const updates = await telegramApiClient.getUpdates(this.offset);

      for (const update of updates) {
        console.log(JSON.stringify(update, null, 2));
        this.offset = Math.max(this.offset, update.update_id + 1);

        const { message } = update;
        if (!message?.chat) continue;

        echoMessageUseCase
          .execute({
            chatId: message.chat.id,
            text: message.text,
          })
          .catch((error) => {
            console.error(
              `Не удалось ответить на апдейт ${update.update_id}`,
              error.message,
            );
          });
      }
    } finally {
      this.polling = false;
    }
  },
};
