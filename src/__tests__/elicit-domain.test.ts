import { beforeEach, describe, expect, it } from 'vitest';
import { DIMENSIONS, LEVELS, TOPICS } from '../elicit/catalog';
import { answer, estimateScreens, isFinished, planRound, rank, roundsFor, startCompare, undo, type Rng } from '../elicit/maxdiff';
import { ProfileSchema, emptyProfile, phrase, stackOrder } from '../elicit/model';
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
    expect(estimateScreens(6)).toBe(9);
    expect(estimateScreens(12)).toBe(12);
    expect(estimateScreens(20)).toBe(17);
  });

  it('shows every direction in the first round, never twice in one set', () => {
    for (const n of [2, 3, 4, 5, 7, 9, 13, 20]) {
      const ids = Array.from({ length: n }, (_, index) => `d${index}`);
      const sets = planRound(ids, [], 1, seeded(n));
      expect(new Set(sets.flat()).size).toBe(n);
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

  it('puts a consistent person’s top three in the right order, and gets the rest nearly right', () => {
    for (const n of [5, 6, 8, 12, 20]) {
      const truth = Array.from({ length: n }, (_, index) => `d${index}`);
      let exactTopThree = 0;
      for (let seed = 1; seed <= 40; seed += 1) {
        const { order, screens } = simulate(truth, seeded(seed * 7 + n));
        expect(order[0], `top of n=${n} seed=${seed}`).toBe(truth[0]);
        if (order.slice(0, 3).join() === truth.slice(0, 3).join()) exactTopThree += 1;
        expect(agreement(truth, order), `n=${n} seed=${seed}`).toBeGreaterThanOrEqual(0.85);
        expect(screens, `screens for n=${n}`).toBeLessThanOrEqual(estimateScreens(n));
      }
      expect(exactTopThree, `exact top three for n=${n}`).toBeGreaterThanOrEqual(n <= 8 ? 40 : 38);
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
  beforeEach(() => { localStorage.clear(); useProfile.getState().reset(); });

  it('picks, flips and clears a direction with the same control', () => {
    const { pick } = useProfile.getState();
    pick('local', 'housing-cost', 0);
    expect(useProfile.getState().levels.local.picks).toEqual({ 'housing-cost': 0 });
    pick('local', 'housing-cost', 1);
    expect(useProfile.getState().levels.local.picks).toEqual({ 'housing-cost': 1 });
    pick('local', 'housing-cost', 1);
    expect(useProfile.getState().levels.local.picks).toEqual({});
    expect(useProfile.getState().levels.state.picks).toEqual({});
  });

  it('keeps a finished stack when a direction is added, and lists the new one as not placed', () => {
    const store = useProfile.getState();
    for (const id of ['housing-cost', 'violent-crime', 'transit-service']) store.pick('local', id, 0);
    store.beginCompare('local');
    const set = useProfile.getState().levels.local.compare!.queue[0];
    store.answerCompare('local', set[0], set[2]);
    store.finishCompare('local');
    expect(useProfile.getState().levels.local.order).toEqual([set[0], set[1], set[2]]);

    store.pick('local', 'green-space', 1);
    expect(stackOrder(useProfile.getState().levels.local)).toEqual({ placed: [set[0], set[1], set[2]], unplaced: ['green-space'] });
    store.moveTo('local', 'green-space', 1);
    expect(useProfile.getState().levels.local.order).toEqual([set[0], 'green-space', set[1], set[2]]);
    store.unpick('local', set[0]);
    expect(useProfile.getState().levels.local.order).toEqual(['green-space', set[1], set[2]]);
  });

  it('adds a person’s own dimension with a new tag and saves a valid profile', () => {
    useProfile.getState().addDimension({ name: 'Street trees in my neighborhood', poles: ['Fewer', 'More'], topics: ['nature'], newTopic: 'My block', level: 'local', pole: 1 });
    const state = useProfile.getState();
    const own = state.customDimensions[0];
    expect(own.topics).toEqual(['nature', 'my-my-block']);
    expect(state.levels.local.picks[own.id]).toBe(1);
    expect(state.topics).toContain('nature');
    const saved = ProfileSchema.parse(JSON.parse(localStorage.getItem(STORAGE_KEY)!));
    expect(saved.customDimensions).toHaveLength(1);
  });

  it('writes a level out as text someone could paste to a friend', () => {
    const store = useProfile.getState();
    store.pick('state', 'abortion-access', 1);
    store.pick('state', 'state-taxes', 0);
    store.moveTo('state', 'state-taxes', 0);
    const group = store.addSynergy('Keep more of my own choices');
    store.toggleSynergyMember(group, 'state-taxes');
    store.toggleSynergyMember(group, 'abortion-access');
    const dimensions = new Map(DIMENSIONS.map((dimension) => [dimension.id, dimension]));
    const text = levelText({ ...emptyProfile(), ...useProfile.getState() }, 'state', dimensions);
    expect(text).toContain('1. Lower state income and sales taxes');
    expect(text).toContain('Not ranked yet:\n- Wider access to abortion');
    expect(text).toContain('Keep more of my own choices: Lower state income and sales taxes; Wider access to abortion');
    expect(text).toContain('Decided by: Governor');
  });
});
