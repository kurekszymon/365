import { type Browser, test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('controls', () => {
  test('are at least 44 px high on a phone', async ({ app, browser }) => {
    await browser.setViewport({ width: 360, height: 740 });
    await app.open('/dev/controls');
    await browser.locator('h1').waitFor();

    // A checkbox is pressed through its label, so the label is what is measured
    const tooSmall = () =>
      browser.evaluate(() =>
        [...document.querySelectorAll('main :is(button, input:not([type=checkbox]), select, textarea, label:has(input))')]
          .map((element) => ({ name: element.textContent || element.id, box: element.getBoundingClientRect() }))
          .filter(({ box }) => box.height < 44 || box.width < 44)
          .map(({ name }) => name),
      );
    await expect.poll(tooSmall).toEqual([]);
    await expect
      .poll(() => browser.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0);
  });

  test('can all be reached with Tab, in order, with a visible focus', async ({ app, browser }) => {
    await app.open('/dev/controls');
    await browser.locator('h1').waitFor();

    const reachable = await browser.evaluate(
      () => document.querySelectorAll('main :is(button, input, select, textarea):enabled').length,
    );
    const problems: string[] = [];
    for (let i = 0; i < reachable; i++) {
      await browser.keyboard.press('Tab');
      // A date field takes several presses, one for each part of the date
      while (i > 0 && (await browser.evaluate((n) => {
        const all = [...document.querySelectorAll('main :is(button, input, select, textarea):enabled')];
        return all.indexOf(document.activeElement as Element) === n - 1;
      }, i))) {
        await browser.keyboard.press('Tab');
      }
      const problem = await browser.evaluate((n) => {
        const all = [...document.querySelectorAll('main :is(button, input, select, textarea):enabled')];
        const active = document.activeElement as HTMLElement;
        if (all.indexOf(active) !== n) return `control ${n} was skipped`;
        const { outlineStyle, outlineWidth } = getComputedStyle(active);
        return outlineStyle === 'solid' && outlineWidth === '2px' ? '' : `control ${n} has no visible focus`;
      }, i);
      if (problem) problems.push(problem);
    }

    expect(reachable).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('say what is wrong with a field and how to fill it in', async ({ app, screen, browser }) => {
    await app.open('/dev/controls');
    const phone = screen.getByLabel('Telefon');
    await phone.waitFor();

    const description = () =>
      browser.evaluate(() => {
        const field = document.querySelector('input[type=tel]');
        const ids = field?.getAttribute('aria-describedby')?.split(' ') ?? [];
        return ids.map((id) => document.getElementById(id)?.textContent ?? '');
      });
    await expect(phone).toHaveAttribute('aria-invalid', 'true');
    await expect
      .poll(description)
      .toEqual(['Brakuje cyfr. Numer ma ich dziewięć.', 'Zadzwonimy tylko w sprawie tej rezerwacji.']);
  });

  // Presses before React takes over the page are lost
  const openSteppers = async (app: { open(path: string): Promise<unknown> }, browser: Browser) => {
    await app.open('/dev/controls');
    await expect
      .poll(() =>
        browser.evaluate(() =>
          Object.keys(document.querySelector('main button') ?? {}).some((key) => key.startsWith('__reactProps')),
        ),
      )
      .toBe(true);
  };

  test('do not count a number that is still being typed', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');

    await expect(field).toHaveValue('120');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('count a typed number after leaving the field', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');
    await field.press('Tab');

    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('120');
  });

  test('go back to the old number when the field is left empty', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('');
    await field.press('Tab');

    await expect(field).toHaveValue('90');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('add to a number that is still being typed', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);

    await screen.getByRole('textbox', 'Dorośli').fill('100');
    await screen.getByRole('button', 'Więcej: Dorośli').tap();

    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('101');
  });

  test('change with the arrow keys', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.press('ArrowUp');
    await field.press('ArrowUp');
    await field.press('ArrowDown');

    await expect(field).toHaveValue('91');
  });

  test('stop at the limit and keep the keyboard where it was', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const more = screen.getByRole('button', 'Więcej: Pokoje dwuosobowe');

    await more.press('Enter');
    await more.press('Enter');

    await expect(screen.getByRole('textbox', 'Pokoje dwuosobowe')).toHaveValue('12');
    await expect(more).toHaveAttribute('aria-disabled', 'true');
    await expect(more).toBeFocused();
  });

  test('say so when a typed number is over the limit', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const rooms = screen.getByRole('textbox', 'Pokoje dwuosobowe');

    await rooms.fill('50');
    await rooms.press('Tab');

    await expect(rooms).toHaveValue('12');
    await expect(screen.getByText('Nie więcej niż 12. Zmieniliśmy 50 na 12.')).toBeVisible();
  });

  test('say so when a typed number is under the limit', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('3');
    await portions.press('Tab');

    await expect(portions).toHaveValue('10');
    await expect(screen.getByText('Nie mniej niż 10. Zmieniliśmy 3 na 10.')).toBeVisible();
  });

  test('tell a screen reader the number after a button is pressed', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);

    await screen.getByRole('button', 'Więcej: Dorośli').tap();

    await expect
      .poll(() =>
        browser.evaluate(() =>
          [...document.querySelectorAll('main label ~ output')].map((status) => status.textContent).filter(Boolean),
        ),
      )
      .toEqual(['91']);
  });

  test('go back to the old number on Escape', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');
    await field.press('Escape');
    await field.press('Tab');

    await expect(field).toHaveValue('90');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('save a typed number on Enter without sending the form', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('3');
    await portions.press('Enter');

    await expect(portions).toHaveValue('10');
    await expect(screen.getByLabel('Wysłane porcje')).toHaveText('nic');
  });

  test('send the form on a second Enter', async ({ app, screen, browser }) => {
    await openSteppers(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('45');
    await portions.press('Enter');
    await portions.press('Enter');

    await expect(screen.getByLabel('Wysłane porcje')).toHaveText('45');
  });

  test('leave a switched off control out of the Tab order', async ({ app, browser }) => {
    await openSteppers(app, browser);

    const switchedOff = () =>
      browser.evaluate(() =>
        [...document.querySelectorAll<HTMLButtonElement>('main button[aria-label$="Usługodawcy (zespół, fotograf)"]')].map(
          (button) => button.disabled,
        ),
      );
    await expect.poll(switchedOff).toEqual([true, true]);
  });
});
