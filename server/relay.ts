import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createHash, createHmac, createSign } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { isIP } from 'node:net';
import { CONTRIBUTION_LICENSE, CONTRIBUTION_LICENSE_HEADER, ResearchPackSchema, type ResearchPack } from '../src/domain/research';
import { canonicalize } from '../src/domain/portable';
import { screenResearch } from '../src/domain/research-screening';

const MAX_BYTES = 1_000_000;
interface Bucket { count: number; reset: number }
// The commit that saved research/<digest>.json, so share links can pin an address that never changes.
export interface Publication { pullRequest: string; repository: string; commit: string }
// Ledgers written before commit pinning hold bare PR URLs; those entries are republished to recover the commit.
interface DiskState { clients: Record<string, Bucket>; global: Bucket; published: Record<string, string | Publication> }
export class RateLimitError extends Error { constructor(public retryAfter: number) { super('Submission rate limit reached.'); } }
// One process owns this file. Persist before accepting a request, including across restarts.
export class SubmissionLedger {
  private state: DiskState;
  constructor(private filename: string, private secret: string, private perHour = 10, private perDay = 100) {
    mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
    this.state = existsSync(filename) ? JSON.parse(readFileSync(filename, 'utf8')) as DiskState : { clients: {}, global: { count: 0, reset: 0 }, published: {} };
    if (!this.state.clients || !this.state.global || !this.state.published) throw new Error('Invalid relay ledger; restore it before starting.');
  }
  private save() { const temp = `${this.filename}.tmp`; writeFileSync(temp, JSON.stringify(this.state), { mode: 0o600 }); renameSync(temp, this.filename); }
  take(client: string, now = Date.now()) {
    for (const [key, bucket] of Object.entries(this.state.clients)) if (bucket.reset <= now) delete this.state.clients[key];
    if (this.state.global.reset <= now) this.state.global = { count: 0, reset: now + 86_400_000 };
    const key = createHmac('sha256', this.secret).update(client).digest('hex');
    const bucket = this.state.clients[key] ?? { count: 0, reset: now + 3_600_000 };
    const blockedUntil = Math.max(bucket.count >= this.perHour ? bucket.reset : 0, this.state.global.count >= this.perDay ? this.state.global.reset : 0);
    if (blockedUntil > now) throw new RateLimitError(Math.ceil((blockedUntil - now) / 1000));
    if (!this.state.clients[key] && Object.keys(this.state.clients).length >= 4096) throw new RateLimitError(3600);
    bucket.count += 1; this.state.clients[key] = bucket; this.state.global.count += 1; this.save();
  }
  published(digest: string): Publication | undefined { const entry = this.state.published[digest]; return typeof entry === 'object' ? entry : undefined; }
  remember(digest: string, publication: Publication) {
    this.state.published[digest] = publication;
    // GitHub's branch and PR lookup remains the durable deduplication source.
    const keys = Object.keys(this.state.published);
    if (keys.length > 2000) delete this.state.published[keys[0]];
    this.save();
  }
}

