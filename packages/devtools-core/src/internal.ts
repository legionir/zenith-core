// packages/devtools-core/src/internal.ts
//
// Host integration only (`@zenith/devtools-core/internal`, #56).
// Canonical home of the registry reset hook and the core-options helper.
// Direct relative imports: these names are no longer exported from the
// package root, so a self-specifier facade over `@zenith/devtools-core`
// cannot resolve them. The registry module registers its own
// onGlobalReset hook (see ./core-registry.ts).
/** @internal */
export { clearDevtoolsRegistryInternal } from './core-registry';
/** @internal */
export { devtoolsCoreOptions } from './core-options';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name it;
 * `DevtoolsCoreOptions` itself is public API (see `./core-options`).
 * @public
 */
export type { DevtoolsCoreOptions } from './core-options';
