// packages/auth/src/internal.ts
//
// Host/runtime integration only (`@zenith/auth/internal`, #56).
// Canonical home of the registry-owner bridge: the higher runtime layer
// installs its AuthRegistryOwner here; application code must not use it.
// Direct relative import: these names are no longer exported from the
// package root, so a self-specifier facade over `@zenith/auth` cannot
// resolve them. Registry state itself is globalThis-keyed (see
// ./registry.ts), so the root bundle and this entry never diverge on the
// installed owner.
/** @internal */
export { setAuthRegistryOwner, type AuthRegistryOwner } from './registry';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name it;
 * `AuthRegistryStore` itself is public API (see `./registry-contract`).
 * @public
 */
export type { AuthRegistryStore } from './registry-contract';
