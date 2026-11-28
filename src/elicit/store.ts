import { useMemo } from 'react';
import { create } from 'zustand';
import { DIMENSIONS, TOPICS } from './catalog';
import { answer, rank, startCompare, undo } from './maxdiff';
import {
  LEVEL_IDS, ProfileSchema, emptyProfile, idsAt, slug, stackOrder,
  type Dimension, type Level, type LevelState, type Pole, type Profile, type Topic,
} from './model';

export const STORAGE_KEY = 'vt.directions.v2';
const PREVIOUS_STORAGE_KEY = 'vt.directions.v1';

function allDimensions(custom: Dimension[]): Map<string, Dimension> {
  return new Map([...DIMENSIONS, ...custom].map((dimension) => [dimension.id, dimension]));
}

/** v1 kept a separate choice per level. v2 has one choice per dimension; the first level that chose it wins. */
function fromPrevious(raw: string): Profile | null {
  try {
    const old = JSON.parse(raw);
    const directions: Record<string, Pole> = {};
    const levels = emptyProfile().levels;
    for (const level of LEVEL_IDS) {
      for (const [id, pole] of Object.entries(old.levels?.[level]?.picks ?? {})) {
        if (!(id in directions) && (pole === 0 || pole === 1)) directions[id] = pole;
      }
      levels[level].order = old.levels?.[level]?.order ?? [];
    }
    const parsed = ProfileSchema.safeParse({
      ...emptyProfile(), topics: old.topics, customTopics: old.customTopics, customDimensions: old.customDimensions,
      directions, levels, synergies: old.synergies,
    });
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function load(): Profile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = ProfileSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    }
    const previous = window.localStorage.getItem(PREVIOUS_STORAGE_KEY);
    return (previous && fromPrevious(previous)) || emptyProfile();
  } catch {
    return emptyProfile();
  }
}

function save(profile: Profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Private windows and full storage both land here; the session keeps working in memory.
  }
}

function uniqueId(base: string, taken: Set<string>): string {
  let id = base;
  for (let suffix = 2; taken.has(id); suffix += 1) id = `${base}-${suffix}`;
  return id;
}

function mapLevels(levels: Profile['levels'], change: (state: LevelState, level: Level) => LevelState): Profile['levels'] {
  return { local: change(levels.local, 'local'), state: change(levels.state, 'state'), federal: change(levels.federal, 'federal'), international: change(levels.international, 'international') };
}

interface Actions {
  toggleTopic: (id: string) => void;
  /** Choose an end of a dimension. Choosing the same end again clears it. Applies at every level the dimension is tagged with. */
  pick: (dimensionId: string, pole: Pole) => void;
  unpick: (dimensionId: string) => void;
  addDimension: (input: { name: string; poles: [string, string]; topics: string[]; newTopic?: string; levels: Level[]; pole: Pole; asWritten?: boolean }) => void;
  beginCompare: (level: Level) => void;
  answerCompare: (level: Level, best: string, worst: string) => void;
  undoCompare: (level: Level) => void;
  finishCompare: (level: Level) => void;
  cancelCompare: (level: Level) => void;
  /** Move a direction to a position in one level's placed stack (0 is the top). */
  moveTo: (level: Level, dimensionId: string, index: number) => void;
  addSynergy: (name: string, firstMember?: string) => string;
  renameSynergy: (id: string, name: string) => void;
  removeSynergy: (id: string) => void;
  toggleSynergyMember: (id: string, dimensionId: string) => void;
  replaceProfile: (profile: Profile) => void;
  reset: () => void;
}

export type Store = Profile & Actions;

