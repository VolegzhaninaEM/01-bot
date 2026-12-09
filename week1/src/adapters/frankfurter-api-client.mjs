export const frankfurterApiClient = {
  async getRate(from, to) {
    const url = `https://api.frankfurter.dev/v2/rate/${from}/${to}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (response.status === 404 || response.status === 422) return null;
    if (!response.ok) throw new Error("Frankfurter did not return a rate");

    const { date, rate } = await response.json();
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("Frankfurter returned an invalid rate");

    return { date, rate };
  },
};
