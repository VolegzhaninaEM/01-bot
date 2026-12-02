import { TELEGRAM_TOKEN } from "../token.mjs";

setInterval(async () => {
  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?timeout=30`,
  );
  const { result } = await response.json();

  for (const update of result) {
    console.log(JSON.stringify(update, null, 2));
  }
}, 10000);
