import { expect, test } from '@playwright/test';

// Behaviours added after first-time reviewers got stuck. Each test is one thing a reviewer could not do.

test('own words can be added as soon as they are typed, and no office is guessed for them', async ({ page }) => {
  await page.goto('/#/local/choose');
  await page.getByText('Add something in your own words').click();
  const add = page.getByRole('button', { name: 'Add to my directions' });
  await expect(add).toBeDisabled();
  await page.getByLabel('The rest of the sentence').fill('keep the county hospital open');
  await expect(page.getByText('Your list will say: Keep the county hospital open')).toBeVisible();
  await expect(add).toBeEnabled();
  await add.click();
  await expect(page.getByRole('heading', { name: '1 chosen at local' })).toBeVisible();

  await page.goto('/#/local/stack');
  const row = page.locator('.stack-row', { hasText: 'Keep the county hospital open' });
  await expect(row).toBeVisible();
  await expect(page.getByRole('complementary')).not.toContainText('Mayor');
});

test('an office can be searched by name, and a typing slip still finds things', async ({ page }) => {
  await page.goto('/#/local/choose');
  const search = page.getByRole('searchbox');
  await search.fill('sheriff');
  const results = page.getByRole('region', { name: 'Search results' });
  await expect(results.getByRole('group', { name: 'Violent crime', exact: true })).toBeVisible();
  await search.fill('hosptial');
  await expect(results).toContainText('Nothing matches “hosptial” exactly');
  await expect(results.getByRole('group', { name: /hospital/iu }).first()).toBeVisible();
  await search.fill('2nd amendment');
  await expect(results.getByRole('group', { name: 'Kinds of firearms that are legal to own', exact: true })).toBeVisible();
});

test('a topic shows what is decided at other levels, and says where a choice went', async ({ page }) => {
  await page.goto('/#/local/choose');
  await page.locator('#topic-guns').click();
  const panel = page.locator('#panel-guns');
  await expect(panel.getByText(/more about guns are decided at state and federal/u)).toBeVisible();
  await panel.getByRole('group', { name: 'Kinds of firearms that are legal to own', exact: true }).getByRole('button', { name: /^More\b/u }).click();
  await expect(panel.getByText('Added to your state and federal lists, not local')).toBeVisible();
  await expect(page.getByRole('heading', { name: '0 chosen at local' })).toBeVisible();
  await expect(page.locator('.tally')).toContainText('On your other lists');
  // A number appears only on a topic the person opened.
  await expect(page.locator('#topic-guns .topic-count')).toHaveCount(0);
  await expect(page.locator('.topic-count')).toHaveCount(0);
});

test('the topics are one Tab stop, the skip link keeps the page, and a new screen starts at its heading', async ({ page }) => {
  await page.goto('/#/local/choose');
  await expect(page.locator('.topics > .topic[tabindex="0"]')).toHaveCount(1);
  await page.locator('#topic-housing').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#topic-homelessness')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#topic-housing')).toBeFocused();

  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/local\/choose$/u);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();

  await page.getByRole('link', { name: 'State' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: /your state/u })).toBeFocused();
});
