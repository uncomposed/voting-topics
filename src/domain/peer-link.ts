import { z } from 'zod';
import { canonicalize, digestValue } from './portable';
import { ResearchPackSchema, researchDigest, type ResearchPack } from './research';
import { generateDraft } from './scoring';
import {
  ALGORITHM_VERSION,
  AuthorshipSchema,
  BallotMarkSchema,
  ElectionMapSchema,
  ElectionTemplateSchema,
  GUIDE_VERSION,
  GuideLineageSchema,
  MAP_VERSION,
  PROFILE_VERSION,
  PeerGuideSchema,
  TopicProfileSchema,
  type PeerGuide,
} from './schema';

// Two-layer share link. The public layer is a research pack fetched by commit and checked by digest;
// this personal layer carries everything the pack deliberately omits: ratings, decisions, and the author's attestations.
export const PEER_LINK_VERSION = 'vt.peer-link.v1' as const;
export const MAX_RESEARCH_BYTES = 1_000_000;

const IdSchema = z.string().trim().min(1).max(120);
const StarsSchema = z.number().int().min(0).max(5);
// Only kind and tool label reach friends; task ids and input digests refer to the author's local handoffs.
const LinkAuthorshipSchema = z.object({ kind: z.enum(['chatbot', 'import', 'fork']), toolLabel: z.string().trim().max(100).optional() }).strict();

export const ResearchReferenceSchema = z.object({
  repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/u),
  commit: z.string().regex(/^[0-9a-f]{40}$/u),
  digest: z.string().regex(/^[0-9a-f]{64}$/u),
}).strict();
export type ResearchReference = z.infer<typeof ResearchReferenceSchema>;

export const PeerLinkSchema = z.object({
  version: z.literal(PEER_LINK_VERSION),
  research: ResearchReferenceSchema,
  algorithmVersion: z.literal(ALGORITHM_VERSION),
  id: IdSchema,
  authorLabel: z.string().trim().min(1).max(100),
  profile: z.object({ id: IdSchema, title: z.string().trim().min(1).max(200), authorship: LinkAuthorshipSchema.optional() }).strict(),
  mappingId: IdSchema,
  // Leaving a priority out is how a ballot is tailored: it cannot move marks it isn't in.
  ratings: z.record(IdSchema, StarsSchema.nullable()),
  contests: z.array(z.object({
    contestId: IdSchema, confirmed: z.boolean(), override: BallotMarkSchema.nullable(), note: z.string().trim().max(2000), noteAuthorship: LinkAuthorshipSchema.optional(),
  }).strict()).min(1).max(50),
  // The author's statement that they checked the rules, relevance, and claims. The pack cannot prove this.
  // Every item takes this one time; individual verification times are not kept.
  verifiedAt: z.string().datetime(),
  relevanceAuthorship: z.array(z.object({ contestId: IdSchema, authorship: LinkAuthorshipSchema }).strict()).max(50),
  claimAuthorship: z.array(z.object({ contestId: IdSchema, optionId: IdSchema, topicId: IdSchema, authorship: LinkAuthorshipSchema }).strict()).max(600),
  lineage: GuideLineageSchema.strict(),
  createdAt: z.string().datetime(),
}).strict();
export type PeerLink = z.infer<typeof PeerLinkSchema>;

export class PeerLinkError extends Error {}

export function researchUrl(reference: ResearchReference): string {
  const { repository, commit, digest } = ResearchReferenceSchema.parse(reference);
  return `https://raw.githubusercontent.com/${repository}/${commit}/research/${digest}.json`;
}

type Authorship = z.infer<typeof AuthorshipSchema>;
const human: Authorship = { kind: 'human' };
const cellKey = (contestId: string, optionId: string, topicId: string) => `${contestId}\0${optionId}\0${topicId}`;
function linkAuthorship(authorship: Authorship | undefined) {
  if (!authorship || authorship.kind === 'human') return undefined;
  return authorship.toolLabel ? { kind: authorship.kind, toolLabel: authorship.toolLabel } : { kind: authorship.kind };
}

