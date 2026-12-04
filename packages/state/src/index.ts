/* eslint-disable */
import { Priority, scheduleEffect, startBatch, endBatch } from '@zenith/scheduler';

export interface Owner {
  parent: Owner | null;
  children: Set<Owner>;
  cleanup: Set<() => void>;
  disposed: boolean;
}

export interface SignalOptions<T> {
  equals?: (a: T, b: T) => boolean;
  computed?: boolean;
  readonly?: boolean;
}

export interface EffectOptions {
  priority?: number | keyof typeof Priority;
  owner?: Owner | null;
  onError?: (err: Error) => void;
  sync?: boolean;
}

export interface ReadonlySignal<T> {
  get(): T;
  peek(): T;
  subscribe(fn: (value: T) => void): () => void;
}

interface Observer {
  deps: Set<Set<Observer>>;
  notify: () => void;
}

let currentOwner: Owner | null = null;
let activeObserver: Observer | null = null;

export function createOwner(parent: Owner | null = currentOwner): Owner {
  const owner: Owner = {
    parent,
    children: new Set(),
    cleanup: new Set(),
    disposed: false,
  };
  if (parent && !parent.disposed) {
    parent.children.add(owner);
  }
  return owner;
}

export function getOwner(): Owner | null {
  return currentOwner;
}

export function setOwner(owner: Owner | null): void {
  currentOwner = owner;
}

export function onCleanup(fn: () => void): void {
  if (currentOwner && !currentOwner.disposed) {
    currentOwner.cleanup.add(fn);
  }
}

export function disposeOwner(owner: Owner): void {
  if (!owner || owner.disposed) return;
  owner.disposed = true;

  for (const child of Array.from(owner.children)) {
    disposeOwner(child);
  }
  owner.children.clear();

  for (const fn of Array.from(owner.cleanup)) {
    try {
      fn();
    } catch (err) {
      console.error('[Zenith] Error in cleanup callback:', err);
    }
  }
  owner.cleanup.clear();

  if (owner.parent) {
    owner.parent.children.delete(owner);
  }
}

export function createRoot<T>(fn: (dispose: () => void) => T): T {
  const owner = createOwner(currentOwner);
  const prevOwner = currentOwner;
  currentOwner = owner;
  const dispose = () => disposeOwner(owner);
  try {
    return fn(dispose);
  } catch (err) {
    dispose();
    throw err;
  } finally {
    currentOwner = prevOwner;
  }
}

export class Signal<T> implements ReadonlySignal<T> {
  private value: T;
  private readonly equals: (a: T, b: T) => boolean;
  private observers = new Set<Observer>();
  private listeners = new Set<(value: T) => void>();
  readonly __isZenithSignal = true;

  constructor(initialValue: T, options: SignalOptions<T> = {}) {
    this.value = initialValue;
    this.equals = options.equals ?? Object.is;
  }

  get(): T {
    if (activeObserver) {
      this.observers.add(activeObserver);
      activeObserver.deps.add(this.observers);
    }
    return this.value;
  }

  peek(): T {
    return this.value;
  }

  set(newValue: T | ((prev: T) => T)): void {
    const next = typeof newValue === 'function'
      ? (newValue as (prev: T) => T)(this.value)
      : newValue;

    if (this.equals(this.value, next)) return;
    this.value = next;

    // Snapshot observers before notifying (notifications may mutate sets)
    const obsList = Array.from(this.observers);
    for (const obs of obsList) {
      obs.notify();
    }

    const listenerList = Array.from(this.listeners);
    for (const fn of listenerList) {
      try {
        fn(this.value);
      } catch (err) {
        console.error('[Zenith] Error in signal subscriber:', err);
      }
    }
  }

  update(updater: (value: T) => T): void {
    this.set(updater);
  }

