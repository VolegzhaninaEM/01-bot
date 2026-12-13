import { commandsWithExamples } from "../application/bot-command-menu.mjs";

export const startPresenter = {
  greeting(firstName, { includeDogCommand = true } = {}) {
    const name = typeof firstName === "string" ? firstName.trim() : "";
    const greeting = name ? `👋 Привет, ${name}!` : "👋 Привет!";
    const commandExamples = commandsWithExamples.map(({ example }) => example).join("\n");
    const reply = `${greeting} Я умею конвертировать валюты и показывать погоду.\nПопробуй, например:\n${commandExamples}`;
    return includeDogCommand ? `${reply}\n/dog — показать случайное фото собаки` : reply;
  },
};
