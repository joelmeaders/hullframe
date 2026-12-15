import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { terminals } from './helpers/instrumentation';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
});

async function mount(page: Page, ...tags: string[]) {
  await page.evaluate(
    (items) => {
      for (const { tag, props } of items)
        document.querySelector('main')!.append(Object.assign(document.createElement(tag), props));
    },
    terminals.filter((item) => !tags.length || tags.includes(item.tag)),
  );
}

test('command completion, quoted arguments and history preserve the draft and never execute markup', async ({
  page,
}) => {
  await mount(page, 't-terminal');
  await page.evaluate(() => {
    const terminal = document.querySelector('t-terminal')!;
    terminal.limit = 3;
    document.addEventListener('t-command', (e) => {
      const detail = (e as CustomEvent).detail;
      document.body.dataset.command = JSON.stringify(detail);
      terminal.write('<b>response</b>');
    });
  });
  const input = page.getByRole('textbox', { name: 'Command' });
  await input.fill('ins');
  await input.press('ArrowRight');
  await expect(input).toHaveValue('inspect node');
  const value = 'inspect "north gate" \'\'';
  await input.fill(value);
  await input.press('Enter');
  await expect(page.locator('body')).toHaveAttribute(
    'data-command',
    JSON.stringify({ value, command: 'inspect', args: ['north gate', ''] }),
  );
  const log = page.getByRole('log');
  await expect(log).toContainText('relay > ' + value);
  await expect(log).toContainText('<b>response</b>');
  await expect(log).not.toContainText('Relay console ready.');
  await input.fill('draft');
  await input.press('ArrowUp');
  await expect(input).toHaveValue(value);
  await input.press('ArrowDown');
  await expect(input).toHaveValue('draft');
  await page.evaluate(() => document.querySelector('t-terminal')!.clear());
  await input.press('ArrowUp');
  await expect(input).toHaveValue(value);
  await expect(log).not.toContainText('response');
});

test('pause retains a snapshot through severity and text filters, then follow catches up', async ({
  page,
}) => {
  await mount(page, 't-log-viewer');
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.evaluate(() => {
    const el = document.querySelector('t-log-viewer')!;
    el.entries = Array.from({ length: 155 }, (_, i) => ({
      id: String(i),
      time: '12:41',
      level: 'WARN',
      message: 'Latency ' + i,
    }));
  });
  await page.getByRole('combobox').selectOption('WARN');
  await page.getByRole('searchbox').fill('LATENCY');
  await expect(page.getByRole('listitem')).toHaveText([/High latency/]);
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('listitem').last()).toHaveText(/Latency 154/);
  await expect(page.getByRole('listitem').last()).toBeInViewport();
  await page.getByRole('button', { name: 'Older entries' }).click();
  await expect(page.getByRole('listitem').first()).toHaveText(/Latency 0\s*$/);
  await expect(page.getByRole('checkbox')).not.toBeChecked();
});