// Pure: the same link and pack always assemble the same guide, including its snapshot digest.
export async function assemblePeerGuide(linkInput: PeerLink, packInput: ResearchPack): Promise<PeerGuide> {
  const link = PeerLinkSchema.parse(linkInput);
  const pack = ResearchPackSchema.parse(packInput);
  const verification = { status: 'verified' as const, verifiedAt: link.verifiedAt };
  const outcomes = new Map(pack.outcomes.map((outcome) => [outcome.id, outcome]));
  const ratings = new Map(Object.entries(link.ratings));
  for (const id of ratings.keys()) if (!outcomes.has(id)) throw new PeerLinkError(`The research does not include the priority “${id}”.`);
  const selected = new Set(link.contests.map((contest) => contest.contestId));
  if (selected.size !== link.contests.length) throw new PeerLinkError('The link lists a contest twice.');
  for (const id of selected) if (!pack.election.contests.some((contest) => contest.id === id)) throw new PeerLinkError(`The research does not include the contest “${id}”.`);

  const relevance = new Map(link.relevanceAuthorship.map((item) => [item.contestId, item.authorship]));
  const claims = new Map(link.claimAuthorship.map((item) => [cellKey(item.contestId, item.optionId, item.topicId), item.authorship]));
  const mappedContests = pack.contests.filter((map) => selected.has(map.contestId)).flatMap((map) => {
    const relevantTopicIds = map.relevantTopicIds.filter((id) => ratings.has(id));
    // No shared priorities means no suggestion: the contest stays on the ballot, unmapped.
    if (!relevantTopicIds.length) return [];
    return [{
      contestId: map.contestId, relevantTopicIds, authorship: relevance.get(map.contestId) ?? human, verification,
      assessments: map.assessments.filter((cell) => relevantTopicIds.includes(cell.topicId)).map((cell) => ({ ...cell, authorship: claims.get(cellKey(cell.contestId, cell.optionId, cell.topicId)) ?? human, verification })),
    }];
  });
  const cited = new Set(mappedContests.flatMap((map) => map.assessments.flatMap((cell) => cell.status === 'assessed' ? cell.sourceIds : [])));
  const contests = pack.election.contests.filter((contest) => selected.has(contest.id)).map((contest) => ({ ...contest, verification }));
  const electionSources = new Set(contests.flatMap((contest) => [...contest.sourceIds, ...contest.options.flatMap((option) => option.sourceIds)]));
  const election = ElectionTemplateSchema.parse({ ...pack.election, contests, sources: pack.election.sources.filter((source) => electionSources.has(source.id)) });
  const profile = TopicProfileSchema.parse({
    version: PROFILE_VERSION, id: link.profile.id, title: link.profile.title, authorship: link.profile.authorship ?? human, createdAt: link.createdAt, updatedAt: link.createdAt,
    topics: pack.outcomes.filter((outcome) => ratings.has(outcome.id)).map((outcome) => ({ ...outcome, stars: ratings.get(outcome.id), sources: [] })),
  });
  const mapping = ElectionMapSchema.parse({
    version: MAP_VERSION, id: link.mappingId, electionId: election.id, profileId: profile.id, sources: pack.sources.filter((source) => cited.has(source.id)),
    contests: mappedContests, createdAt: link.createdAt, updatedAt: link.createdAt,
  });
  const order = new Map(election.contests.map((contest, index) => [contest.id, index]));
  const unsigned = {
    version: GUIDE_VERSION,
    id: link.id,
    authorLabel: link.authorLabel,
    profile,
    election,
    mapping,
    draft: generateDraft(profile, election, mapping, link.createdAt),
    decisions: [...link.contests].sort((a, b) => order.get(a.contestId)! - order.get(b.contestId)!).map((contest) => ({
      contestId: contest.contestId, confirmed: contest.confirmed, override: contest.override, personalNote: contest.note, ...(contest.noteAuthorship ? { noteAuthorship: contest.noteAuthorship } : {}),
    })),
    lineage: link.lineage,
    createdAt: link.createdAt,
  };
  // Round-trip through canonical JSON so record keys (such as STAR scores) come out in the same order as a decoded p3 guide.
  const canonical = JSON.parse(canonicalize(unsigned)) as typeof unsigned;
  return PeerGuideSchema.parse({ ...canonical, snapshotDigest: await digestValue(canonical) });
}

// What a friend can see. A p4 link is only written when its assembled guide matches the author's guide here.
function visible(guide: PeerGuide) {
  const urls = new Map(guide.mapping.sources.map((source) => [source.id, source.url]));
  return canonicalize({
    contests: guide.election.contests.map((contest) => ({ ...contest, verification: undefined })),
    topics: guide.profile.topics.map((topic) => ({ id: topic.id, title: topic.title, description: topic.description, stars: topic.stars })),
    mapping: guide.mapping.contests.map((map) => ({
      contestId: map.contestId, relevantTopicIds: map.relevantTopicIds, authorship: linkAuthorship(map.authorship),
      assessments: map.assessments.map((cell) => ({ ...cell, verification: undefined, authorship: linkAuthorship(cell.authorship), sourceIds: cell.status === 'assessed' ? cell.sourceIds.map((id) => urls.get(id)) : undefined })),
    })),
    draft: guide.draft.contests,
    decisions: [...guide.decisions].sort((a, b) => a.contestId.localeCompare(b.contestId)).map((decision) => ({ ...decision, noteAuthorship: linkAuthorship(decision.noteAuthorship) })),
    lineage: guide.lineage,
  });
}

