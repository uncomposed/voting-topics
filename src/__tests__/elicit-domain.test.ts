import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DIMENSIONS, LEVELS, TOPICS } from '../elicit/catalog';
import { answer, estimateScreens, isFinished, planRound, rank, roundsFor, startCompare, undo, type Rng } from '../elicit/maxdiff';
import { ProfileSchema, emptyProfile, idsAt, phrase, stackOrder } from '../elicit/model';
import { STORAGE_KEY, useProfile } from '../elicit/store';
import { levelText } from '../elicit/takeaway';

function seeded(seed: number): Rng {
  let state = seed;
  return () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
}

/** Answer every set the way someone with a fixed true order would. */
function simulate(truth: string[], rng: Rng) {
  const position = new Map(truth.map((id, index) => [id, index]));
  let state = startCompare([...truth].reverse(), rng)!;
  let screens = 0;
  while (!isFinished(state)) {
    const sorted = [...state.queue[0]].sort((a, b) => position.get(a)! - position.get(b)!);
    state = answer(state, sorted[0], sorted[sorted.length - 1], rng);
    screens += 1;
  }
  return { order: rank(state.ids, state.judgments), screens };
}

function agreement(truth: string[], result: string[]): number {
  const place = new Map(result.map((id, index) => [id, index]));
  let same = 0; let pairs = 0;
  for (let a = 0; a < truth.length; a += 1) for (let b = a + 1; b < truth.length; b += 1) {
    pairs += 1;
    if (place.get(truth[a])! < place.get(truth[b])!) same += 1;
  }
  return same / pairs;
}

describe('catalogue', () => {
  it('has unique ids and only uses known topics and levels', () => {
    expect(new Set(DIMENSIONS.map((dimension) => dimension.id)).size).toBe(DIMENSIONS.length);
    expect(new Set(TOPICS.map((topic) => topic.id)).size).toBe(TOPICS.length);
    const topicIds = new Set(TOPICS.map((topic) => topic.id));
    for (const dimension of DIMENSIONS) {
      expect(dimension.topics.length, dimension.id).toBeGreaterThan(0);
      for (const topic of dimension.topics) expect(topicIds.has(topic), `${dimension.id} → ${topic}`).toBe(true);
      expect(dimension.poles[0]).not.toBe(dimension.poles[1]);
    }
  });

  it('gives every level a real menu and every topic at least two dimensions', () => {
    for (const level of LEVELS) expect(DIMENSIONS.filter((dimension) => dimension.levels.includes(level.id)).length, level.id).toBeGreaterThanOrEqual(20);
    for (const topic of TOPICS) expect(DIMENSIONS.filter((dimension) => dimension.topics.includes(topic.id)).length, topic.id).toBeGreaterThanOrEqual(2);
  });

  it('writes a direction as the chosen end followed by the thing that moves', () => {
    const housing = DIMENSIONS.find((dimension) => dimension.id === 'housing-cost')!;
    expect(phrase(housing, 0)).toBe('Lower rent and home prices compared with incomes');
    const conflicts = DIMENSIONS.find((dimension) => dimension.id === 'overseas-conflicts')!;
    expect(phrase(conflicts, 0)).toBe('Less US military involvement in overseas conflicts');
  });
});