export const useProfile = create<Store>((set, get) => {
  const commit = (change: (profile: Profile) => Partial<Profile>) => {
    set((state) => change(state));
    const { version, topics, customTopics, customDimensions, directions, levels, synergies } = get();
    save({ version, topics, customTopics, customDimensions, directions, levels, synergies });
  };
  const changeLevel = (level: Level, change: (state: LevelState, profile: Profile) => LevelState) =>
    commit((profile) => ({ levels: { ...profile.levels, [level]: change(profile.levels[level], profile) } }));
  const idsFor = (profile: Profile, level: Level) => idsAt(profile.directions, level, allDimensions(profile.customDimensions));

  const remove = (dimensionId: string) => commit((profile) => {
    const directions = { ...profile.directions };
    delete directions[dimensionId];
    return {
      directions,
      levels: mapLevels(profile.levels, (state) => ({
        order: state.order.filter((id) => id !== dimensionId),
        compare: state.compare?.ids.includes(dimensionId) ? null : state.compare,
      })),
    };
  });

  return {
    ...load(),

    toggleTopic: (id) => commit((profile) => ({
      topics: profile.topics.includes(id) ? profile.topics.filter((item) => item !== id) : [...profile.topics, id],
    })),

    pick: (dimensionId, pole) => {
      const profile = get();
      if (profile.directions[dimensionId] === pole) { remove(dimensionId); return; }
      const isNew = !(dimensionId in profile.directions);
      const tagged = allDimensions(profile.customDimensions).get(dimensionId)?.levels ?? [];
      commit((current) => ({
        directions: { ...current.directions, [dimensionId]: pole },
        // A comparison in progress would be missing the new direction, so it starts over at the levels it joins.
        levels: isNew ? mapLevels(current.levels, (state, level) => tagged.includes(level) ? { ...state, compare: null } : state) : current.levels,
      }));
    },

    unpick: remove,

    addDimension: ({ name, poles, topics, newTopic, levels, pole, asWritten }) => commit((profile) => {
      const topicIds = [...topics];
      let customTopics = profile.customTopics;
      const label = newTopic?.trim();
      if (label) {
        const existing = [...TOPICS, ...customTopics].find((topic) => topic.label.toLowerCase() === label.toLowerCase());
        if (existing) topicIds.push(existing.id);
        else {
          const id = uniqueId(`my-${slug(label)}`, new Set([...TOPICS, ...customTopics].map((topic) => topic.id)));
          customTopics = [...customTopics, { id, label }];
          topicIds.push(id);
        }
      }
      const id = uniqueId(`my-${slug(name)}`, new Set([...DIMENSIONS, ...profile.customDimensions].map((item) => item.id)));
      const dimension: Dimension = { id, name: name.trim(), poles, topics: [...new Set(topicIds)], levels, ...(asWritten ? { asWritten: true, common: 1 as Pole } : {}) };
      return {
        customTopics,
        customDimensions: [...profile.customDimensions, dimension],
        topics: [...new Set([...profile.topics, ...dimension.topics])],
        directions: { ...profile.directions, [id]: pole },
        levels: mapLevels(profile.levels, (state, level) => levels.includes(level) ? { ...state, compare: null } : state),
      };
    }),

    beginCompare: (level) => changeLevel(level, (state, profile) => ({ ...state, compare: startCompare(idsFor(profile, level)) })),
    answerCompare: (level, best, worst) => changeLevel(level, (state) => state.compare ? { ...state, compare: answer(state.compare, best, worst) } : state),
    undoCompare: (level) => changeLevel(level, (state) => state.compare ? { ...state, compare: undo(state.compare) } : state),
    finishCompare: (level) => changeLevel(level, (state, profile) => {
      if (!state.compare) return state;
      const ids = state.compare.ids.filter((id) => id in profile.directions);
      return { order: rank(ids, state.compare.judgments), compare: null };
    }),
    cancelCompare: (level) => changeLevel(level, (state) => ({ ...state, compare: null })),

    moveTo: (level, dimensionId, index) => changeLevel(level, (state, profile) => {
      const ids = idsFor(profile, level);
      if (!ids.includes(dimensionId)) return state;
      const order = stackOrder(state.order, ids).placed.filter((id) => id !== dimensionId);
      order.splice(Math.max(0, Math.min(index, order.length)), 0, dimensionId);
      return { ...state, order };
    }),

    addSynergy: (name, firstMember) => {
      const id = uniqueId(`syn-${slug(name)}`, new Set(get().synergies.map((item) => item.id)));
      commit((profile) => ({ synergies: [...profile.synergies, { id, name: name.trim(), dimensionIds: firstMember ? [firstMember] : [] }] }));
      return id;
    },
    renameSynergy: (id, name) => commit((profile) => ({
      synergies: profile.synergies.map((item) => item.id === id && name.trim() ? { ...item, name: name.trim() } : item),
    })),
    removeSynergy: (id) => commit((profile) => ({ synergies: profile.synergies.filter((item) => item.id !== id) })),
    toggleSynergyMember: (id, dimensionId) => commit((profile) => ({
      synergies: profile.synergies.map((item) => item.id !== id ? item : {
        ...item,
        dimensionIds: item.dimensionIds.includes(dimensionId)
          ? item.dimensionIds.filter((member) => member !== dimensionId)
          : [...item.dimensionIds, dimensionId],
      }),
    })),

    replaceProfile: (profile) => commit(() => profile),
    reset: () => commit(() => emptyProfile()),
  };
});

/** Catalogue plus the person's own additions. */
export function useDimensions(): Map<string, Dimension> {
  const custom = useProfile((state) => state.customDimensions);
  return useMemo(() => allDimensions(custom), [custom]);
}

export function useTopics(): Topic[] {
  const custom = useProfile((state) => state.customTopics);
  return useMemo(() => [...TOPICS, ...custom], [custom]);
}

export interface LevelStack { ids: string[]; placed: string[]; unplaced: string[] }

/** Each level's directions, split into the ranked stack and the ones still waiting to be placed. */
export function useStacks(): Record<Level, LevelStack> {
  const dimensions = useDimensions();
  const directions = useProfile((state) => state.directions);
  const levels = useProfile((state) => state.levels);
  return useMemo(() => {
    const at = (level: Level): LevelStack => {
      const ids = idsAt(directions, level, dimensions);
      return { ids, ...stackOrder(levels[level].order, ids) };
    };
    return { local: at('local'), state: at('state'), federal: at('federal'), international: at('international') };
  }, [dimensions, directions, levels]);
}

const GROUP_NAME_MAX = 60;
const clip = (text: string, length: number) => text.length <= length ? text : `${text.slice(0, length - 1).trimEnd()}…`;

/** The name a group of directions carries until the person names it: built from its members, and short enough to store. */
export function autoGroupName(phrases: string[]): string {
  if (phrases.length < 2) return clip(phrases[0] ?? 'Group', GROUP_NAME_MAX);
  if (phrases.length === 2) return `${clip(phrases[0], 28)} + ${clip(phrases[1], 28)}`;
  return `${clip(phrases[0], 46)} + ${phrases.length - 1} more`;
}

/** Download the whole profile as a file the person keeps; Everything can open it again. */
export function saveFile(profile: Profile): void {
  const { version, topics, customTopics, customDimensions, directions, levels, synergies } = profile;
  const blob = new Blob([`${JSON.stringify({ version, topics, customTopics, customDimensions, directions, levels, synergies }, null, 2)}\n`], { type: 'application/json' });
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = 'my-directions.json';
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}
