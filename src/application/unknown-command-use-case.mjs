import { commandHelp } from "./bot-command-menu.mjs";

export const unknownCommandUseCase = {
  execute() {
    return `Рад буду помочь, выбери команду:\n${commandHelp}`;
  },
};
