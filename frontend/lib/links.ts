// Deterministic, always-valid link builders — never generated/guessed by the model itself,
// so there's no hallucinated-URL risk. Wikipedia's own search redirect handles near-misses.
export function wikipediaUrl(query: string): string {
  return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}&go=Go`;
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
