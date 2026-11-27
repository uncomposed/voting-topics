import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const end = (page: Page, dimension: string, pole: string) =>
  page.getByRole('group', { name: dimension, exact: true }).getByRole('button', { name: pole, exact: true });

async function chooseLocal(page: Page, picks: Array<[topic: string, dimension: string, pole: string]>) {
  await page.goto('/#/local/choose');
  for (const [topic, dimension, pole] of picks) {
    const chip = page.getByRole('group', { name: 'Things you care about' }).getByRole('button', { name: topic, exact: true });
    if (await chip.getAttribute('aria-pressed') !== 'true') await chip.click();
    const button = end(page, dimension, pole);
    if (await button.getAttribute('aria-pressed') !== 'true') await button.click();
  }
}

/** Answer every set by always preferring whichever direction comes first in `priority`. */
async function compare(page: Page, priority: string[]) {
  const place = (text: string) => { const index = priority.findIndex((item) => text.includes(item)); return index === -1 ? priority.length : index; };
  await page.getByRole('button', { name: 'Start comparing' }).click();
  for (let screen = 0; screen < 40; screen += 1) {
    const rows = page.locator('.ballot tbody tr');
    if (await rows.count() === 0) break;
    const texts = await rows.locator('.col-text').allInnerTexts();
    const sorted = [...texts].sort((a, b) => place(a) - place(b));
    await rows.nth(texts.indexOf(sorted[0])).getByRole('button', { name: /^Matters most/u }).click();
    if (texts.length > 2) await rows.nth(texts.indexOf(sorted[sorted.length - 1])).getByRole('button', { name: /^Matters least/u }).click();
    await expect(async () => {
      const now = await page.locator('.ballot tbody tr .col-text').allInnerTexts();
      expect(now.join('|')).not.toBe(texts.join('|'));
    }).toPass();
  }
}

const LOCAL: Array<[string, string, string]> = [
  ['Housing', 'Rent and home prices compared with incomes', 'Lower'],
  ['Housing', 'Homes built each year', 'More'],
  ['Crime and safety', 'Violent crime', 'Less'],
  ['Schools', 'Student achievement in reading and math', 'Higher'],
  ['Getting around', 'Bus and train service', 'More'],
  ['Getting around', 'Time spent in traffic', 'Less'],
];
const PRIORITY = ['violent crime', 'rent and home prices', 'student achievement', 'homes built', 'bus and train', 'time spent in traffic'];

test('a person can go from nothing to a ranked local stack and keep it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Which way should things move?' })).toBeVisible();
  await page.getByRole('button', { name: 'Lower', exact: true }).click();
  await page.getByRole('link', { name: 'Keep going with local' }).click();
  await expect(page.getByRole('heading', { name: /What do you care about in your city/u })).toBeVisible();

  await chooseLocal(page, LOCAL);
  await expect(page.getByRole('heading', { name: '6 chosen at local' })).toBeVisible();
  await page.getByRole('link', { name: 'Sort out what matters most' }).click();
  await compare(page, PRIORITY);

  await expect(page.getByRole('heading', { name: /What you want to see move in your city/u })).toBeVisible();
  const rows = page.locator('ol.stack > li');
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(0)).toContainText('Less violent crime');
  await expect(rows.nth(1)).toContainText('Lower rent and home prices compared with incomes');
  await expect(page.getByText('School board')).toBeVisible();

  await page.getByRole('button', { name: 'Move up: Lower Rent and home prices compared with incomes' }).click();
  await expect(rows.nth(0)).toContainText('Lower rent and home prices');

  await page.reload();
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('Lower rent and home prices');
  await expect(page.locator('ol.stack > li').nth(1)).toContainText('Less violent crime');

  await page.goto('/');
  await expect(page.getByRole('link', { name: /Local.*6 ranked/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /State.*Not started/u })).toBeVisible();
});

