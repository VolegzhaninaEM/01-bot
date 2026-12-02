import { TELEGRAM_TOKEN } from "../token.mjs";

const telegramApi = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

let offset = 0;
let polling = false;

async function echoMessage(message) {
  const prefix = "😜Ха-ха! Я за тобой повторяю:";
  const reply = `${prefix}\n${message.text}`;
  const texts = [...reply].length <= 4096 ? [reply] : [prefix, message.text];

  for (const text of texts) {
    const response = await fetch(`${telegramApi}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: message.chat.id,
        message_thread_id: message.is_topic_message ? message.message_thread_id : undefined,
        text,
      }),
    });

    if (!response.ok) {
      throw new Error(`sendMessage: HTTP ${response.status}`);
    }
  }
}

setInterval(async () => {
  if (polling) return;
  polling = true;

  try {
    const response = await fetch(
      `${telegramApi}/getUpdates?timeout=30&offset=${offset}`,
    );
    const { result } = await response.json();

    for (const update of result) {
      console.log(JSON.stringify(update, null, 2));
      offset = Math.max(offset, update.update_id + 1);

      const message = update.message;
      if (!message?.text?.trim()) continue;

      try {
        await echoMessage(message);
      } catch (error) {
        console.error(`Не удалось ответить на апдейт ${update.update_id}`, error.message);
      }
    }
  } finally {
    polling = false;
  }
}, 5000);
