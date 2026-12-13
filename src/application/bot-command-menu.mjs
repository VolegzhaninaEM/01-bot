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

export const commandsWithExamples = [convertCommand, weatherCommand];

export const botCommandMenu = commandDefinitions.map(({ command, parameters, description }) => ({
  command,
  description: parameters ? `${description} · ${parameters}` : description,
}));
