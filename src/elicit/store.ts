import { useMemo } from 'react';
import { create } from 'zustand';
import { DIMENSIONS, TOPICS } from './catalog';
import { answer, rank, startCompare, undo } from './maxdiff';
import {
  ProfileSchema, emptyLevel, emptyProfile, slug, stackOrder,
  type Dimension, type Level, type LevelState, type Pole, type Profile, type Topic,
} from './model';

export const STORAGE_KEY = 'vt.directions.v1';

function load(): Profile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = ProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyProfile();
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

interface Actions {
  toggleTopic: (id: string) => void;
  /** Choose an end of a dimension at a level. Choosing the same end again clears it. */
  pick: (level: Level, dimensionId: string, pole: Pole) => void;
  unpick: (level: Level, dimensionId: string) => void;
  addDimension: (input: { name: string; poles: [string, string]; topics: string[]; newTopic?: string; level: Level; pole: Pole }) => void;
  beginCompare: (level: Level) => void;
  answerCompare: (level: Level, best: string, worst: string) => void;
  undoCompare: (level: Level) => void;
  finishCompare: (level: Level) => void;
  cancelCompare: (level: Level) => void;
  /** Move a direction to a position in the placed stack (0 is the top). */
  moveTo: (level: Level, dimensionId: string, index: number) => void;
  addSynergy: (name: string) => string;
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
    const { version, topics, customTopics, customDimensions, levels, synergies } = get();
    save({ version, topics, customTopics, customDimensions, levels, synergies });
  };
  const changeLevel = (level: Level, change: (state: LevelState) => LevelState) =>
    commit((profile) => ({ levels: { ...profile.levels, [level]: change(profile.levels[level]) } }));

  return {
    ...load(),

    toggleTopic: (id) => commit((profile) => ({
      topics: profile.topics.includes(id) ? profile.topics.filter((item) => item !== id) : [...profile.topics, id],
    })),

    pick: (level, dimensionId, pole) => changeLevel(level, (state) => {
      if (state.picks[dimensionId] === pole) {
        const picks = { ...state.picks };
        delete picks[dimensionId];
        return { ...state, picks, order: state.order.filter((id) => id !== dimensionId), compare: null };
      }
      const isNew = !(dimensionId in state.picks);
      return { ...state, picks: { ...state.picks, [dimensionId]: pole }, compare: isNew ? null : state.compare };
    }),

    unpick: (level, dimensionId) => changeLevel(level, (state) => {
      const picks = { ...state.picks };
      delete picks[dimensionId];
      return { ...state, picks, order: state.order.filter((id) => id !== dimensionId), compare: null };
    }),

    addDimension: ({ name, poles, topics, newTopic, level, pole }) => commit((profile) => {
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
      const dimension: Dimension = { id, name: name.trim(), poles, topics: [...new Set(topicIds)], levels: [level] };
      const current = profile.levels[level];
      return {
        customTopics,
        customDimensions: [...profile.customDimensions, dimension],
        topics: [...new Set([...profile.topics, ...dimension.topics])],
        levels: { ...profile.levels, [level]: { ...current, picks: { ...current.picks, [id]: pole }, compare: null } },
      };
    }),

    beginCompare: (level) => changeLevel(level, (state) => ({ ...state, compare: startCompare(Object.keys(state.picks)) })),
    answerCompare: (level, best, worst) => changeLevel(level, (state) => state.compare ? { ...state, compare: answer(state.compare, best, worst) } : state),
    undoCompare: (level) => changeLevel(level, (state) => state.compare ? { ...state, compare: undo(state.compare) } : state),
    finishCompare: (level) => changeLevel(level, (state) => {
      if (!state.compare) return state;
      const ids = state.compare.ids.filter((id) => id in state.picks);
      return { ...state, order: rank(ids, state.compare.judgments), compare: null };
    }),
    cancelCompare: (level) => changeLevel(level, (state) => ({ ...state, compare: null })),

    moveTo: (level, dimensionId, index) => changeLevel(level, (state) => {
      if (!(dimensionId in state.picks)) return state;
      const order = stackOrder(state).placed.filter((id) => id !== dimensionId);
      order.splice(Math.max(0, Math.min(index, order.length)), 0, dimensionId);
      return { ...state, order };
    }),

    addSynergy: (name) => {
      const id = uniqueId(`syn-${slug(name)}`, new Set(get().synergies.map((item) => item.id)));
      commit((profile) => ({ synergies: [...profile.synergies, { id, name: name.trim(), dimensionIds: [] }] }));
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
    reset: () => commit(() => ({ ...emptyProfile(), levels: { local: emptyLevel(), state: emptyLevel(), federal: emptyLevel(), international: emptyLevel() } })),
  };
});

/** Catalogue plus the person's own additions. */
export function useDimensions(): Map<string, Dimension> {
  const custom = useProfile((state) => state.customDimensions);
  return useMemo(() => new Map([...DIMENSIONS, ...custom].map((dimension) => [dimension.id, dimension])), [custom]);
}

export function useTopics(): Topic[] {
  const custom = useProfile((state) => state.customTopics);
  return useMemo(() => [...TOPICS, ...custom], [custom]);
}
