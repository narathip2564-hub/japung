import { test, expect } from '@playwright/test';

test('Thai default, translated UI, preserved input, remembered choice and mobile layout', async ({ page }) => {
  await page.route('https://api.frankfurter.dev/**', route => route.fulfill({ json: [{ date: '2026-12-02', base: 'JPY', quote: 'THB', rate: 0.22 }] }));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'ไทย', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('จำนวนเงินเยน', { exact: true }).fill('2500');
  await page.getByRole('button', { name: 'ตั้งค่าเรทที่แลกเงินจริง' }).click();
  await page.getByLabel('ใช้เรทที่กำหนดเอง').check();
  await page.getByLabel('1 เยน เท่ากับกี่บาท?').fill('0.25');
  for (const lang of ['en', 'ja', 'th']) {
    await page.locator('.language-picker button[lang="' + lang + '"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#amount')).toHaveValue('2500');
    await expect(page.locator('#custom-rate')).toHaveValue('0.25');
    await expect(page.locator('.result-number')).toContainText('625.00');
    // Currency symbol ฿ and native-language option labels remain in every locale.
    if (lang !== 'th') expect(await page.locator('main').innerText()).not.toMatch(/[\u0E00-\u0E3E\u0E40-\u0E7F]/);
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Convert before you shop' })).toBeVisible();
  await page.getByRole('button', { name: '日本語', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'お買い物の前に通貨換算' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: '日本語', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: 'artifacts/japanese-mobile.png', fullPage: true });
});

test('errors switch language and inaccessible storage does not break language selection', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage blocked'); };
    Storage.prototype.setItem = () => { throw new Error('Storage blocked'); };
  });
  await page.route('https://api.frankfurter.dev/**', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'ไทย', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('โหลดเรทไม่สำเร็จ');
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Could not load the rate');
  await page.getByRole('button', { name: '日本語', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('レートを取得できませんでした');
});
