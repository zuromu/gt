import { hashSource } from 'generaltranslation/id';
import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';
import * as main from '../src/index';
import * as spa from '../src/spa';
import * as testing from '../src/testing';
import Strings from './fixtures/Strings.svelte';
import { withoutComments } from './helpers';

it('replaces both application entries and renders a fixed catalog without a provider or loader', async () => {
  const mock: typeof main & typeof spa = testing;
  expect(Object.keys(mock).sort()).toEqual(
    [...Object.keys(main), ...Object.keys(spa)].sort()
  );
  const loadTranslations = vi.fn(async () => ({}));
  const hash = hashSource({ source: 'Saved', dataFormat: 'MESSAGE_TREE' });
  testing.initializeGT({
    defaultLocale: 'en',
    locale: 'fr',
    translations: { fr: { [hash]: 'Enregistré' } },
    loadTranslations,
  });
  await testing.setLocale('en');
  expect(withoutComments(render(Strings).body)).toContain(
    '<p class="msg">Enregistré</p>'
  );
  expect(testing.t`Saved`).toBe('Enregistré');
  expect((await testing.getMessages())(testing.msg`Saved`)).toBe('Enregistré');
  expect(await testing.tx`Missing`).toBe('Missing');
  await testing.initializeGTSPA({ defaultLocale: 'en', loadTranslations });
  expect(testing.t`Saved`).toBe('Saved');
  expect(loadTranslations).not.toHaveBeenCalled();
});
