import { z } from 'zod';
import { ElectionTemplateSchema, MappingAssessmentSchema, SourceSchema, type ElectionTemplate, type ElectionWorkspace, type TopicProfile } from './schema';
import { digestValue } from './portable';

const OutcomeSchema = z.object({ id: z.string().min(1).max(120), title: z.string().min(1).max(200), description: z.string().max(600).optional() }).strict();
const ResearchAssessmentSchema = z.discriminatedUnion('status', [
  MappingAssessmentSchema.options[0].omit({ authorship: true, verification: true }).strict(),
  MappingAssessmentSchema.options[1].omit({ authorship: true, verification: true }).strict(),
]);
export const ResearchPackSchema = z.object({
  version: z.literal('vt.research-pack.v1'),
  election: ElectionTemplateSchema,
  outcomes: z.array(OutcomeSchema).max(100),
  sources: z.array(SourceSchema.strict()).max(200),
  contests: z.array(z.object({ contestId: z.string().min(1).max(120), relevantTopicIds: z.array(z.string()).min(1).max(20), assessments: z.array(ResearchAssessmentSchema).max(600) }).strict()).max(50),
}).strict().superRefine((pack, ctx) => {
  const outcomes = new Set(pack.outcomes.map((item) => item.id));
  const sources = new Set(pack.sources.map((item) => item.id));
  const contests = new Set<string>();
  if (outcomes.size !== pack.outcomes.length || sources.size !== pack.sources.length) ctx.addIssue({ code: 'custom', message: 'Duplicate outcome or source ids.' });
  for (const map of pack.contests) {
    const contest = pack.election.contests.find((item) => item.id === map.contestId);
    if (!contest || contests.has(map.contestId)) ctx.addIssue({ code: 'custom', message: 'Unknown or duplicate contest.' });
    contests.add(map.contestId);
    const relevant = new Set(map.relevantTopicIds);
    if (relevant.size !== map.relevantTopicIds.length || [...relevant].some((id) => !outcomes.has(id))) ctx.addIssue({ code: 'custom', message: 'Unknown or duplicate outcome.' });
    const cells = new Set<string>();
    for (const cell of map.assessments) {
      const key = `${cell.optionId}\0${cell.topicId}`;
      if (cells.has(key) || cell.contestId !== map.contestId || !contest?.options.some((option) => option.id === cell.optionId) || !relevant.has(cell.topicId)) ctx.addIssue({ code: 'custom', message: 'Invalid assessment reference.' });
      if (cell.status === 'assessed' && cell.sourceIds.some((id) => !sources.has(id))) ctx.addIssue({ code: 'custom', message: 'Missing evidence source.' });
      cells.add(key);
    }
  }
});
export type ResearchPack = z.infer<typeof ResearchPackSchema>;

// Terms shown on the submit screen. The browser sends the id with each submission, and the relay records it in the PR.
// Changing the license means changing this id, so submissions made under older terms are refused rather than relabelled.
export const CONTRIBUTION_LICENSE = { id: 'CC0-1.0', name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' } as const;
export const CONTRIBUTION_LICENSE_HEADER = 'VT-Contribution-License';

// Construct publication data explicitly. Never serialize a profile or workspace here.
export function createResearchPack(election: ElectionTemplate, profile?: TopicProfile, workspace?: ElectionWorkspace, contestIds = election.contests.map((item) => item.id)): ResearchPack {
  const selected = new Set(contestIds);
  if (!selected.size || contestIds.some((id) => !election.contests.some((contest) => contest.id === id))) throw new Error('Choose valid contests to share.');
  const contests = (workspace?.mapping.contests ?? []).filter((map) => selected.has(map.contestId)).map((map) => ({
    contestId: map.contestId, relevantTopicIds: [...map.relevantTopicIds], assessments: map.assessments.map((cell) => cell.status === 'assessed' ? {
      status: cell.status, contestId: cell.contestId, optionId: cell.optionId, topicId: cell.topicId, stars: cell.stars, confidence: cell.confidence, reason: cell.reason, sourceIds: [...cell.sourceIds],
    } : { status: cell.status, contestId: cell.contestId, optionId: cell.optionId, topicId: cell.topicId, note: cell.note }),
  }));
  const topicIds = new Set(contests.flatMap((map) => map.relevantTopicIds));
  const sourceIds = new Set(contests.flatMap((map) => map.assessments.flatMap((cell) => cell.status === 'assessed' ? cell.sourceIds : [])));
  const publicContests = election.contests.filter((contest) => selected.has(contest.id)).map((contest) => ({ ...contest, verification: { status: 'draft' as const } }));
  const electionSources = new Set(publicContests.flatMap((contest) => [...contest.sourceIds, ...contest.options.flatMap((option) => option.sourceIds)]));
  const source = (item: z.infer<typeof SourceSchema>) => ({ id: item.id, label: item.label, url: item.url, evidenceSummary: item.evidenceSummary, asOfDate: item.asOfDate });
  return ResearchPackSchema.parse({
    version: 'vt.research-pack.v1',
    election: { version: election.version, id: election.id, title: election.title, electionDate: election.electionDate, jurisdiction: election.jurisdiction, isFictional: election.isFictional, disclaimer: election.disclaimer, contests: publicContests, sources: election.sources.filter((item) => electionSources.has(item.id)).map(source), authorship: { kind: 'import' }, lineage: {}, createdAt: election.createdAt, updatedAt: election.updatedAt },
    outcomes: (profile?.topics ?? []).filter((topic) => topicIds.has(topic.id)).map((topic) => ({ id: topic.id, title: topic.title, description: topic.description })),
    sources: (workspace?.mapping.sources ?? []).filter((item) => sourceIds.has(item.id)).map(source), contests,
  });
}

export async function researchDigest(pack: ResearchPack): Promise<string> { return digestValue(ResearchPackSchema.parse(pack)); }
