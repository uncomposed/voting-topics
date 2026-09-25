import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRelay, SubmissionLedger, RateLimitError, type Publication } from './relay';
import { CONTRIBUTION_LICENSE, createResearchPack } from '../src/domain/research';
import { canonicalize } from '../src/domain/portable';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../src/domain/demo';

const secret = 'test-only-rate-limit-secret-32-characters';
const commit = 'c'.repeat(40);
const publication: Publication = { pullRequest: 'https://github.com/example/research/pull/1', repository: 'example/research', commit };
test('persistent per-client and global limits survive restart; windows expire', () => {
  const directory = mkdtempSync(join(tmpdir(), 'vt-relay-'));
  try {
    const file = join(directory, 'ledger.json');
    let ledger = new SubmissionLedger(file, secret, 2, 3);
    ledger.take('client1', 1000); ledger.take('client1', 1000);
    ledger = new SubmissionLedger(file, secret, 2, 3);
    assert.throws(() => ledger.take('client1', 1001), RateLimitError);
    ledger.take('client2', 1001);
    assert.throws(() => ledger.take('client3', 1002), RateLimitError);
    ledger.take('client1', 86_401_001);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('relay accepts only explicit research, deduplicates, and rejects origin/schema/size abuse', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'vt-relay-'));
  let publications = 0;
  const ledger = new SubmissionLedger(join(directory, 'ledger.json'), secret, 30, 100);
  const server = createRelay({ origin: 'https://voting.example', ledger, publish: async () => { publications++; return publication; } });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address(); assert.ok(address && typeof address === 'object');
  const url = `http://127.0.0.1:${address.port}/api/research-contributions`;
  const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace());
  const post = (value: unknown, origin = 'https://voting.example', license: string | null = CONTRIBUTION_LICENSE.id) => fetch(url, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...(license ? { 'VT-Contribution-License': license } : {}) }, body: JSON.stringify(value) });
  try {
    assert.equal((await post(pack, 'https://attacker.example')).status, 403);
    assert.equal((await post(pack, undefined, null)).status, 409);
    assert.equal((await post(pack, undefined, 'CC-BY-4.0')).status, 409);
    assert.equal((await post({ ...pack, profile: DEMO_PROFILE })).status, 422);
    assert.equal((await post({ ...pack, election: { ...pack.election, ownerLabel: 'SECRET' } })).status, 422);
    assert.equal((await post({ text: 'x'.repeat(1_000_001) })).status, 413);
    const harmful = structuredClone(pack); harmful.sources[0] = { ...harmful.sources[0], url: 'https://bit.ly/3abc' };
    const blocked = await post(harmful); assert.equal(blocked.status, 422);
    const refusal = await blocked.json(); assert.match(refusal.error, /shortened link/u); assert.equal(refusal.problems[0].rule, 'shortened-link');
    assert.equal(publications, 0);
    const digest = createHash('sha256').update(canonicalize(pack)).digest('hex');
    const research = { repository: 'example/research', commit, digest };
    const response = await post(pack); assert.equal(response.status, 201); assert.deepEqual(await response.json(), { url: publication.pullRequest, research });
    const duplicate = await post(pack); assert.equal(duplicate.status, 200); assert.deepEqual(await duplicate.json(), { url: publication.pullRequest, research, duplicate: true });
    assert.equal(publications, 1);
    assert.equal((await fetch(url)).status, 405);
  } finally { await new Promise<void>((resolve) => server.close(() => resolve())); server.closeAllConnections(); rmSync(directory, { recursive: true, force: true }); }
});

test('relay refuses a publisher reply without a pinnable commit and upgrades URL-only ledger entries', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'vt-relay-'));
  const file = join(directory, 'ledger.json');
  const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace());
  const digest = createHash('sha256').update(canonicalize(pack)).digest('hex');
  // Written by the relay before it returned commits.
  writeFileSync(file, JSON.stringify({ clients: {}, global: { count: 0, reset: 0 }, published: { [digest]: publication.pullRequest } }));
  let reply: Publication = { ...publication, commit: 'main' };
  const server = createRelay({ origin: 'https://voting.example', ledger: new SubmissionLedger(file, secret, 30, 100), publish: async () => reply });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address(); assert.ok(address && typeof address === 'object');
  const post = () => fetch(`http://127.0.0.1:${address.port}/api/research-contributions`, { method: 'POST', headers: { Origin: 'https://voting.example', 'Content-Type': 'application/json', 'VT-Contribution-License': CONTRIBUTION_LICENSE.id }, body: JSON.stringify(pack) });
  try {
    assert.equal((await post()).status, 502);
    reply = { ...publication, pullRequest: 'https://github.com/other/research/pull/1' };
    assert.equal((await post()).status, 502);
    // Configured casing can differ from GitHub's html_url casing.
    reply = { ...publication, repository: 'Example/Research' };
    const response = await post(); assert.equal(response.status, 201); assert.equal((await response.json()).research.commit, commit);
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')).published[digest], reply);
  } finally { await new Promise<void>((resolve) => server.close(() => resolve())); server.closeAllConnections(); rmSync(directory, { recursive: true, force: true }); }
});

