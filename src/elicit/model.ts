import { z } from 'zod';

export const PROFILE_VERSION = 'vt.directions.v2' as const;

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
  /**
   * What follows the pole word when a direction is written out, for names that do not read after it:
   * "Getting a firearm" with "to get a firearm" gives "Harder to get a firearm".
   */
  after: z.string().trim().min(1).max(140).optional(),
  /**
   * The end nearly everyone chooses, for a dimension people agree on the direction of and differ
   * only on how much it matters. It is offered as one mark; the other end stays one step away.
   */
  common: PoleSchema.optional(),
  /** Other words people look for this by, matched by search: "voter ID", "tariffs". */
  also: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  /** Something a person added in their own words: the name is the whole wish, with no end word in front. */
  asWritten: z.boolean().optional(),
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
  /** Placed directions, most important first. Directions at this level that are missing from here are not placed yet. */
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
  /**
   * Dimension id to the end the person wants the world to move toward.
   * One choice per dimension: it applies at every level the dimension is tagged with,
   * and each of those levels ranks it separately.
   */
  directions: z.record(IdSchema, PoleSchema),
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
  return { order: [], compare: null };
}

export function emptyProfile(): Profile {
  return {
    version: PROFILE_VERSION,
    topics: [],
    customTopics: [],
    customDimensions: [],
    directions: {},
    levels: { local: emptyLevel(), state: emptyLevel(), federal: emptyLevel(), international: emptyLevel() },
    synergies: [],
  };
}

/** The words after the pole: "Rent and home prices…" becomes "rent and home prices…". */
export function afterPole(dimension: Dimension): string {
  if (dimension.after) return dimension.after;
  const [first, ...rest] = dimension.name.split(' ');
  const keepCase = first.length > 1 && first === first.toUpperCase();
  return [keepCase ? first : first.charAt(0).toLowerCase() + first.slice(1), ...rest].join(' ');
}

/** A direction in two parts: the end word, shown in ink, and what it applies to. */
export function parts(dimension: Dimension, pole: Pole): [lead: string, rest: string] {
  if (dimension.asWritten) return pole === 1 ? ['', dimension.name] : ['Not:', dimension.name];
  return [dimension.poles[pole], afterPole(dimension)];
}

/** A direction written out: "Lower rent and home prices compared with incomes". */
export function phrase(dimension: Dimension, pole: Pole): string {
  return parts(dimension, pole).filter(Boolean).join(' ');
}

/** The chosen directions that apply at a level, in the order they were chosen. */
export function idsAt(directions: Record<string, Pole>, level: Level, dimensions: Map<string, Dimension>): string[] {
  return Object.keys(directions).filter((id) => dimensions.get(id)?.levels.includes(level));
}

/** A level's directions in stack order: placed first, then not-yet-placed in the order they were chosen. */
export function stackOrder(order: string[], ids: string[]): { placed: string[]; unplaced: string[] } {
  const here = new Set(ids);
  const placed = order.filter((id) => here.has(id));
  const seen = new Set(placed);
  return { placed, unplaced: ids.filter((id) => !seen.has(id)) };
}

export function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '').slice(0, 40) || 'item';
}