test('JSON search reaches a collapsed key and copies an escaped path, code copies verbatim', async ({
  page,
}) => {
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copy = text;
        },
      },
    }),
  );
  await mount(page, 't-json-viewer', 't-code-block');
  const code = 'const ok = "<script>";\n  return ok;';
  await page.evaluate((code) => {
    document.querySelector('t-json-viewer')!.data = { list: [{ 'file.name': 7 }] };
    document.querySelector('t-code-block')!.code = code;
  }, code);
  const path = '$.list[0]["file.name"]';
  const key = page.getByRole('button', { name: 'Select ' + path, exact: true });
  await expect(key).toHaveCount(0);
  await page.getByRole('searchbox').fill('file.name');
  await key.click();
  await page.getByRole('button', { name: 'Copy path' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copy', path);
  await page.getByRole('button', { name: 'Copy code' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copy', code);
});

test('diff navigation wraps at change boundaries and an unchanged file has no targets', async ({
  page,
}) => {
  await mount(page, 't-diff-viewer');
  const status = page.getByRole('status');
  await expect(status).toHaveText('Change 1 of 2');
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(status).toHaveText('Change 2 of 2');
  await page.getByRole('button', { name: 'Side by side' }).click();
  await expect(page.getByRole('region')).toContainText('retry = true');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(status).toHaveText('Change 1 of 2');
  await page.evaluate(() => {
    const el = document.querySelector('t-diff-viewer')!;
    el.modified = el.original;
  });
  await expect(status).toHaveText('No changes');
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('hex paging keeps the offset and ASCII aligned for a short final row', async ({ page }) => {
  await mount(page, 't-hex-viewer');
  await page.evaluate(() => {
    document.querySelector('t-hex-viewer')!.bytes = new Uint8Array([
      ...Array(128).fill(0),
      65,
      0,
      126,
      255,
    ]);
  });
  await page.getByRole('button', { name: 'Next' }).click();
  const data = page.getByRole('region');
  await expect(data).toContainText('00000080');
  await expect(data).toContainText('41 00 7E FF');
  await expect(data).toContainText('A.~.');
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(data).not.toContainText('A.~.');
});

test('reduced motion reveals complete text and local animation opt-out skips startup', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    document.addEventListener('t-complete', () => (document.body.dataset.complete = 'yes'), {
      once: true,
    });
  });
  await mount(page, 't-typewriter');
  await expect(page.locator('body')).toHaveAttribute('data-complete', 'yes');
  await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('main').evaluate((el) => el.setAttribute('data-motion', 'off'));
  await mount(page, 't-boot-sequence');
  await expect(page.getByRole('listitem')).toHaveCount(4);
  await expect(page.getByRole('progressbar')).toHaveJSProperty('value', 4);
});

test('skipping a paused startup completes exactly once, retains focus and supports replay', async ({
  page,
}) => {
  await page.evaluate(() => {
    const el = document.createElement('t-boot-sequence');
    el.messages = ['Load', 'Ready'];
    el.interval = 30000;
    let count = 0;
    el.addEventListener('t-complete', () => (document.body.dataset.completions = String(++count)));
    document.querySelector('main')!.append(el);
  });
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Skip' }).press('Enter');
  const replay = page.getByRole('button', { name: 'Replay' });
  await expect(replay).toBeFocused();
  await expect(page.locator('body')).toHaveAttribute('data-completions', '1');
  await replay.click();
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-completions', '2');
});

test('terminal tools meet automated accessibility checks in each palette', async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== 'chromium', 'Palette scan runs in Chromium');
  test.setTimeout(90000);
  await mount(page);
  await page.locator('t-command-input').last().getByRole('textbox').fill('ins');
  for (const theme of ['amber', 'phosphor', 'ice', 'lunar', 'signal', 'paper']) {
    await page.evaluate((theme) => (document.body.dataset.theme = theme), theme);
    const result = await new AxeBuilder({ page })
      .include('main')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    if (result.incomplete.length)
      await info.attach(theme, {
        body: JSON.stringify(result.incomplete),
        contentType: 'application/json',
      });
    expect.soft(result.violations, theme).toEqual([]);
  }
});
test('live JSON updates preserve the selected branch and recover focus if the key disappears', async ({
  page,
}) => {
  await mount(page, 't-json-viewer');
  await page.getByRole('button', { name: 'Toggle $.link', exact: true }).click();
  const field = page.getByRole('button', { name: 'Select $.link.latency', exact: true });
  await field.press('Enter');
  await page.evaluate(() => {
    document.querySelector('t-json-viewer')!.data = { link: { latency: 93 } };
  });
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => {
    document.querySelector('t-json-viewer')!.data = { link: { state: 'ready' } };
  });
  await expect(page.getByRole('region', { name: 'JSON data' })).toBeFocused();
  await expect(page.getByText('Selected $', { exact: true })).toBeVisible();
});
