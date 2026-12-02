# Japung Travel

เว็บแปลงเงินเยน–บาท ภาษาไทย ด้วย Next.js App Router + TypeScript ไม่ต้องล็อกอิน

## เริ่มใช้งาน

```sh
npm install
npm run dev
```

เปิด http://localhost:3000

## ตรวจสอบและ build

```sh
npm run typecheck
npm run build
```

โปรเจกต์ตั้งค่า static export ผลลัพธ์อยู่ใน `out/` สามารถนำไปโฮสต์บน static hosting ได้ ไม่ใช้ `next start` สำหรับ static export

## อัตราแลกเปลี่ยน

ดึงเรทอ้างอิงจาก https://api.frankfurter.dev/v2/rates?base=JPY&quotes=THB ในเบราว์เซอร์ แสดงวันที่ของข้อมูล และแจ้งข้อผิดพลาดเมื่อโหลดไม่ได้ ไม่มีการใช้เรทสมมติแทนเรทปัจจุบัน ผู้ใช้กำหนดเรทเองได้ เรทไม่รวมค่าธรรมเนียมธนาคารหรือบัตร

โลโก้ต้นฉบับ SVG อยู่ที่ `public/logo.svg` และภาพประกอบที่ `public/japan.svg` ฟอนต์ Google Fonts มี system fallback เมื่อออฟไลน์

## Browser tests

เปิด dev server ก่อน แล้วรัน `npx playwright test` การตั้งค่าใช้ Microsoft Edge บน Windows หากใช้ระบบอื่น ให้ปรับ `launchOptions.executablePath` ใน `playwright.config.ts` ให้ตรงกับเบราว์เซอร์ที่ติดตั้ง
