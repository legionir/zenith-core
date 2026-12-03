// packages/notifications/src/internal.ts
//
// Test/host reset hook (`@zenith/notifications/internal`, #56).
// Canonical home of resetNotificationsInternal; the canonical use is
// onGlobalReset/resetForTesting. The notifications module registers its
// own onGlobalReset hook (see ./notifications.ts), so a global reset
// reaches whichever copy loaded. Direct relative import: this name is no
// longer exported from the package root.
/** @internal */
export { resetNotificationsInternal } from './notifications';
