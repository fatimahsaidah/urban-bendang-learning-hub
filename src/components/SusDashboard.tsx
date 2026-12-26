"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useHubLanguage } from '@/components/HubLanguage';
import { SusImportError, summariseSusCsv, type SusSummary } from '@/lib/sus';

const FORM_URL = 'https://forms.gle/49FiWNnVEJJD7iD7';
const scoreBands = ['0–<20', '20–<40', '40–<60', '60–<80', '80–100'];
type Issue = { code: string; items?: number[] };

export default function SusDashboard({ active, sheetConfigured }: { active: boolean; sheetConfigured: boolean }) {
  const { t, language } = useHubLanguage();
  const [summary, setSummary] = useState<SusSummary | null>(null);
  const [source, setSource] = useState<'sheet' | 'csv' | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [busy, setBusy] = useState(false);
  const autoLoaded = useRef(false);
  const upload = useRef<HTMLInputElement>(null);
  const refresh = useCallback(async () => {
    setBusy(true);
    setIssue(null);
    try {
      const response = await fetch('/api/teacher/sus', { cache: 'no-store' });
      const result = await response.json();
      if (response.ok) {
        setSummary(result.summary);
        setSource('sheet');
      } else setIssue({ code: result.error, items: result.items });
    } catch {
      setIssue({ code: 'sheet' });
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (active && sheetConfigured && !autoLoaded.current) {
      autoLoaded.current = true;
      void refresh();
    }
  }, [active, sheetConfigured, refresh]);

  async function importFile(file?: File) {
    if (!file) return;
    if (upload.current) upload.current.value = '';
    setIssue(null);
    if (!/\.csv$/i.test(file.name) || file.size > 8_000_000) {
      setIssue({ code: 'file' });
      return;
    }
    setBusy(true);
    try {
      setSummary(summariseSusCsv(await file.text()));
      setSource('csv');
    } catch (error) {
      setIssue(error instanceof SusImportError ? { code: error.code, items: error.items } : { code: 'format' });
    } finally {
      setBusy(false);
    }
  }

  const errors: Record<string, string> = {
    empty: t('Tiada jadual respons untuk dibaca.', 'There is no response table to read.'),
    file: t('Pilih fail CSV yang tidak melebihi 8 MB.', 'Choose a CSV file no larger than 8 MB.'),
    format: t('Fail tidak dapat dibaca. Muat turun semula respons dalam format CSV.', 'Could not read the file. Download the responses again as CSV.'),
    consent: t('Lajur persetujuan tidak ditemui atau berulang. Gunakan jadual respons asal yang mengandungi persetujuan.', 'The consent column is missing or duplicated. Use the original response table with consent.'),
    items: t('Lajur SUS hilang atau berulang.', 'SUS columns are missing or duplicated.'),
    unauthorised: t('Sesi guru telah tamat. Log masuk semula untuk memuatkan keputusan.', 'Your teacher session has expired. Sign in again to load results.'),
    notConfigured: t('Sambungan Google Sheets belum dikonfigurasi. Cikgu masih boleh mengimport CSV.', 'Google Sheets is not configured. You can still import a CSV.'),
    sheet: t('Google Sheets tidak dapat dibaca. Semak tetapan dan kebenaran akses atau import CSV.', 'Could not read Google Sheets. Check the configuration and access or import a CSV.'),
  };
  const format = new Intl.NumberFormat(language === 'en' ? 'en-MY' : 'ms-MY', { maximumFractionDigits: 2 });
  const score = (value: number | null) => value === null ? '—' : format.format(value);

  return <section hidden={!active} id="sus-dashboard" className="panel p-5 md:p-7" aria-labelledby="sus-heading">
    <h2 id="sus-heading" className="text-2xl font-bold">{t('Kebolehgunaan SUS', 'SUS usability')}</h2>
    <p className="muted mt-2">{t('Lihat ringkasan kebolehgunaan Urban Bendang berdasarkan 10 item System Usability Scale (SUS).', 'View an Urban Bendang usability summary based on the ten System Usability Scale (SUS) items.')}</p>

    <div className="mt-5 flex flex-wrap items-center gap-2">
      <a className="secondary" href={FORM_URL} target="_blank" rel="noopener noreferrer">{t('Buka borang SUS ↗', 'Open SUS form ↗')}</a>
      {sheetConfigured && <button className="btn" type="button" disabled={busy} onClick={() => void refresh()}>{t('Muat semula daripada Sheets', 'Refresh from Sheets')}</button>}
      <button className="secondary" type="button" disabled={busy} onClick={() => upload.current?.click()}>{t('Import respons CSV', 'Import CSV responses')}</button>
      <input ref={upload} hidden type="file" accept=".csv,text/csv" aria-label={t('Pilih fail respons CSV', 'Choose a response CSV file')} onChange={event => void importFile(event.currentTarget.files?.[0])}/>
      {summary && <button className="secondary" type="button" disabled={busy} onClick={() => {setSummary(null);setSource(null);setIssue(null);}}>{t('Kosongkan paparan', 'Clear view')}</button>}
    </div>
    <p className="muted mt-3 text-sm">{t('Import fail CSV daripada Google Forms atau tab respons di Google Sheets. Jika dimuat turun sebagai ZIP, ekstrak fail CSV dahulu.', 'Import a CSV from Google Forms or the response tab in Google Sheets. If the download is a ZIP, extract the CSV first.')}</p>
    <p className="muted mt-1 text-sm">{t('Paparan ini hanya menunjukkan ringkasan. Fail CSV diproses dalam pelayar.', 'This view shows aggregate results only. CSV files are processed in your browser.')}</p>
    {busy && <p className="mt-3 text-sm" role="status">{t('Membaca respons…', 'Reading responses…')}</p>}
    {issue && <p className="mt-3 rounded-xl bg-[var(--peach)] p-3 text-sm" role="alert">
      {errors[issue.code] || errors.sheet}{issue.items?.length ? ` ${t('Item:', 'Items:')} ${issue.items.join(', ')}.` : ''}
      {summary ? ` ${t('Ringkasan sebelumnya masih dipaparkan.', 'The previous summary is still displayed.')}` : ''}
    </p>}

    {summary ? <div className="mt-6" aria-live="polite">
      <p className="mb-3 text-sm font-semibold">{t('Sumber:', 'Source:')} {source === 'sheet' ? 'Google Sheets' : t('Fail CSV', 'CSV file')}</p>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [t('Purata skor SUS', 'Mean SUS score'), score(summary.mean) + (summary.mean === null ? '' : ' / 100')],
          [t('Median skor SUS', 'Median SUS score'), score(summary.median) + (summary.median === null ? '' : ' / 100')],
          [t('Respons dianalisis', 'Responses analysed'), format.format(summary.valid)],
          [t('Julat skor', 'Score range'), summary.low === null ? '—' : `${score(summary.low)}–${score(summary.high)}`],
        ].map(([label, value]) => <div key={label} className="rounded-xl border border-[var(--line)] bg-[var(--lilac)] p-4">
          <dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
        </div>)}
      </dl>
      {summary.valid > 0 ? <figure className="mt-6 rounded-xl border border-[var(--line)] p-4">
        <figcaption className="mb-3 font-semibold">{t('Taburan skor SUS', 'Distribution of SUS scores')}</figcaption>
        <ul className="space-y-2">
          {scoreBands.map((band, index) => <li key={band} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span>{band}</span><div aria-hidden="true" className="overflow-hidden rounded-full bg-[var(--lilac)]">
              <div className="h-3 rounded-full bg-[var(--purple)]" style={{ width: (summary.distribution[index] / summary.valid * 100) + '%' }}/>
            </div><span className="text-right tabular-nums">{format.format(summary.distribution[index])}<span className="sr-only"> {t('respons', 'responses')}</span></span>
          </li>)}
        </ul>
      </figure> : <p className="mt-4 text-sm font-medium">{t('Tiada respons lengkap dengan persetujuan untuk dikira.', 'There are no complete consenting responses to score.')}</p>}
      <p className="muted mt-4 text-sm">
        {t('Tidak dikira:', 'Excluded:')} {summary.declined} {t('tidak bersetuju', 'declined')} · {summary.unconfirmed} {t('persetujuan tidak dapat disahkan', 'unconfirmed consent')} · {summary.incomplete} {t('jawapan tidak lengkap atau tidak sah', 'incomplete or invalid')}
      </p>
      <p className="muted mt-1 text-sm">{t('Skor SUS berada pada skala 0 hingga 100. Skor ini mengukur persepsi kebolehgunaan.', 'SUS scores range from 0 to 100 and reflect perceived usability.')}</p>
    </div> : !busy && !issue && <p className="muted mt-5 text-sm">
      {sheetConfigured ? t('Muatkan keputusan daripada Google Sheets atau pilih fail CSV.', 'Load results from Google Sheets or choose a CSV file.') : t('Belum ada respons dimuatkan. Import CSV untuk melihat ringkasan.', 'No responses loaded. Import a CSV to see the summary.')}
    </p>}
  </section>;
}
