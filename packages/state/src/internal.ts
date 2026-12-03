// packages/state/src/internal.ts
//
// Host/testing integration only (`@zenith/state/internal`, #56).
// Canonical home of the effect-context host hooks and the instance
// registry. Direct relative imports: the root no longer exports these
// names, so the self-specifier facade over `@zenith/state` cannot resolve
// them. Context/instance state is globalThis-keyed (see ./context.ts),
// so the root bundle and this entry share one store.
// `resetErrorHubForTesting` is owned by `@zenith/errors` and re-exported
// here for state-internal consumers, as the root used to do.
/** @internal */
export {
  setEffectContextStore,
  isGlobalObservationEnabled,
  resetStateInstanceTrackingForTesting,
  type EffectContext,
} from './context';
/** @internal */
export { getEffectPriority } from './effect';
/** @internal */
export { registerStateInstance } from './error';
/** @internal */
export { resetErrorHubForTesting } from '@zenith/errors/internal';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name them;
 * both are public API (see `./context`, `./effect-subscriber`).
 * @public
 */
export type { Owner } from './context';
/** @public */
export type { EffectSubscriber } from './effect-subscriber';
