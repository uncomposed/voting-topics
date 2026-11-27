import type { CompareState, Judgment } from './model';

/**
 * Best-worst scaling ("MaxDiff"). The person sees a small set of directions and
 * marks the one that matters most and the one that matters least. Each answer
 * implies several pairwise results, which a Bradley-Terry fit turns into one
 * strength per direction. Later rounds put directions with similar strength in
 * the same set, which is where another answer tells us the most.
 */

export const SET_SIZE = 4;

export type Rng = () => number;

/** Round 3 only revisits the upper part of the list: the top of a stack is what people act on. */
const UPPER_MIN = 8;
/** After that, up to this many one-tap questions settle neighbours near the top that were never compared. */
const TIE_BREAKS = 3;
const TIE_BREAK_DEPTH = 6;

/** How many rounds a full comparison takes for `n` directions. */
export function roundsFor(n: number): number {
  if (n <= 1) return 0;
  if (n <= 3) return 1;
  if (n === 4) return 2;
  return 3 + TIE_BREAKS;
}

function upperPart(n: number): number {
  return Math.min(n, Math.max(UPPER_MIN, Math.ceil(n / 2) + 2));
}

/** Most screens a full comparison can take, shown before the person starts. */
export function estimateScreens(n: number): number {
  if (n <= 1) return 0;
  if (n <= 3) return 1;
  if (n === 4) return 2;
  const perRound = Math.ceil(n / SET_SIZE);
  const third = 1 + Math.ceil((upperPart(n) - 2) / SET_SIZE);
  return perRound * 2 + third + TIE_BREAKS;
}

