import type { Metadata } from 'next'; import './globals.css';
import { cookies } from 'next/headers';
import HubLanguage from '@/components/HubLanguage';
export const metadata: Metadata = { title: 'Urban Bendang Innovators', description: 'Hab pembelajaran padi dengan permainan, lembaran kerja dan refleksi.' };
export default async function RootLayout({children}:{children:React.ReactNode}) {
  const language = (await cookies()).get('ubi_language')?.value === 'en' ? 'en' : 'ms';
  return <html lang={language}><body><HubLanguage initial={language}>{children}</HubLanguage></body></html>;
}
