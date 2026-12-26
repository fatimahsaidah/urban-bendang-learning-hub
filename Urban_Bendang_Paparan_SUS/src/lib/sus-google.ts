import { importPKCS8, SignJWT } from 'jose';
import { summariseSusRows } from './sus';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEET_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly';

export function isSusSheetConfigured() {
  return !!(process.env.SUS_GOOGLE_SERVICE_ACCOUNT_JSON?.trim() &&
    /^[A-Za-z0-9_-]+$/.test(process.env.SUS_GOOGLE_SHEET_ID ?? '') &&
    /^\d+$/.test(process.env.SUS_GOOGLE_SHEET_GID ?? ''));
}

export async function readSusSheet() {
  const credentials = JSON.parse(process.env.SUS_GOOGLE_SERVICE_ACCOUNT_JSON ?? 'null');
  const sheetId = process.env.SUS_GOOGLE_SHEET_ID;
  const sheetTabId = Number(process.env.SUS_GOOGLE_SHEET_GID);
  if (credentials?.type !== 'service_account' || typeof credentials.client_email !== 'string' ||
      typeof credentials.private_key !== 'string' || !sheetId || !Number.isSafeInteger(sheetTabId)) {
    throw new Error('Invalid SUS Sheets configuration');
  }

  const key = await importPKCS8(credentials.private_key, 'RS256');
  const assertion = await new SignJWT({ scope: SHEET_SCOPE })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(credentials.client_email).setAudience(TOKEN_URL)
    .setIssuedAt().setExpirationTime('5m').sign(key);

  const tokenResponse = await fetch(TOKEN_URL, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!tokenResponse.ok) throw new Error('SUS Sheets sign-in failed');
  const token = await tokenResponse.json();
  if (typeof token.access_token !== 'string') throw new Error('Missing Sheets token');

  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values:batchGetByDataFilter?fields=valueRanges(valueRange(values))`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataFilters: [{ gridRange: { sheetId: sheetTabId } }],
      majorDimension: 'ROWS', valueRenderOption: 'FORMATTED_VALUE',
    }),
  });
  if (!response.ok) throw new Error('SUS Sheets read failed');
  const sheet = await response.json();
  const rows: unknown = sheet.valueRanges?.[0]?.valueRange?.values ?? [];
  if (!Array.isArray(rows) || !rows.every(row => Array.isArray(row))) throw new Error('Invalid sheet values');
  return summariseSusRows(rows.map(row => row.map(value => String(value ?? ''))));
}
