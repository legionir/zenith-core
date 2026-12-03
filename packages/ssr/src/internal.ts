// packages/ssr/src/internal.ts
//
// Host/adapter integration only (`@zenith/ssr/internal`, #56).
// Canonical home of the AsyncLocalStorage/DOM-globals surface.
// Direct relative imports: the root no longer exports these names.
// Single live copy: the root's render modules import `domAls` from this
// entry (via the `@zenith/ssr/internal` self-specifier), so the ALS
// instance adapters read is the one the renderer writes.
/** @internal */
export {
  domAls,
  getDOMGlobals,
  installDOMGlobalGetters,
  isAsyncLocalStorageAvailable,
  createAsyncContextStore,
  getSSRRuntimeEnv,
  type AsyncContextStore,
  type DOMGlobals,
} from './dom-context';
/**
 * Re-exported (GH#56) so the internal entry's signatures can name them;
 * both are public API (see `./dom-types`, `./server-component-types`).
 * @public
 */
export type { SSRDOMWindow, SSRDocument } from './dom-types';
/** @public */
export type { ServerComponent } from './server-component-types';
