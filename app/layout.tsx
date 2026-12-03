import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from './LanguageProvider';
import AppHeader from './AppHeader';
export const metadata: Metadata = { title: 'jipoon Travel — เพื่อนเที่ยวญี่ปุ่นของคุณ', description: 'แปลงเงินเยนเป็นบาทง่าย ๆ คู่หูเที่ยวและช้อปในญี่ปุ่น ไม่ต้องล็อกอิน', icons: { icon: '/jipoon-logo.svg' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="th"><body><LanguageProvider><AppHeader/>{children}</LanguageProvider></body></html>; }
