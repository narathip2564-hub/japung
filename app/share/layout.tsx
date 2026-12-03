import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'มาแชร์กัน — jipoon Travel',
  description: 'แชร์ทริคและความทรงจำสำหรับประเทศญี่ปุ่น พร้อมรูปภาพและเรื่องเล่าจากนักเดินทาง',
  openGraph: {
    title: 'มาแชร์กัน — jipoon Travel',
    description: 'แชร์ทริคและความทรงจำสำหรับประเทศญี่ปุ่น',
  },
};

export default function ShareLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
