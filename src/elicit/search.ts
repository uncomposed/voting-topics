/** Words of a text, lower-cased, without punctuation. */
function words(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/u).filter(Boolean);
}

/** True when the two differ by at most one letter added, dropped, changed, or two neighbours swapped. */
function oneSlipApart(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  const restA = a.slice(start);
  const restB = b.slice(start);
  if (restA.length === restB.length) {
    return restA.slice(1) === restB.slice(1) || (restA.length > 1 && restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2));
  }
  return restA.length > restB.length ? restA.slice(1) === restB : restB.slice(1) === restA;
}

/**
 * Whether every word of the search is found in the texts. A search word matches the start of a word; one of
 * three letters or fewer has to be the whole word, so "bus" does not find "businesses". With `loose`, a word
 * of five letters or more may also be one slip away from the start of a word, so "polcie" finds "police".
 */
export function finds(needle: string, texts: string[], loose = false): boolean {
  const have = words(texts.join(' '));
  return words(needle).every((token) => have.some((word) => {
    if (token.length <= 3) return word === token || word === `${token}s`;
    if (word.startsWith(token)) return true;
    // A plural the catalogue has in the singular: "wages" finds "wage", "taxs" finds "tax".
    if (token.endsWith('s') && word.startsWith(token.slice(0, -1))) return true;
    if (!loose || token.length < 5) return false;
    return [token.length - 1, token.length, token.length + 1].some((length) => length <= word.length && oneSlipApart(token, word.slice(0, length)));
  }));
}
