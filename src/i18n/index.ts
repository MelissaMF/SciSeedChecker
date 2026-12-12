import es from './es.json';
import en from './en.json';

export type Locale = 'es' | 'en';
export type MessageKey = keyof typeof es;

const catalogs: Record<Locale, Record<MessageKey, string>> = {
  es: es as Record<MessageKey, string>,
  en: en as Record<MessageKey, string>,
};

const STORAGE_LOCALE = 'seedcheck.locale';

let current: Locale = 'es';

export function getLocale(): Locale {
  return current;
}

export function setLocale(locale: Locale): void {
  current = locale;
  try {
    localStorage.setItem(STORAGE_LOCALE, locale);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = locale;
}

export function initLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_LOCALE);
    if (saved === 'es' || saved === 'en') {
      current = saved;
      document.documentElement.lang = saved;
      return current;
    }
  } catch {
    /* ignore */
  }
  const nav = navigator.language?.toLowerCase() ?? 'es';
  current = nav.startsWith('en') ? 'en' : 'es';
  document.documentElement.lang = current;
  return current;
}

export function t(key: MessageKey): string {
  return catalogs[current][key] ?? catalogs.es[key] ?? key;
}
