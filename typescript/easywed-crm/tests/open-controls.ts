import type { Browser } from '@e2e-dev/web';
import { expect } from 'e2e';

/** Opens the page with all controls. Presses before React takes it over are lost, so it waits for that. */
export async function openControls(app: { open(path: string): Promise<unknown> }, browser: Browser) {
  await app.open('/dev/controls');
  await waitForReact(browser);
}

export async function waitForReact(browser: Browser) {
  await expect
    .poll(() =>
      browser.evaluate(
        () =>
          Object.keys(document.querySelector('main button') ?? {}).some((key) => key.startsWith('__reactProps')) &&
          !document.querySelector('[data-choice] > input:disabled'),
      ),
    )
    .toBe(true);
}
