import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { openControls, waitForReact } from './open-controls';

test.describe('things to choose', () => {
  test.beforeEach(async ({ app, browser }) => {
    await openControls(app, browser);
  });

  // The space before the comma comes from the browser: the reason is hidden text
  const taken = { first: /^15 maja ?, zajęte$/, second: /^22 maja ?, zajęte$/ };

  test('look the same once chosen', async ({ browser }) => {
    const chosen = () =>
      browser.evaluate(() => {
        const looks: Record<string, string[]> = {};
        for (const box of document.querySelectorAll<HTMLElement>('[data-choice]:has(> input:checked)')) {
          const { backgroundColor, borderRadius } = getComputedStyle(box);
          const label = getComputedStyle(box.querySelector('label') as Element).color;
          const note = getComputedStyle(box.querySelector('[id$="-note"]') ?? box).color;
          const look = [backgroundColor, label, note, borderRadius].join(' | ');
          const kind = box.dataset.choice as string;
          looks[kind] = [...new Set([...(looks[kind] ?? []), look])];
        }
        return looks;
      });

    const look = ['rgb(11, 107, 75) | rgb(253, 254, 253) | rgb(253, 254, 253) | 8px'];
    await expect.poll(chosen).toEqual({ word: look, row: look, block: look, photo: look });
  });

  test('choose one word instead of another', async ({ screen }) => {
    await screen.getByRole('radio', 'niedziele').tap();

    await expect(screen.getByRole('radio', 'niedziele')).toBeChecked();
    await expect(screen.getByRole('radio', 'soboty')).not.toBeChecked();
  });

  test('choose a row and leave the others as they were', async ({ screen }) => {
    await screen.getByRole('checkbox', 'Wiejski stół').tap();

    await expect(screen.getByRole('checkbox', 'Wiejski stół')).toBeChecked();
    await expect(screen.getByRole('checkbox', 'Korkowe')).toBeChecked();
    await expect(screen.getByRole('checkbox', 'Drewniany stół pary młodej')).not.toBeChecked();
  });

  test('choose a row by pressing right on its plus', async ({ screen, browser }) => {
    const place = await browser.evaluate(() => {
      const plus = [...document.querySelectorAll('[data-choice=row]')]
        .find((row) => row.textContent?.startsWith('Wiejski stół'))
        ?.querySelector('svg') as SVGElement;
      plus.scrollIntoView({ block: 'center' });
      const { x, y, width, height } = plus.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    });

    await browser.mouse.move(place.x, place.y);
    await browser.mouse.down();
    await browser.mouse.up();

    await expect(screen.getByRole('checkbox', 'Wiejski stół')).toBeChecked();
  });

  test('choose a photo by pressing on the picture', async ({ screen, browser }) => {
    const place = await browser.evaluate(() => {
      const picture = document.querySelectorAll('[data-choice=photo] img')[1];
      picture.scrollIntoView({ block: 'center' });
      const { x, y, width, height } = picture.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    });

    await browser.mouse.move(place.x, place.y);
    await browser.mouse.down();
    await browser.mouse.up();

    await expect(screen.getByRole('checkbox', 'Jajka w majonezie')).toBeChecked();
    await expect(screen.getByRole('checkbox', 'Kotlet de volaille')).toBeChecked();
  });

  test('choose one block instead of another', async ({ screen }) => {
    await screen.getByRole('radio', 'Menu I').tap();

    await expect(screen.getByRole('radio', 'Menu I')).toBeChecked();
    await expect(screen.getByRole('radio', 'Menu II')).not.toBeChecked();
  });

  test('do not choose an unavailable block or photo with Space', async ({ screen, browser }) => {
    const hall = screen.getByRole('radio', 'Sala Belkowa, zajęta tego dnia');
    const dish = screen.getByRole('checkbox', 'Jajka ze szczypiorkiem, tylko wiosną');

    await hall.focus();
    await browser.keyboard.press('Space');
    await dish.focus();
    await browser.keyboard.press('Space');

    await expect(hall).not.toBeChecked();
    await expect(dish).not.toBeChecked();
  });

  test('keep the earlier choice when an unavailable word is pressed', async ({ screen, browser }) => {
    await screen.getByRole('radio', '8 maja').tap();
    // aria-disabled makes tap() wait for ever, so press the place on the screen
    const place = await browser.evaluate(() => {
      const box = document.querySelectorAll('input[name=day]')[2];
      box.scrollIntoView({ block: 'center' });
      const { x, y, width, height } = box.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    });

    await browser.mouse.move(place.x, place.y);
    await browser.mouse.down();
    await browser.mouse.up();

    await expect(screen.getByRole('radio', taken.first)).toBeFocused();
    await expect(screen.getByRole('radio', taken.first)).not.toBeChecked();
    await expect(screen.getByRole('radio', '8 maja')).toBeChecked();
    await expect(screen.getByLabel('Wybrany dzień')).toHaveText('8');
  });

  test('stop on an unavailable word with the arrow keys without choosing it', async ({ screen, browser }) => {
    await screen.getByRole('radio', '8 maja').tap();

    await browser.keyboard.press('ArrowRight');
    await browser.keyboard.press('ArrowRight');

    await expect(screen.getByRole('radio', taken.second)).toBeFocused();
    await expect(screen.getByRole('radio', taken.second)).not.toBeChecked();
    await expect(screen.getByRole('radio', '8 maja')).toBeChecked();
    await expect(screen.getByLabel('Wybrany dzień')).toHaveText('8');
  });

  test('get past unavailable words with the arrow keys', async ({ screen, browser }) => {
    await screen.getByRole('radio', '8 maja').tap();

    await browser.keyboard.press('ArrowRight');
    await browser.keyboard.press('ArrowRight');
    await browser.keyboard.press('ArrowRight');

    await expect(screen.getByRole('radio', '29 maja')).toBeChecked();
    await expect(screen.getByLabel('Wybrany dzień')).toHaveText('29');
  });

  test('do not choose an unavailable row with Space', async ({ screen, browser }) => {
    const row = screen.getByRole('checkbox', 'Krem ze szparagów, tylko w maju');
    await row.focus();

    await browser.keyboard.press('Space');

    await expect(row).toBeFocused();
    await expect(row).toHaveAttribute('aria-disabled', 'true');
    await expect(row).not.toBeChecked();
  });

  test('let go of a chosen row that is no longer available', async ({ screen, browser }) => {
    const row = screen.getByRole('checkbox', 'Koktajle, barman już zajęty');
    await row.focus();

    await browser.keyboard.press('Space');

    await expect(row).not.toBeChecked();
  });

  test('change the number in a chosen row without letting go of it', async ({ screen }) => {
    await screen.getByRole('button', 'Więcej: Porcje').tap();

    await expect(screen.getByRole('textbox', 'Porcje')).toHaveValue('2');
    await expect(screen.getByRole('checkbox', 'Tatar przygotowany przy gościach')).toBeChecked();
  });

  test.each([{ width: 360 }, { width: 720 }, { width: 1280 }])(
    'do not move anything when chosen, at $width px',
    async ({ width }, { browser }) => {
      await browser.setViewport({ width, height: 900 });

      // Where every choice and its plus or check are, before and after pressing each one
      const moved = () =>
        browser.evaluate(async () => {
          const boxes = [...document.querySelectorAll<HTMLElement>('[data-choice]')];
          const places = () =>
            boxes.map((box) => {
              const { top, height } = box.getBoundingClientRect();
              const mark = box.querySelector('span[aria-hidden]')?.getBoundingClientRect();
              return [top + scrollY, height, mark?.width ? mark.x : 'none'].join(' ');
            });
          await document.fonts.ready;
          const moved: string[] = [];
          for (const box of boxes) {
            const input = box.querySelector<HTMLInputElement>(':scope > input') as HTMLInputElement;
            if (input.ariaDisabled || (input.type === 'radio' && input.checked)) continue;
            const before = places().join();
            const was = input.checked;
            input.click();
            await new Promise(requestAnimationFrame);
            if (input.checked === was || places().join() !== before) moved.push(box.textContent ?? '');
          }
          return { boxes: boxes.length, moved };
        });

      await expect.poll(moved).toEqual({ boxes: 32, moved: [] });
    },
  );

  test('hide the number when its row is let go', async ({ screen, browser }) => {
    await screen.getByRole('checkbox', 'Tatar przygotowany przy gościach').focus();

    await browser.keyboard.press('Space');

    await expect(screen.getByLabel('Porcje')).toBeHidden();
  });

  test('do not send what is inside a row that was let go', async ({ screen, browser }) => {
    await screen.getByRole('checkbox', 'Świecący napis').focus();

    await browser.keyboard.press('Space');

    const sent = () =>
      browser.evaluate(() => {
        const select = [...document.querySelectorAll('select')].find((field) => field.value === 'love');
        return select ? select.matches(':enabled') : 'no such field';
      });
    await expect.poll(sent).toBe(false);
  });

  test.each([
    { day: 'free', index: 1 },
    { day: 'taken', index: 2 },
  ])('ignore a press on a $day day before the page is ready', async ({ index }, { screen, browser }) => {
    let letScriptsIn = () => {};
    const held = new Promise<void>((resolve) => {
      letScriptsIn = resolve;
    });
    await browser.route(/client-entry/, async (route) => {
      await held;
      await route.continue();
    });
    await browser.goto('/dev/controls', { waitUntil: 'domcontentloaded' });
    const place = await browser.evaluate((n) => {
      const box = document.querySelectorAll('input[name=day]')[n];
      box.scrollIntoView({ block: 'center' });
      const { x, y, width, height } = box.getBoundingClientRect();
      const middle = { x: x + width / 2, y: y + height / 2 };
      if (document.elementFromPoint(middle.x, middle.y) !== box) throw new Error('The press would miss the day');
      return middle;
    }, index);

    await browser.mouse.move(place.x, place.y);
    await browser.mouse.down();
    await browser.mouse.up();
    letScriptsIn();
    await waitForReact(browser);

    const chosen = () => browser.evaluate(() => document.querySelectorAll('input[name=day]:checked').length);
    await expect.poll(chosen).toBe(0);
    await expect(screen.getByLabel('Wybrany dzień')).toHaveText('');
  });
});
