import { test, expect } from '@playwright/test';

test('convert, presets, reverse, manual rate and mobile layout', async ({ page }) => {
  await page.route('https://api.frankfurter.dev/**', route => route.fulfill({ json: [{ date: '2026-12-02', base: 'JPY', quote: 'THB', rate: 0.22 }] }));
  await page.goto('/');
  await expect(page.locator('.result-number')).toContainText('220.00');
  await page.getByRole('button', { name: '¥5,000', exact: true }).click();
  await expect(page.locator('.result-number')).toContainText('1,100.00');
  await page.getByRole('button', { name: 'สลับสกุลเงิน', exact: true }).click();
  await page.getByLabel('จำนวนเงินบาท', { exact: true }).fill('220');
  await expect(page.locator('.result-number')).toContainText('1,000.00');
  await page.getByRole('button', { name: 'ตั้งค่าเรทที่แลกเงินจริง' }).click();
  await page.getByLabel('ใช้เรทที่กำหนดเอง').check();
  await page.getByLabel('1 เยน เท่ากับกี่บาท?').fill('0.25');
  await expect(page.locator('.result-number')).toContainText('880.00');
  await page.getByLabel('1 เยน เท่ากับกี่บาท?').fill('0');
  await expect(page.locator('.result-number')).toContainText('—');
  await page.getByLabel('1 เยน เท่ากับกี่บาท?').fill('0.25');
  await page.getByRole('button', { name: 'แปลง 1000 เยนเป็นบาท', exact: true }).click();
  await expect(page.locator('.result-number')).toContainText('250.00');
  await page.getByRole('button', { name: 'ล้างจำนวนเงิน' }).click();
  await expect(page.locator('.result-number')).toContainText('—');
  await page.getByLabel('จำนวนเงินเยน', { exact: true }).fill('1000');
  await page.getByLabel('ใช้เรทที่กำหนดเอง').uncheck();
  await page.getByRole('button', { name: 'ตั้งค่าเรทที่แลกเงินจริง' }).click();
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.screenshot({ path: 'artifacts/desktop.png', fullPage: true });
  for (const width of [375, 320, 768]) {
    await page.setViewportSize({ width, height: 812 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: 'artifacts/mobile.png', fullPage: true });
});

test('failed API does not invent a rate and manual mode still works', async ({ page }) => {
  await page.route('https://api.frankfurter.dev/**', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('โหลดเรทไม่สำเร็จ');
  await expect(page.locator('.result-number')).toContainText('—');
  await page.getByRole('button', { name: 'ตั้งค่าเรทที่แลกเงินจริง' }).click();
  await page.getByLabel('ใช้เรทที่กำหนดเอง').check();
  await page.getByLabel('1 เยน เท่ากับกี่บาท?').fill('0.2');
  await expect(page.locator('.result-number')).toContainText('200.00');
});
