import { expect, test } from '@playwright/test';

const photo = '00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.jpg';
const makePost = (index: number) => ({
  id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
  author_name: `ผู้เดินทาง ${index}`,
  title: `เรื่องเล่าญี่ปุ่น ${index}`,
  body: 'บันทึกความทรงจำจากการเดินทางในญี่ปุ่น พร้อมทริคเล็ก ๆ ที่อยากแบ่งปันให้เพื่อนร่วมทริป',
  hashtags: ['ญี่ปุ่น', 'ทริคเที่ยว'],
  images: Array.from({ length: 7 }, () => photo),
  created_at: '2026-12-03T10:00:00Z',
});

test('share navigation fits desktop and mobile headers', async ({ page }) => {
  for (const width of [320, 375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/share');
    await expect(page.getByRole('heading', { name: 'มาแชร์กัน', level: 1 })).toBeVisible();
    const mobile = page.locator('.mobile-share-link');
    const desktop = page.locator('.nav-share');
    if (width <= 700) { await expect(mobile).toBeVisible(); await expect(desktop).toBeHidden(); }
    else { await expect(desktop).toBeVisible(); await expect(mobile).toBeHidden(); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('shows ten posts per page and opens all photos in a lightbox', async ({ page }) => {
  await page.route('**/rest/v1/jipoon_share_posts?**', route => {
    const url = new URL(route.request().url());
    const offset = Number(url.searchParams.get('offset') || 0);
    const rows = Array.from({ length: Math.min(10, 12 - offset) }, (_, index) => makePost(offset + index + 1));
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'content-range': `${offset}-${offset + rows.length - 1}/12`, 'access-control-expose-headers': 'content-range', 'access-control-allow-origin': '*' }, body: JSON.stringify(rows) });
  });
  await page.goto('/share');
  await expect(page.locator('.share-card')).toHaveCount(10);
  await page.locator('.share-card').first().locator('.share-photos button').first().click();
  const lightbox = page.getByRole('dialog', { name: 'เรื่องเล่าญี่ปุ่น 1' });
  await expect(lightbox).toBeVisible();
  await expect(lightbox.locator('.share-lightbox-thumbs button')).toHaveCount(7);
  await lightbox.getByRole('button', { name: 'ถัดไป' }).click();
  await expect(lightbox).toContainText('2 / 7');
  await lightbox.getByRole('button', { name: 'ปิด' }).click();
  await page.getByRole('navigation', { name: 'หน้า' }).getByRole('button', { name: '2' }).click();
  await expect(page.locator('.share-card')).toHaveCount(2);
});

test('creates a post with uploaded images', async ({ page }) => {
  let posts: ReturnType<typeof makePost>[] = [];
  let uploads = 0;
  await page.route('**/rest/v1/jipoon_share_posts**', route => {
    if (route.request().method() === 'POST') {
      const row = JSON.parse(route.request().postData() || '{}');
      posts = [makePost(1)];
      expect(row.images).toHaveLength(1);
      expect(row.hashtags).toEqual(['Tokyo', 'Japan']);
      return route.fulfill({ status: 201, body: '' });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'content-range': posts.length ? '0-0/1' : '*/0' }, body: JSON.stringify(posts) });
  });
  await page.route('**/storage/v1/object/jipoon-share/**', route => { uploads++; return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
  await page.goto('/share');
  await page.getByRole('button', { name: 'สร้างโพสต์' }).click();
  const dialog = page.getByRole('dialog', { name: 'สร้างโพสต์' });
  await dialog.getByRole('textbox', { name: 'ชื่อผู้โพสต์' }).fill('นักเดินทาง');
  await dialog.getByRole('textbox', { name: 'หัวข้อ' }).fill('ทริคโตเกียว');
  await dialog.getByRole('textbox', { name: 'เรื่องราวหรือทริค' }).fill('เรื่องราวจากโตเกียวที่อยากแบ่งปันให้เพื่อนนักเดินทางทุกคน');
  await dialog.getByRole('textbox', { name: 'แฮชแท็ก' }).fill('#Tokyo #Japan');
  await dialog.locator('input[type=file]').setInputFiles({ name: 'memory.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('fake image') });
  await dialog.getByRole('button', { name: 'แชร์เรื่องราว' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.share-card')).toHaveCount(1);
  expect(uploads).toBe(1);
});
