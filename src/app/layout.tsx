import type { Metadata } from 'next'; import './globals.css';
export const metadata: Metadata = { title: 'Urban Bendang Innovators', description: 'Hab pembelajaran padi dengan permainan, lembaran kerja dan refleksi.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ms"><body>{children}</body></html>; }
