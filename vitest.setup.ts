// Test host printer for the diagnostic transport (`@zenith/errors`).
//
// Production hosts install their own printer (e.g. `installDiagnosticLogger`
// from `@zenith/logger`, wired by `installRegistryOwnerProvider()` /
// `setLogLevel()`); the errors package deliberately never writes to a host
// console on its own. Vitest has no host, so without this file every
// `deprecate()` call — and every warning-severity `emitError` (e.g.
// ZEN-0201/ZEN-0301 duplicate-instance warnings) — is silently swallowed by
// `printToHost`, and the many tests that spy on `console.warn` see nothing.
//
// This setup installs the minimal test host: `warning` diagnostics are
// forwarded to `console.warn` and `error` diagnostics to `console.error`
// (resolved dynamically at call time, so `vi.spyOn(console, ...)` and
// `globalThis.console` replacements in tests observe them). Other severities
// are left alone so hub info/devgroup logging does not leak into tests.
//
// A test that installs its own printer via `setHostPrinter` shadows this one
// through the lease stack and restores it on cleanup.
import { setHostPrinter } from '@zenith/errors/internal';

setHostPrinter((severity, { title, payload }) => {
  if (severity === 'warning') console.warn(title);
  // 'error' is forwarded too: hub error logging (e.g. the scheduler's
  // runaway-protection message) is specified to reach console.error, and
  // with no forwarding it is silently swallowed by this printer. The
  // message lives in the payload for dev-mode rich logs, so append it.
  else if (severity === 'error') {
    const detail =
      payload && typeof payload === 'object' && 'message' in payload
        ? (payload as { message?: unknown }).message
        : undefined;
    console.error(typeof detail === 'string' && detail !== title ? `${title} — ${detail}` : title);
  }
});