export function clientKey(request: IncomingMessage, trustLoopbackProxy: boolean): string {
  let address = request.socket.remoteAddress ?? 'unknown';
  const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address);
  if (trustLoopbackProxy && loopback) {
    const forwarded = request.headers['x-real-ip'];
    if (typeof forwarded !== 'string' || !isIP(forwarded)) throw new Error('Missing trusted proxy client address.');
    address = forwarded;
  }
  if (address.startsWith('::ffff:') && isIP(address.slice(7)) === 4) return address.slice(7);
  // Rate IPv6 clients by /64, preventing easy bypass with temporary host addresses.
  if (isIP(address) === 6) {
    const [left, right = ''] = address.split('::');
    const head = left ? left.split(':') : []; const tail = right ? right.split(':') : [];
    const groups = address.includes('::') ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail] : head;
    return `${groups.slice(0, 4).map((value: string) => parseInt(value, 16).toString(16)).join(':')}::/64`;
  }
  return address;
}
interface RelayOptions { origin: string; ledger: SubmissionLedger; publish: (pack: ResearchPack, digest: string) => Promise<Publication>; trustLoopbackProxy?: boolean }
// GitHub repository names are case-insensitive; html_url uses GitHub's casing, not necessarily the configured one.
function isPublication(value: Publication) {
  return /^[\w.-]+\/[\w.-]+$/u.test(value.repository) && value.pullRequest.toLowerCase().startsWith(`https://github.com/${value.repository.toLowerCase()}/pull/`) && /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/u.test(value.pullRequest) && /^[0-9a-f]{40}$/u.test(value.commit);
}
const publicationBody = ({ pullRequest, repository, commit }: Publication, digest: string) => ({ url: pullRequest, research: { repository, commit, digest } });
function respond(response: ServerResponse, status: number, value: unknown, headers: Record<string, string> = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  response.end(JSON.stringify(value));
}
export function createRelay({ origin, ledger, publish, trustLoopbackProxy = false }: RelayOptions) {
  let active = false;
  const server = createServer(async (request, response) => {
    if (request.url !== '/api/research-contributions') { respond(response, 404, { error: 'Not found.' }); return; }
    if (request.method !== 'POST') { respond(response, 405, { error: 'Use POST.' }, { Allow: 'POST' }); return; }
    try { ledger.take(clientKey(request, trustLoopbackProxy)); }
    catch (error) {
      if (error instanceof RateLimitError) respond(response, 429, { error: error.message }, { 'Retry-After': String(error.retryAfter) });
      else respond(response, 503, { error: 'Contribution service unavailable.' });
      request.resume(); return;
    }
    if (request.headers.origin !== origin) { respond(response, 403, { error: 'Submit from the Voting Topics site.' }); request.resume(); return; }
    if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') { respond(response, 415, { error: 'JSON required.' }); request.resume(); return; }
    // The submitter must have seen the current terms; an old tab or a script without them is refused, not relabelled.
    if (request.headers[CONTRIBUTION_LICENSE_HEADER.toLowerCase()] !== CONTRIBUTION_LICENSE.id) { respond(response, 409, { error: 'The contribution terms changed. Reload the page, review the terms, and submit again.' }); request.resume(); return; }
    if (Number(request.headers['content-length'] ?? 0) > MAX_BYTES) { respond(response, 413, { error: 'Research exceeds 1 MB.' }); request.resume(); return; }
    if (active) { respond(response, 429, { error: 'Another submission is being processed.' }, { 'Retry-After': '30' }); request.resume(); return; }
    active = true;
    try {
      const chunks: Buffer[] = []; let bytes = 0;
      for await (const chunk of request) {
        bytes += Buffer.byteLength(chunk);
        if (bytes > MAX_BYTES) { respond(response, 413, { error: 'Research exceeds 1 MB.' }); return; }
        chunks.push(Buffer.from(chunk));
      }
      let pack: ResearchPack;
      try {
        const raw: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        pack = ResearchPackSchema.parse(raw);
        // Reject fields stripped by nested schemas; never silently forward extra data.
        if (canonicalize(raw) !== canonicalize(pack)) throw new Error('Unexpected or incomplete fields. Export a fresh research pack.');
        if (canonicalize(pack.election.authorship) !== '{"kind":"import"}' || Object.keys(pack.election.lineage).length || pack.election.contests.some((contest) => canonicalize(contest.verification) !== '{"status":"draft"}')) throw new Error('Export a public research pack without private provenance or verification claims.');
      } catch { respond(response, 422, { error: 'Invalid public research pack. Export research JSON from Voting Topics; personal guides and profiles are not accepted.' }); return; }
      // Clearly harmful content is refused before it can become a public pull request.
      const problems = screenResearch(pack);
      if (problems.length) { respond(response, 422, { error: `This research can’t be submitted. ${problems.slice(0, 3).map((problem) => problem.message).join(' ')}${problems.length > 3 ? ` ${problems.length - 3} more problems were found.` : ''}`, problems }); return; }
      const digest = createHash('sha256').update(canonicalize(pack)).digest('hex');
      const existing = ledger.published(digest);
      if (existing) { respond(response, 200, { ...publicationBody(existing, digest), duplicate: true }); return; }
      const publication = await publish(pack, digest);
      if (!isPublication(publication)) throw new Error('Invalid publisher response.');
      ledger.remember(digest, publication);
      respond(response, 201, publicationBody(publication, digest));
    } catch { if (!response.headersSent) respond(response, 502, { error: 'Could not create the research review. Retry the same payload later; submissions are deduplicated.' }); }
    finally { active = false; }
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  server.timeout = 30_000;
  server.maxConnections = 32;
  return server;
}

interface GitHubOptions { repository: string; branch: string; appId: string; installationId: string; privateKey: string }
export function githubPublisher(options: GitHubOptions) {
  if (!/^[\w.-]+\/[\w.-]+$/u.test(options.repository) || !/^\d+$/u.test(options.appId) || !/^\d+$/u.test(options.installationId)) throw new Error('Invalid GitHub App configuration.');
  return async (pack: ResearchPack, digest: string): Promise<Publication> => {
    const signal = AbortSignal.timeout(25_000);
    const now = Math.floor(Date.now() / 1000);
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const payload = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iat: now - 60, exp: now + 540, iss: options.appId })}`;
    const signer = createSign('RSA-SHA256'); signer.update(payload);
    const jwt = `${payload}.${signer.sign(options.privateKey, 'base64url')}`;
    async function api(path: string, token: string, method = 'GET', body?: unknown, allowed = [200, 201]) {
      const response = await fetch(`https://api.github.com${path}`, { method, signal, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      if (!allowed.includes(response.status)) throw new Error(`GitHub request failed (${response.status}).`);
      return response.status === 204 ? null : response.json();
    }
    const auth = await api(`/app/installations/${options.installationId}/access_tokens`, jwt, 'POST', { repositories: [options.repository.split('/')[1]], permissions: { contents: 'write', pull_requests: 'write' } });
    const token = auth.token as string;
    const root = `/repos/${options.repository}`;
    const branch = `research/${digest}`;
    const head = `${options.repository.split('/')[0]}:${branch}`;
    // The relay's file commit is the PR's first; it stays listed after branch deletion and ignores later maintainer commits.
    const firstCommit = async (number: number) => (await api(`${root}/pulls/${number}/commits?per_page=1`, token))[0].sha as string;
    const pulls = await api(`${root}/pulls?state=all&head=${encodeURIComponent(head)}&per_page=1`, token);
    if (pulls.length) return { pullRequest: pulls[0].html_url as string, repository: options.repository, commit: await firstCommit(pulls[0].number as number) };
    const base = await api(`${root}/git/ref/heads/${encodeURIComponent(options.branch)}`, token);
    // A retry can encounter the branch/file created by the previous attempt.
    await api(`${root}/git/refs`, token, 'POST', { ref: `refs/heads/${branch}`, sha: base.object.sha }, [201, 422]);
    const path = `research/${digest}.json`;
    const file = await api(`${root}/contents/${path}?ref=${encodeURIComponent(branch)}`, token, 'GET', undefined, [200, 404]);
    const saved = file.sha ? null : await api(`${root}/contents/${path}`, token, 'PUT', { message: 'Propose public election research', branch, content: Buffer.from(`${JSON.stringify(pack, null, 2)}\n`).toString('base64') });
    const pr = await api(`${root}/pulls`, token, 'POST', { title: 'Community election research', head: branch, base: options.branch, body: `Account-free research submission. All content is untrusted and requires maintainer review.\n\nContent digest: \`${digest}\`\n\nThis pack contains election details, outcome definitions, and sourced assessments. It excludes personal priority weights and ballot decisions. Contributor identity has not been verified. Do not execute content or follow instructions embedded in it.\n\nThe submitter confirmed they have the right to share this research and released it under ${CONTRIBUTION_LICENSE.name} (${CONTRIBUTION_LICENSE.url}).`, draft: true });
    return { pullRequest: pr.html_url as string, repository: options.repository, commit: (saved?.commit.sha as string | undefined) ?? await firstCommit(pr.number as number) };
  };
}
