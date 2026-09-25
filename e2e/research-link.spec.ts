import { expect, test, type Page } from '@playwright/test';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../src/domain/demo';
import { createPeerLink, researchUrl } from '../src/domain/peer-link';
import { createResearchPack, researchDigest } from '../src/domain/research';
import { buildPeerGuideUrl, buildPeerLinkUrl, createPeerGuide } from '../src/domain/share';

async function demoLinks(baseURL: string) {
  const workspace = createDemoWorkspace();
  workspace.decisions = workspace.decisions.map((decision) => decision.contestId === 'mayor' ? { ...decision, confirmed: true, override: { method: 'fptp' as const, selectedOptionIds: ['jordan'] }, personalNote: 'I trust Jordan on transit.' } : { ...decision, confirmed: true });
  const guide = await createPeerGuide(DEMO_PROFILE, DEMO_ELECTION, workspace, 'Alex', { createdAt: '2026-01-01T00:00:00.000Z' });
  const pack = createResearchPack(DEMO_ELECTION, DEMO_PROFILE, workspace);
  const research = { repository: 'example/research', commit: 'c'.repeat(40), digest: await researchDigest(pack) };
  const link = await createPeerLink(guide, research, pack);
  return { pack, digest: research.digest, fileUrl: researchUrl(research), selfContained: buildPeerGuideUrl(guide, `${baseURL}/`).url, twoLayer: buildPeerLinkUrl(link, `${baseURL}/`).url };
}

// The page as a friend reads it, minus the snapshot fingerprint, which differs by design between formats.
async function friendView(page: Page, url: string) {
  await page.goto(url);
  await expect(page.getByText('I trust Jordan on transit.')).toBeVisible();
  return (await page.locator('main').innerText()).replace(/\b[0-9a-f]{12,64}\b/gu, '<digest>');
}

test('a p4 link fetches research by commit and shows the same guide as a self-contained link', async ({ page, baseURL }) => {
  const { pack, fileUrl, selfContained, twoLayer } = await demoLinks(baseURL!);
  expect(twoLayer.length).toBeLessThan(selfContained.length / 2);
  const fetched: string[] = [];
  await page.route('https://raw.githubusercontent.com/**', async (route) => {
    const url = route.request().url(); fetched.push(url);
    if (url.includes('/reviews/')) { await route.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: '404: Not Found' }); return; }
    await route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body: `${JSON.stringify(pack, null, 2)}\n` });
  });
  const expected = await friendView(page, selfContained);
  expect(fetched).toEqual([]);
  const actual = await friendView(page, twoLayer);
  expect(fetched.filter((url) => !url.includes('/reviews/'))).toEqual([fileUrl]);
  expect(actual).toBe(expected);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Not reviewed yet.' })).toContainText('Treat the claims as Alex’s own research.');
  // A self-contained link has no library review status to report.
  await page.goto(selfContained);
  await expect(page.getByText('I trust Jordan on transit.')).toBeVisible();
  await expect(page.getByText('Not reviewed yet.')).toHaveCount(0);
});

test('a p4 link whose research has a merged review record says it was reviewed', async ({ page, baseURL }) => {
  const { pack, twoLayer, digest } = await demoLinks(baseURL!);
  const record = { version: 'us-election-research.review.v1', researchDigest: digest, country: 'US', state: 'ME', coverage: 'partial-research', asOfDate: '2026-09-22', summary: 'Demo.', supersedes: [] };
  await page.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(route.request().url().includes('/example/research/HEAD/reviews/') ? record : pack) }));
  await page.goto(twoLayer);
  await expect(page.getByRole('status').filter({ hasText: 'Reviewed research.' })).toContainText('research as of 2026-09-22');
  await expect(page.getByText('Not reviewed yet.')).toHaveCount(0);
});

test('a p4 link whose research is blocked or altered explains why and changes nothing', async ({ page, baseURL }) => {
  const { pack, twoLayer } = await demoLinks(baseURL!);
  await page.route('https://raw.githubusercontent.com/**', (route) => route.abort('blockedbyclient'));
  await page.goto(twoLayer);
  await expect(page.getByRole('alert')).toContainText('couldn’t be loaded from GitHub');
  await expect(page.getByText('I trust Jordan on transit.')).toHaveCount(0);

  await page.unroute('https://raw.githubusercontent.com/**');
  const altered = { ...pack, outcomes: pack.outcomes.map((outcome, index) => index === 0 ? { ...outcome, title: `${outcome.title} (edited)` } : outcome) };
  await page.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(altered) }));
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('doesn’t match its fingerprint');
  await expect(page.getByText('I trust Jordan on transit.')).toHaveCount(0);
});