describe('best-worst comparison', () => {
  it('needs no screens for one direction and few for a handful', () => {
    expect(startCompare(['a'])).toBeNull();
    expect(roundsFor(2)).toBe(1);
    expect(estimateScreens(3)).toBe(1);
    expect(estimateScreens(4)).toBe(2);
    expect(estimateScreens(5)).toBe(7);
    expect(estimateScreens(6)).toBe(6);
    expect(estimateScreens(12)).toBe(15);
    expect(estimateScreens(20)).toBe(23);
    expect(estimateScreens(30)).toBe(31);
  });

  it('shows every direction in the first round, never twice in one set', () => {
    for (const n of [2, 3, 4, 5, 7, 9, 13, 20]) {
      const ids = Array.from({ length: n }, (_, index) => `d${index}`);
      const sets = planRound(ids, [], 1, seeded(n));
      // With five or seven, one direction sits the round out so that no set is a leftover.
      expect(new Set(sets.flat()).size).toBe(n === 5 || n === 7 ? n - 1 : n);
      expect(sets.flat()).toHaveLength(new Set(sets.flat()).size);
      for (const set of sets) {
        expect(new Set(set).size).toBe(set.length);
        expect(set.length).toBeGreaterThanOrEqual(Math.min(2, n));
        expect(set.length).toBeLessThanOrEqual(4);
      }
    }
  });

  it('recovers a consistent person’s order exactly for up to four directions', () => {
    for (const n of [2, 3, 4]) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      for (let seed = 1; seed <= 20; seed += 1) expect(simulate(truth, seeded(seed)).order).toEqual(truth);
    }
  });

  it('gives a consistent person their exact order for up to nine directions, however the first round is shuffled', () => {
    for (const n of [5, 6, 7, 8, 9]) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      for (let seed = 1; seed <= 40; seed += 1) {
        const { order, screens } = simulate(truth, seeded(seed * 7 + n));
        expect(order, `n=${n} seed=${seed}`).toEqual(truth);
        expect(screens, `screens for n=${n}`).toBeLessThanOrEqual(estimateScreens(n) + 4);
      }
    }
  });

  it('gets the top three of a longer list exactly right, nearly always the top five, and the rest nearly right', () => {
    for (const n of [12, 20]) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      let screensTotal = 0;
      let exactTopFive = 0;
      for (let seed = 1; seed <= 40; seed += 1) {
        const { order, screens } = simulate(truth, seeded(seed * 7 + n));
        expect(order.slice(0, 3), `top three of n=${n} seed=${seed}`).toEqual(truth.slice(0, 3));
        if (order.slice(0, 5).join() === truth.slice(0, 5).join()) exactTopFive += 1;
        expect(agreement(truth, order), `n=${n} seed=${seed}`).toBeGreaterThanOrEqual(0.85);
        screensTotal += screens;
      }
      expect(exactTopFive, `exact top five for n=${n}`).toBeGreaterThanOrEqual(36);
      expect(Math.abs(screensTotal / 40 - estimateScreens(n)), `average screens for n=${n}`).toBeLessThan(3);
    }
  });

  it('never shows more than half the list in one set of the first two rounds', () => {
    for (let n = 5; n <= 20; n += 1) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      for (let seed = 1; seed <= 10; seed += 1) {
        const rng = seeded(seed * 11 + n);
        let state = startCompare(truth, rng)!;
        const seen = new Set<string>();
        while (!isFinished(state) && state.round <= 2) {
          const set = state.queue[0];
          expect(set.length, `n=${n} round ${state.round}`).toBeLessThanOrEqual(Math.min(4, Math.floor(n / 2)));
          expect(set.length).toBeGreaterThanOrEqual(2);
          set.forEach((id) => seen.add(id));
          state = answer(state, set[0], set[set.length - 1], rng);
        }
        // Whoever sat out the first round is in the second.
        expect(seen.size, `n=${n} seed=${seed}`).toBe(n);
      }
    }
  });

  it('never shows a direction twice in one round of sets, and never leaves a set of one', () => {
    for (const n of [5, 7, 9, 13, 17]) {
      const ids = Array.from({ length: n }, (_, index) => `d${index}`);
      const first = planRound(ids, [], 1, seeded(n));
      expect(first.flat()).toHaveLength(n === 5 || n === 7 ? n - 1 : n);
      expect(new Set(first.flat()).size).toBe(first.flat().length);
      expect(Math.min(...first.map((set) => set.length))).toBeGreaterThanOrEqual(2);
      expect(Math.max(...first.map((set) => set.length)) - Math.min(...first.map((set) => set.length))).toBeLessThanOrEqual(1);
    }
  });

  it('never ranks a direction above a neighbour the person chose over it', () => {
    const judgments = [
      { items: ['a', 'b', 'c', 'd'], best: 'a', worst: 'd' },
      { items: ['b', 'e', 'f', 'g'], best: 'b', worst: 'g' },
      { items: ['c', 'b'], best: 'c', worst: 'b' },
    ];
    const order = rank(['a', 'b', 'c', 'd', 'e', 'f', 'g'], judgments);
    expect(order.indexOf('c')).toBeLessThan(order.indexOf('b'));
    expect(order[0]).toBe('a');
  });

  it('never asks the same set twice', () => {
    for (const n of [5, 8, 9, 12]) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      let state = startCompare(truth, seeded(n))!;
      while (!isFinished(state)) state = answer(state, state.queue[0][0], state.queue[0][state.queue[0].length - 1], seeded(n));
      const keys = state.judgments.map((judgment) => [...judgment.items].sort().join('|'));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('undo puts the last set back in front', () => {
    const start = startCompare(['a', 'b', 'c', 'd', 'e', 'f'], seeded(3))!;
    const first = start.queue[0];
    const next = answer(start, first[0], first[3], seeded(3));
    expect(undo(next).queue[0]).toEqual(first);
    expect(undo(next).judgments).toHaveLength(0);
  });
});

