"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Language = 'ms' | 'en';
type LanguageState = { language: Language; t: (ms: string, en: string) => string };
const LanguageContext = createContext<LanguageState>({ language: 'ms', t: ms => ms });

export function useHubLanguage() {
  return useContext(LanguageContext);
}

export default function HubLanguage({ initial, children }: { initial: Language; children: ReactNode }) {
  const [language, setLanguage] = useState(initial);
  const t = useCallback((ms: string, en: string) => language === 'en' ? en : ms, [language]);
  function change(next: Language) {
    document.cookie = 'ubi_language=' + next + '; Path=/; Max-Age=31536000; SameSite=Lax' +
      (location.protocol === 'https:' ? '; Secure' : '');
    document.documentElement.lang = next;
    setLanguage(next);
  }

  return (
    <LanguageContext.Provider value={{ language, t }}>
      <div className="container flex justify-end pt-3" role="group" aria-label={t('Bahasa paparan', 'Display language')}>
        <button type="button" lang="en" aria-label="English (BI)" aria-pressed={language === 'en'} onClick={() => change('en')} className={language === 'en' ? 'btn' : 'secondary'}>BI</button>
        <button type="button" lang="ms" aria-label="Bahasa Melayu (BM)" aria-pressed={language === 'ms'} onClick={() => change('ms')} className={language === 'ms' ? 'btn' : 'secondary'}>BM</button>
      </div>
      {children}
    </LanguageContext.Provider>
  );
}
