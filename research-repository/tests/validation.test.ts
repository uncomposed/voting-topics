import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validatePack, validatePublication } from '../scripts/validate';
function fixture() {
  const pack = JSON.parse(readFileSync(new URL('../fixtures/fictional-pack.json', import.meta.url), 'utf8'));
  // Synthetic data for tests only. Never publish this transformed fixture.
  pack.election.isFictional = false;
  for (const source of [...pack.sources, ...pack.election.sources]) source.url = source.url.replace('example.org', 'synthetic.test');
  for (const contest of pack.election.contests) for (const option of contest.options) option.sourceIds = [pack.election.sources[0].id];
  return pack;
}
function record(digest: string) { return { version: 'us-election-research.review.v1', researchDigest: digest, country: 'US', state: 'ME', coverage: 'complete-declared-scope', asOfDate: '2026-01-01', summary: 'Synthetic review metadata used only for unit testing.', supersedes: [] }; }
test('valid portable data and review agree on content digest', () => {
  const raw = JSON.stringify(fixture()); const { digest } = validatePack(raw);
  assert.equal(validatePublication(raw, JSON.stringify(record(digest)), digest, new Set()).country, 'US');
});
test('rejects private fields, nested extra fields, and human-verification assertions', () => {
  for (const modify of [
    (p: any) => { p.profile = { notes: 'private' }; },
    (p: any) => { p.outcomes[0].stars = 5; },
    (p: any) => { p.election.ownerLabel = 'private'; },
    (p: any) => { p.election.authorship = { kind: 'human' }; },
    (p: any) => { p.election.contests[0].verification = { status: 'verified', verifiedAt: new Date().toISOString() }; },
  ]) { const pack = fixture(); modify(pack); assert.throws(() => validatePack(JSON.stringify(pack))); }
});
test('rejects omitted cells, invented references, duplicate identities, and unsupported methods', () => {
  for (const modify of [
    (p: any) => { p.contests[0].assessments.pop(); },
    (p: any) => { p.contests[0].assessments[0].sourceIds = ['missing']; },
    (p: any) => { p.outcomes.push(p.outcomes[0]); },
    (p: any) => { p.election.contests[0].method = 'made-up'; },
    (p: any) => { p.election.contests[0].options[0].sourceIds = []; },
  ]) { const pack = fixture(); modify(pack); assert.throws(() => validatePack(JSON.stringify(pack))); }
});
test('explicit Unknown passes; fictional data, digest corruption, credential URLs and oversize fail', () => {
  const pack = fixture(); const old = pack.contests[0].assessments[0];
  pack.contests[0].assessments[0] = { status: 'unknown', contestId: old.contestId, optionId: old.optionId, topicId: old.topicId, note: 'Insufficient evidence.' };
  assert.doesNotThrow(() => validatePack(JSON.stringify(pack)));
  assert.throws(() => validatePack(JSON.stringify(pack), '0'.repeat(64)));
  pack.election.isFictional = true; assert.throws(() => validatePack(JSON.stringify(pack)));
  pack.election.isFictional = false; pack.sources[0].url = 'https://user:password@synthetic.test/'; assert.throws(() => validatePack(JSON.stringify(pack)));
  assert.throws(() => validatePack(' '.repeat(1_000_001)));
});
test('review rejects misleading coverage, foreign country and unknown correction links', () => {
  const pack = fixture(); pack.contests.pop(); const raw = JSON.stringify(pack); const { digest } = validatePack(raw);
  assert.throws(() => validatePublication(raw, JSON.stringify(record(digest)), digest, new Set()));
  for (const patch of [{ country: 'CA' }, { supersedes: ['0'.repeat(64)] }, { asOfDate: '2999-01-01' }]) assert.throws(() => validatePublication(raw, JSON.stringify({ ...record(digest), coverage: 'partial-research', ...patch }), digest, new Set()));
});
test('trusted PR gate rejects mixed tooling, edited immutable data, and symlinks', () => {
  const directory = mkdtempSync(join(tmpdir(), 'research-gate-'));
  const command = fileURLToPath(new URL('../scripts/check-pr.ts', import.meta.url));
  const loader = fileURLToPath(new URL('../node_modules/tsx/dist/loader.mjs', import.meta.url));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: directory }).toString().trim();
  const commit = () => { git('add', '.'); git('-c', 'user.name=Test', '-c', 'user.email=test@synthetic.test', 'commit', '-qm', 'Test'); return git('rev-parse', 'HEAD'); };
  const gate = (base: string, head: string) => execFileSync(process.execPath, ['--import', loader, command, base, head], { cwd: directory, stdio: 'pipe' });
  try {
    git('init', '-q'); mkdirSync(join(directory, 'research')); mkdirSync(join(directory, 'reviews')); writeFileSync(join(directory, 'README.md'), 'Test'); const base = commit();
    const pack = fixture(), raw = JSON.stringify(pack), { digest } = validatePack(raw);
    writeFileSync(join(directory, 'research', `${digest}.json`), raw); writeFileSync(join(directory, 'reviews', `${digest}.json`), JSON.stringify(record(digest)));
    const head = commit(); assert.doesNotThrow(() => gate(base, head));
    writeFileSync(join(directory, 'README.md'), 'Changed tooling'); const mixed = commit(); assert.throws(() => gate(base, mixed));
    writeFileSync(join(directory, 'research', `${digest}.json`), raw + '\n'); const modified = commit(); assert.throws(() => gate(head, modified));
    git('reset', '--hard', base); git('update-index', '--add', '--cacheinfo', `120000,${git('hash-object', '-w', 'README.md')},research/${digest}.json`); git('-c', 'user.name=Test', '-c', 'user.email=test@synthetic.test', 'commit', '-qm', 'Symlink');
    assert.throws(() => gate(base, git('rev-parse', 'HEAD')));
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
