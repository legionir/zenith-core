/**
 * Demo entry facade over the Zenith UI Kit.
 *
 * Bundled by `scripts/build-demos.mjs` into each demo's `dist/app.js`, so the
 * demo pages consume the same source components, reactivity bridge and i18n
 * utilities as the documentation portal.
 */
import { registerComponents } from '../../zenith/components';

export { registerComponents };
export { zenSignal, zenComputed, zenEffect, zenBatch, zenUntrack } from '../../zenith/core/zen-signals';
export { zenErrorBoundary, ZenErrorBoundary } from '../../zenith/core/zen-error-boundary';
export { ZenI18n, ZenNumberFormat, JalaliDate } from '../../zenith/i18n';
export { ZenDataTable } from '../../zenith/components/zen-data-table';
export { ToastManager } from '../../zenith/components/zen-toast';
export { UIManager } from '../../zenith/components/zen-dialog';
