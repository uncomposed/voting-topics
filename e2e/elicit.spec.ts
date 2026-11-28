import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** The button for one end. Where nearly everyone wants the same end the row is a single mark named by the whole phrase. */
const end = (page: Page, dimension: string, pole: string) =>
  page.getByRole('group', { name: dimension, exact: true }).getByRole('button', { name: new RegExp(`^${pole}\\b`, 'u') });

async function chooseLocal(page: Page, picks: Array<[topic: string, dimension: string, pole: string]>) {
  await page.goto('/#/local/choose');
  for (const [topic, dimension, pole] of picks) {
    const chip = page.getByRole('group', { name: 'Things you care about' }).locator('button.topic', { hasText: topic });
    if (await chip.getAttribute('aria-expanded') !== 'true') await chip.click();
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
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await expect(page.getByText('That was only a try and isn’t saved.')).toBeVisible();
  await page.getByRole('link', { name: 'Start with local' }).click();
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
  await expect(rows.filter({ hasText: 'Higher student achievement' })).toContainText('School board');
  await expect(rows.filter({ hasText: 'Less violent crime' })).toContainText('Sheriff');
  await expect(rows.filter({ hasText: 'Less violent crime' })).not.toContainText('School board');

  await page.getByRole('button', { name: 'Move up: Lower Rent and home prices compared with incomes' }).click();
  await expect(rows.nth(0)).toContainText('Lower rent and home prices');

  await page.reload();
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('Lower rent and home prices');
  await expect(page.locator('ol.stack > li').nth(1)).toContainText('Less violent crime');

  await page.goto('/');
  await expect(page.getByRole('link', { name: /Local.*6 ranked/u })).toBeVisible();
  await expect(page.locator('a.level-row', { hasText: /State.*6 chosen/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Federal.*Not started/u })).toBeVisible();
});

test('where nearly everyone wants the same end it is one mark, and the opposite stays one step away', async ({ page }) => {
  await page.goto('/#/local/choose');
  await page.getByRole('group', { name: 'Things you care about' }).getByRole('button', { name: 'Housing', exact: true }).click();
  const row = page.locator('li.axis', { hasText: 'rent and home prices compared with incomes' });
  await expect(row.getByRole('button', { name: 'Higher', exact: true })).toHaveCount(0);
  await row.getByRole('button', { name: 'Lower rent and home prices compared with incomes' }).click();
  await expect(page.getByRole('heading', { name: '1 chosen at local' })).toBeVisible();

  await row.getByRole('button', { name: 'Show both ends of Rent and home prices compared with incomes' }).click();
  await expect(end(page, 'Rent and home prices compared with incomes', 'Lower')).toHaveAttribute('aria-pressed', 'true');
  await end(page, 'Rent and home prices compared with incomes', 'Higher').click();
  await page.reload();
  await expect(end(page, 'Rent and home prices compared with incomes', 'Higher')).toHaveAttribute('aria-pressed', 'true');

});

