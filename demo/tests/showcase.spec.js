import { test, expect } from '@playwright/test';

test('the diagram follows the production catalog and renders real templates', async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.goto('/demo/');
  const catalog = await page.evaluate(async () => (await import('../src/views.js')).catalog());
  await expect(page.locator('.node')).toHaveCount(catalog.nodes.length);
  await expect(page.locator('#lines g path')).toHaveCount(catalog.edges.length);
  for (const node of catalog.nodes) {
    const frame = page.frameLocator(`[data-id="${node.id}"] iframe`);
    await expect(frame.locator('body')).toHaveAttribute('data-ready', 'true');
    if (node.kind === 'modal') await expect(frame.getByRole('dialog', { name: node.title })).toBeVisible();
    else await expect(frame.getByRole('heading', { name: node.title })).toBeVisible();
  }
  const previous = await page.locator('output').textContent();
  await page.getByLabel('Zoom in').click();
  await expect(page.locator('output')).not.toHaveText(previous);
  await page.locator('#fit').click();
  await page.locator('[data-id=compose]').click();
  await expect(page.locator('.pane iframe')).toHaveCount(2);
  for (const pane of await page.locator('.pane iframe').all()) {
    await expect(pane.contentFrame().getByLabel('Task name')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Components' }).click();
  await page.locator('#component').selectOption('list');
  await expect(page.frameLocator('.pane iframe').first().locator('.tasks')).toHaveCount(1);
});

test('demo preserves form across viewport switch, submits and resets without touching storage', async ({ page }) => {
  await page.goto('/demo/');
  await page.getByRole('button', { name: 'Live app' }).click();
  const app = page.frameLocator('.pane iframe');
  await app.getByRole('button', { name: 'New task' }).click();
  await app.getByLabel('Task name').fill('Only in demo');
  await page.getByRole('button', { name: 'Mobile' }).click();
  await expect(app.getByLabel('Task name')).toHaveValue('Only in demo');
  await app.getByRole('button', { name: 'Add task' }).click();
  await expect(app.getByText('Only in demo')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  await page.getByText('Reset demo').click();
  await expect(app.getByText('Review the launch plan')).toBeVisible();
  await expect(app.getByText('Only in demo')).toHaveCount(0);
  await page.locator('#sample').selectOption('empty');
  await expect(app.getByText('No tasks here yet.')).toBeVisible();
});
