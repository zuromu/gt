import { initializeTestCatalog } from 'gt-i18n/internal';
import { setBrowserState } from './runtime/browser';
import { GTState } from './runtime/state.svelte';
import type { tx as runtimeTx, TxOptions } from './runtime/tx.js';
import { t, type InitializeGTSPAParams } from './spa.js';

export * from './index.js';
export * from './spa.js';
export { default as GTProvider } from './components/TestProvider.svelte';

class TestState extends GTState {
  override async setLocale(): Promise<void> {}
}

/** Render a fixed locale with an optional catalog, without a loader or provider. */
export function initializeGT(
  config: Parameters<typeof initializeTestCatalog>[0]
): void {
  const { locale, translations } = initializeTestCatalog(config);
  const state = new TestState(locale);
  state.hydrate(locale, translations[locale] ?? {});
  setBrowserState(state);
}

export async function initializeGTSPA(
  config: InitializeGTSPAParams
): Promise<void> {
  initializeGT(config);
}

/** A missing translation in a test renders source instead of contacting the runtime service. */
export const tx = ((
  first: TemplateStringsArray | TxOptions,
  ...holes: never[]
) => {
  if ('raw' in first) return Promise.resolve(t(first, ...holes));
  return async (strings: TemplateStringsArray, ...values: never[]) =>
    t(first)(strings, ...values);
}) as typeof runtimeTx;
