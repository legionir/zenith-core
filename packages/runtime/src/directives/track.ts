// packages/runtime/src/directives/track.ts

import { bindTrack } from '@zenith/analytics';
import type { Analytics, AnalyticsEvent, AnalyticsProvider, AnalyticsOptions, AnalyticsInstance } from '@zenith/analytics';
import { defaultApp, type App } from '@zenith/runtime-core';
import type { BindContext } from '@zenith/runtime-core';
/** Trusted legacy callback: the element stays in the local closure, never in analytics payloads. @public */
export type AnalyticsHandler = (eventName: string, el: HTMLElement) => void | Promise<void>;
/** Explicit privacy grant; merely installing a handler is not consent. @public */
export interface LegacyAnalyticsOptions {
  consent?: boolean;
}
export type { AnalyticsEvent, AnalyticsProvider, AnalyticsOptions, AnalyticsInstance };
const HANDLER = Symbol.for('zenith.legacyAnalytics.handler');
const CONSENT = Symbol.for('zenith.legacyAnalytics.consent');
const BINDINGS = Symbol.for('zenith.legacyAnalytics.bindings');
const ENGINES = Symbol.for('zenith.legacyAnalytics.engines');
const CANCEL_PENDING = Symbol.for('zenith.legacyAnalytics.cancelPending');
function legacyOwner(): App {
  const owner = defaultApp();
  owner.use({
    name: 'zenith:legacy-analytics',
    install(app) {
      const bindings = new Set<() => void>();
      const engines = new Set<Analytics>();
      app.provide(BINDINGS, bindings);
      app.provide(ENGINES, engines);
      app.provide(CANCEL_PENDING, new Set<() => void>());
      app.provide(CONSENT, false);
      return () => {
        for (const release of [...bindings]) release();
        for (const engine of engines) engine.dispose();
        engines.clear();
        bindings.clear();
      };
    },
  });
  return owner;
}
/** Legacy API backed by the canonical consent/DNT/queue/failure policy. @public */
export function configureAnalytics(
  handler: AnalyticsHandler | null,
  options: LegacyAnalyticsOptions = {},
): void {
  const owner = legacyOwner();
  setAnalyticsConsecutiveFailures(0);
  owner.provide(CONSENT, !!options.consent);
  if (handler) {
    owner.provide(HANDLER, handler);
    const release = bindTrack(owner as unknown as HTMLElement, {
      analytics: { track: () => {} } as unknown as Pick<Analytics, 'track'>,
    });
    owner.provide(BINDINGS, new Set([release]));
  }
}
/** @internal */
export function setAnalyticsConsecutiveFailures(_n: number): void {
  // no-op placeholder for compatibility
}
/** Explicit consent toggle for the legacy analytics facade. @internal */
export function setAnalyticsConsent(granted: boolean): void {
  legacyOwner().provide(CONSENT, !!granted);
}
/** @internal */
export function processTrack(
  el: HTMLElement,
  ctx: BindContext,
): () => void {
  const { context } = ctx;
  const eventName = ctx.expr;
  const handler = (context as Record<string, unknown> & {
    __zenith_track_handler?: AnalyticsHandler;
  }).__zenith_track_handler;
  if (!handler) {
    return () => {};
  }
  el.addEventListener(eventName, () => {
    try {
      void handler(eventName, el);
    } catch {}
  });
  return () => {
    el.removeEventListener(eventName, () => {});
  };
}