function shuffle<T>(list: T[], rng: Rng): T[] {
  const out = [...list];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

/**
 * Split an ordered list into sets of `size`. With an offset, the first few
 * items form their own small set so the top of the list is always compared
 * directly. A single leftover item borrows its neighbours instead of sitting alone.
 */
function chunk(list: string[], size: number, offset: number): string[][] {
  if (list.length <= size) return [list];
  const sets: string[][] = [];
  if (offset >= 2) sets.push(list.slice(0, offset));
  for (let start = offset; start < list.length; start += size) {
    const set = list.slice(start, start + size);
    sets.push(set.length >= 2 ? set : list.slice(list.length - size));
  }
  const seen = new Set<string>();
  return sets.filter((set) => {
    const key = [...set].sort().join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Pairwise wins implied by the answers: best beats everything shown, everything shown beats worst. */
function pairwise(judgments: Judgment[]): Array<[winner: string, loser: string]> {
  const pairs: Array<[string, string]> = [];
  for (const { items, best, worst } of judgments) {
    for (const item of items) if (item !== best) pairs.push([best, item]);
    for (const item of items) if (item !== worst && item !== best) pairs.push([item, worst]);
  }
  return pairs;
}

/** Bradley-Terry strengths (log scale). A weak prior keeps unbeaten or unseen directions finite. */
export function scores(ids: string[], judgments: Judgment[]): Record<string, number> {
  const known = new Set(ids);
  const pairs = pairwise(judgments).filter(([winner, loser]) => known.has(winner) && known.has(loser));
  const wins = new Map(ids.map((id) => [id, 0]));
  for (const [winner] of pairs) wins.set(winner, (wins.get(winner) ?? 0) + 1);
  let strength = new Map(ids.map((id) => [id, 1]));
  const PRIOR = 0.5;
  for (let iteration = 0; iteration < 200; iteration += 1) {
    const denominator = new Map(ids.map((id) => [id, (2 * PRIOR) / ((strength.get(id) ?? 1) + 1)]));
    for (const [winner, loser] of pairs) {
      const share = 1 / ((strength.get(winner) ?? 1) + (strength.get(loser) ?? 1));
      denominator.set(winner, (denominator.get(winner) ?? 0) + share);
      denominator.set(loser, (denominator.get(loser) ?? 0) + share);
    }
    strength = new Map(ids.map((id) => [id, ((wins.get(id) ?? 0) + PRIOR) / (denominator.get(id) ?? 1)]));
  }
  return Object.fromEntries(ids.map((id) => [id, Math.log(strength.get(id) ?? 1)]));
}

/**
 * Most important first. The fitted strengths decide the order; then any two
 * neighbours the person ranked the other way round, when shown together, are
 * swapped, so the stack never contradicts a direct answer about adjacent rows.
 * Ties keep the order of `ids`.
 */
export function rank(ids: string[], judgments: Judgment[]): string[] {
  const score = scores(ids, judgments);
  const order = ids
    .map((id, index) => ({ id, index }))
    .sort((a, b) => score[b.id] - score[a.id] || a.index - b.index)
    .map((entry) => entry.id);
  const net = new Map<string, number>();
  for (const [winner, loser] of pairwise(judgments)) {
    net.set(`${winner}>${loser}`, (net.get(`${winner}>${loser}`) ?? 0) + 1);
    net.set(`${loser}>${winner}`, (net.get(`${loser}>${winner}`) ?? 0) - 1);
  }
  // Bounded, because contradictory answers could otherwise swap forever.
  for (let pass = 0; pass < order.length; pass += 1) {
    let swapped = false;
    for (let index = 0; index + 1 < order.length; index += 1) {
      if ((net.get(`${order[index + 1]}>${order[index]}`) ?? 0) > 0) {
        [order[index], order[index + 1]] = [order[index + 1], order[index]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return order;
}

/** Whether the answers so far already settle these two, directly or through other directions. */
function settled(a: string, b: string, judgments: Judgment[]): boolean {
  const beats = new Map<string, Set<string>>();
  for (const [winner, loser] of pairwise(judgments)) {
    if (!beats.has(winner)) beats.set(winner, new Set());
    beats.get(winner)!.add(loser);
  }
  const reaches = (from: string, to: string) => {
    const seen = new Set([from]);
    const stack = [from];
    while (stack.length) {
      for (const next of beats.get(stack.pop()!) ?? []) {
        if (next === to) return true;
        if (!seen.has(next)) { seen.add(next); stack.push(next); }
      }
    }
    return false;
  };
  return reaches(a, b) || reaches(b, a);
}

/**
 * The sets for one round.
 *   1   everything once, at random
 *   2   everything again, grouped with its neighbours in the ranking so far
 *   3   the upper part, regrouped across the round-2 boundaries
 *   4+  one pair at a time: the highest two neighbours whose order is still a guess
 * Sets the person has already answered are not asked again.
 */
export function planRound(ids: string[], judgments: Judgment[], round: number, rng: Rng): string[][] {
  if (ids.length < 2) return [];
  if (round === 1) return chunk(shuffle(ids, rng), SET_SIZE, 0);
  const ranked = rank(ids, judgments);
  if (ids.length === 4) return [ranked.slice(1, 3)];
  if (round > 3) {
    for (let index = 0; index + 1 < Math.min(ranked.length, TIE_BREAK_DEPTH); index += 1) {
      if (!settled(ranked[index], ranked[index + 1], judgments)) return [[ranked[index], ranked[index + 1]]];
    }
    return [];
  }
  const sets = round === 2 ? chunk(ranked, SET_SIZE, 0) : chunk(ranked.slice(0, upperPart(ids.length)), SET_SIZE, SET_SIZE / 2);
  const asked = new Set(judgments.map((judgment) => [...judgment.items].sort().join('|')));
  return sets.filter((set) => !asked.has([...set].sort().join('|')));
}

export function startCompare(ids: string[], rng: Rng = Math.random): CompareState | null {
  if (ids.length < 2) return null;
  return { ids, judgments: [], queue: planRound(ids, [], 1, rng), round: 1, totalRounds: roundsFor(ids.length) };
}

/** Record an answer for the set at the front of the queue. Plans the next round when this one runs out. */
export function answer(state: CompareState, best: string, worst: string, rng: Rng = Math.random): CompareState {
  const [current, ...rest] = state.queue;
  if (!current) return state;
  const judgments = [...state.judgments, { items: current, best, worst }];
  let { round } = state;
  let queue = rest;
  while (queue.length === 0 && round < state.totalRounds) {
    round += 1;
    queue = planRound(state.ids, judgments, round, rng);
  }
  return { ...state, judgments, round, queue };
}

/** Put the last answered set back at the front of the queue. */
export function undo(state: CompareState): CompareState {
  const last = state.judgments[state.judgments.length - 1];
  if (!last) return state;
  return { ...state, judgments: state.judgments.slice(0, -1), queue: [last.items, ...state.queue] };
}

export function isFinished(state: CompareState): boolean {
  return state.queue.length === 0;
}

/** Screens answered and a best guess at the total, for the progress line. */
export function progress(state: CompareState): { done: number; total: number } {
  const done = state.judgments.length;
  const estimate = estimateScreens(state.ids.length);
  const total = state.round >= state.totalRounds ? done + state.queue.length : Math.max(estimate, done + state.queue.length + 1);
  return { done, total };
}
