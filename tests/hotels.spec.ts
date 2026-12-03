import { expect, test } from '@playwright/test';

test('hotel guide selects an area and opens directions', async ({ page }) => {
  await page.goto('/hotels');
  await expect(page.getByRole('heading', { name: 'แนะนำที่พัก' })).toBeVisible();
  await page.getByRole('textbox', { name: 'ค้นหาย่านหรือชื่อที่พัก' }).fill('Shibuya');
  await page.getByRole('option', { name: /Shibuya Station/ }).first().click();
  await expect(page.locator('.hotel-card')).toHaveCount(12);
  await expect(page.locator('.selected-area')).toContainText('ชิบูยะ');
  const directions = await page.locator('.hotel-card').first().getByRole('link', { name: 'วิธีเดินทาง' }).getAttribute('href');
  expect(directions).toContain('origin=Shibuya%20Station');
  expect(directions).toContain('destination=');
});

test('hotel guide works on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/hotels');
  await expect(page.getByRole('link', { name: /แนะนำที่พัก/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'แนะนำที่พัก' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
