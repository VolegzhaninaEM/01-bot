export const frankfurterApiClient = {
  async getRate(from, to) {
    const url = `https://api.frankfurter.dev/v2/rate/${from}/${to}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!response.ok) {
      if (response.status === 422 || response.status === 404) {
        const error = await response.json().catch(() => null);
        const code = /^invalid currency:\s*([a-z]{3})(?:\s*,\s*\1)?$/i.exec(error?.message)?.[1]?.toUpperCase();
        if (code === from || code === to) return { unknownCurrency: code };
      }
      throw new Error("Frankfurter did not return a rate");
    }

    const { date, rate } = await response.json();
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(rate) || rate <= 0) {
      throw new Error("Frankfurter returned an invalid rate");
    }

    return { date, rate };
  },
};
