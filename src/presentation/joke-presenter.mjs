const example = "/joke programming";
const formatHint = `Формат: /joke или /joke <категория>\nНапример: ${example}`;
const maxCategoryPreviewLength = 100;

export const jokePresenter = {
  joke({ type, text, setup, delivery }) {
    return type === "single" ? `😄 ${text}` : `😄 ${setup}\n\n${delivery}`;
  },

  badFormat() {
    return `🤔 Не понял запрос.\n${formatHint}`;
  },

  unknownCategory(category, categories) {
    const preview = category.length > maxCategoryPreviewLength
      ? `${category.slice(0, maxCategoryPreviewLength).toWellFormed()}…`
      : category;
    return `❌ Не знаю категорию «${preview}».\nДоступные темы: ${categories.join(", ")}.\n${formatHint}`;
  },

  noJokeInCategory(category) {
    return `❌ Не нашёл шуток в категории «${category}».\n${formatHint}`;
  },

  noJoke() {
    return "❌ Не нашёл подходящей шутки. Попробуй позже.";
  },

  unavailable() {
    return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
  },
};
