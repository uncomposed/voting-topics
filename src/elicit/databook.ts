import { z } from 'zod';
import { LevelSchema, type Dimension } from './model';

/**
 * The databook holds one assessment per catalogue dimension, plus candidates that are not in the
 * catalogue yet. The method an assessor follows is catalogue/METHOD.md. Nothing here ships in the app.
 */

const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/u).max(80);
const Line = z.string().trim().min(1).max(400);
const Poles = z.tuple([z.string().trim().min(1).max(24), z.string().trim().min(1).max(24)]);

export const KINDS = ['outcome', 'experience', 'action', 'input', 'structure'] as const;
export const CHECKS = ['condition', 'single', 'fair', 'plain', 'grain', 'distinct', 'level'] as const;
export const VERDICTS = ['keep', 'retag', 'reword', 'reframe', 'split', 'merge', 'drop'] as const;
export const STATUSES = ['proposed', 'accepted', 'rejected', 'applied', 'provisional'] as const;
export const PATTERNS = ['none', 'wording', 'access', 'two-outcomes', 'outcome-beneath', 'kept-action', 'kept-input', 'kept-structure'] as const;

const WordingSchema = z.object({
  name: z.string().trim().min(1).max(140),
  poles: Poles,
  after: z.string().trim().min(1).max(140).optional(),
  topics: z.array(Id).min(1).max(8),
  levels: z.array(LevelSchema).min(1),
}).strict();

export const ProposalSchema = WordingSchema.extend({
  id: Id,
  agreement: z.enum(['shared', 'contested']),
}).strict();
export type Proposal = z.infer<typeof ProposalSchema>;

export const RecordSchema = z.object({
  id: Id,
  /** The wording that was assessed. null for a candidate that is not in the catalogue. */
  current: WordingSchema.nullable(),
  kind: z.enum(KINDS),
  agreement: z.enum(['shared', 'contested']),
  /** Who would choose each end and what they want from it, or "Almost no one." */
  ends: z.tuple([Line, Line]),
  checks: z.object({
    condition: z.boolean(), single: z.boolean(), fair: z.boolean(), plain: z.boolean(),
    grain: z.boolean(), distinct: z.boolean(), level: z.boolean(),
  }).strict(),
  /** One line per failed check, starting with the check's name and a colon. */
  problems: z.array(Line),
  verdict: z.enum(VERDICTS),
  pattern: z.enum(PATTERNS),
  /** The wording or wordings that would replace this one. For retag, the same wording with new levels or topics. Empty for keep, merge and drop. */
  proposal: z.array(ProposalSchema).max(3),
  /** For merge: the dimension that already covers this one. */
  mergeInto: Id.optional(),
  /** Where a person who chose each end of the current wording finds themselves after the change. */
  lands: z.tuple([Line, Line]),
  reason: Line,
  /** What the change gives up. Empty only for keep. */
  loses: z.string().trim().max(400),
  confidence: z.enum(['high', 'medium', 'low']),
  /** A question only the owner can settle. Empty when there is none. */
  question: z.string().trim().max(400),
  /** Links, when a claim about who holds a view or what the numbers are was looked up. */
  evidence: z.array(z.string().url()).optional(),
  /**
   * proposed: nobody has decided. accepted / rejected: the owner decided. applied: the owner's decision is in the catalogue.
   * provisional: the catalogue was changed without the owner's decision, and the owner can still reverse it.
   */
  status: z.enum(STATUSES),
  /** The decision and who made it. For accepted and rejected, the owner's words or a close paraphrase. */
  note: z.string().trim().max(400).optional(),
  /** What this wording replaced, when it replaced something: the earlier id and wording, so the change can be undone. */
  was: z.string().trim().max(400).optional(),
}).strict();
export type DatabookRecord = z.infer<typeof RecordSchema>;

