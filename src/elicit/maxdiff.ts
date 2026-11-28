import type { CompareState, Judgment } from './model';

/**
 * Best-worst scaling ("MaxDiff"). The person sees a small set of directions and
 * marks the one that matters most and the one that matters least. Each answer
 * implies several pairwise results, which a Bradley-Terry fit turns into one
 * strength per direction. The second round puts directions with similar strength
 * in the same set, which is where another answer tells us the most. After that,
 * any two neighbours the answers have not ordered are asked about directly.
 */

export const SET_SIZE = 4;

export type Rng = () => number;

/** How many rounds a full comparison can take for `n` directions: two rounds of sets, then one pair at a time. */
export function roundsFor(n: number): number {
  if (n <= 1) return 0;
  if (n <= 3) return 1;
  if (n === 4) return 2;
  return 2 + 2 * n;
}

/**
 * Typical screens for 5 to 20 directions: the average over 200 simulated people who answer
 * consistently, each with a different order of importance. Five take more than six because
 * half of five allows only pairs.
 */
const TYPICAL_SCREENS = [7, 6, 8, 8, 10, 12, 13, 15, 16, 18, 19, 18, 23, 23, 23, 23];

/** About how many screens a full comparison takes, shown before the person starts. */
export function estimateScreens(n: number): number {
  if (n <= 1) return 0;
  if (n <= 3) return 1;
  if (n === 4) return 2;
  return TYPICAL_SCREENS[n - 5] ?? Math.round(0.78 * n + 8);
}

