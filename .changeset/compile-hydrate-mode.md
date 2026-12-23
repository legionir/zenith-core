---
'@zenith/compiler': major
'@zenith/unplugin-zenith': minor
---

unplugin-zenith / vite-plugin: the HTML compiler hydrates by default.

The build-time compiler used to strip directives from the HTML and append a
generated render() of the whole body into `document.body`, bound to
`window.__ZENITH_CONTEXT__`. The static body stayed in the page, so every
element existed twice (two `#app`, ZEN-905), and an app that boots itself with
`Zen.start(root, state)` lost its directives and its state.

- `CompileOptions.mode` (`'hydrate' | 'render'`, default `'hydrate'`).
- `hydrate`: the authored DOM is kept and bound in place. Directives are still
  compiled at build time for validation (expression syntax, `stateTypes`,
  `strict`). A page with its own module script owns the runtime and gets no
  extra module; a page without one gets a small bootstrap that runs
  `Zen.start(document.body, window.__ZENITH_STATE__)`.
- `render`: the old compiler-owned output, now without the duplicate: the body
  markup is replaced by the render module. On a page that loads its own module
  script it falls back to `hydrate` with a warning.
- Scaffold templates drop the `compile: { enabled: false }` workaround.
