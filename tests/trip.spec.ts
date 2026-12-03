import { expect, test } from '@playwright/test';
import { formatTravelDuration } from '../app/trip/travel';

test('formats travel estimates of an hour or longer', () => {
  expect(formatTravelDuration(55, 'th')).toBe('55 นาที');
  expect(formatTravelDuration(60, 'th')).toBe('1 ชั่วโมง');
  expect(formatTravelDuration(125, 'th')).toBe('2 ชั่วโมง 5 นาที');
  expect(formatTravelDuration(125, 'en')).toBe('2 hr 5 min');
  expect(formatTravelDuration(125, 'ja')).toBe('2時間5分');
});

test('search selects an area and shows its places and hotels', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/trip');
  await expect(page.getByRole('combobox', { name: 'ทุกย่าน' })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'ค้นหาย่านในญี่ปุ่น' }).fill('ชิบูยะ');
  const suggestions = page.getByRole('listbox', { name: 'ค้นหาย่านในญี่ปุ่น' });
  await expect(suggestions).toBeVisible();
  await suggestions.getByRole('option', { name: /ย่านชิบูยะ/ }).click();
  await expect(page.locator('.trip-library-card').first()).toBeVisible();
  const placeAreas = await page.locator('.trip-library-card small').allTextContents();
  expect(placeAreas.length).toBeGreaterThan(0);
  expect(placeAreas.every(value => value.includes('ชิบูยะ'))).toBe(true);
  await page.getByRole('button', { name: 'ที่พัก', exact: true }).click();
  await expect(page.locator('.trip-library-card').first()).toBeVisible();
  const hotelAreas = await page.locator('.trip-library-card small').allTextContents();
  expect(hotelAreas.every(value => value.includes('ชิบูยะ'))).toBe(true);
  await page.getByRole('button', { name: 'ล้างย่านที่เลือก' }).click();
  await expect(page.getByRole('textbox', { name: 'ค้นหาย่านในญี่ปุ่น' })).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('Namba loads all database places and its stays', async ({ page }) => {
  await page.goto('/trip');
  await page.getByRole('textbox', { name: 'ค้นหาย่านในญี่ปุ่น' }).fill('นัมบะ');
  await page.getByRole('listbox').getByRole('option', { name: /ย่านนัมบะ/ }).click();
  await expect.poll(() => page.locator('.trip-library-card').count(), { timeout: 20000 }).toBeGreaterThanOrEqual(20);
  await expect(page.locator('.trip-library-card').filter({ hasText: 'โดทงโบริ' })).toHaveCount(1);
  await page.getByRole('button', { name: 'ที่พัก', exact: true }).click();
  await expect(page.locator('.trip-library-card')).toHaveCount(12);
});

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
  const poster = page.getByRole('dialog', { name: 'ภาพทริปของคุณ' });
  const box = await poster.boundingBox();
  const viewport = page.viewportSize()!;
  expect(Math.abs(box!.x + box!.width / 2 - viewport.width / 2)).toBeLessThan(3);
  expect(Math.abs(box!.y + box!.height / 2 - viewport.height / 2)).toBeLessThan(3);
  await expect(poster.locator('img')).toHaveJSProperty('naturalWidth', 2480);
  await expect(poster.locator('img')).toHaveJSProperty('naturalHeight', 3508);
  await expect(page.getByRole('link', { name: 'ดาวน์โหลดภาพ A4' })).toHaveAttribute('download', 'jipoon-trip-01.png');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'ดาวน์โหลดภาพ A4' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('jipoon-trip-01.png');
});

test('shows a moving generation state and paginates a long trip into A4 images', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/trip');
  for (let index=0; index<7; index++) await page.getByRole('button', { name: /^เพิ่ม / }).first().click();
  await page.getByRole('button', { name: 'สร้างภาพทริป' }).click();
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'ภาพทริปของคุณ' })).toBeVisible({ timeout: 45000 });
  await expect(page.getByRole('dialog').getByText('1 / 2', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByRole('dialog').locator('img')).toHaveJSProperty('naturalHeight', 3508);
  await expect(page.getByRole('link', { name: 'ดาวน์โหลดภาพ A4' })).toHaveAttribute('download', 'jipoon-trip-02.png');
});

