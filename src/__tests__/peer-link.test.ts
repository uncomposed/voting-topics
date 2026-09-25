import { describe, expect, it } from 'vitest';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../domain/demo';
import { ResearchNotFoundError, assemblePeerGuide, checkReview, createPeerLink, researchUrl, reviewUrl, type PeerLink } from '../domain/peer-link';
import { createResearchPack, researchDigest, type ResearchPack } from '../domain/research';
import { buildPeerGuideUrl, buildPeerLinkUrl, createPeerGuide, readPeerGuideUrl } from '../domain/share';
import type { ElectionWorkspace } from '../domain/schema';

const CREATED = '2026-01-01T00:00:00.000Z';
const commit = 'c'.repeat(40);

function reviewedWorkspace(): ElectionWorkspace {
  const workspace = createDemoWorkspace();
  workspace.decisions = workspace.decisions.map((decision) => ({ ...decision, confirmed: true }));
  return workspace;
}

async function publish(workspace = reviewedWorkspace()) {
  const guide = await createPeerGuide(DEMO_PROFILE, DEMO_ELECTION, workspace, 'Alex', { createdAt: CREATED });
  const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, workspace);
  const research = { repository: 'example/research', commit, digest: await researchDigest(pack) };
  return { guide, pack, research };
}

function host(pack: ResearchPack, review?: unknown) {
  const requested: string[] = [];
  // The relay stores packs pretty-printed; the reader must digest the parsed pack, not the bytes.
  const fetchResearch = async (url: string) => {
    requested.push(url);
    if (url.includes('/reviews/')) { if (review === undefined) throw new ResearchNotFoundError('404'); return JSON.stringify(review); }
    return `${JSON.stringify(pack, null, 2)}\n`;
  };
  return { requested, fetchResearch };
}

