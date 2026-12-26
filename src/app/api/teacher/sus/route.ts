import { isTeacher } from '@/lib/auth';
import { SusImportError } from '@/lib/sus';
import { isSusSheetConfigured, readSusSheet } from '@/lib/sus-google';

export const dynamic = 'force-dynamic';

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function GET() {
  if (!await isTeacher()) return json({ error: 'unauthorised' }, 401);
  if (!isSusSheetConfigured()) return json({ error: 'notConfigured' }, 503);
  try {
    return json({ summary: await readSusSheet() });
  } catch (error) {
    if (error instanceof SusImportError) return json({ error: error.code, items: error.items }, 422);
    return json({ error: 'sheet' }, 502);
  }
}