export async function createPeerLink(guideInput: PeerGuide, research: ResearchReference, packInput: ResearchPack): Promise<PeerLink> {
  const guide = PeerGuideSchema.parse(guideInput);
  const pack = ResearchPackSchema.parse(packInput);
  if ((await researchDigest(pack)) !== research.digest) throw new PeerLinkError('The research pack does not match its digest.');
  const missing = guide.profile.topics.filter((topic) => !pack.outcomes.some((outcome) => outcome.id === topic.id));
  if (missing.length) throw new PeerLinkError(`The published research does not cover ${missing.map((topic) => topic.title).join(', ')}. Share a self-contained link instead.`);
  const times = [
    ...guide.election.contests.map((contest) => contest.verification),
    ...guide.mapping.contests.flatMap((map) => [map.verification, ...map.assessments.map((cell) => cell.verification)]),
  ].map((item) => item.verifiedAt);
  if (times.some((time) => !time)) throw new PeerLinkError('Verify every contest, relevance selection, and claim before sharing.');
  const link = PeerLinkSchema.parse({
    version: PEER_LINK_VERSION,
    research,
    algorithmVersion: guide.draft.algorithmVersion,
    id: guide.id,
    authorLabel: guide.authorLabel,
    profile: { id: guide.profile.id, title: guide.profile.title, authorship: linkAuthorship(guide.profile.authorship) },
    mappingId: guide.mapping.id,
    ratings: Object.fromEntries(guide.profile.topics.map((topic) => [topic.id, topic.stars])),
    contests: guide.decisions.map((decision) => ({ contestId: decision.contestId, confirmed: decision.confirmed, override: decision.override, note: decision.personalNote, noteAuthorship: linkAuthorship(decision.noteAuthorship) })),
    verifiedAt: (times as string[]).reduce((latest, time) => (Date.parse(time) > Date.parse(latest) ? time : latest)),
    relevanceAuthorship: guide.mapping.contests.flatMap((map) => { const authorship = linkAuthorship(map.authorship); return authorship ? [{ contestId: map.contestId, authorship }] : []; }),
    claimAuthorship: guide.mapping.contests.flatMap((map) => map.assessments.flatMap((cell) => { const authorship = linkAuthorship(cell.authorship); return authorship ? [{ contestId: cell.contestId, optionId: cell.optionId, topicId: cell.topicId, authorship }] : []; })),
    lineage: guide.lineage,
    createdAt: guide.createdAt,
  });
  // Refuse rather than send a friend marks or evidence that differ from what the author reviewed.
  if (visible(await assemblePeerGuide(link, pack)) !== visible(guide)) throw new PeerLinkError('The published research differs from this guide. Publish the current research or share a self-contained link.');
  return link;
}

export type FetchResearch = (url: string) => Promise<string>;

export class ResearchNotFoundError extends Error {}

export const fetchResearchText: FetchResearch = async (url) => {
  const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', headers: { Accept: 'application/json,text/plain' }, signal: AbortSignal.timeout(10_000) });
  if (response.status === 404) throw new ResearchNotFoundError('GitHub returned 404.');
  if (!response.ok) throw new Error(`GitHub returned ${response.status}.`);
  if (Number(response.headers.get('content-length') ?? 0) > MAX_RESEARCH_BYTES) throw new Error('Research exceeds 1 MB.');
  const raw = await response.text();
  if (new TextEncoder().encode(raw).length > MAX_RESEARCH_BYTES) throw new Error('Research exceeds 1 MB.');
  return raw;
};

// Review status is mutable, so it is read from the library's default branch rather than the pinned commit.
// A maintainer merges reviews/<digest>.json when publication review is complete (see research-repository/README.md).
export type ReviewStatus = { state: 'reviewed'; asOfDate: string } | { state: 'unreviewed' } | { state: 'unknown' };
const ReviewRecordSchema = z.object({ version: z.literal('us-election-research.review.v1'), researchDigest: z.string(), asOfDate: z.string().date() }).passthrough();

export function reviewUrl(reference: ResearchReference): string {
  const { repository, digest } = ResearchReferenceSchema.parse(reference);
  return `https://raw.githubusercontent.com/${repository}/HEAD/reviews/${digest}.json`;
}

export async function checkReview(reference: ResearchReference, fetchResearch: FetchResearch = fetchResearchText): Promise<ReviewStatus> {
  try {
    const record = ReviewRecordSchema.parse(JSON.parse(await fetchResearch(reviewUrl(reference))));
    return record.researchDigest === reference.digest ? { state: 'reviewed', asOfDate: record.asOfDate } : { state: 'unknown' };
  } catch (error) {
    return error instanceof ResearchNotFoundError ? { state: 'unreviewed' } : { state: 'unknown' };
  }
}

export class ResearchUnavailableError extends PeerLinkError {}
export class ResearchMismatchError extends PeerLinkError {}

export async function openPeerLink(input: unknown, fetchResearch: FetchResearch = fetchResearchText): Promise<PeerGuide> {
  const link = PeerLinkSchema.parse(input);
  let raw: string;
  try { raw = await fetchResearch(researchUrl(link.research)); } catch { throw new ResearchUnavailableError('The research could not be loaded.'); }
  let value: unknown;
  // A network block page or captive portal answers with HTML instead of the file.
  try { value = JSON.parse(raw); } catch { throw new ResearchUnavailableError('The research response was not JSON.'); }
  let pack: ResearchPack;
  try { pack = ResearchPackSchema.parse(value); } catch { throw new ResearchMismatchError('The research is not a valid research pack.'); }
  if ((await researchDigest(pack)) !== link.research.digest) throw new ResearchMismatchError('The research does not match its digest.');
  return assemblePeerGuide(link, pack);
}
