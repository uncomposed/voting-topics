import { effectiveMark, generateDraft } from './scoring';
import type { BallotMark, Contest, ContestDraft, OptionScore, PeerGuide, Topic, TopicProfile } from './schema';

/* Plain-language reading of a peer guide for the friend who receives it: what the marks are,
   why, what would change them, and how the friend's own ratings would mark the same ballot. */

export type Ratings = Record<string, number>;

export interface Change {
  topicId: string;
  from: number;
  to: number;
  mark: BallotMark;
}

export interface Why {
  leaderId: string;
  runnerUpId: string;
  leaderLeads: string[];
  runnerUpLeads: string[];
}

export interface ContestReading {
  contest: Contest;
  draft: ContestDraft;
  authorMark: BallotMark | null;
  overridden: boolean;
  note: string;
  noteByChatbot: boolean;
  why: Why | null;
  changes: Change[];
  claims: number;
  unknowns: number;
  chatbotClaims: number;
}

export interface GuideFacts {
  priorities: Topic[];
  claims: number;
  unknowns: number;
  sources: number;
  chatbotClaims: number;
  overrides: number;
}

export function joinNames(list: string[]): string {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

function ordinal(n: number): string {
  return `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
}

function optionName(contest: Contest, id: string): string {
  return contest.options.find((option) => option.id === id)?.name ?? id;
}

export function describeMark(contest: Contest, mark: BallotMark | null): string {
  if (!mark) return 'No suggestion';
  if (mark.method === 'fptp' || mark.method === 'choose-up-to') return mark.selectedOptionIds.length ? joinNames(mark.selectedOptionIds.map((id) => optionName(contest, id))) : 'No selection';
  if (mark.method === 'rcv') return mark.rankedOptionIds.map((id, index) => `${ordinal(index + 1)} ${optionName(contest, id)}`).join(', ');
  if (mark.method === 'star') return contest.options.map((option) => `${option.name} ${mark.scores[option.id] ?? 0}`).join(', ');
  return mark.position === 'abstain' ? 'Leave blank' : mark.position === 'yes' ? 'Yes' : 'No';
}

export function markKey(mark: BallotMark | null): string {
  if (!mark) return 'none';
  if (mark.method === 'fptp' || mark.method === 'choose-up-to') return `S:${[...mark.selectedOptionIds].sort().join(',')}`;
  if (mark.method === 'rcv') return `R:${mark.rankedOptionIds.join(',')}`;
  if (mark.method === 'star') return `T:${Object.keys(mark.scores).sort().map((id) => `${id}=${mark.scores[id]}`).join(',')}`;
  return `Y:${mark.position}`;
}

/* Priorities the author rated and linked to at least one contest. Only these move the ballot. */
export function guidePriorities(guide: PeerGuide): Topic[] {
  const relevant = new Set(guide.mapping.contests.flatMap((contest) => contest.relevantTopicIds));
  return guide.profile.topics.filter((topic) => relevant.has(topic.id) && topic.stars !== null);
}

export function withRatings(profile: TopicProfile, ratings: Ratings): TopicProfile {
  return { ...profile, topics: profile.topics.map((topic) => (topic.id in ratings ? { ...topic, stars: ratings[topic.id] } : topic)) };
}

/* Re-runs the app's own scoring for one contest, so a friend's marks follow the same rules as the author's. */
export function scoreContest(guide: PeerGuide, contestId: string, profile: TopicProfile): ContestDraft {
  const election = { ...guide.election, contests: guide.election.contests.filter((contest) => contest.id === contestId) };
  const mapping = { ...guide.mapping, contests: guide.mapping.contests.filter((contest) => contest.contestId === contestId) };
  return generateDraft(profile, election, mapping, guide.draft.generatedAt).contests[0];
}

function sortedScores(scores: OptionScore[]): OptionScore[] {
  return [...scores].sort((a, b) => b.score - a.score || a.optionId.localeCompare(b.optionId));
}

/* The two options whose order decides the mark: first and second, or either side of the cutoff. */
function decidingPair(contest: Contest, scores: OptionScore[]): [OptionScore, OptionScore] | null {
  const sorted = sortedScores(scores);
  if (contest.method === 'choose-up-to' && sorted.length > contest.maxSelections) return [sorted[contest.maxSelections - 1], sorted[contest.maxSelections]];
  return sorted.length > 1 ? [sorted[0], sorted[1]] : null;
}

export function explainWhy(guide: PeerGuide, contest: Contest, draft: ContestDraft, profile: TopicProfile = guide.profile): Why | null {
  const pair = decidingPair(contest, draft.optionScores);
  const mapping = guide.mapping.contests.find((candidate) => candidate.contestId === contest.id);
  if (!pair || !mapping) return null;
  const [leader, runnerUp] = pair;
  const stars = new Map(profile.topics.map((topic) => [topic.id, topic.stars ?? 0]));
  const fit = (optionId: string, topicId: string) => {
    const cell = mapping.assessments.find((assessment) => assessment.optionId === optionId && assessment.topicId === topicId);
    return cell?.status === 'assessed' ? cell.stars : null;
  };
  const leaderLeads: string[] = [];
  const runnerUpLeads: string[] = [];
  const ordered = mapping.relevantTopicIds.filter((id) => (stars.get(id) ?? 0) > 0).sort((a, b) => (stars.get(b) ?? 0) - (stars.get(a) ?? 0));
  for (const topicId of ordered) {
    const a = fit(leader.optionId, topicId);
    const b = fit(runnerUp.optionId, topicId);
    if (a === null || b === null) continue;
    if (a > b) leaderLeads.push(topicId);
    else if (b > a) runnerUpLeads.push(topicId);
  }
  return { leaderId: leader.optionId, runnerUpId: runnerUp.optionId, leaderLeads, runnerUpLeads };
}

/* Smallest single-rating change that changes the generated mark. Tries one priority at a time. */
export function whatWouldChange(guide: PeerGuide, contest: Contest, profile: TopicProfile = guide.profile): Change[] {
  const mapping = guide.mapping.contests.find((candidate) => candidate.contestId === contest.id);
  const baseline = scoreContest(guide, contest.id, profile).translated;
  if (!mapping || !baseline) return [];
  const key = markKey(baseline);
  const found: Array<Change & { distance: number }> = [];
  for (const topicId of mapping.relevantTopicIds) {
    const current = profile.topics.find((topic) => topic.id === topicId)?.stars;
    if (current === null || current === undefined) continue;
    for (let distance = 1; distance <= 5; distance += 1) {
      const hit = [current - distance, current + distance]
        .filter((rating) => rating >= 0 && rating <= 5)
        .map((rating) => ({ rating, mark: scoreContest(guide, contest.id, withRatings(profile, { [topicId]: rating })).translated }))
        .find((trial) => trial.mark !== null && markKey(trial.mark) !== key);
      if (hit?.mark) { found.push({ topicId, from: current, to: hit.rating, mark: hit.mark, distance }); break; }
    }
  }
  if (!found.length) return [];
  const nearest = Math.min(...found.map((change) => change.distance));
  return found.filter((change) => change.distance === nearest).slice(0, 2).map(({ topicId, from, to, mark }) => ({ topicId, from, to, mark }));
}

export function readContests(guide: PeerGuide): ContestReading[] {
  return guide.election.contests.map((contest) => {
    const draft = guide.draft.contests.find((candidate) => candidate.contestId === contest.id)!;
    const decision = guide.decisions.find((candidate) => candidate.contestId === contest.id);
    const assessments = guide.mapping.contests.find((candidate) => candidate.contestId === contest.id)?.assessments ?? [];
    return {
      contest,
      draft,
      authorMark: effectiveMark(draft, decision),
      overridden: Boolean(decision?.override),
      note: decision?.personalNote ?? '',
      noteByChatbot: decision?.noteAuthorship?.kind === 'chatbot',
      why: draft.translated ? explainWhy(guide, contest, draft) : null,
      changes: draft.translated ? whatWouldChange(guide, contest) : [],
      claims: assessments.filter((assessment) => assessment.status === 'assessed').length,
      unknowns: assessments.filter((assessment) => assessment.status === 'unknown').length,
      chatbotClaims: assessments.filter((assessment) => assessment.authorship.kind === 'chatbot').length,
    };
  });
}

export function guideFacts(guide: PeerGuide): GuideFacts {
  const assessments = guide.mapping.contests.flatMap((contest) => contest.assessments);
  const cited = new Set(assessments.flatMap((assessment) => (assessment.status === 'assessed' ? assessment.sourceIds : [])));
  return {
    priorities: guidePriorities(guide),
    claims: assessments.filter((assessment) => assessment.status === 'assessed').length,
    unknowns: assessments.filter((assessment) => assessment.status === 'unknown').length,
    sources: cited.size,
    chatbotClaims: assessments.filter((assessment) => assessment.authorship.kind === 'chatbot').length,
    overrides: guide.decisions.filter((decision) => decision.override !== null).length,
  };
}

/* The friend's marks with their own ratings. A contest none of their changes touch keeps the
   author's final mark, so a human override is never reported as a difference the friend caused. */
export function friendMarks(guide: PeerGuide, ratings: Ratings): Array<BallotMark | null> {
  const profile = withRatings(guide.profile, ratings);
  const stars = new Map(guide.profile.topics.map((topic) => [topic.id, topic.stars]));
  return guide.election.contests.map((contest) => {
    const relevant = guide.mapping.contests.find((candidate) => candidate.contestId === contest.id)?.relevantTopicIds ?? [];
    const touched = relevant.some((id) => id in ratings && ratings[id] !== stars.get(id));
    if (touched) return scoreContest(guide, contest.id, profile).translated;
    const draft = guide.draft.contests.find((candidate) => candidate.contestId === contest.id)!;
    return effectiveMark(draft, guide.decisions.find((candidate) => candidate.contestId === contest.id));
  });
}

export function whyText(guide: PeerGuide, contest: Contest, why: Why | null): string {
  if (!why) return '';
  const title = (id: string) => guide.profile.topics.find((topic) => topic.id === id)?.title ?? id;
  const leader = optionName(contest, why.leaderId);
  const runnerUp = optionName(contest, why.runnerUpId);
  const parts: string[] = [];
  if (why.leaderLeads.length) parts.push(`${leader} leads on ${joinNames(why.leaderLeads.map(title))}.`);
  if (why.runnerUpLeads.length) parts.push(`${runnerUp} leads on ${joinNames(why.runnerUpLeads.map(title))}.`);
  else if (why.leaderLeads.length) parts.push(`${runnerUp} does not lead on anything weighed here.`);
  return parts.join(' ');
}

export function changeText(guide: PeerGuide, contest: Contest, change: Change): string {
  const title = guide.profile.topics.find((topic) => topic.id === change.topicId)?.title ?? change.topicId;
  const direction = change.to === 0 || change.to === 5 ? '' : change.to < change.from ? ' or lower' : ' or higher';
  return `Rating “${title}” ${change.to}${direction} instead of ${change.from} changes this to ${describeMark(contest, change.mark)}.`;
}

export function composeReply(guide: PeerGuide, readings: ContestReading[], ratings: Ratings, yours: Array<BallotMark | null> | null, questions: string[], missing: boolean): string {
  const lines = ['Hi! Thanks for the marked-up ballot.'];
  if (yours) {
    const compared = readings.map((reading, index) => ({ reading, yours: yours[index] })).filter((row) => row.reading.authorMark && row.yours);
    const differ = compared.filter((row) => markKey(row.yours) !== markKey(row.reading.authorMark));
    lines.push(`With my own ratings I’d mark ${compared.length - differ.length} of ${compared.length} the same way you did.`);
    for (const row of differ) {
      const relevant = guide.mapping.contests.find((contest) => contest.contestId === row.reading.contest.id)?.relevantTopicIds ?? [];
      const rated = relevant
        .filter((id) => id in ratings)
        .map((id) => {
          const topic = guide.profile.topics.find((candidate) => candidate.id === id);
          return `“${topic?.title ?? id}” ${ratings[id]} (you: ${topic?.stars ?? 'unrated'})`;
        });
      lines.push(`• ${row.reading.contest.title}: I’d mark ${describeMark(row.reading.contest, row.yours)}.${rated.length ? ` I rated ${joinNames(rated)}.` : ''}`);
    }
  }
  for (const question of questions) lines.push(`• Question on ${question}: `);
  if (missing) lines.push('• Something I care about that isn’t on here: ');
  return lines.join('\n');
}

export function readAloudScript(guide: PeerGuide, readings: ContestReading[], facts: GuideFacts): string {
  const parts = [
    `${guide.election.title}. A sample ballot marked up by ${guide.authorLabel}.`,
    `It weighs ${facts.priorities.length} of their priorities: ${joinNames(facts.priorities.map((topic) => topic.title))}.`,
  ];
  for (const reading of readings) {
    const { contest } = reading;
    if (!reading.authorMark) { parts.push(`${contest.title}. No suggestion, because the research isn’t finished.`); continue; }
    parts.push(`${contest.title}. ${reading.overridden ? `${guide.authorLabel} chose` : 'Suggested'}: ${describeMark(contest, reading.authorMark)}.`);
    if (reading.overridden) parts.push(`The scores alone suggested ${describeMark(contest, reading.draft.translated)}.`);
    const why = whyText(guide, contest, reading.why);
    if (why) parts.push(why);
    if (reading.draft.status === 'close-call') parts.push('It is a close call.');
    if (reading.note) parts.push(`${guide.authorLabel} notes: ${reading.note}`);
  }
  return parts.join(' ');
}