test('429 includes Retry-After and spoofed forwarding headers do not bypass limits', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'vt-relay-'));
  const server = createRelay({ origin: 'https://voting.example', ledger: new SubmissionLedger(join(directory, 'ledger.json'), secret, 1, 10), publish: async () => publication });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address(); assert.ok(address && typeof address === 'object');
  const url = `http://127.0.0.1:${address.port}/api/research-contributions`;
  try {
    await fetch(url, { method: 'POST', headers: { Origin: 'https://voting.example', 'Content-Type': 'application/json', 'X-Real-IP': '1.2.3.4' }, body: '{}' });
    const response = await fetch(url, { method: 'POST', headers: { Origin: 'https://voting.example', 'Content-Type': 'application/json', 'X-Real-IP': '5.6.7.8' }, body: '{}' });
    assert.equal(response.status, 429); assert.ok(Number(response.headers.get('Retry-After')) > 0);
  } finally { await new Promise<void>((resolve) => server.close(() => resolve())); server.closeAllConnections(); rmSync(directory, { recursive: true, force: true }); }
});

test('GitHub publisher uses a scoped installation token, returns the file commit, and reuses existing PRs', async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const { githubPublisher } = await import('./relay');
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const originalFetch = globalThis.fetch;
  const requests: Array<{ path: string; body: any }> = [];
  let existing = false; let fileSaved = false;
  const fileCommit = 'f'.repeat(40);
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input)); const body = init?.body ? JSON.parse(String(init.body)) : null;
    requests.push({ path: url.pathname, body });
    if (url.pathname.endsWith('/access_tokens')) return Response.json({ token: 'installation-test-token' }, { status: 201 });
    assert.equal((init?.headers as Record<string, string>).Authorization, 'Bearer installation-test-token');
    if (url.pathname.endsWith('/pulls') && init?.method === 'GET') return Response.json(existing ? [{ html_url: 'https://github.com/example/research/pull/7', number: 7 }] : []);
    if (url.pathname.endsWith('/pulls/7/commits')) return Response.json([{ sha: fileCommit }, { sha: 'e'.repeat(40) }]);
    if (url.pathname.includes('/git/ref/heads/')) return Response.json({ object: { sha: 'base-commit' } });
    if (url.pathname.endsWith('/git/refs')) return Response.json({}, { status: 201 });
    if (url.pathname.includes('/contents/') && init?.method === 'GET') return fileSaved ? Response.json({ sha: 'blob' }) : Response.json({}, { status: 404 });
    if (url.pathname.includes('/contents/')) { fileSaved = true; return Response.json({ content: { sha: 'blob' }, commit: { sha: fileCommit } }, { status: 201 }); }
    if (url.pathname.endsWith('/pulls')) { existing = true; return Response.json({ html_url: 'https://github.com/example/research/pull/7', number: 7 }, { status: 201 }); }
    throw new Error('Unexpected API request');
  };
  try {
    const publish = githubPublisher({ repository: 'example/research', branch: 'main', appId: '123', installationId: '456', privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() });
    const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace());
    const digest = 'a'.repeat(64);
    const expected = { pullRequest: 'https://github.com/example/research/pull/7', repository: 'example/research', commit: fileCommit };
    assert.deepEqual(await publish(pack, digest), expected);
    assert.ok(!requests.some((request) => request.path.endsWith('/commits')), 'A fresh save reads the commit from the PUT response.');
    const put = requests.find((request) => request.body?.content);
    assert.ok(put); assert.ok(put.path.endsWith(`/research/${digest}.json`));
    assert.deepEqual(JSON.parse(Buffer.from(put.body.content, 'base64').toString()), JSON.parse(JSON.stringify(pack)));
    const pr = requests.find((request) => request.body?.head);
    assert.equal(pr?.body.draft, true);
    assert.match(pr?.body.body, /released it under CC0 1\.0/u);
    let before = requests.length;
    assert.deepEqual(await publish(pack, digest), expected);
    assert.equal(requests.length - before, 3); // Token, existing PR lookup, and its first commit only.
    // Retry after the file was saved but PR creation failed: no second PUT, commit recovered from the new PR.
    existing = false; before = requests.length;
    assert.deepEqual(await publish(pack, digest), expected);
    assert.equal(requests.slice(before).filter((request) => request.body?.content).length, 0);
    assert.ok(requests.slice(before).some((request) => request.path.endsWith('/pulls/7/commits')));
    assert.deepEqual(requests[0].body.repositories, ['research']);
  } finally { globalThis.fetch = originalFetch; }
});
