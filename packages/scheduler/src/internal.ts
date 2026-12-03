// packages/scheduler/src/internal.ts
//
// Test-only scheduler tracking reset (`@zenith/scheduler/internal`, #56).
// Canonical home of resetSchedulerInstanceTrackingForTesting. Direct
// relative import: this name is no longer exported from the package root.
// Instance-tracking state is globalThis-keyed (see ./scheduler-state.ts),
// so the root bundle and this entry share one registry.
/** @internal */
export { resetSchedulerInstanceTrackingForTesting } from './scheduler-state';
