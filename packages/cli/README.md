<p align="center">
  <a href="https://generaltranslation.com/docs/cli">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://generaltranslation.com/brand/gt-logo-dark.svg">
      <img alt="General Translation" src="https://generaltranslation.com/brand/gt-logo-light.svg" width="100" height="100">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://generaltranslation.com/docs/cli"><strong>Documentation</strong></a> · <a href="https://github.com/generaltranslation/gt/issues">Report Bug</a>
</p>

# gt

Command-line tool for General Translation's i18n platform.

## Installation

```bash
npm install gt --save-dev
```

## Quick Start

Set up your project:

```bash
npx gt init
```

In Vue and Svelte Vite projects, `gt init` and `gt configure` leave application source unchanged. To pass development credentials to your app, add `gtVue()` from `gt-vue/vite` or `gtSvelte()` from `gt-svelte/vite` to Vite's plugins.

Pass a local `loadTranslations` function to `initializeGT()` from the main package or `initializeGTSPA()` from its `/spa` entry. For CDN storage, run `npx gt configure --storage cdn` and remove that option. In Vue, install the plugin with `app.use(createGT({ locale }))`. Import standalone `t` and `m` only from `/spa` in an app initialized with `initializeGTSPA()`.

Generate translations:

```bash
npx gt translate
```

See the [full documentation](https://generaltranslation.com/docs/cli) for guides and API reference.