export const DatabookSchema = z.array(RecordSchema);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Everything wrong with a set of records, as plain sentences. Empty means it is sound. */
export function problemsIn(records: DatabookRecord[], catalogue: Dimension[], topicIds: string[], options: { complete: boolean }): string[] {
  const out: string[] = [];
  const byId = new Map(catalogue.map((dimension) => [dimension.id, dimension]));
  const topics = new Set(topicIds);
  const seen = new Set<string>();
  for (const record of records) {
    const at = `${record.id}:`;
    if (seen.has(record.id)) out.push(`${at} appears twice`);
    seen.add(record.id);

    const dimension = byId.get(record.id);
    if (record.current && !dimension) out.push(`${at} has a current wording but is not in the catalogue`);
    if (!record.current && dimension) out.push(`${at} is in the catalogue, so it needs the current wording`);
    if (record.current && dimension) {
      const { name, poles, after, topics: tags, levels } = dimension;
      const live = after ? { name, poles, after, topics: tags, levels } : { name, poles, topics: tags, levels };
      const assessed = { ...record.current };
      if (!same({ ...live, topics: [...live.topics].sort(), levels: [...live.levels].sort() }, {
        name: assessed.name, poles: assessed.poles, ...(assessed.after ? { after: assessed.after } : {}),
        topics: [...assessed.topics].sort(), levels: [...assessed.levels].sort(),
      })) out.push(`${at} the catalogue wording changed since this was assessed; assess it again`);
    }

    if (dimension) {
      const nobody = record.ends.map((line) => line.startsWith('Almost no one'));
      const common = nobody[0] === nobody[1] ? undefined : nobody[0] ? 1 : 0;
      if (record.agreement === 'shared' && common === undefined) out.push(`${at} shared, so exactly one end starts "Almost no one"`);
      if (record.agreement === 'contested' && (nobody[0] || nobody[1])) out.push(`${at} contested, so neither end starts "Almost no one"`);
      if (record.agreement === 'shared' && common !== undefined && dimension.common !== common) out.push(`${at} assessed as shared, so the catalogue should mark end ${common} as the common one`);
      if (record.agreement === 'contested' && dimension.common !== undefined) out.push(`${at} assessed as contested, so the catalogue should not mark a common end`);
    }
    if ((record.status === 'provisional' || record.status === 'accepted' || record.status === 'rejected') && !record.note) out.push(`${at} status "${record.status}" needs a note saying who decided and what`);
    const failed = CHECKS.filter((check) => !record.checks[check]);
    for (const check of failed) {
      if (!record.problems.some((line) => line.startsWith(`${check}:`))) out.push(`${at} check "${check}" failed without a problem line`);
    }
    for (const line of record.problems) {
      const check = line.split(':')[0];
      if (!(CHECKS as readonly string[]).includes(check)) out.push(`${at} problem line does not start with a check name: "${line}"`);
      else if (record.checks[check as typeof CHECKS[number]]) out.push(`${at} problem line for "${check}", which passed`);
    }
    const conditionKind = record.kind === 'outcome' || record.kind === 'experience';
    if (record.checks.condition !== conditionKind) out.push(`${at} "condition" passes exactly when the kind is outcome or experience`);

    const needsProposal = record.verdict === 'retag' || record.verdict === 'reword' || record.verdict === 'reframe' || record.verdict === 'split';
    const only = record.proposal.length === 1 ? record.proposal[0] : null;
    const sameWords = Boolean(only && record.current && only.id === record.id && only.name === record.current.name
      && same(only.poles, record.current.poles) && (only.after ?? '') === (record.current.after ?? ''));
    if (record.verdict === 'retag' && !sameWords) out.push(`${at} a retag keeps the id and the wording and changes only levels or topics`);
    if (record.verdict === 'retag' && failed.some((check) => check !== 'level' && check !== 'condition')) out.push(`${at} a retag fixes "level" only; other failed checks need another verdict`);
    if (record.verdict === 'reword' && sameWords) out.push(`${at} the wording is unchanged, so this is a retag, not a reword`);
    if (needsProposal && record.proposal.length === 0) out.push(`${at} verdict "${record.verdict}" needs a proposal`);
    if (!needsProposal && record.proposal.length > 0 && record.current) out.push(`${at} verdict "${record.verdict}" takes no proposal`);
    if (record.verdict === 'split' && record.proposal.length < 2) out.push(`${at} a split needs at least two proposals`);
    if ((record.verdict === 'merge') !== Boolean(record.mergeInto)) out.push(`${at} mergeInto goes with verdict "merge" and only with it`);
    if (record.mergeInto && !byId.has(record.mergeInto) && !records.some((other) => other.proposal.some((item) => item.id === record.mergeInto))) {
      out.push(`${at} mergeInto "${record.mergeInto}" is neither in the catalogue nor proposed`);
    }
    if (record.verdict === 'keep' && failed.some((check) => check !== 'condition')) out.push(`${at} kept with failed checks other than "condition"`);
    if (record.verdict === 'keep' && !record.checks.condition && !record.pattern.startsWith('kept-')) out.push(`${at} kept although it is not a condition; the pattern must say which kind was kept`);
    if (record.verdict === 'keep' && record.checks.condition && record.pattern !== 'none') out.push(`${at} a kept condition has pattern "none"`);
    if (record.verdict !== 'keep' && record.verdict !== 'retag' && !record.loses) out.push(`${at} every change says what it loses`);
    if (record.verdict === 'keep' && record.loses) out.push(`${at} a kept wording loses nothing`);

    for (const item of record.proposal) {
      for (const topic of item.topics) if (!topics.has(topic)) out.push(`${at} proposal "${item.id}" uses unknown topic "${topic}"`);
      const taken = byId.get(item.id);
      if (taken && item.id !== record.id) out.push(`${at} proposal id "${item.id}" already belongs to another dimension`);
      const first = item.poles[0].toLowerCase();
      if (['more', 'higher', 'longer', 'wider', 'easier', 'stronger', 'larger', 'faster'].includes(first)) out.push(`${at} proposal "${item.id}" lists the larger end first`);
    }
  }
  if (options.complete) {
    for (const dimension of catalogue) if (!seen.has(dimension.id)) out.push(`${dimension.id}: in the catalogue but not assessed`);
  }
  return out;
}

