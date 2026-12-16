import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { productivity } from './helpers/instrumentation';
async function mount(page: Page, ...names: string[]) {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.evaluate(
    (items) => {
      for (const { tag, props } of items) {
        const el = Object.assign(document.createElement(tag), props);
        for (const type of [
          't-edit',
          't-change',
          't-query',
          't-finish',
          't-files',
          't-select',
          't-apply',
        ])
          el.addEventListener(
            type,
            (e) => (el.dataset.result = JSON.stringify((e as CustomEvent).detail)),
          );
        document.querySelector('main')!.append(el);
      }
    },
    productivity.filter(({ tag }) => !names.length || names.includes(tag)),
  );
}
test('sorting preserves row IDs and numeric edits while pinning and grouping', async ({ page }) => {
  await mount(page, 't-data-grid');
  await page.getByRole('button', { name: 'Hours' }).click();
  await expect(page.getByRole('row').nth(1)).toContainText('Research');
  await page.getByLabel('Pin column').selectOption('hours');
  await page.getByLabel('Group by').selectOption('team');
  const input = page.getByLabel('Hours B2');
  await input.fill('17');
  await input.press('Tab');
  await expect(page.locator('t-data-grid')).toHaveAttribute(
    'data-result',
    JSON.stringify({ id: 'B2', key: 'hours', value: 17 }),
  );
  await expect(input).toHaveValue('17');
  await page.getByRole('slider', { name: 'Width of Hours' }).press('ArrowRight');
  await expect(page.getByRole('slider', { name: 'Width of Hours' })).toHaveValue('184');
});
test('jump and keyboard navigation expose full values from a bounded list', async ({ page }) => {
  await mount(page, 't-virtual-list');
  await page
    .locator('t-virtual-list')
    .evaluate(
      (el) =>
        ((el as import('../src/components/virtual-list').TVirtualList).items = Array.from(
          { length: 50000 },
          (_, i) => 'Record ' + (i + 1),
        )),
    );
  const list = page.getByRole('listbox');
  await list.press('End');
  await expect(page.getByRole('option', { selected: true })).toContainText('Record 50000');
  await expect(list).toBeFocused();
  expect(await page.getByRole('option').count()).toBeLessThan(50);
  await list.press('ArrowUp');
  await expect(page.getByRole('status')).toHaveText('Record 49999');
  await page.getByLabel('Go to row').fill('17');
  await page.getByLabel('Go to row').press('Tab');
  await expect(page.getByRole('option', { selected: true })).toBeInViewport();
  await expect(page.getByRole('status')).toHaveText('Record 17');
});
test('keyboard card moves preserve identity, order and a usable focus destination', async ({
  page,
}) => {
  await mount(page, 't-kanban');
  await page.getByRole('button', { name: 'Move Map orbit down' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Map orbit', exact: true })).toBeFocused();
  await expect(page.getByRole('status')).toContainText('position 2');
  await page.getByRole('combobox', { name: 'Move Map orbit', exact: true }).selectOption('doing');
  await expect(
    page
      .getByRole('group', { name: /In progress/ })
      .getByRole('button', { name: 'Map orbit', exact: true }),
  ).toBeFocused();
  await expect(page.locator('t-kanban')).toHaveAttribute('data-result', /"column":"doing"/);
});
test('folder changes, rename, browse and dropping files keep user data local', async ({ page }) => {
  await mount(page, 't-file-explorer', 't-drop-zone');
  await page.getByRole('button', { name: 'Open Operations' }).click();
  await page.getByRole('button', { name: /report.log/ }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('today.log');
  await page.getByRole('button', { name: 'Rename' }).click();
  await page.getByRole('button', { name: 'Up', exact: true }).click();
  await page.getByRole('button', { name: 'Open Operations' }).click();
  await expect(page.getByRole('button', { name: /today.log/ })).toBeVisible();
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'first.log', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  const zone = page.locator('t-drop-zone');
  await expect(zone).toContainText('first.log');
  await zone.locator('label').evaluate((el) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['ok'], 'next.log'));
    el.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true }));
  });
  await expect(zone).toContainText('next.log');
});
test('nested filters restore a saved snapshot and queries reset incompatible operators', async ({
  page,
}) => {
  await mount(page, 't-filter-builder', 't-query-builder');
  const filters = page.locator('t-filter-builder');
  await filters.getByLabel('Filter name').fill('Crew');
  await filters.getByRole('button', { name: 'Save' }).click();
  await filters.getByLabel('Value').last().fill('11');
  await filters.getByRole('button', { name: 'Load Crew' }).click();
  await expect(filters.getByLabel('Value').last()).toHaveValue('4');
  await filters.getByRole('button', { name: 'Apply filter' }).click();
  await expect(filters).toHaveAttribute('data-result', /"match":"OR"/);
  const query = page.locator('t-query-builder');
  await query.getByRole('combobox', { name: 'Field', exact: true }).selectOption('hours');
  await query.getByLabel('Value').fill('7');
  await query.getByRole('button', { name: 'Run query' }).click();
  await expect(query).toHaveAttribute(
    'data-result',
    JSON.stringify({ rules: [{ field: 'hours', operator: 'above', value: '7' }] }),
  );
});
test('wizard blocks invalid steps and preserves drafts on Back', async ({ page }) => {
  await mount(page, 't-wizard');
  const input = page.getByRole('textbox');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(input).toBeFocused();
  await input.fill('Aurora');
  await input.press('Enter');
  await input.fill('abc');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.locator('t-wizard')).not.toHaveAttribute('data-result', /.*/);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(input).toHaveValue('Aurora');
  await input.press('Enter');
  await expect(input).toHaveValue('abc');
  await input.fill('ABC');
  await input.press('Enter');
  await expect(page.locator('t-wizard')).toHaveAttribute(
    'data-result',
    JSON.stringify({ answers: ['Aurora', 'ABC'] }),
  );
});
test('leap days, dependencies and selected projects survive calendar navigation', async ({
  page,
}) => {
  await mount(page, 't-scheduler', 't-gantt', 't-transfer-list', 't-inspector');
  await page.evaluate(() => {
    const scheduler = document.querySelector('t-scheduler')!;
    scheduler.date = '2024-02-29';
    scheduler.view = 'month';
  });
  await expect(page.getByRole('button', { name: 'Add on 2024-02-29' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('button', { name: 'Add on 2024-03-31' })).toBeVisible();
  await expect(page.locator('t-gantt')).toContainText('After Map orbit');
  await page.getByRole('checkbox', { name: 'Map orbit' }).check();
  await page.getByRole('button', { name: 'Add selected' }).click();
  await expect(
    page.getByRole('group', { name: /Selected ·/ }).getByRole('checkbox', { name: 'Map orbit' }),
  ).not.toBeChecked();
  await page.getByLabel('Hours').fill('18');
  await page.getByLabel('Hours').press('Tab');
  await expect(page.locator('t-inspector')).toHaveAttribute(
    'data-result',
    JSON.stringify({ group: 'Project', key: 'hours', value: 18 }),
  );
});
test('productivity controls reflow and pass palette checks', async ({
  page,
  browserName,
}, info) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 320, height: 900 });
  await mount(page);
  expect(
    await page.evaluate(() =>
      Array.from(document.querySelectorAll('main > *'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.localName),
    ),
  ).toEqual([]);
  if (browserName !== 'chromium') return;
  for (const theme of ['amber', 'phosphor', 'ice', 'lunar', 'signal', 'paper']) {
    await page.evaluate((t) => (document.body.dataset.theme = t), theme);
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
