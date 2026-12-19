import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isTeacher } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const headers = {
    'Cache-Control': 'private, no-store',
  };

  if (!(await isTeacher())) {
    return new Response('Sila log masuk sebagai cikgu.', { status: 401, headers });
  }

  const image = await readFile(
    join(process.cwd(), 'src/app/api/teacher/rph-fotosintesis/rph-fotosintesis.webp'),
  );

  return new Response(new Uint8Array(image), {
    headers: { ...headers, 'Content-Type': 'image/webp' },
  });
}
