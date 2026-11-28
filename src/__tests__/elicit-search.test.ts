import { describe, expect, it } from 'vitest';
import { DIMENSIONS, TOPICS } from '../elicit/catalog';
import { finds } from '../elicit/search';

const labels = new Map(TOPICS.map((topic) => [topic.id, topic.label]));
const search = (needle: string, loose = false) => DIMENSIONS
  .filter((dimension) => finds(needle, [dimension.name, ...(dimension.also ?? []), ...dimension.topics.map((id) => labels.get(id) ?? '')], loose))
  .map((dimension) => dimension.id);

describe('search', () => {
  it('matches the start of a word, and a short word only whole', () => {
    expect(finds('polic', ['Police presence in neighborhoods'])).toBe(true);
    expect(finds('bus', ['Local businesses opening and surviving'])).toBe(false);
    expect(finds('bus', ['Bus and train service'])).toBe(true);
    expect(finds('gun', ['Deaths and injuries from firearms', 'guns'])).toBe(true);
  });

  it('needs every word of the search', () => {
    expect(finds('income tax', ['State income tax rates'])).toBe(true);
    expect(finds('income hospital', ['State income tax rates'])).toBe(false);
  });

  it('forgives one slip in a longer word only when asked to', () => {
    for (const typo of ['polcie', 'polce', 'pollice', 'polise']) {
      expect(finds(typo, ['Police presence'])).toBe(false);
      expect(finds(typo, ['Police presence'], true)).toBe(true);
    }
    expect(finds('hosptal', ['Rural hospitals staying open'], true)).toBe(true);
    expect(finds('abortoin', ['Getting an abortion'], true)).toBe(true);
    expect(finds('rant', ['Rent'], true)).toBe(false);
    expect(finds('zebra', ['Police presence'], true)).toBe(false);
  });

  it('finds the catalogue by the words people use', () => {
    for (const word of ['hospital', 'gun', 'abortion', 'insurance', 'tuition', 'burglary', 'fraud', 'voter id', 'rent', 'bus']) {
      expect(search(word).length, word).toBeGreaterThan(0);
    }
    expect(search('bus')).not.toContain('local-business');
    expect(search('polcie')).toEqual([]);
    expect(search('polcie', true)).toContain('police-presence');
  });
});
