import { expect, type Locator } from '@playwright/test';

export async function expectActiveOption(input: Locator, label: string) {
  await expect
    .poll(() =>
      input.evaluate((el) => {
        const id = el.getAttribute('aria-activedescendant');
        const target = id && (el.getRootNode() as ShadowRoot).getElementById(id);
        return target && target.matches('[role=option]') ? target.textContent?.trim() : null;
      }),
    )
    .toBe(label);
}
