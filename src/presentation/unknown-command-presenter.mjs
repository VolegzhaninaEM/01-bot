import { commandsWithExamples } from "./bot-command-menu.mjs";

export const unknownCommandPresenter = {
  hint() {
    const commandHelp = commandsWithExamples
      .map(({ command, parameters, description, example }) =>
        parameters
          ? `/${command} ${parameters} - ${description}, например ${example}`
          : `/${command} - ${description}`,
      )
      .join("\n");
    return `Рад буду помочь, выбери команду:\n${commandHelp}`;
  },
};
