import { commandsWithExamples } from "../application/bot-command-menu.mjs";

export const unknownCommandPresenter = {
  hint() {
    const commandHelp = commandsWithExamples
      .map(({ command, parameters, description, example }) =>
        `/${command} ${parameters} — ${description}, например ${example}`,
      )
      .join("\n");
    return `Рад буду помочь, выбери команду:\n${commandHelp}`;
  },
};
