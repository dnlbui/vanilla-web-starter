import { test, expect } from '@playwright/test';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const click = (page, name) => button(page, name).click();
const dialog = (page, name) => page.getByRole('dialog', { name });
const back = page => page.evaluate(() => history.back());
const forward = page => page.evaluate(() => history.forward());

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.goto('/');
});

test('mount once, preserve input on resize and Back, return a value and retain picker state', async ({ page }) => {
  await click(page, 'New task');
  const title = page.getByLabel('Task name');
  await title.fill('Draw the flow');
  await page.getByText('Label Personal').click();
  const search = page.getByRole('searchbox');
  await search.fill('wo');
  await expect(page.locator('[inert] input[name=title]')).toHaveValue('Draw the flow');
  const length = await page.evaluate(() => history.length);
  await page.setViewportSize({ width: 360, height: 760 });
  await expect(search).toHaveValue('wo');
  expect(await page.evaluate(() => history.length)).toBe(length);
  await back(page);
  await expect(title).toBeEditable();
  await expect(title).toHaveValue('Draw the flow');
  await forward(page);
  await expect(search).toHaveValue('wo');
  await click(page, 'Work');
  await expect(page.getByText('Label Work')).toBeVisible();
  await click(page, 'Add task');
  await expect(page.getByRole('checkbox', { name: 'Draw the flow' })).toBeVisible();
  await forward(page);
  await page.waitForFunction(() => history.state.index === 1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await forward(page);
  await page.waitForFunction(() => history.state.index === 2);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await click(page, 'New task');
  await expect(title).toHaveValue('');
});

test('confirm once for the stack, cancel intact, discard and go Forward without resurrecting edits', async ({ page }) => {
  await page.goto('/#/profile');
  await page.getByLabel('Display name').fill('Unsaved');
  await click(page, 'Preferences');
  await page.getByLabel('List spacing').selectOption('compact');
  await click(page, 'Close');
  const prompt = dialog(page, 'Discard changes?');
  await expect(prompt.getByRole('listitem')).toHaveText(['Your profile', 'Preferences']);
  await click(page, 'Keep editing');
  await expect(page.getByLabel('List spacing')).toHaveValue('compact');
  await expect(page.locator('[name=name]')).toHaveValue('Unsaved');
  await click(page, 'Close');
  await click(page, 'Discard all');
  await expect(page).toHaveURL(/#\/$/);
  await forward(page);
  await expect(page.getByLabel('Display name')).toHaveValue('My profile');
  await forward(page);
  await expect(page.getByLabel('List spacing')).toHaveValue('normal');
});

test('cancel browser Back, then submit and invalidate old entries', async ({ page }) => {
  await page.locator('.account').click();
  await page.getByLabel('Display name').fill('Rae');
  await back(page);
  await click(page, 'Keep editing');
  await expect(page).toHaveURL(/#\/profile$/);
  await expect(page.getByLabel('Display name')).toHaveValue('Rae');
  await click(page, 'Save profile');
  await expect(page.locator('.name')).toHaveText('Rae');
  await forward(page);
  await page.waitForFunction(() => history.state.index === 1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('restore allowlisted draft after reload and keep open if storage fails', async ({ page }) => {
  await click(page, 'New task');
  await page.getByLabel('Task name').fill('<b>Plain text</b>');
  await page.evaluate(() => {
    for (const [name, type] of [['secret', 'text'], ['password', 'password']]) {
      const input = document.createElement('input');
      Object.assign(input, { name, type, value: 'hidden' });
      document.querySelector('.content form').append(input);
    }
  });
  await page.getByLabel('Notes').fill('Remember me');
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('hidden');
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain('Remember me');
  await page.reload();
  await click(page, 'New task');
  await expect(page.getByLabel('Notes')).toHaveValue('Remember me');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('Quota'); }; });
  await page.getByLabel('Notes').fill('New text');
  await click(page, 'Close');
  await expect(page.getByRole('status')).toContainText('could not be saved');
  await expect(page.getByLabel('Notes')).toHaveValue('New text');
});

test('deep links, keyboard escape, unknown routes and screen history', async ({ page }) => {
  await page.goto('/#/profile');
  await expect(dialog(page, 'Your profile')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/$/);
  await click(page, 'Completed');
  await expect(page).toHaveURL(/#\/completed$/);
  await back(page);
  await expect(page.getByRole('heading', { name: 'My tasks' })).toBeVisible();
  await page.goto('/#/missing');
  await expect(page).toHaveURL(/#\/$/);
});

test('app works at narrow widths and completed tasks persist', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await click(page, 'New task');
  await page.getByLabel('Task name').fill('Ship');
  await click(page, 'Add task');
  await page.getByRole('checkbox', { name: 'Ship' }).click();
  await click(page, 'Completed');
  await page.reload();
  await expect(page.getByRole('checkbox', { name: 'Ship' })).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('discarding a draft clears storage and Forward starts fresh', async ({ page }) => {
  await click(page, 'New task');
  await page.getByLabel('Task name').fill('Private note');
  await click(page, 'Discard draft');
  await click(page, 'Keep editing');
  await expect(page.getByLabel('Task name')).toHaveValue('Private note');
  await click(page, 'Discard draft');
  await click(page, 'Discard');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await forward(page);
  await expect(page.getByLabel('Task name')).toHaveValue('');
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test('Forward after a completed child leaves the parent closable in one step', async ({ page }) => {
  await page.locator('.account').click();
  await click(page, 'Preferences');
  await click(page, 'Save preferences');
  await expect(dialog(page, 'Preferences')).toHaveCount(0);
  await forward(page);
  await page.waitForFunction(() => history.state.index === 2);
  await click(page, 'Close');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
