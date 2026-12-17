import { createDiagnosticMessage } from 'generaltranslation/diagnostics';
import {
  getI18nConfig,
  tellListeners,
  type LocaleCandidates,
} from 'gt-i18n/internal';
import {
  getBrowserCookieValue,
  setBrowserCookieValue,
} from 'gt-i18n/internal/cookies';
import type { GTState } from './state.svelte';

let root: GTState | undefined;
export let spa: GTState | undefined;

export function setBrowserState(state: GTState | undefined): void {
  root = spa = state;
}

export function detectLocale(locale: LocaleCandidates): string {
  const config = getI18nConfig();
  const cookie = getBrowserCookieValue(config.getLocaleCookieName());
  return config.resolveSupportedLocale([
    ...(Array.isArray(locale) ? locale : locale ? [locale] : []),
    ...(cookie ? [cookie] : []),
    ...navigator.languages,
  ]);
}

export function mountRoot(state: GTState, isSPA = false): () => void {
  if (isSPA) setBrowserState(state);
  else root = state;
  syncBrowser(state, false);
  return () => {
    if (root === state) root = undefined;
  };
}

export function syncBrowser(state: GTState, changed: boolean): void {
  if (root !== state || !state.mounted) return;
  const locale = state.locale;
  const config = getI18nConfig();
  document.documentElement.lang = config.resolveCanonicalLocale(locale);
  document.documentElement.dir = config.getLocaleDirection(locale);
  setBrowserCookieValue(config.getLocaleCookieName(), locale);
  if (!changed) return;
  tellListeners(locale);
  // Module-level SPA messages cannot be recomputed by a reactive render.
  if (state === spa) globalThis.location.reload();
}

/** The active browser locale, or the configured default outside the browser. */
export function getLocale(): string {
  return root?.locale ?? getI18nConfig().getDefaultLocale();
}

/**
 * Returns the properties of a locale.
 * @param locale - Locale to inspect, or the active browser locale if omitted.
 */
export function getLocaleProperties(locale = getLocale()) {
  return getI18nConfig().getLocaleProperties(locale);
}

/**
 * Changes the root browser locale after its translations load. An SPA reloads the page.
 * @param locale - Requested locale or locales in order of preference.
 */
export async function setLocale(
  locale: NonNullable<LocaleCandidates>
): Promise<void> {
  if (!root) {
    throw new Error(
      createDiagnosticMessage({
        source: 'gt-svelte',
        severity: 'Error',
        whatHappened: 'Cannot change the locale without a browser runtime',
        fix: 'Mount <GTProvider> or await initializeGTSPA() first',
      })
    );
  }
  await root.setLocale(locale);
}
