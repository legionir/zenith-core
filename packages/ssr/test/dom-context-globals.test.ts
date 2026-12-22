// Regression coverage for the SSR host-global getters (#65).
//
// `installDOMGlobalGetters` publishes request-scoped DOM globals on `globalThis`.
// A request store is created before the DOM exists and therefore holds placeholder
// `undefined` values for `Event`/`MouseEvent`/`KeyboardEvent`. Returning that
// `undefined` poisons the host global: any third-party module evaluated inside the
// render window (Node's bundled undici, npm undici inside jsdom >= 28) then throws
// "Class extends value undefined is not a constructor or null" while it reads
// `Event` at module scope.
import { describe, it, expect } from 'vitest';
import { domAls } from '@zenith/ssr/internal';
import { installDOMGlobalGetters, type DOMGlobals } from '../src/dom-context';

class FakeEvent {}
class FakeMouseEvent {}

describe('SSR DOM global getters', () => {
  it('publishes the request-scoped value while a store is active', () => {
    installDOMGlobalGetters();
    const store = { Event: FakeEvent, MouseEvent: FakeMouseEvent } as unknown as DOMGlobals;
    const seen = domAls.run(store, () => ({
      event: (globalThis as unknown as { Event: unknown }).Event,
      mouse: (globalThis as unknown as { MouseEvent: unknown }).MouseEvent,
    }));
    expect(seen.event).toBe(FakeEvent);
    expect(seen.mouse).toBe(FakeMouseEvent);
  });

  it('keeps the host globals intact while the store still holds placeholders', () => {
    installDOMGlobalGetters();
    const store = { Event: undefined, MouseEvent: undefined } as unknown as DOMGlobals;
    const types = domAls.run(store, () => ({
      event: typeof (globalThis as unknown as { Event: unknown }).Event,
      mouse: typeof (globalThis as unknown as { MouseEvent: unknown }).MouseEvent,
    }));
    expect(types.event).toBe('function');
  });

  it('falls back to the native value again once the store is gone', () => {
    installDOMGlobalGetters();
    const store = { Event: undefined } as unknown as DOMGlobals;
    domAls.run(store, () => (globalThis as unknown as { Event: unknown }).Event);
    expect(typeof (globalThis as unknown as { Event: unknown }).Event).toBe('function');
  });
});
