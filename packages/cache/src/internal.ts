// packages/cache/src/internal.ts
//
// Test/host reset hook (`@zenith/cache/internal`, #56).
// Canonical home of resetCachesInternal; the canonical use is
// onGlobalReset/resetForTesting. The registry module registers its own
// onGlobalReset hook (see ./registry.ts), so a global reset reaches
// whichever copy of the registry loaded. Direct relative import: this
// name is no longer exported from the package root.
/** @internal */
export { resetCachesInternal } from './registry';
