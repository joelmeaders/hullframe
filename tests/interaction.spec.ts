import { test, expect, type Page, type Locator } from '@playwright/test';
import { interactions } from './helpers/instrumentation';
import AxeBuilder from '@axe-core/playwright';
async function mount(page: Page, ...tags: string[]) {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.evaluate(
    (items) => {
      const form = document.createElement('form');
      document.querySelector('main')!.append(form);
      for (const { tag, props } of items) {
        const host = Object.assign(document.createElement(tag), props);
        for (const name of ['t-change', 't-input', 't-confirm', 't-save', 'change']) {
          host.addEventListener(name, (event) => {
            host.dataset.result = JSON.stringify((event as CustomEvent).detail ?? name);
            if (name === 't-confirm')
              host.dataset.count = String(Number(host.dataset.count ?? 0) + 1);
          });
        }
        form.append(host);
      }
    },
    interactions.filter((i) => !tags.length || tags.includes(i.tag)),
  );
}
async function point(locator: Locator, x: number, y: number) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Missing pointer target');
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}
const data = (page: Page) =>
  page
    .locator('form')
    .evaluate((form) => Object.fromEntries(new FormData(form as HTMLFormElement)));
test('rotary pointer and native controls agree on steps and submitted values', async ({ page }) => {
  await mount(page, 't-dial', 't-knob', 't-fader', 't-stepper');
  const face = page.locator('t-dial [part=face]');
  const top = await point(face, 0.5, 0.12);
  await page.mouse.click(top.x, top.y);
  await expect(page.getByRole('slider', { name: 'Frequency' })).toHaveValue('50');
  await page.getByRole('slider', { name: 'Gain' }).press('ArrowUp');
  await page.locator('t-fader').evaluate((el) => el.setAttribute('vertical', ''));
  await page.getByRole('slider', { name: 'Volume' }).press('ArrowUp');
  await page.getByRole('button', { name: 'Increase Channels' }).click();
  expect(await data(page)).toEqual({ frequency: '50', gain: '45', volume: '71', channels: '5' });
  await page.locator('form').evaluate((f) => (f as HTMLFormElement).reset());
  expect(await data(page)).toEqual({ frequency: '62', gain: '40', volume: '70', channels: '4' });
});
test('pad commits coordinates while joystick springs back on release', async ({ page }) => {
  await mount(page, 't-joystick', 't-xy-pad');
  for (const tag of ['t-joystick', 't-xy-pad']) {
    const host = page.locator(tag),
      pad = host.locator('[part=pad]');
    await pad.scrollIntoViewIfNeeded();
    const dest = await point(pad, 0.99, 0.01),
      origin = await point(pad, 0.5, 0.5);
    await page.mouse.move(origin.x, origin.y);
    await page.mouse.down();
    await page.mouse.move(dest.x, dest.y, { steps: 4 });
    await expect(host).toHaveAttribute('data-result', JSON.stringify({ x: 100, y: 100 }));
    await page.mouse.up();
    const expected = tag === 't-joystick' ? 0 : 100;
    await expect(host).toHaveAttribute('data-result', JSON.stringify({ x: expected, y: expected }));
    await expect(host.getByRole('slider').first()).toHaveValue(String(expected));
  }
  await page.getByRole('button', { name: 'Center Focus' }).press('Enter');
  await expect(page.locator('t-xy-pad')).toHaveAttribute('data-result', '{"x":0,"y":0}');
});
test('confirmation rejects track clicks, partial drags and cancelled or repeated keys', async ({
  page,
}) => {
  await mount(page, 't-slide-confirm');
  const host = page.locator('t-slide-confirm'),
    track = host.locator('[part=track]');
  const start = await point(track, 0.012, 0.5),
    end = await point(track, 0.99, 0.5);
  await page.mouse.click(end.x, end.y);
  await drag(page, start, await point(track, 0.7, 0.5));
  const button = host.getByRole('button').first();
  await button.focus();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await button.press('Escape');
  await expect(host).not.toHaveAttribute('data-count', /.*/);
  await button.press('Space');
  await button.press('Space');
  await expect(host).toHaveAttribute('data-count', '1');
  await drag(page, start, end);
  await expect(host).toHaveAttribute('data-count', '2');
});
test('shortcut conflicts preserve the current binding and do not trap Tab', async ({ page }) => {
  await mount(page, 't-hotkey-input');
  const input = page.getByRole('textbox');
  await input.press('Alt+p');
  await expect(input).toHaveValue('Shift+M');
  await expect(page.getByRole('status')).toContainText('already in use');
  await input.press('Shift+k');
  expect(await data(page)).toEqual({ shortcut: 'Shift+K' });
  await input.press('Tab');
  await expect(page.getByRole('button', { name: 'Clear Open monitor' })).toBeFocused();
});
test('pasted PIN keeps leading zeroes, duration rejects rollover and unit reset restores both entries', async ({
  page,
}) => {
  await mount(page, 't-pin-input', 't-duration-input', 't-unit-input');
  await page.getByLabel(/Verification code/).evaluate((el) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', '01 23-45');
    // Firefox ignores clipboardData in the synthetic ClipboardEvent constructor.
    const paste = new Event('paste', { cancelable: true });
    Object.defineProperty(paste, 'clipboardData', { value: clipboardData });
    el.dispatchEvent(paste);
  });
  const duration = page.getByLabel(/Run time/);
  await duration.fill('00:60:00');
  await expect
    .poll(() => page.locator('form').evaluate((f) => (f as HTMLFormElement).checkValidity()))
    .toBe(false);
  await duration.fill('26:03:10.7');
  await expect
    .poll(() => page.evaluate(() => document.querySelector('t-duration-input')!.milliseconds))
    .toBe(93790700);
  await page.getByRole('combobox').selectOption('mi');
  expect(await data(page)).toEqual({
    code: '012345',
    duration: '26:03:10.7',
    distance: '12',
    'distance-unit': 'mi',
  });
  await page.locator('form').evaluate((f) => (f as HTMLFormElement).reset());
  await expect(page.getByRole('combobox')).toHaveValue('km');
  expect(await data(page)).toMatchObject({ code: '', 'distance-unit': 'km' });
});
test('exclusive toggles, disabled choices and inline draft cancellation preserve state', async ({
  page,
}) => {
  await mount(page, 't-toggle-button', 't-toggle-group', 't-inline-edit');
  const monitor = page.getByRole('button', { name: 'Monitor' });
  await monitor.press('Space');
  await expect(monitor).toHaveAttribute('aria-pressed', 'false');
  await page
    .locator('t-toggle-group')
    .evaluate(() => (document.querySelector('t-toggle-group')!.multiple = false));
  await page.getByRole('button', { name: 'Bravo' }).click();
  await expect(page.getByRole('button', { name: 'Alpha' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByRole('button', { name: 'Charlie' })).toBeDisabled();
  const edit = page.getByRole('button', { name: /Edit Preset/ });
  await edit.press('Enter');
  const draft = page.getByRole('textbox');
  await draft.fill('Uncommitted');
  await draft.press('Escape');
  await expect(edit).toBeFocused();
  await expect(edit).toContainText('Night shift');
  await edit.click();
  await draft.fill('Midday');
  await draft.press('Enter');
  await expect(page.locator('t-inline-edit')).toHaveAttribute('data-result', '{"value":"Midday"}');
});
test('drag and button moves report the same stable item and preserve keyboard access at the edge', async ({
  page,
}) => {
  await mount(page, 't-drag-drop');
  const grips = page.locator('[part=handle]');
  await drag(page, await point(grips.first(), 0.5, 0.5), await point(grips.last(), 0.5, 0.5));
  await expect(page.getByRole('listitem').last()).toContainText('Input');
  await expect(page.locator('t-drag-drop')).toHaveAttribute(
    'data-result',
    /"id":"in","from":0,"to":2/,
  );
  const up = page.getByRole('button', { name: 'Move Input up' });
  await up.press('Enter');
  await up.press('Enter');
  await expect(page.getByRole('button', { name: 'Move Input down' })).toBeFocused();
  await expect(page.getByRole('listitem').first()).toContainText('Input');
});
test('interaction controls keep names, status and contrast across palettes', async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== 'chromium', 'Palette checks run in Chromium');
  test.setTimeout(90000);
  await mount(page);
  await page.getByRole('button', { name: 'Reset console' }).click();
  await page.getByRole('button', { name: /Edit Preset/ }).click();
  for (const theme of ['amber', 'ice', 'paper', 'signal', 'lunar', 'phosphor']) {
    await page.evaluate((t) => (document.body.dataset.theme = t), theme);
    const { violations, incomplete } = await new AxeBuilder({ page })
      .include('main')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    if (incomplete.length)
      await info.attach(theme, {
        body: JSON.stringify(incomplete),
        contentType: 'application/json',
      });
    expect.soft(violations, theme).toEqual([]);
  }
});
