import {
  I18nCache,
  getI18nCache,
  getI18nConfig,
  initializeI18nConfig,
  setI18nCache,
} from 'gt-i18n/internal';
import { addRuntimeCredentials } from 'gt-i18n/internal/credentials';
import {
  createDiagnosticMessage,
  formatDiagnosticErrorDetails,
} from 'generaltranslation/diagnostics';
import type { InitializeGTOptions, TranslationsSnapshot } from '../types';

/**
 * Initialize once per module on both the server and the client. Calling again replaces the configuration and cache.
 * @param config - Source and target locales, translation loader and cache settings.
 */
export function initializeGT(config: InitializeGTOptions): void {
  const runtimeConfig = addRuntimeCredentials(config ?? {}, 'gt-vue');
  initializeI18nConfig(runtimeConfig);
  setI18nCache(
    new I18nCache({
      ...runtimeConfig,
      cacheExpiryTime:
        typeof window === 'undefined' ? runtimeConfig.cacheExpiryTime : null,
    })
  );
}

/**
 * Load a serializable snapshot for SSR and hydration. A failed locale is omitted.
 * @param locale - Locale to match against the configured locales.
 */
export async function getTranslationsSnapshot(
  locale: string
): Promise<TranslationsSnapshot> {
  const target = getI18nConfig().resolveSupportedLocale(locale);
  try {
    return { [target]: await getI18nCache().loadTranslationsOrThrow(target) };
  } catch (error) {
    console.warn(
      createDiagnosticMessage({
        source: 'gt-vue',
        severity: 'Warning',
        whatHappened: `Translations could not be loaded for "${target}"`,
        wayOut: 'Source content will render as a fallback',
        details: formatDiagnosticErrorDetails(error),
      })
    );
    return {};
  }
}
