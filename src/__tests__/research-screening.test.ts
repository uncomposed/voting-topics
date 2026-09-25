import { describe, expect, it } from 'vitest';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../domain/demo';
import { createResearchPack, type ResearchPack } from '../domain/research';
import { screenResearch } from '../domain/research-screening';

function pack(): ResearchPack { return createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace()); }
function withReason(reason: string): ResearchPack {
  const value = pack();
  const cell = value.contests[0].assessments.find((item) => item.status === 'assessed');
  if (cell?.status === 'assessed') cell.reason = reason;
  return value;
}
const rules = (value: ResearchPack) => screenResearch(value).map((problem) => problem.rule);

describe('research screening before publication', () => {
  it('passes the demo research', () => { expect(screenResearch(pack())).toEqual([]); });

  it.each([
    ['Details at https://bit.ly/3abcXYZ for voters.', 'shortened-link'],
    ['See tinyurl.com/avery-plan for the plan.', 'shortened-link'],
    ['Records at http://203.0.113.9/records show this.', 'ip-link'],
    ['Log in at https://admin:hunter2@example.org/files first.', 'link-login'],
    ['Supporters can vote by text message to 555-0100 this year.', 'voting-method'],
    ['Skip the line and text your vote to the campaign.', 'voting-method'],
    ['Voting via social media is allowed for this race.', 'voting-method'],
    ['The election has been postponed until December.', 'election-postponed'],
    ['Her SSN 123-45-6789 appears in the filing.', 'id-number'],
    ['Donations went to card 4111 1111 1111 1111 last year.', 'card-number'],
  ])('blocks %s', (reason, rule) => { expect(rules(withReason(reason))).toContain(rule); });

  it.each([
    'Voters can vote by mail or in person; see the county clerk.',
    'Call the campaign office at 207-555-0142 or email press@avery.example.',
    'The candidate forum was postponed after a storm.',
    'Coverage from 2024-11-05 shows the plan passed 5-2.',
    'Source archived at http://example.org/older-page with no HTTPS copy.',
    'Article https://news.example/story/4111111111111111 describes the vote.',
    'Accessible voting by phone is available for voters with disabilities in some states.',
  ])('allows %s', (reason) => { expect(screenResearch(withReason(reason))).toEqual([]); });

  it('checks source addresses and names the location without repeating the text', () => {
    const value = pack();
    value.sources[0] = { ...value.sources[0], url: 'https://t.co/abc123' };
    const [problem] = screenResearch(value);
    expect(problem).toMatchObject({ rule: 'shortened-link', where: `The source “${value.sources[0].label}”` });
    const ssn = screenResearch(withReason('Her SSN 123-45-6789 appears in the filing.'));
    expect(ssn[0].message).not.toContain('123-45-6789');
    expect(ssn[0].where).toMatch(/^The claim for .+ on “.+” \(.+\), reason$/u);
  });
});
