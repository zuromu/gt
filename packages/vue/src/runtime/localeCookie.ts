import {
  getBrowserCookieValue,
  setBrowserCookieValue,
} from 'gt-i18n/internal/cookies';
import { getI18nConfig, type ConfiguredLocale } from 'gt-i18n/internal';
import type { CreateGTOptions } from '../types';

export function createCookieBackedLocale(
  { locale, translations }: CreateGTOptions,
  reload: boolean
) {
  const config = getI18nConfig();
  const localeCookieName = config.getLocaleCookieName();
  const browser = typeof document !== 'undefined';
  const preferences =
    typeof window === 'undefined' ? [] : (window.navigator?.languages ?? []);
  const readCookie = () => getBrowserCookieValue(localeCookieName);
  const fallback = config.resolveSupportedLocale(locale);
  let current =
    !browser || translations !== undefined
      ? fallback
      : config.resolveSupportedLocale([
          ...(typeof locale === 'string' ? [locale] : (locale ?? [])),
          readCookie() ?? '',
          ...preferences,
        ]);

  function persist(next: string) {
    setBrowserCookieValue(localeCookieName, next);
    if (browser && document.documentElement) {
      document.documentElement.lang = config.resolveCanonicalLocale(next);
      document.documentElement.dir = config.getLocaleDirection(next);
    }
    // Browsers can silently ignore the write. Only a later external change overrides the selection.
    return readCookie();
  }
  let savedCookie = persist(current);

  return {
    getLocale() {
      // A hydration snapshot and module-level SPA translations belong to one fixed locale.
      if (!browser || reload || translations !== undefined) return current;
      const cookie = readCookie();
      if (cookie === savedCookie) return current;
      return cookie ? config.resolveSupportedLocale(cookie) : fallback;
    },
    setLocale(next: ConfiguredLocale) {
      if (reload) {
        setBrowserCookieValue(localeCookieName, next);
        window.location.reload();
      } else {
        current = next;
        savedCookie = persist(next);
      }
    },
  };
}
