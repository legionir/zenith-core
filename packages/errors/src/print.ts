/** Dependency-inverted diagnostic transport. An installed host printer owns
 * delivery; with no printer installed, diagnostics fall back to the host
 * console so warnings/errors are visible instead of silently dropped. */
/** @internal Host-only transport; canonical entry is `@zenith/errors/internal`. */
export type HostSeverity = 'devgroup' | 'info' | 'warning' | 'error';
/** @internal Host-only transport; canonical entry is `@zenith/errors/internal`. */
export type HostPrinter = (
  severity: HostSeverity,
  options: { title: string; payload?: unknown },
) => void;
interface Lease {
  printer: HostPrinter;
  active: boolean;
  previous?: Lease;
}
const slot = Symbol.for('@zenith/errors/diagnostic-printer');
// Subpath/root bundles and ESM/CJS copies share the transport, not error history.
const host = globalThis as typeof globalThis & { [slot]?: Lease };
/** Internal integration point; stale/out-of-order cleanup never revives a dead sink. */
/** @internal Host-only transport; canonical entry is `@zenith/errors/internal`. */
export function setHostPrinter(printer: HostPrinter): () => void {
  const lease: Lease = { printer, active: true, previous: host[slot] };
  host[slot] = lease;
  return () => {
    if (!lease.active) return;
    lease.active = false;
    if (host[slot] !== lease) return;
    let previous = lease.previous;
    while (previous && !previous.active) previous = previous.previous;
    if (previous) host[slot] = previous;
    else delete host[slot];
  };
}
/** Without a configured transport error history/throws still work, silently. */
/** @public */
export function printToHost(severity: HostSeverity, title: string, payload?: unknown): void {
  const lease = host[slot];
  if (lease) {
    try {
      lease.printer(severity, { title, payload });
    } catch {
      /* Do not interrupt error delivery. */
    }
    return;
  }
  // No host transport installed (plain library use, tests): fall back to the
  // host console so deprecation warnings (#47: deprecate() is specified to
  // warn via the host console) and hub error logs are visible instead of being
  // silently swallowed. A configured printer always wins and suppresses
  // this fallback, so installed transports keep exclusive control.
  try {
    const consoleObject = (globalThis as { console?: Partial<Console> }).console;
    if (!consoleObject) return;
    const message = (payload as { message?: unknown } | null | undefined)?.message;
    const text = typeof message === 'string' && message !== title ? `${title} — ${message}` : title;
    const method: 'warn' | 'error' | 'group' | 'info' =
      severity === 'warning'
        ? 'warn'
        : severity === 'error'
          ? 'error'
          : severity === 'devgroup'
            ? 'group'
            : 'info';
    consoleObject[method]?.(text);
  } catch {
    /* Do not interrupt error delivery. */
  }
}
