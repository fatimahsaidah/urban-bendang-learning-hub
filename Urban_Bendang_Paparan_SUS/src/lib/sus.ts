// Match the substantive text because Forms prefixes grid rows with their section title.
const ITEM_KEYS = [
  'ingin menggunakan hub ini dengan kerap',
  'hub ini lebih rumit daripada yang sepatutnya',
  'hub ini mudah digunakan',
  'kemahiran teknikal untuk menggunakan hub ini',
  'berfungsi dengan baik apabila digunakan bersama',
  'tidak konsisten antara satu bahagian dengan bahagian yang lain',
  'belajar menggunakan hub ini dengan sangat cepat',
  'penggunaan hub ini sangat menyusahkan',
  'sangat yakin ketika menggunakan hub ini',
  'perlu belajar banyak perkara sebelum dapat mula menggunakan hub ini',
];

type ImportErrorCode = 'empty' | 'format' | 'consent' | 'items';

export class SusImportError extends Error {
  constructor(readonly code: ImportErrorCode, readonly items: number[] = []) {
    super(code);
  }
}

export type SusSummary = {
  valid: number;
  declined: number;
  unconfirmed: number;
  incomplete: number;
  mean: number | null;
  median: number | null;
  low: number | null;
  high: number | null;
  distribution: number[];
};

function rowsFromCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;
  let closed = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"') {
        if (input[i + 1] === '"') { value += '"'; i++; }
        else { quoted = false; closed = true; }
      } else value += c;
    } else if (c === ',' || c === '\r' || c === '\n') {
      row.push(value);
      value = '';
      closed = false;
      if (c !== ',') {
        rows.push(row);
        row = [];
        if (c === '\r' && input[i + 1] === '\n') i++;
      }
    } else if (c === '"') {
      if (value || closed) throw new SusImportError('format');
      quoted = true;
    } else {
      if (closed) throw new SusImportError('format');
      value += c;
    }
  }
  if (quoted) throw new SusImportError('format');
  if (row.length || value.length || closed) rows.push([...row, value]);
  return rows.filter(fields => fields.some(field => field.trim()));
}

const normalise = (value = '') => value.normalize('NFKC').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const ratings = new Map(Object.entries({
  '1': 1, '2': 2, '3': 3, '4': 4, '5': 5,
  'sangat tidak bersetuju': 1, 'sangat tidak setuju': 1,
  'tidak bersetuju': 2, 'tidak setuju': 2,
  'neutral': 3, 'tidak pasti': 3, 'neither agree nor disagree': 3,
  'bersetuju': 4, 'setuju': 4, 'sangat bersetuju': 5, 'sangat setuju': 5,
  'strongly disagree': 1, 'disagree': 2, 'agree': 4, 'strongly agree': 5,
}));
const yes = new Set(['saya bersetuju', 'saya setuju', 'bersetuju', 'setuju', 'i agree', 'i consent']);
const no = new Set(['saya tidak bersetuju', 'saya tidak setuju', 'tidak bersetuju', 'tidak setuju', 'i disagree', 'i do not consent']);

export function summariseSusCsv(csv: string): SusSummary {
  return summariseSusRows(rowsFromCsv(csv));
}

export function summariseSusRows(data: string[][]): SusSummary {
  const [header, ...rows] = data;
  if (!header) throw new SusImportError('empty');
  const columns = header.map(normalise);
  const matches = (predicate: (value: string) => boolean) => columns.flatMap((col, index) => predicate(col) ? [index] : []);
  const consent = matches(col => /(?:bersetuju untuk menyertai|bersetuju menyertainya secara sukarela|persetujuan penyertaan|^consent$)/.test(col));
  if (consent.length !== 1) throw new SusImportError('consent');

  const itemColumns = ITEM_KEYS.map((key, index) => matches(col => col.includes(key) ||
    new RegExp(`^(?:sus(?: item)?|item|q)\\s*${index + 1}$`).test(col)));
  const invalidItems = itemColumns.flatMap((indices, index) => indices.length !== 1 ? [index + 1] : []);
  if (invalidItems.length) throw new SusImportError('items', invalidItems);
  const indices = itemColumns.map(([index]) => index);
  if (new Set(indices).size !== 10) throw new SusImportError('items');

  const summary: SusSummary = {
    valid: 0, declined: 0, unconfirmed: 0, incomplete: 0,
    mean: null, median: null, low: null, high: null, distribution: [0, 0, 0, 0, 0],
  };
  const scores: number[] = [];

  for (const row of rows) {
    if (!row.some(value => value.trim())) continue;
    const agreement = normalise(row[consent[0]]);
    if (no.has(agreement)) { summary.declined++; continue; }
    if (!yes.has(agreement)) { summary.unconfirmed++; continue; }

    const values = indices.map(index => ratings.get(normalise(row[index])) ?? 0);
    if (values.includes(0)) { summary.incomplete++; continue; }

    const score = values.reduce((sum, value, index) => sum + (index % 2 ? 5 - value : value - 1), 0) * 2.5;
    scores.push(score);
    summary.distribution[Math.min(4, Math.floor(score / 20))]++;
  }

  summary.valid = scores.length;
  if (scores.length) {
    scores.sort((a, b) => a - b);
    const middle = Math.floor(scores.length / 2);
    summary.mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    summary.median = scores.length % 2 ? scores[middle] : (scores[middle - 1] + scores[middle]) / 2;
    summary.low = scores[0];
    summary.high = scores[scores.length - 1];
  }

  return summary;
}
