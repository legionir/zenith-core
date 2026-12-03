// packages/i18n/src/internal.ts
//
// Test-only module-level reset (`@zenith/i18n/internal`, #56).
// Canonical home of __resetActiveI18n. Direct relative import: this name
// is no longer exported from the package root.
/** @internal */
export { __resetActiveI18n } from './core';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name them;
 * `I18n` itself is public API (see `./types`).
 * @public
 */
export type {
  I18n,
  I18nSignal,
  I18nReadonlySignal,
  TCallOptions,
  I18nParams,
  Messages,
  DetectContext,
} from './types';
