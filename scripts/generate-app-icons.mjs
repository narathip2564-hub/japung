import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const logo = await readFile(join(root, 'public', 'jipoon-logo.svg'), 'utf8');
const source = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`;
const browser = await chromium.launch({ executablePath: process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
try {
  const page = await browser.newPage();
  for (const [filename, size, maskable] of [
    ['app-icon-192.png', 192, false],
    ['app-icon-512.png', 512, false],
    ['app-icon-maskable-512.png', 512, true],
    ['apple-touch-icon.png', 180, false],
  ]) {
    const base64 = await page.evaluate(async ({ source, size, maskable }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      const gradient = ctx.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, '#e7f6ff');
      gradient.addColorStop(1, '#fff0f3');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size * 0.33, 0, Math.PI * 2);
      ctx.fill();
      const width = size * (maskable ? 0.52 : 0.66);
      const height = width * 110 / 120;
      ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      return canvas.toDataURL('image/png').split(',')[1];
    }, { source, size, maskable });
    await writeFile(join(root, 'public', filename), Buffer.from(base64, 'base64'));
    process.stdout.write(`${filename}: ${size}x${size}\n`);
  }
} finally {
  await browser.close();
}
