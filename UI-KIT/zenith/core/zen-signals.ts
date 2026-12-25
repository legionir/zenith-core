/**
 * Zenith UI Kit — reactivity bridge.
 *
 * The public Zenith signal API (`zenSignal`, `zenComputed`, `zenEffect`,
 * `zenBatch`, `zenUntrack`) is implemented on top of the real
 * `@zenith/state` primitives (`signal`, `computed`, `effect`, `batch`,
 * `untrack`) so the UI Kit and zenith-core share one reactivity engine.
 *
 * UI Kit consumers have historically relied on synchronous effect/callback
 * delivery after `set()`, while `@zenith/state` schedules effect re-runs on a
 * microtask through `@zenith/scheduler`. The bridge therefore calls
 * `flushSync()` after mutations and batches, keeping the synchronous contract
 * without re-implementing dependency tracking.
 */

import {
  batch as coreBatch,
  computed as coreComputed,
  effect as coreEffect,
  onCleanup,
  signal as coreSignal,
  untrack as coreUntrack,
} from '@zenith-core/state';
import { flushSync } from '@zenith-core/scheduler';

type Cleanup = () => void;

/** Nesting depth of active `zenBatch` calls; effects flush only at the outermost end. */
let batchDepth = 0;

export interface ZenSignal<T> {
  (): T;
  get(): T;
  peek(): T;
  set(next: T): void;
  update(updater: (prev: T) => T): void;
  subscribe(listener: (value: T, prev: T) => void): Cleanup;
  subscribersSize(): number;
}

export interface ZenReadonlySignal<T> {
  (): T;
  get(): T;
  peek(): T;
  subscribe(listener: (value: T) => void): Cleanup;
  dispose(): void;
}

export interface SignalOptions<T> {
  equals?: (a: T, b: T) => boolean;
}

export function zenSignal<T>(initialValue: T, options?: SignalOptions<T>): ZenSignal<T> {
  const source = coreSignal<T>(initialValue);
  const equals = options?.equals ?? Object.is;
  const listeners = new Set<(next: T, prev: T) => void>();

  const getter = function (): T {
    return source.get();
  } as ZenSignal<T>;

  getter.get = () => source.get();
  getter.peek = () => source.peek();
  getter.set = (next: T) => {
    const prev = source.peek();
    if (equals(prev, next)) return;
    source.set(next);
    // Keep the synchronous contract: dependent effects re-run before set() returns.
    // Inside zenBatch the flush is deferred to the outermost batch end.
    if (batchDepth === 0) {
      flushSync();
    }
    listeners.forEach((fn) => fn(next, prev));
  };
  getter.update = (updater: (prev: T) => T) => {
    getter.set(updater(source.peek()));
  };
  getter.subscribe = (listener: (val: T, prev: T) => void): Cleanup => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  getter.subscribersSize = () => source.subscriberCount + listeners.size;

  return getter;
}

export function zenComputed<T>(computeFn: () => T, options?: SignalOptions<T>): ZenReadonlySignal<T> {
  const source = coreComputed<T>(computeFn);
  const equals = options?.equals ?? Object.is;
  const listeners = new Set<(val: T) => void>();
  let stopBridge: Cleanup | null = null;
  let last!: T;
  let hasLast = false;
  let disposed = false;

  const ensureBridge = () => {
    if (stopBridge || disposed) return;
    stopBridge = coreEffect(() => {
      const next = source.get();
      if (!hasLast) {
        last = next;
        hasLast = true;
        return;
      }
      if (equals(last, next)) return;
      last = next;
      listeners.forEach((fn) => fn(next));
    });
  };

  const getter = function (): T {
    return source.get();
  } as ZenReadonlySignal<T>;

  getter.get = () => source.get();
  getter.peek = () => source.peek();
  getter.subscribe = (listener: (val: T) => void): Cleanup => {
    if (disposed) return () => undefined;
    ensureBridge();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && stopBridge) {
        stopBridge();
        stopBridge = null;
        hasLast = false;
      }
    };
  };
  getter.dispose = () => {
    if (disposed) return;
    disposed = true;
    if (stopBridge) {
      stopBridge();
      stopBridge = null;
    }
    listeners.clear();
  };

  return getter;
}

export function zenEffect(effectFn: () => Cleanup | void): Cleanup {
  const stop = coreEffect(() => {
    const cleanup = effectFn();
    if (typeof cleanup === 'function') {
      onCleanup(() => {
        try {
          cleanup();
        } catch (err) {
          console.error('[ZenEffect] Cleanup error:', err);
        }
      });
    }
  });
  flushSync();
  return stop;
}

export function zenBatch<T>(fn: () => T): T {
  batchDepth += 1;
  let result!: T;
  try {
    coreBatch(() => {
      result = fn();
    });
    return result;
  } finally {
    batchDepth -= 1;
    if (batchDepth === 0) {
      flushSync();
    }
  }
}

export function zenUntrack<T>(fn: () => T): T {
  return coreUntrack(fn);
}
