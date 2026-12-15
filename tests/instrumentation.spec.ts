import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { instruments } from './helpers/instrumentation';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.evaluate((items) => {
    for (const { tag, props } of items)
      document.querySelector('main')!.append(Object.assign(document.createElement(tag), props));
  }, instruments);
});

for (const tag of ['t-line-chart', 't-area-chart'] as const) {
  test(tag + ' exposes exact series values and can return to the live edge', async ({ page }) => {
    const chart = page.locator(tag);
    const slider = chart.getByRole('slider');
    await slider.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', /Inbound 18.*Outbound 8/);
    await slider.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', /Inbound 26.*Outbound 13/);
    await page.evaluate((tag) => {
      document.querySelector(tag)!.series = [{ label: 'Load', values: [1, 3, 9] }];
    }, tag);
    await expect(slider).toHaveAttribute('aria-valuetext', /Load 3/);
    await slider.press('Escape');
    await expect(slider).toHaveValue('3');
    await expect(slider).toHaveAttribute('aria-valuetext', /Load 9/);
    await page.evaluate((tag) => {
      document.querySelector(tag)!.series = [];
    }, tag);
    await expect(chart.getByText('No data')).toBeVisible();
    await expect(chart.getByRole('figure')).toBeFocused();
  });
}

test('bin edges include the final maximum and count a constant signal once per sample', async ({
  page,
}) => {
  const chart = page.locator('t-histogram');
  await page.evaluate(() =>
    Object.assign(document.querySelector('t-histogram')!, { values: [0, 1, 1, 2], bins: 2 }),
  );
  await chart.getByText('Bin counts').click();
  await expect(chart.getByRole('cell')).toHaveText(['1', '3']);
  await page.evaluate(() => {
    document.querySelector('t-histogram')!.values = [7, 7, 7];
  });
  await expect(chart.getByRole('cell')).toHaveText(['3']);
});

test('a short spike between columns remains visible in a dense signal', async ({ page }) => {
  await page.evaluate(() => {
    const samples = Array<number>(100000).fill(0);
    samples[1537] = 1;
    samples[1538] = -1;
    document.querySelector('t-waveform')!.samples = samples;
  });
  const chart = page.locator('t-waveform');
  await expect(chart.getByText('Peak 1', { exact: true })).toBeVisible();
  const height = await chart.locator('svg').evaluate(
    (svg) =>
      Math.max(
        ...Array.from(
          Array.from(svg.querySelectorAll('path')).filter(
            (path) => getComputedStyle(path).stroke === getComputedStyle(svg).color,
          ),
          (p) => p.getBoundingClientRect().height,
        ),
      ) / svg.getBoundingClientRect().height,
  );
  expect(height).toBeGreaterThan(0.9);
});

test('meters expose bounded readings and preserve per-resource units', async ({ page }) => {
  await page.evaluate(() => {
    document.querySelector('t-gauge')!.value = 115;
  });
  const gauge = page.locator('t-gauge');
  await expect(gauge.getByRole('meter')).toHaveAttribute('aria-valuetext', '100%');
  await page.evaluate(() => {
    document.querySelector('t-gauge')!.max = 0;
  });
  await expect(gauge.getByText('No data')).toBeVisible();
  await expect(
    page.locator('t-resource-monitor').getByRole('meter', { name: 'Memory' }),
  ).toHaveAttribute('aria-valuetext', '11 / 16 GB');
});

test('radar selection follows its identifier across reorder and recovers focus after removal', async ({
  page,
}) => {
  const radar = page.locator('t-radar');
  await page.evaluate(() =>
    document.addEventListener(
      't-select',
      (e) => (document.body.dataset.point = (e as CustomEvent).detail.value),
    ),
  );
  await radar.getByRole('button', { name: '2 Delta' }).press('Enter');
  await expect(page.locator('body')).toHaveAttribute('data-point', 'b');
  await expect(radar.getByRole('combobox')).toHaveValue('b');
  await page.evaluate(() => {
    const el = document.querySelector('t-radar')!;
    el.points = el.points.slice(1);
  });
  await expect(radar.getByRole('button', { name: '1 Delta', pressed: true })).toBeFocused();
  await page.evaluate(() => {
    const el = document.querySelector('t-radar')!;
    el.points = el.points.slice(1);
  });
  await expect(radar.getByRole('combobox')).toBeFocused();
  await radar.getByRole('combobox').selectOption('c');
  await expect(page.locator('body')).toHaveAttribute('data-point', 'c');
});

test('filtering searches the paused snapshot and resumes against new entries', async ({ page }) => {
  const stream = page.locator('t-event-stream');
  await stream.getByRole('button', { name: 'Pause' }).click();
  await page.evaluate(() => {
    document.querySelector('t-event-stream')!.events = [
      { id: 'z', message: 'Disk full', time: '12:08', level: 'WARN' },
    ];
  });
  await stream.getByRole('searchbox').fill('warn');
  await expect(stream.getByRole('listitem')).toHaveText([/Backup delayed/]);
  await stream.getByRole('button', { name: 'Resume' }).click();
  await expect(stream.getByRole('listitem')).toHaveText([/Disk full/]);
});

test('instruments and expanded data tables across palettes', async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== 'chromium', 'Color checks run in Chromium');
  test.setTimeout(90000);
  await page
    .locator('summary')
    .evaluateAll((items) => items.forEach((item) => (item as HTMLElement).click()));
  for (const theme of ['amber', 'phosphor', 'ice', 'lunar', 'signal', 'paper']) {
    await page.evaluate((theme) => (document.body.dataset.theme = theme), theme);
    const results = await new AxeBuilder({ page })
      .include('main')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    if (results.incomplete.length)
      await info.attach(theme, {
        body: JSON.stringify(results.incomplete),
        contentType: 'application/json',
      });
    expect.soft(results.violations, theme).toEqual([]);
  }
});
