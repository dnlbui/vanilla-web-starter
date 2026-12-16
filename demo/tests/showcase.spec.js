import { test, expect } from '@playwright/test';

test('the diagram follows the production catalog and renders real templates', async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.goto('/demo/');
  const catalog = await page.evaluate(async () => (await import('../src/views.js')).catalog());
  await expect(page.locator('.node')).toHaveCount(catalog.nodes.length);
  await expect(page.locator('#lines .track')).toHaveCount(catalog.edges.length);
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

test('click a colored path to trace its direction and isolate both endpoints', async ({ page }) => {
  await page.goto('/demo/');
  for (const frame of await page.locator('.node iframe').all()) {
    await expect(frame.contentFrame().locator('body')).toHaveAttribute('data-ready', 'true');
  }
  const picker = page.getByLabel('Trace a path');
  const outgoing = page.locator('#lines [data-from="tasks"] .track');
  const colors = await outgoing.evaluateAll(paths => paths.map(path => getComputedStyle(path).stroke));
  expect(new Set(colors).size).toBe(3);

  const route = page.locator('#lines [data-from="tasks"][data-to="compose"] .track');
  const point = await route.evaluate(path => {
    const p = path.getPointAtLength(path.getTotalLength() * .72).matrixTransform(path.getScreenCTM());
    return { x: p.x, y: p.y };
  });
  await page.mouse.click(point.x, point.y);
  await expect(picker.locator('option:checked')).toHaveText('My tasks → New task');
  await expect(page.locator('.node.endpoint')).toHaveCount(2);
  await expect(page.locator('#lines .muted')).toHaveCount(6);
  await expect(route).toHaveCSS('animation-name', 'flow');
  const offset = () => route.evaluate(path => getComputedStyle(path).strokeDashoffset);
  const initial = await offset();
  await expect.poll(offset).not.toBe(initial);
  await page.mouse.click(point.x, point.y);
  await expect(picker).toHaveValue('');
  await expect(route).toHaveCSS('animation-name', 'none');

  await picker.selectOption({ label: 'New task → Choose label' });
  await page.getByRole('button', { name: 'Mobile' }).click();
  await expect(page.locator('#lines .selected title')).toHaveText('New task → Choose label');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#lines .selected .track')).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Escape');
  await expect(picker).toHaveValue('');
  await expect(page.locator('#lines .muted')).toHaveCount(0);
});

test('hover traces incoming and outgoing links, then restores the pinned path', async ({ page }) => {
  await page.goto('/demo/');
  const paths = page.locator('#lines [data-from]');
  const animated = () => paths.evaluateAll(links => links
    .filter(link => getComputedStyle(link.querySelector('.track')).animationName === 'flow')
    .map(link => link.dataset.from + ' → ' + link.dataset.to).sort());
  const profile = page.locator('.node[data-id="profile"]');
  const tasks = page.locator('.node[data-id="tasks"]');
  const labels = page.locator('.node[data-id="labels"]');
  await profile.hover();
  await expect.poll(animated).toEqual(['completed → profile', 'profile → preferences', 'tasks → profile']);
  await expect(profile).toHaveCSS('opacity', '1');
  await expect(labels).toHaveCSS('opacity', '0.2');
  await expect(page.locator('#lines [data-to="labels"]')).toHaveCSS('opacity', '0.14');
  await page.mouse.move(5, 5);
  await expect.poll(animated).toEqual([]);
  await expect(labels).toHaveCSS('opacity', '1');

  const picker = page.getByLabel('Trace a path');
  await picker.selectOption({ label: 'New task → Choose label' });
  await page.getByRole('button', { name: 'Mobile' }).click();
  await tasks.hover();
  await expect.poll(animated).toEqual(['completed → tasks', 'tasks → completed', 'tasks → compose', 'tasks → profile']);
  await expect(picker.locator('option:checked')).toHaveText('New task → Choose label');
  await page.mouse.move(5, 5);
  await expect.poll(animated).toEqual(['compose → labels']);
  await expect(labels).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await profile.hover();
  await expect.poll(animated).toEqual([]);
  await expect(page.locator('#lines [data-to="preferences"]')).toHaveCSS('opacity', '1');
  await expect(labels).toHaveCSS('opacity', '0.2');
});
