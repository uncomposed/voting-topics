import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../domain/demo';
import { composeReply, describeMark, friendMarks, guideFacts, markKey, readContests, scoreContest, whatWouldChange, whyText } from '../domain/reading';
import type { PeerGuide } from '../domain/schema';
import { createPeerGuide } from '../domain/share';
import { SharedGuide } from '../features/SharedGuide';

async function demoGuide(edit?: (workspace: ReturnType<typeof createDemoWorkspace>) => void): Promise<PeerGuide> {
  const workspace = createDemoWorkspace();
  edit?.(workspace);
  return createPeerGuide(DEMO_PROFILE, DEMO_ELECTION, workspace, 'Alex', { createdAt: '2026-01-01T00:00:00.000Z' });
}

const contest = (guide: PeerGuide, id: string) => guide.election.contests.find((candidate) => candidate.id === id)!;

describe('reading a shared guide', () => {
  it('describes every voting method in plain words', async () => {
    const guide = await demoGuide();
    const marks = Object.fromEntries(readContests(guide).map((reading) => [reading.contest.id, describeMark(reading.contest, reading.authorMark)]));
    expect(marks).toEqual({
      mayor: 'Avery Stone',
      council: 'Riley Chen and Casey Brooks',
      school: '1st Jamie Park, 2nd Quinn Bell, 3rd Taylor Okafor',
      parks: 'Morgan Reed 5, Devon Ibarra 4',
      'water-bond': 'Yes',
    });
  });

  it('re-scoring with the author’s own ratings reproduces the shared draft', async () => {
    const guide = await demoGuide();
    for (const draft of guide.draft.contests) expect(markKey(scoreContest(guide, draft.contestId, guide.profile).translated)).toBe(markKey(draft.translated));
    expect(friendMarks(guide, {}).map(markKey)).toEqual(guide.draft.contests.map((draft) => markKey(draft.translated)));
  });

  it('explains the deciding trade-off and the nearest rating that flips a mark', async () => {
    const guide = await demoGuide();
    const mayor = readContests(guide).find((reading) => reading.contest.id === 'mayor')!;
    expect(whyText(guide, mayor.contest, mayor.why)).toContain('Avery Stone leads on');
    expect(whyText(guide, mayor.contest, mayor.why)).toContain('Jordan Vale does not lead on anything weighed here.');
    const changes = whatWouldChange(guide, contest(guide, 'parks'));
    expect(changes.length).toBeGreaterThan(0);
    for (const change of changes) {
      const flipped = friendMarks(guide, { [change.topicId]: change.to });
      expect(markKey(flipped[3])).not.toBe(markKey(guide.draft.contests[3].translated));
    }
  });

  it('only reports a difference where the friend’s own ratings changed the mark', async () => {
    const guide = await demoGuide((workspace) => {
      workspace.decisions = workspace.decisions.map((decision) => decision.contestId === 'mayor' ? { ...decision, override: { method: 'fptp', selectedOptionIds: ['jordan'] } } : decision);
    });
    const yours = friendMarks(guide, { climate: 0 });
    const readings = readContests(guide);
    const differing = readings.filter((reading, index) => markKey(yours[index]) !== markKey(reading.authorMark)).map((reading) => reading.contest.id);
    expect(differing).toEqual(['parks']);
    expect(readings[0].overridden).toBe(true);
    expect(guideFacts(guide).overrides).toBe(1);
    const reply = composeReply(guide, readings, { climate: 0 }, yours, ['Mayor'], true);
    expect(reply).toContain('I’d mark 4 of 5 the same way you did.');
    expect(reply).toContain('• Parks Commissioner — STAR voting: I’d mark');
    expect(reply).toContain('• Question on Mayor: ');
    expect(reply).toContain('isn’t on here');
  });
});

describe('the friend’s view', () => {
  it('shows the ballot at a glance and re-marks it in orange with the friend’s ratings', async () => {
    const guide = await demoGuide();
    render(<SharedGuide guide={guide} onFork={() => undefined} onImportElection={() => undefined} />);
    const glance = screen.getByRole('region', { name: 'At a glance' });
    expect(within(glance).getAllByRole('listitem')).toHaveLength(5);
    expect(within(glance).queryByText(/^You:/u)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try it with your own ratings' }));
    const climate = screen.getByRole('group', { name: /Local decisions reduce long-term climate pollution/u });
    fireEvent.click(within(climate).getByRole('button', { name: '0 of 5' }));
    expect(within(glance).getByText(/^You: Morgan Reed/u)).toBeTruthy();
    expect(screen.getByRole('status')).toHaveTextContent('4 of 5');
    expect((screen.getByLabelText('Your reply') as HTMLTextAreaElement).value).toContain('Parks Commissioner');
    fireEvent.click(screen.getByRole('button', { name: 'Back to Alex’s ratings' }));
    expect(within(glance).queryByText(/^You:/u)).toBeNull();
  });
});