const cell = (text: string) => text.replace(/\|/gu, '\\|').replace(/\n/gu, ' ');
const wording = (item: { name: string; poles: [string, string] }) => `${item.name}: ${item.poles[0].toLowerCase()} / ${item.poles[1].toLowerCase()}`;

function proposed(record: DatabookRecord): string {
  if (record.mergeInto) return `into ${record.mergeInto}`;
  if (record.verdict === 'retag' && record.current) return `levels: ${record.current.levels.join(', ')} → ${record.proposal[0].levels.join(', ')}`;
  return record.proposal.map(wording).join('; ') || '—';
}

/** The databook as a page a person can read and mark up. */
export function render(records: DatabookRecord[], topicLabels: Map<string, string>): string {
  const count = <T extends string>(values: T[]) => values.reduce<Record<string, number>>((all, value) => ({ ...all, [value]: (all[value] ?? 0) + 1 }), {});
  const tally = (values: Record<string, number>) => Object.entries(values).sort((a, b) => b[1] - a[1]).map(([key, total]) => `${key} ${total}`).join(' · ');
  const lines: string[] = [
    '# Catalogue databook',
    '',
    'Generated from `catalogue/databook.json` by `npm run databook`. Edit the JSON, not this page. The method is in `catalogue/METHOD.md`, and what the records show when read together is in `catalogue/SET-REVIEW.md`.',
    '',
    `${records.length} records. Verdicts: ${tally(count(records.map((record) => record.verdict)))}.`,
    '',
    `Kinds: ${tally(count(records.map((record) => record.kind)))}. Agreement: ${tally(count(records.map((record) => record.agreement)))}. Status: ${tally(count(records.map((record) => record.status)))}.`,
    '',
    '## At a glance',
    '',
    '| Dimension | Now | Verdict | Proposed | Status |',
    '|---|---|---|---|---|',
    ...records.map((record) => `| [${record.id}](#${record.id}) | ${cell(record.current ? wording(record.current) : 'not in the catalogue')} | ${record.verdict}${record.pattern === 'none' ? '' : ` (${record.pattern})`} | ${cell(proposed(record))} | ${record.status} |`),
    '',
    '## Records',
  ];
  for (const record of records) {
    const failed = CHECKS.filter((check) => !record.checks[check]);
    lines.push(
      '',
      `### ${record.id}`,
      '',
      `**Now:** ${record.current ? wording(record.current) : 'not in the catalogue'}${record.current ? ` — ${record.current.levels.join(', ')} — ${record.current.topics.map((id) => topicLabels.get(id) ?? id).join(', ')}` : ''}`,
      '',
      `**Kind:** ${record.kind}. **Agreement:** ${record.agreement}. **Confidence:** ${record.confidence}. **Status:** ${record.status}.`,
      '',
      `- ${record.current?.poles[0] ?? 'First end'}: ${record.ends[0]}`,
      `- ${record.current?.poles[1] ?? 'Second end'}: ${record.ends[1]}`,
      '',
      `**Checks failed:** ${failed.length ? failed.join(', ') : 'none'}`,
      ...record.problems.map((line) => `- ${line}`),
      '',
      `**Verdict:** ${record.verdict}${record.pattern === 'none' ? '' : ` (${record.pattern})`}${record.mergeInto ? ` into \`${record.mergeInto}\`` : ''}. ${record.reason}`,
    );
    for (const item of record.proposal) {
      lines.push('', `**Proposed \`${item.id}\`:** ${wording(item)} — ${item.agreement} — ${item.levels.join(', ')} — ${item.topics.map((id) => topicLabels.get(id) ?? id).join(', ')}${item.after ? ` — written out as “${item.poles[0]} ${item.after}”` : ''}`);
    }
    if (record.verdict !== 'keep' && record.verdict !== 'retag') {
      lines.push('', `**Where people land:** ${record.current?.poles[0] ?? 'First end'}: ${record.lands[0]} ${record.current?.poles[1] ?? 'Second end'}: ${record.lands[1]}`, '', `**Loses:** ${record.loses}`);
    }
    if (record.question) lines.push('', `**Question for the owner:** ${record.question}`);
    if (record.was) lines.push('', `**Was:** ${record.was}`);
    if (record.note) lines.push('', `**${record.status === 'provisional' ? 'Changed without the owner’s decision' : record.status === 'proposed' ? 'Note' : 'Owner’s decision'}:** ${record.note}`);
    if (record.evidence?.length) lines.push('', `**Evidence:** ${record.evidence.join(' ')}`);
  }
  return `${lines.join('\n')}\n`;
}