describe('two-layer p4 share link', () => {
  it('opens to the same marks, evidence, and decisions as the author’s guide, fetched by commit', async () => {
    const { guide, pack, research } = await publish();
    const { url } = buildPeerLinkUrl(await createPeerLink(guide, research, pack), 'https://example.org/');
    expect(url).toContain('#guide=p4.');
    const { requested, fetchResearch } = host(pack);
    const opened = await readPeerGuideUrl(url, fetchResearch);
    expect(opened.kind).toBe('valid');
    if (opened.kind !== 'valid') return;
    expect(requested.slice().sort()).toEqual([
      `https://raw.githubusercontent.com/example/research/${commit}/research/${research.digest}.json`,
      `https://raw.githubusercontent.com/example/research/HEAD/reviews/${research.digest}.json`,
    ].sort());
    expect(opened.review).toEqual({ state: 'unreviewed' });
    expect(opened.guide.draft.contests).toEqual(guide.draft.contests);
    expect(opened.guide.decisions).toEqual(guide.decisions);
    expect(opened.guide.profile.topics.map((topic) => [topic.id, topic.stars])).toEqual(guide.profile.topics.map((topic) => [topic.id, topic.stars]));
    expect(opened.guide.mapping.contests.flatMap((map) => map.assessments.map((cell) => cell.verification.status))).not.toContain('draft');
    // The same link always assembles the same snapshot, so forks can name it as a parent.
    const again = await readPeerGuideUrl(url, fetchResearch);
    expect(again.kind === 'valid' && again.guide.snapshotDigest).toBe(opened.guide.snapshotDigest);
    const selfContained = buildPeerGuideUrl(guide, 'https://example.org/').url;
    expect(url.length).toBeLessThan(selfContained.length / 2);
    // Key order matters to the page: STAR scores render in record order.
    const decoded = await readPeerGuideUrl(selfContained);
    expect(decoded.kind === 'valid' && JSON.stringify(decoded.guide.draft.contests)).toBe(JSON.stringify(opened.guide.draft.contests));
  });

  it('reports review status from the library’s default branch without blocking the guide', async () => {
    const { research } = await publish();
    const record = { version: 'us-election-research.review.v1', researchDigest: research.digest, country: 'US', state: 'ME', coverage: 'partial-research', asOfDate: '2026-09-22', summary: 'Mayor only.', supersedes: [] };
    const serve = (value: unknown) => async (url: string) => { expect(url).toBe(reviewUrl(research)); if (value instanceof Error) throw value; return typeof value === 'string' ? value : JSON.stringify(value); };
    expect(await checkReview(research, serve(record))).toEqual({ state: 'reviewed', asOfDate: '2026-09-22' });
    expect(await checkReview(research, serve(new ResearchNotFoundError('404')))).toEqual({ state: 'unreviewed' });
    expect(await checkReview(research, serve(new Error('offline')))).toEqual({ state: 'unknown' });
    expect(await checkReview(research, serve({ ...record, researchDigest: 'f'.repeat(64) }))).toEqual({ state: 'unknown' });
    expect(await checkReview(research, serve('<html>blocked</html>'))).toEqual({ state: 'unknown' });
  });

  it('keeps overrides, notes, and chatbot provenance that the research pack omits', async () => {
    const workspace = reviewedWorkspace();
    workspace.decisions = workspace.decisions.map((decision) => decision.contestId === 'mayor' ? { ...decision, override: { method: 'fptp', selectedOptionIds: ['jordan'] }, personalNote: 'Close call; I trust Jordan on transit.' } : decision);
    const [first] = workspace.mapping.contests;
    workspace.mapping.contests[0] = { ...first, authorship: { kind: 'chatbot', toolLabel: 'Claude' }, assessments: first.assessments.map((cell, index) => index === 0 ? { ...cell, authorship: { kind: 'chatbot', toolLabel: 'Claude', taskId: 'task-1' } } : cell) };
    const { guide, pack, research } = await publish(workspace);
    const link = await createPeerLink(guide, research, pack);
    expect(link.claimAuthorship).toHaveLength(1);
    const opened = await assemblePeerGuide(link, pack);
    expect(opened.decisions.find((decision) => decision.contestId === 'mayor')).toMatchObject({ override: { selectedOptionIds: ['jordan'] }, personalNote: 'Close call; I trust Jordan on transit.' });
    expect(opened.mapping.contests[0].authorship).toEqual({ kind: 'chatbot', toolLabel: 'Claude' });
    expect(opened.mapping.contests[0].assessments[0].authorship).toEqual({ kind: 'chatbot', toolLabel: 'Claude' });
    expect(opened.mapping.contests[0].assessments[1].authorship.kind).toBe('human');
  });

  it('refuses research that was changed, or that cannot be fetched, with distinct messages', async () => {
    const { guide, pack, research } = await publish();
    const { url } = buildPeerLinkUrl(await createPeerLink(guide, research, pack), 'https://example.org/');
    const tampered = structuredClone(pack);
    const cell = tampered.contests[0].assessments.find((item) => item.status === 'assessed');
    if (cell?.status === 'assessed') cell.stars = cell.stars === 5 ? 0 : 5;
    const mismatch = await readPeerGuideUrl(url, host(tampered).fetchResearch);
    expect(mismatch).toMatchObject({ kind: 'invalid', error: expect.stringContaining('fingerprint') });
    const blocked = await readPeerGuideUrl(url, async () => { throw new Error('network'); });
    expect(blocked).toMatchObject({ kind: 'invalid', error: expect.stringContaining('couldn’t be loaded from GitHub') });
    const blockPage = await readPeerGuideUrl(url, async () => '<html>blocked by your network</html>');
    expect(blockPage).toMatchObject({ kind: 'invalid', error: expect.stringContaining('couldn’t be loaded from GitHub') });
    const wrongFile = await readPeerGuideUrl(url, async () => JSON.stringify({ version: 'vt.research-pack.v1' }));
    expect(wrongFile).toMatchObject({ kind: 'invalid', error: expect.stringContaining('fingerprint') });
  });

  it('will not write a link whose published research differs from the guide', async () => {
    const { guide } = await publish();
    const edited = reviewedWorkspace();
    edited.mapping.contests[0].assessments = edited.mapping.contests[0].assessments.map((cell, index) => index === 0 && cell.status === 'assessed' ? { ...cell, reason: `${cell.reason} Updated after publishing.` } : cell);
    const stalePack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, edited);
    const research = { repository: 'example/research', commit, digest: await researchDigest(stalePack) };
    await expect(createPeerLink(guide, research, stalePack)).rejects.toThrow('differs from this guide');
    await expect(createPeerLink(guide, { ...research, digest: '0'.repeat(64) }, stalePack)).rejects.toThrow('does not match its digest');
  });

  it('builds a tailored ballot from the rated priorities only', async () => {
    const { guide, pack, research } = await publish();
    const link = await createPeerLink(guide, research, pack);
    const [dropped] = Object.keys(link.ratings);
    const ratings = { ...link.ratings }; delete ratings[dropped];
    const opened = await assemblePeerGuide({ ...link, ratings }, pack);
    expect(opened.profile.topics.map((topic) => topic.id)).not.toContain(dropped);
    expect(opened.mapping.contests.flatMap((map) => map.relevantTopicIds)).not.toContain(dropped);
    expect(opened.mapping.contests.flatMap((map) => map.assessments.map((cell) => cell.topicId))).not.toContain(dropped);
    expect(opened.election.contests).toHaveLength(DEMO_ELECTION.contests.length);
  });

  it('rejects links naming priorities or contests the research lacks, and unknown algorithms', async () => {
    const { guide, pack, research } = await publish();
    const link = await createPeerLink(guide, research, pack);
    await expect(assemblePeerGuide({ ...link, ratings: { ...link.ratings, toString: 3 } }, pack)).rejects.toThrow('does not include the priority');
    await expect(assemblePeerGuide({ ...link, contests: [...link.contests, { ...link.contests[0], contestId: 'governor' }] }, pack)).rejects.toThrow('does not include the contest');
    await expect(assemblePeerGuide({ ...link, contests: [...link.contests, link.contests[0]] }, pack)).rejects.toThrow('twice');
    await expect(assemblePeerGuide({ ...link, algorithmVersion: 'topic-match.v2' } as unknown as PeerLink, pack)).rejects.toThrow();
    expect(() => researchUrl({ ...research, repository: '../../evil' })).toThrow();
  });
});
