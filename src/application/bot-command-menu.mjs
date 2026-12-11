const convertCommand = {
  command: "convert",
  parameters: "<сумма> <из валюты> <в валюту>",
  description: "конвертация",
  example: "/convert 100 USD EUR",
};
const weatherCommand = {
  command: "weather",
  parameters: "<город>",
  description: "погода сейчас",
  example: "/weather Минск",
};

const commandDefinitions = [
  { command: "start", description: "Показать примеры команд" },
  weatherCommand,
  convertCommand,
  { command: "dog", description: "Показать случайное фото собаки" },
];

const commandsWithExamples = [convertCommand, weatherCommand];

export const commandExamples = commandsWithExamples.map(({ example }) => example).join("\n");

export const commandHelp = commandsWithExamples
  .map(({ command, parameters, description, example }) =>
    `/${command} ${parameters} — ${description}, например ${example}`,
  )
  .join("\n");

export const botCommandMenu = commandDefinitions.map(({ command, parameters, description }) => ({
  command,
  description: parameters ? `${description} · ${parameters}` : description,
}));
