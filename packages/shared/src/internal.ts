// packages/shared/src/internal.ts
//
// Lower-layer adapter integration only (`@zenith/shared/internal`, #56).
// Canonical home of the registry-owner provider bridge: adapters resolve
// an owner without importing runtime-core. Direct relative imports: these
// names are no longer exported from the package root, so a self-specifier
// facade over `@zenith/shared` cannot resolve them. Provider state itself
// is globalThis-keyed (see ./registry.ts), so the root bundle and this
// entry never diverge on the installed provider.
/** @internal */
export { registerRegistryOwnerProvider, type RegistryOwner } from './registry';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name them;
 * both are public API (see `./registry`, `./types`).
 * @public
 */
export type { ReferenceRegistry } from './registry';
/** @public */
export type { Cleanup, Disposable } from './types';