  subscribe(fn: (value: T) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
}

export function isSignal(val: unknown): val is Signal<unknown> {
  return Boolean(
    val &&
    typeof val === 'object' &&
    (typeof (val as any).__isZenithSignal === 'boolean' ||
      (typeof (val as any).get === 'function' && typeof (val as any).set === 'function')),
  );
}

export function signal<T>(initialValue: T, options?: SignalOptions<T>): Signal<T> {
  return new Signal<T>(initialValue, options);
}

function unlinkDeps(obs: Observer): void {
  for (const depSet of obs.deps) {
    depSet.delete(obs);
  }
  obs.deps.clear();
}

export function computed<T>(getter: () => T, options: SignalOptions<T> = {}): ReadonlySignal<T> {
  let cachedValue: T;
  let dirty = true;
  let initialized = false;
  const equals = options.equals ?? Object.is;
  const downstreamObservers = new Set<Observer>();
  const listeners = new Set<(value: T) => void>();

  const observer: Observer = {
    deps: new Set(),
    notify() {
      if (!dirty) {
        dirty = true;
        for (const down of Array.from(downstreamObservers)) {
          down.notify();
        }
        if (listeners.size > 0) {
          const next = evaluate();
          for (const fn of Array.from(listeners)) {
            try { fn(next); } catch {}
          }
        }
      }
    },
  };

  const owner = createOwner(currentOwner);
  onCleanup(() => unlinkDeps(observer));

  function evaluate(): T {
    if (dirty && !owner.disposed) {
      unlinkDeps(observer);
      const prevObserver = activeObserver;
      const prevOwner = currentOwner;
      activeObserver = observer;
      currentOwner = owner;
      try {
        const nextVal = getter();
        if (!initialized || !equals(cachedValue, nextVal)) {
          cachedValue = nextVal;
          initialized = true;
        }
        dirty = false;
      } finally {
        activeObserver = prevObserver;
        currentOwner = prevOwner;
      }
    }
    return cachedValue;
  }

  return {
    get(): T {
      const val = evaluate();
      if (activeObserver) {
        downstreamObservers.add(activeObserver);
        activeObserver.deps.add(downstreamObservers);
      }
      return val;
    },
    peek(): T {
      return evaluate();
    },
    subscribe(fn: (value: T) => void): () => void {
      evaluate();
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function effect(fn: () => void | (() => void), options: EffectOptions = {}): () => void {
  const parentOwner = options.owner !== undefined ? options.owner : currentOwner;
  const owner = createOwner(parentOwner);
  const priority = options.priority ?? Priority.normal;
  let userCleanup: (() => void) | void;
  let scheduled = false;
  let disposed = false;

  const observer: Observer = {
    deps: new Set(),
    notify() {
      if (disposed || owner.disposed || scheduled) return;
      if (options.sync) {
        run();
        return;
      }
      scheduled = true;
      scheduleEffect(
        () => {
          scheduled = false;
          if (!disposed && !owner.disposed) {
            run();
          }
        },
        priority,
        () => disposed || owner.disposed,
      );
    },
  };

  function runCleanup() {
    if (typeof userCleanup === 'function') {
      try {
        userCleanup();
      } catch (err) {
        console.error('[Zenith] Error in effect cleanup:', err);
      }
      userCleanup = undefined;
    }
    // Run any onCleanup callbacks registered during previous run
    for (const cb of Array.from(owner.cleanup)) {
      try { cb(); } catch {}
    }
    owner.cleanup.clear();
    // Dispose any nested child effects created during previous run
    for (const child of Array.from(owner.children)) {
      disposeOwner(child);
    }
    owner.children.clear();
  }

  function run() {
    if (disposed || owner.disposed) return;
    runCleanup();
    unlinkDeps(observer);

    const prevObserver = activeObserver;
    const prevOwner = currentOwner;
    activeObserver = observer;
    currentOwner = owner;
    try {
      userCleanup = fn();
    } catch (err) {
      if (options.onError && err instanceof Error) {
        options.onError(err);
      } else {
        console.error('[Zenith] Error in effect:', err);
      }
    } finally {
      activeObserver = prevObserver;
      currentOwner = prevOwner;
    }
  }

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    unlinkDeps(observer);
    runCleanup();
    disposeOwner(owner);
  };

  if (parentOwner && !parentOwner.disposed) {
    parentOwner.cleanup.add(dispose);
  }

  run();
  return dispose;
}

export function batch<T>(fn: () => T): T {
  startBatch();
  try {
    return fn();
  } finally {
    endBatch();
  }
}

export function untrack<T>(fn: () => T): T {
  const prev = activeObserver;
  activeObserver = null;
  try {
    return fn();
  } finally {
    activeObserver = prev;
  }
}

export default {
  Signal,
  signal,
  computed,
  effect,
  batch,
  untrack,
  createRoot,
  onCleanup,
  getOwner,
  setOwner,
  createOwner,
  disposeOwner,
  isSignal,
};
