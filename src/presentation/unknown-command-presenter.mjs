import { commandHelp } from "../application/bot-command-menu.mjs";

export const unknownCommandPresenter = {
  hint() {
    return `Рад буду помочь, выбери команду:\n${commandHelp}`;
  },
};