test('search finds things in a person’s own words, at whatever level decides them', async ({ page }) => {
  await page.goto('/#/local/choose');
  await page.getByRole('searchbox').fill('voter ID');
  const match = page.locator('li.axis', { hasText: 'votes cast by people ineligible to vote' });
  await expect(match).toContainText('Decided at state and federal');
  await match.getByRole('button', { name: /^Fewer votes cast/u }).click();
  await expect(page.getByRole('heading', { name: '0 chosen at local' })).toBeVisible();
  await page.goto('/');
  await expect(page.locator('a.level-row', { hasText: /State.*1 chosen/u })).toBeVisible();

  await page.goto('/#/local/choose');
  await page.getByRole('searchbox').fill('bus');
  await expect(page.locator('li.axis', { hasText: 'Bus and train service' })).toBeVisible();
  await expect(page.locator('li.axis', { hasText: 'businesses' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('zzzz');
  await expect(page.getByText('Nothing matches “zzzz” at any level.')).toBeVisible();
});

test('a tapped topic opens its list right under it, in view', async ({ page }) => {
  await page.goto('/#/local/choose');
  const chip = page.locator('#topic-schools');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#panel-schools li.axis').first()).toBeInViewport();
  await expect(chip).toBeInViewport();
  await page.goto('/#/state/choose');
  await expect(page.locator('button.topic[aria-expanded="true"]')).toHaveCount(0);
});

test('a direction added later waits to be placed instead of disturbing the stack', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 3));
  await page.getByRole('link', { name: 'Sort out what matters most' }).click();
  await compare(page, PRIORITY);
  await expect(page.locator('ol.stack > li')).toHaveCount(3);

  await page.goto('/#/local/choose');
  await page.getByText('Add something in your own words').click();
  await expect(page.getByRole('button', { name: 'Add to my directions' })).toBeDisabled();
  await page.getByLabel('It starts with').selectOption('More');
  await page.getByLabel('The rest of the sentence').fill('street trees on my block');
  await expect(page.getByText('Your list will say: More street trees on my block')).toBeVisible();
  await page.getByRole('button', { name: 'Add to my directions' }).click();
  await expect(page.getByRole('heading', { name: '4 chosen at local' })).toBeVisible();
  await page.getByLabel('It starts with').selectOption('own');
  await page.getByLabel('The rest of the sentence').fill('Keep the county hospital open');
  await page.getByRole('button', { name: 'Add to my directions' }).click();
  await expect(page.locator('.tally-list')).toContainText('Keep the county hospital open');
  await expect(page.locator('.tally-list')).not.toContainText('This keep the county hospital open');
  await page.getByRole('group', { name: 'Keep the county hospital open' }).getByRole('button').click();
  await expect(page.getByRole('heading', { name: '4 chosen at local' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Things you added' })).toBeVisible();

  await page.goto('/#/local/stack');
  await expect(page.locator('ol.stack > li')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Not placed yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Put at the top: More Street trees on my block' }).click();
  await expect(page.locator('ol.stack > li')).toHaveCount(4);
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('More street trees on my block');
});

test('one direction counts at each of its levels, and each level ranks it on its own', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 3));
  await expect(page.locator('li.axis', { hasText: 'Rent and home prices compared with incomes' })).toContainText('Also counts at state');
  await page.goto('/#/local/stack');
  await page.getByRole('button', { name: 'Put at the top: Less Violent crime' }).click();
  await page.getByRole('button', { name: 'Put at the top: Lower Rent and home prices compared with incomes' }).click();

  await page.goto('/#/state/choose');
  await expect(page.getByRole('heading', { name: '3 chosen at state' })).toBeVisible();
  await page.getByRole('searchbox').fill('abortion');
  await end(page, 'Getting an abortion', 'Easier').click();
  await page.getByRole('searchbox').fill('');
  await expect(end(page, 'Rent and home prices compared with incomes', 'Lower')).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/#/state/stack');
  await page.getByRole('button', { name: 'Put at the top: Easier to get an abortion' }).click();
  await page.getByRole('button', { name: 'Put at the bottom: Lower Rent and home prices compared with incomes' }).click();
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('Easier to get an abortion');
  await expect(page.locator('ol.stack > li').nth(1)).toContainText('Lower rent and home prices');

  await page.goto('/#/local/stack');
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('Lower rent and home prices');
  await expect(page.locator('ol.stack > li')).toHaveCount(2);
  await expect(page.getByText('Easier to get an abortion')).toHaveCount(0);

  await page.getByRole('button', { name: 'Remove: Lower rent and home prices' }).click();
  await expect(page.locator('ol.stack > li')).toHaveCount(1);
  await expect(page.getByRole('status').filter({ hasText: 'here and at state' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('ol.stack > li').nth(0)).toContainText('Lower rent and home prices');
});

test('a person says which of their choices go together by ticking them, and the group follows the choice', async ({ page }) => {
  await chooseLocal(page, LOCAL.slice(0, 3));
  const row = (name: string) => page.locator('li.axis', { has: page.locator('h3', { hasText: name }) });
  const homes = row('Homes built each year');
  const rent = row('Rent and home prices compared with incomes');

  // Opening it shows the person's other choices, not an empty name box.
  await page.getByRole('button', { name: 'Say what this goes with, for Homes built each year' }).click();
  const others = homes.getByRole('group', { name: 'Which of your other choices does this go with?' });
  await expect(others.getByRole('checkbox')).toHaveCount(2);
  await expect(homes.getByLabel('Name this group (optional)')).toHaveCount(0);
  await others.getByRole('checkbox', { name: 'Lower rent and home prices compared with incomes' }).check();

  // Both rows now say what they go with, before any name is given.
  await expect(homes.locator('.syn-with')).toHaveText('Goes with: Lower rent and home prices compared with incomes');
  await expect(rent.locator('.syn-with')).toHaveText('Goes with: More homes built each year');

  // Naming is optional and comes afterwards.
  await homes.getByLabel('Name this group (optional)').fill('Room for everyone');
  await homes.getByRole('button', { name: 'Done' }).click();
  await expect(rent.locator('.tag-synergy')).toHaveText('Room for everyone');

  // Unticking the only other member removes the group; ticking again brings it back.
  await rent.locator('.syn-toggle').click();
  await rent.getByRole('checkbox', { name: 'More homes built each year' }).uncheck();
  await expect(homes.locator('.syn-with')).toHaveCount(0);
  await rent.getByRole('checkbox', { name: 'More homes built each year' }).check();
  await rent.getByLabel('Name this group (optional)').fill('Room for everyone');
  await rent.getByRole('button', { name: 'Done' }).click();

  await page.goto('/#/local/stack');
  await page.getByRole('button', { name: 'Put at the top: More Homes built each year' }).click();
  const top = page.locator('ol.stack > li').first();
  await expect(top.locator('.syn-with')).toHaveText('Goes with: Lower rent and home prices compared with incomes');
  await expect(top.locator('.tag-synergy')).toHaveText('Room for everyone');

  await page.goto('/#/everything');
  const members = page.getByRole('group', { name: 'Directions in Room for everyone' });
  await expect(members.getByRole('button', { name: /homes built each year/u })).toHaveAttribute('aria-pressed', 'true');
  await expect(members.getByRole('button', { name: /rent and home prices/u })).toHaveAttribute('aria-pressed', 'true');
  await expect(members.getByRole('button', { name: /violent crime/u })).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('New group').fill('Safer streets');
  await page.getByRole('button', { name: 'Add group' }).click();
  await expect(page.getByRole('group', { name: 'Directions in Safer streets' })).toBeVisible();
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
  await page.getByRole('button', { name: /^Put at the top/u }).first().click();
  await page.getByRole('button', { name: /^Say what this goes with, for/u }).first().click();
  await check('stack');
  await page.goto('/#/everything');
  await page.getByLabel('New group').fill('Together');
  await page.getByRole('button', { name: 'Add group' }).click();
  await check('everything');
});
