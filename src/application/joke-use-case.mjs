import { JOKE_NOT_FOUND, jokeApiClient } from "../adapters/joke-api-client.mjs";
import { jokePresenter } from "../presentation/joke-presenter.mjs";
import { telegramDeliveryUseCase } from "./telegram-delivery-use-case.mjs";

const categories = ["misc", "programming", "dark", "pun", "spooky", "christmas"];

async function getJokeReply(category, hasExtraArgs) {
  if (hasExtraArgs) return jokePresenter.badFormat();

  const topic = category.toLowerCase();
  const anyCategory = topic === "" || topic === "any";
  if (!anyCategory && !categories.includes(topic)) {
    return jokePresenter.unknownCategory(category, categories);
  }

  let joke;
  try {
    joke = await jokeApiClient.getRandomJoke(anyCategory ? "Any" : topic);
  } catch (error) {
    if (error.code === JOKE_NOT_FOUND) {
      return anyCategory ? jokePresenter.noJoke() : jokePresenter.noJokeInCategory(category);
    }
    console.error(error.message);
    return jokePresenter.unavailable();
  }
  return jokePresenter.joke(joke);
}

export const jokeUseCase = {
  async execute({ chatId, category = "", hasExtraArgs, draft }) {
    const reply = await getJokeReply(category, hasExtraArgs);
    return telegramDeliveryUseCase.sendReply({ chatId, reply, draft });
  },
};