test('trip planner fits a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/trip');
  await expect(page.getByRole('link', { name: /จัดทริป/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('start date stays inside the settings card on mobile widths', async ({ page }) => {
  for (const width of [320, 375, 430, 600]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/trip');
    const bounds = await page.evaluate(() => {
      const card = document.querySelector('.trip-settings')!.getBoundingClientRect();
      const date = document.querySelector('.trip-settings input[type="date"]')!.getBoundingClientRect();
      return { cardLeft: card.left, cardRight: card.right, dateLeft: date.left, dateRight: date.right };
    });
    expect(bounds.dateLeft).toBeGreaterThan(bounds.cardLeft);
    expect(bounds.dateRight).toBeLessThan(bounds.cardRight);
  }
});

test('catalog card can be dragged into a day slot', async ({ page }) => {
  await page.goto('/trip');
  await expect(page.locator('.trip-library-card').first().locator('img')).toHaveAttribute('src', /^https:\/\//);
  await page.locator('.trip-library-card').first().dragTo(page.locator('.trip-day').first().locator('.trip-slot').nth(1).locator('.trip-cell'));
  await expect(page.locator('.trip-day').first().locator('.trip-slot').nth(1).locator('.trip-planned-card')).toHaveCount(1);
});

test('keeps a left-aligned drop hint after the first place and accepts another place', async ({ page }) => {
  await page.goto('/trip');
  const morning = page.locator('.trip-day').first().locator('.trip-slot').first();
  await page.locator('.trip-library-card').first().dragTo(morning.locator('.trip-cell'));
  await expect(morning.locator('.trip-cell')).toHaveCount(1);
  await expect(morning.getByRole('button', { name: 'ลากรายการมาวาง หรือเลือกสถานที่จากด้านซ้าย' })).toBeVisible();
  await expect(morning.locator('.trip-cell').first().locator('.trip-planned-card')).toHaveCount(1);
  await page.locator('.trip-library-card').nth(1).dragTo(morning.getByRole('button', { name: 'ลากรายการมาวาง หรือเลือกสถานที่จากด้านซ้าย' }));
  await expect(morning.locator('.trip-planned-card')).toHaveCount(2);
  await expect(morning.locator('.trip-add-cell')).toHaveCount(0);
  await expect(morning.locator('.trip-delete-cell')).toHaveCount(0);
});

test('shows estimated travel between stops and saves the selected transport', async ({ page }) => {
  await page.goto('/trip');
  await page.getByRole('button', { name: /^เพิ่ม / }).first().click();
  await page.getByRole('button', { name: /^เพิ่ม / }).nth(1).click();
  const travel = page.locator('.trip-travel').first();
  await expect(travel).toBeVisible();
  await expect(travel.locator('.trip-travel-estimate')).toContainText(/ประมาณ \d+ นาที/);
  const closedHeight = (await travel.boundingBox())!.height;
  await travel.locator('.trip-mode-menu summary').click();
  expect((await travel.boundingBox())!.height).toBe(closedHeight);
  await expect(travel.locator('.trip-mode-menu .trip-choice-options svg')).toHaveCount(3);
  await travel.locator('.trip-mode-menu').getByRole('button', { name: 'แท็กซี่' }).click();
  await expect(travel.locator('.trip-travel-estimate')).toContainText(/ประมาณ \d+ นาที/);
  await page.reload();
  await expect(page.locator('.trip-travel').first().locator('.trip-mode-menu summary')).toContainText('แท็กซี่');
  await page.locator('.trip-travel').first().locator('.trip-mode-menu summary').click();
  await page.locator('.trip-travel').first().locator('.trip-mode-menu').getByRole('button', { name: 'รถไฟ' }).click();
  await page.locator('.trip-travel').first().locator('.trip-line-menu summary').click();
  expect((await page.locator('.trip-travel').first().boundingBox())!.height).toBe(closedHeight);
  await expect(page.locator('.trip-line-menu .trip-choice-options img').first()).toBeVisible();
  await page.locator('.trip-travel').first().locator('.trip-line-menu').getByRole('button', { name: /JR Yamanote Line/ }).last().click();
  await page.reload();
  await expect(page.locator('.trip-travel').first().locator('.trip-line-menu summary')).toContainText('JR Yamanote Line');
  await expect(page.locator('.trip-travel').first().locator('input')).toHaveCount(0);
});
