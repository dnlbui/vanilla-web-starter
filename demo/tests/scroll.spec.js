import { test, expect } from '@playwright/test';

for (const [device, width, height] of [['Desktop', 1440, 900], ['Mobile', 390, 844]]) {
  test(`${device} Flow previews scroll independently and trace only the selected control`, async ({ page }) => {
    await page.goto('/demo/');
    await page.getByRole('button', { name: device, exact: true }).click();
    await page.locator('#sample').selectOption('long');
    const preview = page.locator('.node[data-id="tasks"] iframe');
    const view = preview.contentFrame();
    await expect(view.locator('body')).toHaveAttribute('data-ready', 'true');
    await expect(preview).toHaveAttribute('width', String(width));
    await expect(preview).toHaveAttribute('height', String(height));

    const trace = page.getByLabel('Trace a path');
    const zoom = await page.locator('output').textContent();
    const box = await preview.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await expect(page.locator('#lines .selected')).toHaveCount(0);
    await page.mouse.click(x, y);
    await expect(page.getByRole('button', { name: 'Flow', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(trace).toHaveValue('');

    const button = view.getByRole('button', { name: 'New task' });
    const route = page.locator('#lines [data-from="tasks"][data-to="compose"]');
    const dot = route.locator('circle');
    await button.click();
    await expect(trace.locator('option:checked')).toHaveText('My tasks → New task');
    await expect(view.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#lines .selected')).toHaveCount(1);

    // A line can overlap the page. Scrolling on its origin still belongs to the preview.
    const start = await dot.boundingBox();
    const scrollTop = () => preview.evaluate(frame => frame.contentWindow.scrollY);
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.wheel(0, 300);
    await expect.poll(scrollTop).toBeGreaterThan(150);
    await expect(button).not.toBeInViewport();
    await expect.poll(async () => {
      const pinned = await dot.boundingBox();
      return Math.abs(pinned.y + pinned.height / 2 - box.y);
    }).toBeLessThan(box.height * .05);

    const beforeDrag = await scrollTop();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - box.height / 5, { steps: 8 });
    await page.mouse.up();
    await expect.poll(scrollTop).toBeGreaterThan(beforeDrag);
    await expect(page.locator('output')).toHaveText(zoom);
    await expect(route).toHaveClass(/selected/);
    const other = page.locator('.node[data-id="completed"] iframe');
    expect(await other.evaluate(frame => frame.contentWindow.scrollY)).toBe(0);

    // The same line returns to the button when it comes back into view.
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, -5000);
    await expect.poll(scrollTop).toBe(0);
    const control = await button.boundingBox();
    await expect.poll(async () => {
      const point = await dot.boundingBox();
      return Math.hypot(point.x + point.width / 2 - control.x - control.width,
        point.y + point.height / 2 - control.y - control.height / 2);
    }).toBeLessThan(2);
    await button.click();
    await expect(trace).toHaveValue('');

    const canvas = await page.locator('#viewport').boundingBox();
    await page.mouse.move(canvas.x + 8, canvas.y + 8);
    await page.mouse.wheel(0, -200);
    await expect(page.locator('output')).not.toHaveText(zoom);
  });
}

test('a long dialog scrolls independently and pins its nested path at either edge', async ({ page }) => {
  await page.route('**/styles.css', async route => {
    const response = await route.fetch();
    const spacing = '[data-open="labels"] { margin-block: 1000px }';
    await route.fulfill({ response, body: (await response.text()) + '\n' + spacing });
  });
  await page.goto('/demo/');
  const preview = page.locator('[data-id=compose] iframe');
  const view = preview.contentFrame();
  const dialog = view.getByRole('dialog');
  const control = view.locator('[data-open=labels]');
  await expect(view.locator('body')).toHaveAttribute('data-ready', 'true');
  const bounds = await dialog.boundingBox();
  const dot = page.locator('#lines [data-from=compose][data-to=labels] circle');
  const originY = async () => {
    const box = await dot.boundingBox();
    return box.y + box.height / 2;
  };
  await expect.poll(originY).toBeGreaterThan(bounds.y + bounds.height * .95);
  await control.scrollIntoViewIfNeeded();
  const button = await control.boundingBox();
  await expect.poll(async () => Math.abs(await originY() - button.y - button.height / 2)).toBeLessThan(2);

  // Start a drag on the connector where it crosses the preview.
  const frame = await preview.boundingBox();
  const x = (button.x + button.width + frame.x + frame.width) / 2;
  const y = await originY();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - frame.height * .75, { steps: 10 });
  await page.mouse.up();
  await expect.poll(originY).toBeLessThan(bounds.y + bounds.height * .05);
  expect((await preview.boundingBox()).y).toBe(frame.y);
  await expect(page.locator('#trace')).toHaveValue('');
});
