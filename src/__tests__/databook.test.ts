import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIMENSIONS, TOPICS } from '../elicit/catalog';
import { DatabookSchema, problemsIn, render, type DatabookRecord } from '../elicit/databook';
import { phrase } from '../elicit/model';

const topicIds = TOPICS.map((topic) => topic.id);
const firearm = DIMENSIONS.find((dimension) => dimension.id === 'firearm-access')!;

const kept = (): DatabookRecord => ({
  id: firearm.id,
  current: { name: firearm.name, poles: firearm.poles, after: firearm.after, topics: firearm.topics, levels: firearm.levels },
  kind: 'experience',
  agreement: 'contested',
  ends: ['People who think guns are too easy to get.', 'People who see owning one as a right.'],
  checks: { condition: true, single: true, fair: true, plain: true, grain: true, distinct: true, level: true },
  problems: [],
  verdict: 'keep',
  pattern: 'none',
  proposal: [],
  lands: ['Unchanged.', 'Unchanged.'],
  reason: 'A condition with two fairly worded ends.',
  loses: '',
  confidence: 'high',
  question: '',
  status: 'proposed',
});

describe('directions with their own wording', () => {
  it('writes an access dimension out as a sentence', () => {
    expect(phrase(firearm, 0)).toBe('Harder to get a firearm');
    expect(phrase(firearm, 1)).toBe('Easier to get a firearm');
  });
});

describe('databook checks', () => {
  it('accepts a sound record', () => {
    expect(problemsIn([kept()], DIMENSIONS, topicIds, { complete: false })).toEqual([]);
  });

  it('notices when the catalogue wording has moved on since the assessment', () => {
    const stale = { ...kept(), current: { ...kept().current!, name: 'Limits on buying and carrying firearms' } };
    expect(problemsIn([stale], DIMENSIONS, topicIds, { complete: false })).toEqual([`${firearm.id}: the catalogue wording changed since this was assessed; assess it again`]);
  });

  it('refuses a change that does not say what it loses, and a failed check without its reason', () => {
    const record: DatabookRecord = {
      ...kept(), kind: 'action', checks: { ...kept().checks, condition: false }, verdict: 'reframe', pattern: 'access',
      proposal: [{ id: 'new-wording', name: 'Something else', poles: ['Easier', 'Harder'], agreement: 'contested', topics: ['guns'], levels: ['state'] }],
    };
    expect(problemsIn([record], DIMENSIONS, topicIds, { complete: false })).toEqual([
      `${firearm.id}: check "condition" failed without a problem line`,
      `${firearm.id}: every change says what it loses`,
      `${firearm.id}: proposal "new-wording" lists the larger end first`,
    ]);
  });

  it('lists catalogue dimensions that nobody assessed', () => {
    const missing = problemsIn([kept()], DIMENSIONS, topicIds, { complete: true });
    expect(missing).toHaveLength(DIMENSIONS.length - 1);
    expect(missing[0]).toBe(`${DIMENSIONS[0].id}: in the catalogue but not assessed`);
  });
});

describe.runIf(existsSync('catalogue/databook.json'))('the committed databook', () => {
  it('covers the catalogue as it is now and matches its page', () => {
    const records = DatabookSchema.parse(JSON.parse(readFileSync('catalogue/databook.json', 'utf8')));
    expect(problemsIn(records, DIMENSIONS, topicIds, { complete: true })).toEqual([]);
    expect(readFileSync('catalogue/DATABOOK.md', 'utf8')).toBe(render(records, new Map(TOPICS.map((topic) => [topic.id, topic.label]))));
  });
});
