import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from './LanguageProvider';
import AppHeader from './AppHeader';
export const metadata: Metadata = {
  title: 'jipoon Travel — เพื่อนเที่ยวญี่ปุ่นของคุณ',
  description: 'แนะนำสถานที่เที่ยวและที่พักในญี่ปุ่น พร้อมเครื่องมือจัดทริปและแปลงเงินเยนเป็นบาท',
  applicationName: 'jipoon Travel',
  openGraph: {
    type: 'website',
    siteName: 'jipoon Travel',
    title: 'jipoon Travel — เพื่อนเที่ยวญี่ปุ่นของคุณ',
    description: 'ค้นหาสถานที่เที่ยวและที่พัก วางแผนทริปญี่ปุ่นในแบบของคุณ',
  },
  twitter: {
    card: 'summary',
    title: 'jipoon Travel — เพื่อนเที่ยวญี่ปุ่นของคุณ',
    description: 'ค้นหาสถานที่เที่ยวและที่พัก วางแผนทริปญี่ปุ่นในแบบของคุณ',
  },
  icons: {
    icon: [{ url: '/jipoon-logo.svg', type: 'image/svg+xml' }, { url: '/app-icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: { capable: true, title: 'jipoon', statusBarStyle: 'default' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="th"><body><LanguageProvider><AppHeader/>{children}</LanguageProvider></body></html>; }
