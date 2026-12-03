// packages/runtime/src/internal.ts
//
// Granular hydration helpers (`@zenith/runtime/internal`, #56).
// Canonical home of the hydrate* functions: they attach reactive effects
// to existing SSR-rendered DOM nodes one binding at a time. Application
// code should use the top-level `hydrate` (which stays public); these
// granular helpers are host/adapter integration surface. Direct relative
// imports: these names are no longer exported from the package root.
// The helpers are pure functions over their arguments, so the root
// bundle's copy (used by ./hydration-root.ts) and this entry cannot
// diverge on shared state.
/** @internal */
export {
  hydrateText,
  hydrateTextExpr,
  hydrateHtml,
  hydrateHtmlExpr,
  hydrateHtmlTrusted,
  hydrateShow,
  hydrateShowExpr,
  hydrateIf,
  hydrateBind,
  hydrateBindExpr,
  hydrateModel,
} from './hydration-values';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name them;
 * both are public API (see `./hydration-types`).
 * @public
 */
export type { CompiledExpr, DisposeFn } from './hydration-types';