describe('profile store', () => {
  const dimensions = new Map(DIMENSIONS.map((dimension) => [dimension.id, dimension]));
  const stack = (level: 'local' | 'state' | 'federal' | 'international') => {
    const state = useProfile.getState();
    return stackOrder(state.levels[level].order, idsAt(state.directions, level, new Map([...dimensions, ...state.customDimensions.map((item) => [item.id, item] as const)])));
  };

  beforeEach(() => { localStorage.clear(); useProfile.getState().reset(); });

  it('picks, flips and clears a direction with the same control', () => {
    const { pick } = useProfile.getState();
    pick('housing-cost', 0);
    expect(useProfile.getState().directions).toEqual({ 'housing-cost': 0 });
    pick('housing-cost', 1);
    expect(useProfile.getState().directions).toEqual({ 'housing-cost': 1 });
    pick('housing-cost', 1);
    expect(useProfile.getState().directions).toEqual({});
  });

  it('counts one direction at every level it is tagged with, and ranks it separately at each', () => {
    const store = useProfile.getState();
    store.pick('housing-cost', 0); // local and state
    store.pick('violent-crime', 0); // local and state
    store.pick('state-taxes', 0); // state only
    expect(stack('local').unplaced).toEqual(['housing-cost', 'violent-crime']);
    expect(stack('state').unplaced).toEqual(['housing-cost', 'violent-crime', 'state-taxes']);
    expect(stack('federal').unplaced).toEqual([]);

    store.moveTo('local', 'housing-cost', 0);
    store.moveTo('local', 'violent-crime', 1);
    store.moveTo('state', 'state-taxes', 0);
    store.moveTo('state', 'violent-crime', 1);
    store.moveTo('state', 'housing-cost', 2);
    expect(stack('local').placed).toEqual(['housing-cost', 'violent-crime']);
    expect(stack('state').placed).toEqual(['state-taxes', 'violent-crime', 'housing-cost']);

    store.unpick('housing-cost');
    expect(stack('local').placed).toEqual(['violent-crime']);
    expect(stack('state').placed).toEqual(['state-taxes', 'violent-crime']);
  });

  it('keeps a finished stack when a direction is added, and lists the new one as not placed', () => {
    const store = useProfile.getState();
    for (const id of ['housing-cost', 'violent-crime', 'transit-service']) store.pick(id, 0);
    store.beginCompare('local');
    const set = useProfile.getState().levels.local.compare!.queue[0];
    store.answerCompare('local', set[0], set[2]);
    store.finishCompare('local');
    expect(useProfile.getState().levels.local.order).toEqual([set[0], set[1], set[2]]);

    store.pick('green-space', 1);
    expect(stack('local')).toEqual({ placed: [set[0], set[1], set[2]], unplaced: ['green-space'] });
    store.moveTo('local', 'green-space', 1);
    expect(useProfile.getState().levels.local.order).toEqual([set[0], 'green-space', set[1], set[2]]);
  });

  it('restarts a comparison only at the levels a new direction joins', () => {
    const store = useProfile.getState();
    for (const id of ['housing-cost', 'violent-crime', 'state-taxes', 'legal-immigration', 'inflation']) store.pick(id, 0);
    store.beginCompare('state');
    store.beginCompare('federal');
    store.pick('green-space', 1); // local only
    expect(useProfile.getState().levels.state.compare).not.toBeNull();
    store.pick('uninsured', 0); // state and federal
    expect(useProfile.getState().levels.state.compare).toBeNull();
    expect(useProfile.getState().levels.federal.compare).toBeNull();
  });

  it('adds a person’s own dimension with a new tag and saves a valid profile', () => {
    useProfile.getState().addDimension({ name: 'Street trees in my neighborhood', poles: ['Fewer', 'More'], topics: ['nature'], newTopic: 'My block', levels: ['local'], pole: 1 });
    const state = useProfile.getState();
    const own = state.customDimensions[0];
    expect(own.topics).toEqual(['nature', 'my-my-block']);
    expect(state.directions[own.id]).toBe(1);
    expect(stack('local').unplaced).toEqual([own.id]);
    expect(stack('state').unplaced).toEqual([]);
    expect(state.topics).toContain('nature');
    const saved = ProfileSchema.parse(JSON.parse(localStorage.getItem(STORAGE_KEY)!));
    expect(saved.customDimensions).toHaveLength(1);
  });

  it('writes a level out as text someone could paste to a friend', () => {
    const store = useProfile.getState();
    store.pick('abortion-access', 1);
    store.pick('state-taxes', 0);
    store.moveTo('state', 'state-taxes', 0);
    store.addSynergy('Keep more of my own choices', 'state-taxes');
    store.toggleSynergyMember(useProfile.getState().synergies[0].id, 'abortion-access');
    const text = levelText({ ...emptyProfile(), ...useProfile.getState() }, 'state', dimensions);
    expect(text).toContain('1. Lower state income and sales taxes');
    expect(text).toContain('Not ranked yet:\n- Easier to get an abortion');
    expect(text).toContain('Keep more of my own choices: Lower state income and sales taxes; Easier to get an abortion');
    expect(text).toContain('1. Lower state income and sales taxes (Governor, State legislators, Statewide ballot measures)');
    expect(text).toContain('The offices in brackets usually have a say over that direction.');
  });
});

describe('stored profiles', () => {
  it('reads a v1 profile, where each level kept its own choices, into one choice per dimension', async () => {
    localStorage.clear();
    localStorage.setItem('vt.directions.v1', JSON.stringify({
      version: 'vt.directions.v1', topics: ['housing'], customTopics: [], customDimensions: [], synergies: [],
      levels: {
        local: { picks: { 'housing-cost': 0, 'violent-crime': 0 }, order: ['violent-crime', 'housing-cost'], compare: null },
        state: { picks: { 'housing-cost': 1, 'state-taxes': 0 }, order: ['state-taxes'], compare: null },
        federal: { picks: {}, order: [], compare: null },
        international: { picks: {}, order: [], compare: null },
      },
    }));
    vi.resetModules();
    const fresh = await import('../elicit/store');
    const state = fresh.useProfile.getState();
    expect(state.directions).toEqual({ 'housing-cost': 0, 'violent-crime': 0, 'state-taxes': 0 });
    expect(state.levels.local.order).toEqual(['violent-crime', 'housing-cost']);
    expect(state.levels.state.order).toEqual(['state-taxes']);
    expect(state.topics).toEqual(['housing']);
  });
});
