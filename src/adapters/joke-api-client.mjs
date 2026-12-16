export const JOKE_NOT_FOUND = "JOKE_NOT_FOUND";
const NO_MATCHING_JOKE_CODE = 106;
const requestTimeoutMs = 5000;

function isNonEmptyText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export const jokeApiClient = {
  async getRandomJoke(category) {
    const url = `https://v2.jokeapi.dev/joke/${encodeURIComponent(category)}?safe-mode`;
    const response = await fetch(url, { signal: AbortSignal.timeout(requestTimeoutMs) });
    const data = await response.json().catch((cause) => {
      throw new Error(`JokeAPI returned HTTP ${response.status}: could not read JSON`, { cause });
    });

    if (
      response.status === 400 &&
      data?.error === true &&
      data.internalError === false &&
      data.code === NO_MATCHING_JOKE_CODE
    ) {
      throw Object.assign(new Error("JokeAPI did not find a matching joke"), { code: JOKE_NOT_FOUND });
    }

    if (!response.ok || data?.error === true) {
      throw new Error(`JokeAPI request failed with HTTP ${response.status}`);
    }

    if (data?.error !== false || data.safe === false) {
      throw new Error("JokeAPI did not return a successful safe-mode response");
    }

    switch (data.type) {
      case "single":
        if (!isNonEmptyText(data.joke)) throw new Error("JokeAPI did not return text in joke");
        return { type: data.type, text: data.joke };
      case "twopart":
        if (!isNonEmptyText(data.setup) || !isNonEmptyText(data.delivery)) {
          throw new Error("JokeAPI did not return text in setup and delivery");
        }
        return { type: data.type, setup: data.setup, delivery: data.delivery };
      default:
        throw new Error("JokeAPI returned an unsupported joke type");
    }
  },
};
