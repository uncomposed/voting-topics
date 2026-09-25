import { expect, test, type Page } from '@playwright/test';

test.skip(process.env.WEBMCP_NATIVE !== '1', 'Run explicitly against a native WebMCP browser.');
async function nativeCall(page: Page, name: string, input: unknown) {
  return page.evaluate(async ({ name, input }) => {
    const api = (document as any).modelContext;
    const tool = (await api.getTools()).find((tool: { name: string }) => tool.name === `vt_${name}`);
    // Chrome 153's caller API takes serialized input; Chrome 155+ accepts objects.
    const major = Number(navigator.userAgent.match(/Chrome\/(\d+)/u)?.[1]);
    const result = await api.executeTool(tool, major < 155 ? JSON.stringify(input) : input);
    return typeof result === 'string' ? JSON.parse(result) : result;
  }, { name, input });
}
test('native WebMCP discovers, executes, and unregisters the full tool surface', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => typeof (document as any).modelContext)).toBe('object');
  await page.getByText('Work with your browser agent', { exact: true }).click();
  await page.getByLabel('Allow browser agent access for this tab session').check();
  await expect(page.getByText('Browser agent connected', { exact: true })).toBeVisible();
  const names = await page.evaluate(async () => (await (document as any).modelContext.getTools()).map((tool: { name: string }) => tool.name));
  expect(names).toHaveLength(23);
  const context = await nativeCall(page, 'get_context', { section: 'summary' });
  const created = await nativeCall(page, 'create_profile', { title: 'Native agent priorities', expectedRevision: context.revision, requestId: 'native-create' });
  expect(created.result.id).toBeTruthy();
  const edited = await nativeCall(page, 'edit_priorities', { expectedRevision: created.revision, requestId: 'native-edit', topics: [{ id: 'housing', title: 'More homes affordable to local workers', stars: null, sources: [] }] });
  expect(edited.result.saved).toBe(1);
  await expect(page.getByText('More homes affordable to local workers').first()).toBeVisible();
  await page.getByLabel('Allow browser agent access for this tab session').uncheck();
  await expect.poll(async () => page.evaluate(async () => (await (document as any).modelContext.getTools()).length)).toBe(0);
});
