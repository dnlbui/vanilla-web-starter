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
  await page.getByRole('button', { name: 'Compare' }).click();
  await expect(page.locator('.pane iframe')).toHaveCount(2);
  for (const view of await page.getByLabel('View', { exact: true }).all()) await view.selectOption('compose');
  for (const pane of await page.locator('.pane iframe').all()) {
    await expect(pane.contentFrame().getByLabel('Task name')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Components' }).click();
  await page.locator('#component').selectOption('list');
  const first = page.frameLocator('.pane iframe').first();
  await expect(first.locator('[data-component-id="list"]')).toHaveCSS('outline-width', '4px');
  await page.locator('#component').selectOption('panel');
  await expect(first.locator('[role=dialog] > header')).toHaveCSS('outline-width', '4px');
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
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.locator('#sample')).toHaveValue('sample');
  await expect(app.getByText('Review the launch plan')).toBeVisible();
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

test('a modal control traces its nested dialog without opening it or editing the draft', async ({ page }) => {
  await page.goto('/demo/');
  const compose = page.frameLocator('[data-id=compose] iframe');
  await expect(compose.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(compose.locator('input[name=title]')).toHaveAttribute('inert', '');
  await compose.getByRole('button', { name: 'Label Personal' }).click();
  await expect(page.locator('#trace option:checked')).toHaveText('New task → Choose label');
  await expect(compose.getByRole('dialog')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('#trace')).toHaveValue('');
});

test('simulated states keep both Compare choices and viewport sizes', async ({ page }) => {
  await page.goto('/demo/');
  await page.getByRole('button', { name: 'Compare' }).click();
  const views = page.getByLabel('View', { exact: true });
  const sizes = page.getByLabel('Viewport', { exact: true });
  await views.first().selectOption('completed');
  await sizes.first().selectOption('mobile');
  await sizes.last().selectOption('desktop');
  const panes = page.locator('.pane iframe');
  const tasks = panes.last().contentFrame();
  const completed = panes.first().contentFrame();
  for (const [key, message] of [
    ['loading', 'Loading tasks…'],
    ['error', 'Couldn’t load tasks. Try again later.'],
    ['success', 'All tasks completed.'],
  ]) {
    await page.getByLabel('Simulate state').selectOption(key);
    await expect(tasks.getByText(message)).toBeVisible();
    for (const view of [tasks, completed]) {
      await expect(view.locator('.task-skeleton')).toBeVisible({ visible: key === 'loading' });
      await expect(view.locator('.tasks')).toHaveAttribute('aria-busy', String(key === 'loading'));
    }
    await expect(completed.getByRole('heading', { name: 'Completed' })).toBeVisible();
    await expect(panes.first()).toHaveAttribute('width', '390');
    await expect(panes.last()).toHaveAttribute('width', '1440');
  }
  await expect(completed.locator('.tasks li')).toHaveCount(6);
  await expect(tasks.locator('[data-progress]')).toHaveText('6 of 6 complete');
});

test('a project can replace all preset IDs, labels, data and the reset default in one module', async ({ page }) => {
  await page.route('**/demo/scenarios.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export const scenarios = {
      quiet: { label: 'Quiet day', initial: { name: 'Alex', density: 'compact', tasks: [] } },
      busy: { label: 'Busy day', initial: { name: 'Kim', density: 'normal', tasks: [
        { title: 'Read a book', label: 'Personal', done: false }
      ] } },
    };`,
  }));
  await page.goto('/demo/');
  const picker = page.getByLabel('Simulate state');
  await expect(picker.locator('option')).toHaveText(['Quiet day', 'Busy day']);
  const tasks = page.frameLocator('[data-id=tasks] iframe');
  await expect(tasks.locator('.name')).toHaveText('Alex');
  await picker.selectOption('busy');
  await expect(tasks.getByText('Read a book')).toBeVisible();
  await page.getByRole('button', { name: 'Live app' }).click();
  const app = page.frameLocator('.pane iframe');
  await app.getByRole('checkbox', { name: 'Read a book' }).click();
  await expect(app.locator('[data-progress]')).toHaveText('1 of 1 complete');
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(picker).toHaveValue('quiet');
  await expect(app.locator('.name')).toHaveText('Alex');
  await picker.selectOption('busy');
  await expect(app.getByRole('checkbox', { name: 'Read a book' })).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test('a component in the top dialog is outlined and loads app-relative images', async ({ page }) => {
  await page.route('**/index.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace('<div class="choices">', `
      <div data-include="badge"></div><div class="choices">`);
    await route.fulfill({ response, body: html.replace('</body>', `
      <template id="badge" data-component="Badge"><img src="./hills.svg" alt="Hills"></template></body>`) });
  });
  await page.goto('/demo/');
  await page.getByRole('button', { name: 'Components' }).click();
  await page.locator('#component').selectOption('badge');
  const first = page.frameLocator('.pane iframe').first();
  const image = first.locator('.layer:last-child [data-component-id=badge]');
  await expect(image).toHaveCSS('outline-width', '4px');
  await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(first.locator('.layer:last-child header')).not.toHaveAttribute('style', /outline/);
});

test('Flow follows replacement controls after an app redraw and keeps new fields read-only', async ({ page }) => {
  await page.goto('/demo/');
  const tasks = page.frameLocator('[data-id=tasks] iframe');
  await expect(tasks.locator('body')).toHaveAttribute('data-ready', 'true');
  await tasks.locator('[data-open=compose]').evaluate(button => {
    const replacement = button.cloneNode(true);
    replacement.textContent = 'Create another';
    button.replaceWith(replacement, document.createElement('input'));
  });
  await expect(tasks.locator('header input')).toHaveAttribute('inert', '');
  await tasks.getByRole('button', { name: 'Create another' }).click();
  await expect(page.locator('#trace option:checked')).toHaveText('My tasks → New task');
  await expect(tasks.getByRole('dialog')).toHaveCount(0);
});
