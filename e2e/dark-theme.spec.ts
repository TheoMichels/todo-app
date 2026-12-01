import { test, expect } from './fixtures';

test('le clavier change le thème sans réinitialiser la navigation ni la tâche ouverte', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  const toggle = page.getByRole('switch', { name: 'Thème sombre' });
  const shell = page.getByTestId('app-screen');
  const root = page.locator('html');
  await expect(root).toHaveCSS('color-scheme', 'light');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await page.getByTestId('section-général').click();
  const taskInput = page.getByTestId('new-task-input');
  await taskInput.fill('Tâche à conserver');
  await taskInput.press('Enter');

  const task = page.getByText('Tâche à conserver', { exact: true });
  await task.click();
  const detail = page.getByTestId('task-detail-panel');
  await expect(detail).toBeVisible();

  const gradient = await shell.evaluate((el) => getComputedStyle(el).backgroundImage);
  const sidebar = page.getByTestId('section-sidebar');
  const surfaces = [taskInput, sidebar, detail];
  const backgrounds = await Promise.all(surfaces.map((surface) =>
    surface.evaluate((el) => getComputedStyle(el).backgroundColor)
  ));
  const taskColor = await task.evaluate((el) => getComputedStyle(el).color);

  await toggle.focus();
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await expect(root).toHaveCSS('color-scheme', 'dark');
  await expect(shell).not.toHaveCSS('background-image', gradient);
  for (const [index, surface] of surfaces.entries()) {
    await expect(surface).not.toHaveCSS('background-color', backgrounds[index]);
  }
  await expect(task).not.toHaveCSS('color', taskColor);
  await expect(detail.getByRole('textbox').first()).toHaveValue('Tâche à conserver');
  await expect(page.getByTestId('task-section-picker')).toHaveCount(0);

  await page.reload();
  await expect(root).toHaveCSS('color-scheme', 'dark');
  await expect(task).toBeVisible();
  await toggle.press('Space');
  await expect(root).toHaveCSS('color-scheme', 'light');
  await page.reload();
  await expect(root).toHaveCSS('color-scheme', 'light');
  await expect(task).toBeVisible();
});

test.describe('thème sur écran tactile', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('la bascule reste accessible avec le menu ouvert', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('toggle-sidebar').tap();
    const sidebar = page.getByTestId('section-sidebar');
    await expect(sidebar).toBeVisible();

    await page.getByRole('switch', { name: 'Thème sombre' }).tap();
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await expect(sidebar).toBeVisible();

    await page.getByRole('switch', { name: 'Thème sombre' }).tap();
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
    await expect(sidebar).toBeVisible();
    await sidebar.getByTestId('section-général').tap();
    await expect(sidebar).toHaveCount(0);
    await expect(page.getByTestId('new-task-input')).toBeVisible();
  });
});
