import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await page.route('/app.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `import { start } from './src/app.js';
      start({ loadTasks: () => new Promise((resolve, reject) => {
        window.finish = resolve;
        window.fail = reject;
      }) });`,
  }));
  await page.goto('/');
});

test('fast loads skip placeholders and a saved list opens immediately', async ({ page }) => {
  await expect(page.locator('.task-skeleton')).toBeHidden();
  await page.evaluate(() => window.finish([{ title: 'Plant herbs', label: 'Ideas', done: false }]));
  await page.clock.fastForward(500);
  await expect(page.getByRole('checkbox', { name: 'Plant herbs' })).toBeVisible();
  await expect(page.locator('.task-skeleton')).toBeHidden();
  await page.getByRole('checkbox').click();
  await expect(page.getByText('1 of 1 complete')).toBeVisible();
  await page.reload();
  await page.clock.fastForward(500);
  await expect(page.getByText('1 of 1 complete')).toBeVisible();
  await expect(page.getByText('Loading tasks…')).toBeHidden();
});

test('the empty message waits for a successful empty response', async ({ page }) => {
  await page.clock.fastForward(500);
  await expect(page.locator('.task-skeleton')).toBeVisible();
  await page.evaluate(() => window.finish([]));
  await expect(page.getByText('No tasks here yet.')).toBeVisible();
  await expect(page.getByText('A fresh start')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('.task-skeleton')).toBeHidden();
});

test('a task created while waiting survives a late initial response', async ({ page }) => {
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Task name').fill('Keep my new task');
  await page.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByRole('checkbox')).toBeVisible();
  await page.evaluate(() => window.finish([]));
  await page.clock.fastForward(500);
  await expect(page.getByRole('checkbox', { name: 'Keep my new task' })).toBeVisible();
  await expect(page.getByText('Loading tasks…')).toBeHidden();
});

test('only slow loads show skeletons and they follow navigation and reduced motion', async ({ page }) => {
  await page.clock.fastForward(500);
  await expect(page.getByRole('status')).toHaveText('Loading tasks…');
  await expect(page.locator('.tasks')).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByText('No tasks here yet.')).toBeHidden();
  await expect(page.getByText('A fresh start')).toBeHidden();
  const row = page.locator('.task-skeleton li').first();
  await expect(row).toBeVisible();
  await expect(page.locator('.task-skeleton')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 660 });
  await page.getByRole('button', { name: 'Completed' }).click();
  await expect(row).toBeVisible();
  await expect(row.locator('.skeleton')).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(() => window.finish([{ title: 'Water plants', label: 'Personal', done: true }]));
  await expect(page.getByRole('checkbox', { name: 'Water plants' })).toBeChecked();
  await expect(page.locator('.tasks')).toHaveAttribute('aria-busy', 'false');
  await expect(row).toBeHidden();
  await expect(page.getByText('Loading tasks…')).toBeHidden();
});

test('a failed load clears placeholders and distinguishes failure from an empty list', async ({ page }) => {
  await page.clock.fastForward(500);
  await expect(page.locator('.task-skeleton')).toBeVisible();
  await page.evaluate(() => window.fail(new Error('offline')));
  await expect(page.getByRole('alert')).toContainText('Couldn’t load tasks');
  await expect(page.locator('.tasks')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.task-skeleton')).toBeHidden();
  await expect(page.getByText('No tasks here yet.')).toBeHidden();
});

test('a malformed response shows an error instead of rendering partial tasks', async ({ page }) => {
  await page.evaluate(() => window.finish([{ title: 'Missing fields' }]));
  await expect(page.getByRole('alert')).toContainText('Couldn’t load tasks');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
});
