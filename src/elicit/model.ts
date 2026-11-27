import { z } from 'zod';

export const PROFILE_VERSION = 'vt.directions.v1' as const;

export const LevelSchema = z.enum(['local', 'state', 'federal', 'international']);
export type Level = z.infer<typeof LevelSchema>;
export const LEVEL_IDS = LevelSchema.options;

const IdSchema = z.string().min(1).max(80);
const PoleSchema = z.union([z.literal(0), z.literal(1)]);
export type Pole = z.infer<typeof PoleSchema>;

export const TopicSchema = z.object({ id: IdSchema, label: z.string().trim().min(1).max(60) });
export type Topic = z.infer<typeof TopicSchema>;

export const DimensionSchema = z.object({
  id: IdSchema,
  /** A noun phrase for something that can move, e.g. "Rent and home prices compared with incomes". */
  name: z.string().trim().min(1).max(140),
  /** The two ends, e.g. ["Lower", "Higher"]. */
  poles: z.tuple([z.string().trim().min(1).max(24), z.string().trim().min(1).max(24)]),
  topics: z.array(IdSchema).max(8),
  levels: z.array(LevelSchema).min(1),
});
export type Dimension = z.infer<typeof DimensionSchema>;

export const JudgmentSchema = z.object({ items: z.array(IdSchema).min(2).max(4), best: IdSchema, worst: IdSchema });
export type Judgment = z.infer<typeof JudgmentSchema>;

export const CompareSchema = z.object({
  ids: z.array(IdSchema),
  judgments: z.array(JudgmentSchema),
  queue: z.array(z.array(IdSchema)),
  round: z.number().int().min(1),
  totalRounds: z.number().int().min(1),
});
export type CompareState = z.infer<typeof CompareSchema>;

export const LevelStateSchema = z.object({
  /** Dimension id to the end the person wants the world to move toward. */
  picks: z.record(IdSchema, PoleSchema),
  /** Placed directions, most important first. Picks missing from here are not placed yet. */
  order: z.array(IdSchema),
  compare: CompareSchema.nullable(),
});
export type LevelState = z.infer<typeof LevelStateSchema>;

export const SynergySchema = z.object({
  id: IdSchema,
  name: z.string().trim().min(1).max(60),
  dimensionIds: z.array(IdSchema),
});
export type Synergy = z.infer<typeof SynergySchema>;

export const ProfileSchema = z.object({
  version: z.literal(PROFILE_VERSION),
  /** Topic tags the person said they care about. Shared by every level. */
  topics: z.array(IdSchema),
  customTopics: z.array(TopicSchema),
  customDimensions: z.array(DimensionSchema),
  levels: z.object({
    local: LevelStateSchema,
    state: LevelStateSchema,
    federal: LevelStateSchema,
    international: LevelStateSchema,
  }),
  synergies: z.array(SynergySchema),
});
export type Profile = z.infer<typeof ProfileSchema>;

export function emptyLevel(): LevelState {
  return { picks: {}, order: [], compare: null };
}

export function emptyProfile(): Profile {
  return {
    version: PROFILE_VERSION,
    topics: [],
    customTopics: [],
    customDimensions: [],
    levels: { local: emptyLevel(), state: emptyLevel(), federal: emptyLevel(), international: emptyLevel() },
    synergies: [],
  };
}

/** "Lower" + "Rent and home prices…" reads as "Lower rent and home prices…". */
export function phrase(dimension: Dimension, pole: Pole): string {
  const [first, ...rest] = dimension.name.split(' ');
  const keepCase = first.length > 1 && first === first.toUpperCase();
  const lowered = keepCase ? first : first.charAt(0).toLowerCase() + first.slice(1);
  return [dimension.poles[pole], lowered, ...rest].join(' ');
}

/** Every pick at a level in stack order: placed first, then not-yet-placed in the order they were chosen. */
export function stackOrder(level: LevelState): { placed: string[]; unplaced: string[] } {
  const placed = level.order.filter((id) => id in level.picks);
  const seen = new Set(placed);
  return { placed, unplaced: Object.keys(level.picks).filter((id) => !seen.has(id)) };
}

export function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '').slice(0, 40) || 'item';
}
