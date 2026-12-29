import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { openControls } from './open-controls';

test.describe('controls', () => {
  test('are at least 44 px high on a phone', async ({ app, browser }) => {
    await browser.setViewport({ width: 360, height: 740 });
    await app.open('/dev/controls');
    await browser.locator('h1').waitFor();

    // A checkbox inside a label is pressed through it, so the label is what is measured
    const tooSmall = () =>
      browser.evaluate(() =>
        [...document.querySelectorAll('main :is(button, input:not(label input), select, textarea, label:has(input))')]
          .filter((element) => element.checkVisibility())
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
    await openControls(app, browser);

    // Tab stops once in a group of radios, on the chosen one or else the first.
    // The arrow keys do the rest, see choices.e2e.ts.
    const reachable = await browser.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLInputElement>('main :is(button, input, select, textarea):enabled')];
      const stops = all.filter((element) => {
        if (!element.checkVisibility({ visibilityProperty: true })) return false;
        if (element.type !== 'radio') return true;
        const group = all.filter((other) => other.type === 'radio' && other.name === element.name);
        return element === (group.find((radio) => radio.checked) ?? group[0]);
      });
      Object.assign(window, { stops });
      return stops.length;
    });
    const position = () =>
      browser.evaluate(() =>
        (window as unknown as { stops: Element[] }).stops.indexOf(document.activeElement as Element),
      );
    const problems: string[] = [];
    for (let i = 0; i < reachable; i++) {
      await browser.keyboard.press('Tab');
      // A date field takes several presses, one for each part of the date
      while (i > 0 && (await position()) === i - 1) await browser.keyboard.press('Tab');
      if ((await position()) !== i) {
        problems.push(`control ${i} was skipped`);
        continue;
      }
      const outline = await browser.evaluate(() => {
        const { outlineStyle, outlineWidth } = getComputedStyle(document.activeElement as Element);
        return `${outlineStyle} ${outlineWidth}`;
      });
      if (outline !== 'solid 2px') problems.push(`control ${i} has no visible focus`);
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

  test('do not count a number that is still being typed', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');

    await expect(field).toHaveValue('120');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('count a typed number after leaving the field', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');
    await field.press('Tab');

    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('120');
  });

  test('go back to the old number when the field is left empty', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('');
    await field.press('Tab');

    await expect(field).toHaveValue('90');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('add to a number that is still being typed', async ({ app, screen, browser }) => {
    await openControls(app, browser);

    await screen.getByRole('textbox', 'Dorośli').fill('100');
    await screen.getByRole('button', 'Więcej: Dorośli').tap();

    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('101');
  });

  test('change with the arrow keys', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.press('ArrowUp');
    await field.press('ArrowUp');
    await field.press('ArrowDown');

    await expect(field).toHaveValue('91');
  });

  test('stop at the limit and keep the keyboard where it was', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const more = screen.getByRole('button', 'Więcej: Pokoje dwuosobowe');

    await more.press('Enter');
    await more.press('Enter');

    await expect(screen.getByRole('textbox', 'Pokoje dwuosobowe')).toHaveValue('12');
    await expect(more).toHaveAttribute('aria-disabled', 'true');
    await expect(more).toBeFocused();
  });

  test('say so when a typed number is over the limit', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const rooms = screen.getByRole('textbox', 'Pokoje dwuosobowe');

    await rooms.fill('50');
    await rooms.press('Tab');

    await expect(rooms).toHaveValue('12');
    await expect(screen.getByText('Nie więcej niż 12. Zmieniliśmy 50 na 12.')).toBeVisible();
  });

  test('say so when a typed number is under the limit', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('3');
    await portions.press('Tab');

    await expect(portions).toHaveValue('10');
    await expect(screen.getByText('Nie mniej niż 10. Zmieniliśmy 3 na 10.')).toBeVisible();
  });

  test('tell a screen reader the number after a button is pressed', async ({ app, screen, browser }) => {
    await openControls(app, browser);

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
    await openControls(app, browser);
    const field = screen.getByRole('textbox', 'Dorośli');

    await field.fill('120');
    await field.press('Escape');
    await field.press('Tab');

    await expect(field).toHaveValue('90');
    await expect(screen.getByLabel('Zapisani dorośli')).toHaveText('90');
  });

  test('save a typed number on Enter without sending the form', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('3');
    await portions.press('Enter');

    await expect(portions).toHaveValue('10');
    await expect(screen.getByLabel('Wysłane porcje')).toHaveText('nic');
  });

  test('send the form on a second Enter', async ({ app, screen, browser }) => {
    await openControls(app, browser);
    const portions = screen.getByRole('textbox', 'Porcje w formularzu');

    await portions.fill('45');
    await portions.press('Enter');
    await portions.press('Enter');

    await expect(screen.getByLabel('Wysłane porcje')).toHaveText('45');
  });

  test('leave a switched off control out of the Tab order', async ({ app, browser }) => {
    await openControls(app, browser);

    const switchedOff = () =>
      browser.evaluate(() =>
        [...document.querySelectorAll<HTMLButtonElement>('main button[aria-label$="Usługodawcy (zespół, fotograf)"]')].map(
          (button) => button.disabled,
        ),
      );
    await expect.poll(switchedOff).toEqual([true, true]);
  });
});