function shuffle<T>(list: T[], rng: Rng): T[] {
  const out = [...list];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

/** Up to this many directions are shown whole: with so few, one screen of most and least nearly ranks them. */
const WHOLE_LIST_UP_TO = 4;

/**
 * How many directions one set shows in the first two rounds. Never more than half
 * the list, so that every direction is weighed against different company each
 * time (Sawtooth's MaxDiff design guidance), and never more than `SET_SIZE`.
 */
export function setSizeFor(n: number): number {
  if (n <= WHOLE_LIST_UP_TO) return n;
  return Math.min(SET_SIZE, Math.max(2, Math.floor(n / 2)));
}

/**
 * Split a list into the fewest sets of at most `size`, as even as possible, so that
 * no direction appears twice in a round. A direction that would be left alone
 * (five directions in pairs) sits the round out; the pair questions place it.
 */
function chunk(list: string[], size: number): string[][] {
  if (list.length <= size) return [list];
  let count = Math.ceil(list.length / size);
  // Seven in threes would split 3, 2, 2. Two full sets with one sitting out take fewer screens.
  if (size > 2 && Math.floor(list.length / count) < 3) count = Math.floor(list.length / size);
  const used = Math.min(list.length, count * size);
  const base = Math.floor(used / count);
  const extra = used % count;
  const sets: string[][] = [];
  for (let index = 0, start = 0; index < count; index += 1) {
    const length = base + (index < extra ? 1 : 0);
    sets.push(list.slice(start, start + length));
    start += length;
  }
  return sets.filter((set) => set.length > 1);
}

/** How many sets one of the first two rounds has. */
function setsPerRound(n: number): number {
  return chunk(Array.from({ length: n }, (_, index) => String(index)), setSizeFor(n)).length;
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

/** Who the person put above whom, directly, counting answers that were later reversed against each other. */
function above(ids: string[], judgments: Judgment[]): Map<string, Set<string>> {
  const known = new Set(ids);
  const net = new Map<string, number>();
  for (const [winner, loser] of pairwise(judgments)) {
    if (!known.has(winner) || !known.has(loser)) continue;
    net.set(`${winner}>${loser}`, (net.get(`${winner}>${loser}`) ?? 0) + 1);
    net.set(`${loser}>${winner}`, (net.get(`${loser}>${winner}`) ?? 0) - 1);
  }
  const beats = new Map(ids.map((id) => [id, new Set<string>()]));
  for (const [key, value] of net) {
    if (value <= 0) continue;
    const [winner, loser] = key.split('>');
    beats.get(winner)!.add(loser);
  }
  return beats;
}

/**
 * Most important first. No direction is placed above one the person put over it,
 * directly or through other directions. Where the answers leave two directions
 * unordered, the fitted strengths decide. If answers contradict each other in a
 * circle, the strongest of the circle goes first. Ties keep the order of `ids`.
 */
export function rank(ids: string[], judgments: Judgment[]): string[] {
  const score = scores(ids, judgments);
  const beats = above(ids, judgments);
  const remaining = ids
    .map((id, index) => ({ id, index }))
    .sort((a, b) => score[b.id] - score[a.id] || a.index - b.index)
    .map((entry) => entry.id);
  const order: string[] = [];
  while (remaining.length) {
    const free = remaining.findIndex((id) => !remaining.some((other) => other !== id && beats.get(other)!.has(id)));
    order.push(...remaining.splice(free === -1 ? 0 : free, 1));
  }
  return order;
}

/** Whether the answers so far already order these two, directly or through other directions. */
function settled(a: string, b: string, beats: Map<string, Set<string>>): boolean {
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
 * How far down the list every neighbour is asked about. A short list is settled
 * completely. A long one would take dozens of screens, so only its top is: the
 * top of a stack is what people act on.
 */
export const SETTLE_ALL_UP_TO = 9;
export const SETTLED_TOP = 8;
export function settledDepth(n: number): number {
  return n <= SETTLE_ALL_UP_TO ? n : SETTLED_TOP;
}

/** Neighbours in the settled part of the current order whose order is still a guess, highest first. */
function guesses(ids: string[], judgments: Judgment[]): Array<[string, string]> {
  const ranked = rank(ids, judgments);
  const beats = above(ids, judgments);
  const out: Array<[string, string]> = [];
  for (let index = 0; index + 1 < ranked.length && index < settledDepth(ranked.length); index += 1) {
    if (!settled(ranked[index], ranked[index + 1], beats)) out.push([ranked[index], ranked[index + 1]]);
  }
  return out;
}

/**
 * The sets for one round.
 *   1   everything once, at random, in sets of at most half the list
 *   2   everything again, grouped with its neighbours in the ranking so far
 *   3+  one pair at a time: the highest two neighbours whose order is still a guess
 * It ends when no neighbours in the settled part are a guess, so a person who
 * answers consistently gets the same order there however the first round was shuffled.
 */
export function planRound(ids: string[], judgments: Judgment[], round: number, rng: Rng): string[][] {
  if (ids.length < 2) return [];
  const size = setSizeFor(ids.length);
  if (round === 1) return chunk(shuffle(ids, rng), size);
  if (round === 2 && ids.length > WHOLE_LIST_UP_TO) {
    const asked = new Set(judgments.map((judgment) => [...judgment.items].sort().join('|')));
    const sets = chunk(rank(ids, judgments), size).filter((set) => !asked.has([...set].sort().join('|')));
    if (sets.length) return sets;
  }
  const [next] = guesses(ids, judgments);
  return next ? [next] : [];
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
  const n = state.ids.length;
  const queued = state.queue.length;
  const perRound = setsPerRound(n);
  const pairsAhead = Math.max(1, estimateScreens(n) - 2 * perRound);
  let ahead = queued;
  if (n === WHOLE_LIST_UP_TO && state.round === 1) ahead = queued + 1;
  else if (n > WHOLE_LIST_UP_TO && state.round === 1) ahead = queued + perRound + pairsAhead;
  else if (n > WHOLE_LIST_UP_TO && state.round === 2) ahead = queued + pairsAhead;
  else if (n > WHOLE_LIST_UP_TO) ahead = Math.max(queued, guesses(state.ids, state.judgments).length);
  return { done, total: done + ahead };
}
