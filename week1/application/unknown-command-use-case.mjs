import { commandList } from "./bot-command-menu.mjs";

export const unknownCommandUseCase = {
  execute() {
    return `Извини, я не понимаю эту команду. Пожалуйста, введи одну из команд.\n\n${commandList}`;
  },
};
