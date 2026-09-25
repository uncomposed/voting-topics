import { expect, test, type Page } from '@playwright/test';
import { startDemo } from './helpers';

async function connect(page: Page) {
  await page.addInitScript(() => {
    const tools = new Map<string, { execute: (input: unknown) => Promise<unknown> }>();
    Object.defineProperty(document, 'modelContext', { configurable: true, value: {
      registerTool: (tool: { name: string; execute: (input: unknown) => Promise<unknown> }, options: { signal: AbortSignal }) => {
        tools.set(tool.name, tool); options.signal.addEventListener('abort', () => tools.delete(tool.name));
      },
    } });
    (window as any).invokeVotingTool = async (name: string, input: unknown) => tools.get(`vt_${name}`)?.execute(input);
  });
  await page.goto('/');
  await page.getByText('Work with your browser agent', { exact: true }).click();
  await page.getByLabel('Allow browser agent access for this tab session').check();
  await expect(page.getByText('Browser agent connected', { exact: true })).toBeVisible();
}
async function invoke(page: Page, name: string, input: unknown = {}) {
  return page.evaluate(async ({ name, input }) => (window as any).invokeVotingTool(name, input), { name, input });
}
async function mutate(page: Page, name: string, args: object) {
  const context = await invoke(page, 'get_context', { section: 'summary' });
  return invoke(page, name, { ...args, expectedRevision: context.revision, requestId: crypto.randomUUID() });
}

test('agent brainstorming and visual ratings share state; research stays staged', async ({ page }) => {
  await connect(page);
  await mutate(page, 'create_profile', { title: 'My conversation' });
  await mutate(page, 'edit_priorities', { topics: [{ id: 'housing', title: 'More homes affordable to local workers', stars: null, sources: [] }] });
  await expect(page.getByText('More homes affordable to local workers').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What outcomes matter to you?' })).toBeVisible();
  await mutate(page, 'create_election', {});
  const election = (await invoke(page, 'get_context', { section: 'election' })).result;
  election.title = 'Research from the conversation';
  const proposed = await mutate(page, 'propose_election', { election });
  expect(proposed.result.status).toBe('pending_review');
  expect((await invoke(page, 'get_context', { section: 'election' })).result.title).not.toBe(election.title);
  await page.getByRole('button', { name: 'Accept reviewed changes' }).click();
  expect((await invoke(page, 'get_context', { section: 'election' })).result.title).toBe(election.title);
  await page.getByLabel('Allow browser agent access for this tab session').uncheck();
  expect(await invoke(page, 'get_context', { section: 'summary' })).toBeUndefined();
});

test('public contribution sends exactly the preview and no private state; rate limits are visible', async ({ page }) => {
  await connect(page);
  await page.getByRole('button', { name: 'Open fictional demonstration' }).click();
  const profile = (await invoke(page, 'get_context', { section: 'profile' })).result;
  profile.topics[0].notes = 'PRIVATE_PROFILE_NOTE_CANARY';
  await mutate(page, 'edit_priorities', { topics: profile.topics });
  await mutate(page, 'edit_decision', { contestId: 'mayor', personalNote: 'PRIVATE_BALLOT_CANARY', override: null });
  const outgoing: string[] = []; const licenses: string[] = [];
  await page.route('**/api/research-contributions', async (route) => {
    outgoing.push(route.request().postData() ?? '');
    licenses.push(route.request().headers()['vt-contribution-license']);
    await route.fulfill({ status: 429, headers: { 'Retry-After': '120' }, contentType: 'application/json', body: '{"error":"Rate limited"}' });
  });
  await invoke(page, 'prepare_contribution', { contestIds: ['mayor'] });
  expect(outgoing).toHaveLength(0);
  const preview = await page.getByLabel('Exact public research payload').inputValue();
  expect(preview).not.toContain('PRIVATE_');
  await expect(page.getByRole('link', { name: 'CC0 1.0' })).toHaveAttribute('href', 'https://creativecommons.org/publicdomain/zero/1.0/');
  await page.getByLabel('I reviewed this payload, I have the right to share it, and I release it under CC0 1.0.').check();
  await page.getByRole('button', { name: 'Submit research for public review' }).click();
  await expect(page.getByRole('alert')).toContainText('120 seconds');
  expect(outgoing).toEqual([preview]);
  expect(licenses).toEqual(['CC0-1.0']);
});

test('existing handoff cannot accept a preview after direct inputs change', async ({ page }) => {
  await startDemo(page);
  await page.getByText('Optional chatbot discussion').click();
  await page.getByText('Work with a chatbot', { exact: false }).click();
  await page.getByRole('button', { name: 'Prepare task packet' }).click();
  const packet = await page.getByLabel('Task packet').inputValue();
  const taskId = packet.match(/Task id: (.+)/u)?.[1];
  const inputDigest = packet.match(/Input digest: ([a-f0-9]{64})/u)?.[1];
  await page.getByLabel('Paste the returned JSON or one JSON code block').fill(JSON.stringify({ version: 'vt.priority-proposal.v1', taskId, inputDigest, selections: [{ menuItemId: 'economy-work-1', stars: 5 }], customPriorities: [] }));
  await page.getByRole('button', { name: 'Validate and preview' }).click();
  await page.getByRole('button', { name: 'Next →' }).click();
  await page.getByText('The tax burden is understandable and predictable', { exact: true }).click();
  await page.getByRole('button', { name: 'Accept selected verified changes' }).click();
  await expect(page.getByRole('alert')).toContainText('Inputs changed after preview');
});
