'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from './i18n';
const Context = createContext<{ language: Language; changeLanguage: (value: Language) => void } | null>(null);
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('th');
  useEffect(() => { try { const saved = localStorage.getItem('japung-language'); if (saved === 'th' || saved === 'en' || saved === 'ja') setLanguage(saved); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  function changeLanguage(value: Language) { setLanguage(value); try { localStorage.setItem('japung-language', value); } catch {} }
  return <Context.Provider value={{ language, changeLanguage }}>{children}</Context.Provider>;
}
export function useLanguage() { const context = useContext(Context); if (!context) throw new Error('LanguageProvider missing'); return context; }
