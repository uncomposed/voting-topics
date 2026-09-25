import { beforeEach, describe, expect, it } from 'vitest';
import { webcrypto } from 'node:crypto';
import { executeTool, acceptPending, currentContext, revision, toolSchemas, useAgentState } from '../agent/workflow';
import { registerBrowserTools, type BrowserTool } from '../agent/webmcp';
import { useAppStore } from '../domain/store';
import { createResearchPack, ResearchPackSchema } from '../domain/research';
import { parsePortableArtifact } from '../domain/import';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../domain/demo';
import { newId } from '../domain/schema';

Object.defineProperty(globalThis, 'crypto', { value: webcrypto });
const write = (extra = {}) => ({ expectedRevision: revision(), requestId: newId('test'), ...extra });
const call = async (name: keyof typeof toolSchemas, args: unknown) => await executeTool(name, args) as { result: any; revision: string };
beforeEach(() => {
  useAppStore.getState().reset();
  useAgentState.setState({ enabled: true, pending: [], contribution: null, activity: [], viewedGuide: null });
});

describe('browser workflow', () => {
  it('lets a thinking partner create, populate, rate, and reorder priorities locally', async () => {
    await call('create_profile', write({ title: 'Thinking out loud' }));
    await call('edit_priorities', write({ topics: [{ id: 'housing', title: 'More affordable homes', stars: null, sources: [] }, { id: 'water', title: 'Cleaner drinking water', stars: 5, sources: [] }] }));
    expect(currentContext().profile?.topics[0].stars).toBeNull();
    const topics = currentContext().profile!.topics.slice().reverse();
    await call('edit_priorities', write({ topics }));
    expect(currentContext().profile!.topics.map((item) => item.id)).toEqual(['water', 'housing']);
  });
  it('rejects stale edits and unknown references and preserves state', async () => {
    useAppStore.getState().installDemo();
    const args = write({ topics: currentContext().profile!.topics });
    useAppStore.getState().updateProfile({ title: 'Changed while agent worked' });
    await expect(call('edit_priorities', args)).rejects.toThrow('Stale');
    await expect(call('propose_relevance', write({ contestId: 'missing', topicIds: ['missing'], reason: 'test' }))).rejects.toThrow('Unknown contest');
    expect(currentContext().profile!.title).toBe('Changed while agent worked');
  });
  it('deduplicates retries and refuses request id reuse with different arguments', async () => {
    const args = write({ title: 'One profile' });
    const first = await call('create_profile', args);
    expect(await call('create_profile', args)).toEqual(first);
    expect(useAppStore.getState().profiles).toHaveLength(1);
    await expect(call('create_profile', { ...args, title: 'Other' })).rejects.toThrow('different input');
  });
  it('requires opt-in, supports cancellation, and aborts registration cleanly', async () => {
    useAgentState.setState({ enabled: false });
    await expect(call('get_context', { section: 'summary' })).rejects.toThrow('Enable');
    useAgentState.setState({ enabled: true });
    const abort = new AbortController(); abort.abort();
    await expect(executeTool('create_profile', write({ title: 'Cancelled' }), abort.signal)).rejects.toThrow();
    expect(useAppStore.getState().profiles).toHaveLength(0);
    const registered = new Map<string, BrowserTool>();
    const controller = new AbortController();
    await registerBrowserTools({ registerTool: (tool, { signal }) => { registered.set(tool.name, tool); signal.addEventListener('abort', () => registered.delete(tool.name)); } }, controller.signal);
    expect(registered.size).toBe(Object.keys(toolSchemas).length);
    controller.abort(); expect(registered.size).toBe(0);
  });
  it('stages election changes, rejects stale acceptance, and invalidates prior research on acceptance', async () => {
    useAppStore.getState().installDemo();
    const election = { ...currentContext().election!, title: 'Researched election' };
    const first = await call('propose_election', write({ election }));
    expect(currentContext().election!.title).not.toBe(election.title);
    useAppStore.getState().updateProfile({ title: 'New context' });
    expect(() => acceptPending(first.result.proposalId)).toThrow('Inputs changed');
    const second = await call('propose_election', write({ election }));
    acceptPending(second.result.proposalId);
    expect(currentContext().election!.title).toBe(election.title);
    expect(currentContext().election!.contests.every((contest) => contest.verification.status === 'draft')).toBe(true);
    expect(currentContext().workspace!.mapping.contests).toHaveLength(0);
  });
  it('supports partial research acceptance and preserves unselected work', async () => {
    useAppStore.getState().installDemo();
    const { workspace } = currentContext();
    const map = workspace!.mapping.contests[0];
    const cells = map.assessments.map((cell) => ({ status: 'unknown' as const, contestId: cell.contestId, optionId: cell.optionId, topicId: cell.topicId, note: 'Insufficient current evidence.' }));
    const staged = await call('propose_assessments', write({ contestId: map.contestId, sources: [], assessments: cells }));
    const first = cells[0];
    acceptPending(staged.result.proposalId, new Set([`${first.optionId}\0${first.topicId}`]));
    const updated = currentContext().workspace!.mapping.contests[0].assessments;
    expect(updated.find((cell) => cell.optionId === first.optionId && cell.topicId === first.topicId)?.status).toBe('unknown');
    expect(updated.filter((cell) => cell.status === 'assessed').length).toBe(map.assessments.filter((cell) => cell.status === 'assessed').length - 1);
  });
  it('previews scores without mutations, and rejects invalid ballot overrides', async () => {
    useAppStore.getState().installDemo();
    const base = revision(); const context = currentContext();
    const result = await call('preview_priorities', { stars: { [context.profile!.topics[0].id]: 0 } });
    expect(result.result.saved).toBe(false); expect(revision()).toBe(base);
    const contest = context.election!.contests[0];
    await expect(call('edit_decision', write({ contestId: contest.id, personalNote: '', override: { method: 'fptp', selectedOptionIds: ['invented'] } }))).rejects.toThrow();
  });
  it('research context and contributions exclude personal preferences and never upload', async () => {
    useAppStore.getState().installDemo();
    useAppStore.getState().updateProfile({ ownerLabel: 'PRIVATE_PERSON' });
    const context = currentContext();
    useAppStore.getState().updateTopic(context.profile!.topics[0].id, { notes: 'PRIVATE_NOTE' });
    useAppStore.getState().setDecision(context.election!.contests[0].id, { personalNote: 'PRIVATE_BALLOT' });
    const result = await call('get_context', { section: 'research' });
    const json = JSON.stringify(result);
    expect(json).not.toContain('PRIVATE_'); expect(json).not.toContain('voterStars'); expect(result.result).not.toHaveProperty('decisions');
    const contribution = await call('prepare_contribution', {});
    expect(contribution.result.uploaded).toBe(false);
    expect(useAgentState.getState().contribution).not.toContain('PRIVATE_');
  });
});

describe('portable research', () => {
  it('round-trips independently with unrated priorities and unverified imported claims', async () => {
    const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace());
    const parsed = await parsePortableArtifact(JSON.stringify(pack));
    expect(parsed.kind).toBe('research');
    useAppStore.getState().importResearch(pack);
    const { profile, election, workspace } = currentContext();
    expect(profile!.topics.every((topic) => topic.stars === null)).toBe(true);
    expect(election!.id).not.toBe(DEMO_ELECTION.id);
    expect(workspace!.mapping.contests.every((contest) => contest.assessments.every((cell) => cell.verification.status === 'draft'))).toBe(true);
  });
  it('rejects dangling and duplicate references and excludes unselected races', () => {
    const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace(), [DEMO_ELECTION.contests[0].id]);
    expect(pack.election.contests).toHaveLength(1);
    expect(ResearchPackSchema.safeParse({ ...pack, outcomes: [...pack.outcomes, pack.outcomes[0]] }).success).toBe(false);
    expect(ResearchPackSchema.safeParse({ ...pack, decisions: [] }).success).toBe(false);
  });
});
