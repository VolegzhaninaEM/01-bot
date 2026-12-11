const commandDefinitions = [
  { command: "start", description: "Показать список команд" },
  { command: "weather", parameters: "<город>", description: "Прогноз погоды на три дня" },
  { command: "convert", parameters: "<сумма> <код валюты>", description: "Перевести сумму в доллары США" },
  { command: "dog", description: "Показать случайное фото собаки" },
];

export const commandList = commandDefinitions.map(({ command, parameters, description }) => {
  const usage = parameters ? `/${command} ${parameters}` : `/${command}`;
  return `${usage} — ${description}.`;
}).join("\n");

export const botCommandMenu = commandDefinitions.map(({ command, parameters, description }) => ({
  command,
  description: parameters ? `${description} · ${parameters}` : description,
}));
