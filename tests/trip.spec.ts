import { expect, test } from '@playwright/test';

test('builds a two day trip with a place and hotel and exports PNG', async ({ page }) => {
  await page.goto('/trip');
  await expect(page.getByRole('heading', { name: 'จัดทริปในแบบของคุณ', level: 1 })).toBeVisible();
  await page.getByLabel('จำนวนวัน').fill('2');
  await page.getByLabel('ชื่อทริป').fill('Tokyo weekend');
  await page.getByRole('button', { name: /^เพิ่ม / }).first().click();
  await page.getByRole('button', { name: 'ที่พัก', exact: true }).click();
  await page.getByRole('button', { name: /^เพิ่ม / }).first().click();
  await expect(page.locator('.trip-planned-card')).toHaveCount(2);
  await page.locator('.trip-planned-card select').last().selectOption('2-evening');
  await expect(page.locator('.trip-day').nth(1).locator('.trip-planned-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'สร้างภาพทริป' }).click();
  await expect(page.getByRole('dialog', { name: 'ภาพทริปของคุณ' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ดาวน์โหลด PNG' })).toHaveAttribute('download', 'jipoon-trip.png');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'ดาวน์โหลด PNG' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('jipoon-trip.png');
});

test('trip planner fits a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/trip');
  await expect(page.getByRole('link', { name: /จัดทริป/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('catalog card can be dragged into a day slot', async ({ page }) => {
  await page.goto('/trip');
  await page.locator('.trip-library-card').first().dragTo(page.locator('.trip-day').first().locator('.trip-slot').nth(1));
  await expect(page.locator('.trip-day').first().locator('.trip-slot').nth(1).locator('.trip-planned-card')).toHaveCount(1);
});
