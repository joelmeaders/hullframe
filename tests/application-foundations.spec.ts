import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.locator('#fixture').evaluate((root) => {
    root.innerHTML = `<t-app-shell label="Files"><strong slot="header">Library</strong>
 <t-sidebar slot="navigation"></t-sidebar>
 <t-breadcrumb collapsible></t-breadcrumb>
 <t-button-group label="File commands"><t-split-button label="Save" menu-label="Save options"></t-split-button><t-button>Print</t-button></t-button-group>
 <t-context-menu label="File actions">Notes</t-context-menu>
 <t-status-bar slot="footer" message="Ready"><span slot="end">Online</span></t-status-bar></t-app-shell>`;
    root.querySelector('t-sidebar')!.items = [
      { value: 'in', label: 'Inbox', icon: 'folder', badge: '3' },
      { value: 'out', label: 'Sent', icon: 'file', section: 'Mail' },
    ];
    root.querySelector('t-breadcrumb')!.items = [
      { label: 'Home', href: '#home' },
      { label: 'Files', href: '#files' },
      { label: 'Notes' },
    ];
    root.querySelector('t-split-button')!.options = [
      { value: 'locked', label: 'Locked', disabled: true },
      { value: 'copy', label: 'Save copy' },
    ];
    root.querySelector('t-context-menu')!.options = [
      {
        label: 'Move',
        value: 'move',
        children: [
          { label: 'Folder', value: 'folder' },
          { label: 'Archive', value: 'archive' },
        ],
      },
    ];
    for (const name of ['t-action', 't-select'])
      root.addEventListener(name, (e) => {
        root.querySelector('t-status-bar')!.message = (e as CustomEvent).detail?.value ?? 'saved';
      });
  });
});

test('sidebar keeps focus and accessible names through width and item changes', async ({
  page,
}) => {
  const nav = page.getByRole('navigation', { name: 'Navigation' });
  const sent = nav.getByRole('button', { name: 'Sent' });
  await sent.press('Enter');
  await expect(sent).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('status')).toHaveText('out');
  await page.locator('t-sidebar').evaluate((el: HTMLElementTagNameMap['t-sidebar']) => {
    el.collapsed = true;
    el.items = [...el.items].reverse();
  });
  await expect(sent).toBeFocused();
  await expect(nav.getByRole('button', { name: 'Inbox (3)' })).toBeVisible();
  await page
    .locator('t-sidebar')
    .evaluate((el: HTMLElementTagNameMap['t-sidebar']) => (el.items = el.items.slice(1)));
  await expect(nav.getByRole('button', { name: 'Expand navigation' })).toBeFocused();
  await page.getByRole('button', { name: 'Print' }).focus();
  await page
    .locator('t-sidebar')
    .evaluate((el: HTMLElementTagNameMap['t-sidebar']) => (el.collapsed = false));
  await expect(page.getByRole('button', { name: 'Print' })).toBeFocused();
});

test('path disclosure retains native navigation and the current page', async ({ page }) => {
  const path = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(path.getByRole('link', { name: 'Files' })).toHaveCount(0);
  await expect(path.locator('[aria-current=page]')).toHaveText('Notes');
  await path.getByRole('button').press('Space');
  await path.getByRole('link', { name: 'Files' }).press('Enter');
  await expect(page).toHaveURL(/#files$/);
});

test('split commands separate the primary action and skip disabled choices', async ({ page }) => {
  const group = page.locator('t-button-group');
  await expect(group.getByRole('group', { name: 'File commands' })).toBeVisible();
  await group.getByRole('button', { name: 'Save', exact: true }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('saved');
  await page.keyboard.press('Tab');
  const trigger = group.getByRole('button', { name: 'Save options' });
  await expect(trigger).toBeFocused();
  await trigger.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Save copy' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('copy');
  await expect(trigger).toBeFocused();
  await page
    .locator('t-split-button')
    .evaluate((el: HTMLElementTagNameMap['t-split-button']) => (el.loading = true));
  await expect(trigger).toBeDisabled();
  await expect(group.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
});

test('context menu supports secondary click, nested commands, focus return and dismissal', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'File actions' });
  await page.locator('t-context-menu').getByText('Notes').click({ button: 'right' });
  await expect(page.getByRole('menuitem', { name: /Move/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('menuitem', { name: 'Folder' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('menuitem', { name: /Move/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.press('Shift+F10');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Ready');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('archive');
  await expect(trigger).toBeFocused();
});

test('vertical actions share clickable edges after labels change and the group narrows', async ({
  page,
}) => {
  const group = page.locator('t-button-group');
  await group.evaluate((el) => {
    el.setAttribute('vertical', '');
    el.insertAdjacentHTML('beforeend', '<t-button disabled>Pause recording</t-button>');
  });
  const actions = group.getByRole('button');
  await expect(actions).toHaveCount(4);
  for (const width of [720, 320]) {
    await page.setViewportSize({ width, height: 700 });
    if (width === 320)
      await group
        .locator('t-button')
        .last()
        .evaluate((el) => (el.textContent = 'Pause this recording until tomorrow'));
    const [primary, menu, print, pause] = await actions.evaluateAll((buttons) =>
      buttons.map((button) => {
        const { left, right, top, bottom } = button.getBoundingClientRect();
        return { left, right, top, bottom };
      }),
    );
    expect(print.top).toBeGreaterThanOrEqual(primary.bottom);
    expect(pause.top).toBeGreaterThanOrEqual(print.bottom);
    for (const action of [print, pause]) {
      expect(action.left).toBeCloseTo(primary.left, 0);
      expect(action.right).toBeCloseTo(menu.right, 0);
      expect(action.right).toBeLessThanOrEqual(width);
    }
  }
});

test('application shell stacks at narrow widths and keeps all controls reachable', async ({
  page,
}, info) => {
  const nav = page.getByRole('navigation', { name: 'Navigation' });
  const workspace = page.getByRole('region', { name: 'Files' });
  const shell = page.locator('t-app-shell');
  const title = await shell.getByText('Library', { exact: true }).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    const frame = el.closest('t-app-shell')!.getBoundingClientRect();
    return { inset: text.left - frame.left, top: text.top - frame.top, bottom: text.bottom };
  });
  expect(title.inset).toBeGreaterThan(1);
  expect(title.top).toBeGreaterThan(1);
  expect(title.bottom).toBeLessThan((await nav.boundingBox())!.y);
  expect((await workspace.boundingBox())!.x).toBeGreaterThan((await nav.boundingBox())!.x);
  await page.setViewportSize({ width: 320, height: 800 });
  expect((await workspace.boundingBox())!.y).toBeGreaterThan((await nav.boundingBox())!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const results = await new AxeBuilder({ page }).include('t-app-shell').analyze();
  await info.attach('Application review', {
    body: JSON.stringify(results.incomplete),
    contentType: 'application/json',
  });
  expect(results.violations).toEqual([]);
});

test('a touch hold opens file actions while a short tap does not', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Uses Chromium touch input');
  const target = page.locator('t-context-menu').getByText('Notes');
  const box = (await target.boundingBox())!;
  const session = await page.context().newCDPSession(page);
  const start = () =>
    session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + 20, y: box.y + 15 }],
    });
  const end = () => session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await start();
  await end();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await start();
  await expect(page.getByRole('menu')).toBeVisible();
  await end();
  await expect(page.getByRole('menuitem', { name: /Move/ })).toBeFocused();
});
