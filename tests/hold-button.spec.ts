import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.locator('#fixture').evaluate((root) => {
    root.innerHTML =
      '<form><t-button hold type="submit" name="action" value="archive">Archive</t-button></form><button>Next</button><output></output>';
    const output = root.querySelector('output')!;
    root.querySelector('t-button')!.addEventListener('click', () => (output.value += 'click '));
    root.querySelector('form')!.onsubmit = (event) => {
      event.preventDefault();
      output.value += new FormData(root.querySelector('form')!, event.submitter).get('action');
    };
  });
});

test('only an uninterrupted hold followed by release submits', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Archive', exact: true });
  const output = page.locator('#fixture output');
  await button.click();
  await page.mouse.down();
  await expect(button).toContainText('Keep holding');
  await expect(page.locator('t-button').getByRole('status')).toHaveText('Release to confirm');
  await page.mouse.move(0, 0);
  await button.hover();
  await page.mouse.up();
  await expect(output).toBeEmpty();
  await page.mouse.down();
  await expect(page.locator('t-button').getByRole('status')).toHaveText('Release to confirm');
  await expect(output).toBeEmpty();
  await page.mouse.up();
  await expect(output).toHaveText('click archive');
});

test('keyboard confirmation needs separate activations and cancels on Escape, blur or loading', async ({
  page,
}) => {
  const button = page.getByRole('button', { name: 'Archive' });
  const host = page.locator('#fixture t-button');
  await expect(button).toHaveAccessibleDescription(/activate twice/);
  await button.focus();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(button).toContainText('Press again');
  await button.press('Escape');
  await button.press('Space');
  await button.press('Tab');
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeFocused();
  await button.press('Space');
  await host.evaluate((el) => el.setAttribute('loading', ''));
  await expect(button).toBeDisabled();
  await host.evaluate((el) => el.removeAttribute('loading'));
  await button.press('Space');
  await expect(page.locator('#fixture output')).toBeEmpty();
  await host.evaluate((el) =>
    el.addEventListener('click', (event) => event.preventDefault(), { once: true }),
  );
  await button.press('Space');
  await expect(page.locator('#fixture output')).toHaveText('click');
});

test('touch release confirms once and a canceled touch never submits', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Uses Chromium touch input');
  const button = page.getByRole('button', { name: 'Archive' });
  await button.scrollIntoViewIfNeeded();
  const box = (await button.boundingBox())!;
  const session = await page.context().newCDPSession(page);
  for (const type of ['touchCancel', 'touchEnd'] as const) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    await expect(page.locator('t-button').getByRole('status')).toHaveText('Release to confirm');
    await expect(page.locator('#fixture output')).toBeEmpty();
    await session.send('Input.dispatchTouchEvent', { type, touchPoints: [] });
  }
  await expect(page.locator('#fixture output')).toHaveText('click archive');
});
