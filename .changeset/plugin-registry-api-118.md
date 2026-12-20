---
"@zenith/runtime": minor
---

#118: plugin registry now exposes the shared registry shape — `getPlugin(name)`,
`hasPlugin(name)` and `listPlugins()` (keyed by `plugin.name`), matching
`getAction`/`hasAction`/`listActions` and `getComponent`/`hasComponent`/`listComponents`.

`resetForTesting()` (@zenith/testing) now clears the plugin registry and its
install locks through the global reset registry, so a plugin can be installed
again after a reset. See DEC-043.