test('a direction added later waits to be placed instead of disturbing the stack', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 3));
  await page.getByRole('link', { name: 'Sort out what matters most' }).click();
  await compare(page, PRIORITY);
  await expect(page.locator('ol.stack > li')).toHaveCount(3);

  await page.goto('/#/local/choose');
  await page.getByRole('button', { name: 'Add something that isn’t listed' }).or(page.getByText('Add something that isn’t listed')).first().click();
  await page.getByLabel('What could move?').fill('Street trees on my block');
  await page.getByLabel('One end').fill('Fewer');
  await page.getByRole('button', { name: 'Add to my directions' }).click();
  await expect(page.getByRole('heading', { name: '4 chosen at local' })).toBeVisible();

  await page.goto('/#/local/stack');
  await expect(page.locator('ol.stack > li')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Not placed yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Put at the top: More Street trees on my block' }).click();
  await expect(page.locator('ol.stack > li')).toHaveCount(4);
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('More street trees on my block');
});

test('levels are separate, and a shared dimension reminds you what you chose elsewhere', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 1));
  await page.goto('/#/state/choose');
  await expect(page.getByRole('heading', { name: '0 chosen at state' })).toBeVisible();
  const housing = page.locator('li.axis', { hasText: 'Rent and home prices compared with incomes' });
  await expect(housing).toContainText('You chose Lower at local');
  await expect(end(page, 'Rent and home prices compared with incomes', 'Lower')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('searchbox').fill('abortion');
  await end(page, 'Access to abortion', 'Wider').click();
  await expect(page.getByRole('heading', { name: '1 chosen at state' })).toBeVisible();
  await page.getByRole('link', { name: 'See my stack' }).click();
  await expect(page.getByText('Wider access to abortion')).toBeVisible();
});

test('directions can be grouped, and the group shows on the stack', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 2));
  await page.goto('/#/everything');
  await page.getByLabel('New group').fill('Room for everyone');
  await page.getByRole('button', { name: 'Add group' }).click();
  const members = page.getByRole('group', { name: 'Directions in Room for everyone' });
  await members.getByRole('button', { name: /homes built each year/u }).click();
  await members.getByRole('button', { name: /rent and home prices/u }).click();
  await page.goto('/#/local/stack');
  await expect(page.locator('.stack-loose > li', { hasText: 'More homes built each year' })).toBeVisible();
  await page.getByRole('button', { name: 'Put at the top: More Homes built each year' }).click();
  await expect(page.locator('ol.stack > li').first().locator('.tag-synergy')).toHaveText('Room for everyone');
});

test('dragging a row reorders the stack', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'The drag handle is a desktop control; small screens use the arrows.');
  await chooseLocal(page, LOCAL.slice(0, 4));
  await page.getByRole('link', { name: 'Sort out what matters most' }).click();
  await compare(page, PRIORITY);
  const rows = page.locator('ol.stack > li');
  await expect(rows.nth(0)).toContainText('Less violent crime');
  const grip = page.getByRole('button', { name: 'Drag to reorder: Less Violent crime' });
  const from = (await grip.boundingBox())!;
  const last = (await rows.nth(3).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, last.y + last.height - 4, { steps: 12 });
  await page.mouse.up();
  await expect(rows.nth(3)).toContainText('Less violent crime');
  await expect(rows.nth(0)).toContainText('Lower rent and home prices');
});

test('every screen passes accessibility checks and fits the viewport', async ({ page }) => {
  const check = async (label: string) => {
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical');
    expect(serious.map((violation) => `${label}: ${violation.id} ${violation.nodes[0]?.target}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${label} scrolls sideways`).toBeLessThanOrEqual(0);
  };
  await page.goto('/');
  await check('home');
  await chooseLocal(page, LOCAL);
  await check('choose');
  await page.getByRole('link', { name: 'Sort out what matters most' }).click();
  await check('compare intro');
  await page.getByRole('button', { name: 'Start comparing' }).click();
  await page.getByRole('button', { name: /^Matters most/u }).first().click();
  await check('compare');
  await page.goto('/#/local/stack');
  await check('stack');
  await page.goto('/#/everything');
  await page.getByLabel('New group').fill('Together');
  await page.getByRole('button', { name: 'Add group' }).click();
  await check('everything');
});
