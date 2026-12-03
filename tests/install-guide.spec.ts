import { expect, test } from '@playwright/test';

test('installation guide opens with iOS selected and switches to Android', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'ติดตั้งแอพ' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('tab', { name: 'iOS · iPhone / iPad' })).toHaveAttribute('aria-selected', 'true');
  await expect(dialog.getByText('เปิดลิงก์ใน Safari')).toBeVisible();
  await dialog.getByRole('tab', { name: 'Android' }).click();
  await expect(dialog.getByText('เปิดลิงก์ใน Chrome')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

for (const width of [375, 768, 1024]) {
  test(`header and guide fit ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.locator('.main-nav .nav-link:visible')).toHaveCount(width <= 700 ? 4 : 5);
    await page.getByRole('button', { name: 'ติดตั้งแอพ' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const sizes = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, dialog: document.querySelector('.install-guide-dialog')!.getBoundingClientRect() }));
    expect(sizes.page).toBeLessThanOrEqual(width);
    expect(sizes.dialog.left).toBeGreaterThanOrEqual(0);
    expect(sizes.dialog.right).toBeLessThanOrEqual(width);
  });
}

test('main pages have no horizontal overflow on phone and tablet', async ({ page }) => {
  for (const width of [375, 768]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of ['/', '/places', '/hotels', '/trip']) {
      await page.goto(route);
      await expect(page.locator('header.header')).toBeVisible();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(scrollWidth, `${route} at ${width}px`).toBeLessThanOrEqual(width);
    }
  }
});
