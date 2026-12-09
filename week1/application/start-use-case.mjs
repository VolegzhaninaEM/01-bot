import { commandList } from "./bot-command-menu.mjs";
import { unknownCommandUseCase } from "./unknown-command-use-case.mjs";

export const startUseCase = {
  execute(args = "") {
    if (args) return unknownCommandUseCase.execute();

    return `Привет! Вот доступные команды.\n\n${commandList}`;
  },
};
