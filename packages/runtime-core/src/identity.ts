import type { App } from './types';
import { getCurrentApp } from './scope';

/**
 * Explicit id scope, serialized by its seed/count — never by an ambient
 * request singleton. Local to runtime-core (#148): the L3 core must not
 * depend on @zenith/a11y (a higher layer); the implementation is a small
 * pure counter, identical in behaviour to the a11y one.
 * @public
 */
export interface AppIdScope {
  next(prefix?: string): string;
  readonly count: number;
}

/**
 * @deprecated Use `AppIdScope` (#50: one unique public type name per
 * package; the `IdScope` name stays canonical in `@zenith/a11y`).
 * @public
 */
export type IdScope = AppIdScope;

/** @public */
export function createIdScope(prefix = 'zen-id', seed = 0): AppIdScope {
  let count = seed;
  return {
    next: (name = prefix) => `${name}-${++count}`,
    get count() {
      return count;
    },
  };
}

const fallbackIds = createIdScope();

const idScopes = new WeakMap<App, AppIdScope>();
/** Legacy prefix signature retained; explicit scopes live in @zenith/a11y.
 * @public
 */
export function useId(prefix = 'zen-id'): string {
  const app = getCurrentApp();
  if (!app) return fallbackIds.next(prefix);
  let scope = idScopes.get(app);
  if (!scope) {
    scope = createIdScope();
    idScopes.set(app, scope);
  }
  return scope.next(prefix);
}
