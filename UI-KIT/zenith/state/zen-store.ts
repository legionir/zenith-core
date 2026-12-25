import { ZenDevRegistry } from '../dev/registry';

export interface ZenStoreOptions<T> {
  initialState: T;
  name?: string;
  persist?: {
    key: string;
    storage: 'local' | 'session';
    fields?: (keyof T)[];
  };
  devtools?: boolean;
}

function getStorage(type: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export class ZenStore<T extends Record<string, unknown>> {
  private state: T;
  private subscribers = new Set<(newState: T, oldState: T) => void>();
  private fieldSubscribers = new Map<keyof T, Set<(val: T[keyof T]) => void>>();
  private _actions: Record<string, (store: ZenStore<T>, payload: unknown) => unknown> = {};
  private options: ZenStoreOptions<T>;

  constructor(options: ZenStoreOptions<T>) {
    this.options = options;
    let initialState = { ...options.initialState };

    if (options.persist) {
      const storage = getStorage(options.persist.storage);
      const stored = storage?.getItem(options.persist.key) ?? null;
      if (stored !== null) {
        try {
          const parsed = JSON.parse(stored) as Partial<T>;
          initialState = { ...initialState, ...parsed };
        } catch {
          // Ignore malformed persisted data
        }
      }
    }

    this.state = initialState;
    const storeId = options.name || `store_${Math.random().toString(36).substring(2, 7)}`;
    if (options.devtools !== false) {
      ZenDevRegistry.registerStore(storeId, this);
    }
  }

  get(): T {
    return this.state;
  }

  set(updater: Partial<T> | ((state: T) => Partial<T>)): void {
    const partialState = typeof updater === 'function' ? updater(this.state) : updater;
    const oldState = this.state;
    const changedFields: (keyof T)[] = [];

    for (const key in partialState) {
      if (!Object.is(partialState[key], this.state[key as keyof T])) {
        changedFields.push(key as keyof T);
      }
    }

    if (changedFields.length === 0) return;

    this.state = { ...this.state, ...partialState };
    this._notify(oldState, changedFields);
  }

  setField<K extends keyof T>(key: K, value: T[K]): void {
    if (Object.is(this.state[key], value)) return;
    const oldState = this.state;
    this.state = { ...this.state, [key]: value };
    this._notify(oldState, [key]);
  }

  patch(partialState: Partial<T>): void {
    this.set(partialState);
  }

  private _notify(oldState: T, changedFields: (keyof T)[]): void {
    if (this.options.persist) {
      const storage = getStorage(this.options.persist.storage);
      if (storage) {
        const fields = this.options.persist.fields || (Object.keys(this.state) as (keyof T)[]);
        const toPersist: Partial<T> = {};
        fields.forEach((f) => {
          toPersist[f] = this.state[f];
        });
        try {
          storage.setItem(this.options.persist.key, JSON.stringify(toPersist));
        } catch {
          // Storage blocked or full
        }
      }
    }

    this.subscribers.forEach((sub) => sub(this.state, oldState));

    changedFields.forEach((field) => {
      const fieldSubs = this.fieldSubscribers.get(field);
      if (fieldSubs) {
        fieldSubs.forEach((sub) => sub(this.state[field]));
      }
    });
  }

  subscribe(callback: (newState: T, oldState: T) => void): () => void;
  subscribe<K extends keyof T>(field: K, callback: (val: T[K]) => void): () => void;
  subscribe(arg1: unknown, arg2?: unknown): () => void {
    if (typeof arg1 === 'function') {
      const callback = arg1 as (newState: T, oldState: T) => void;
      this.subscribers.add(callback);
      return () => this.subscribers.delete(callback);
    }
    const field = arg1 as keyof T;
    const callback = arg2 as (val: T[keyof T]) => void;
    if (!this.fieldSubscribers.has(field)) {
      this.fieldSubscribers.set(field, new Set());
    }
    this.fieldSubscribers.get(field)!.add(callback);
    return () => this.fieldSubscribers.get(field)!.delete(callback);
  }

  actions(acts: Record<string, (store: ZenStore<T>, payload: unknown) => unknown>): void {
    this._actions = { ...this._actions, ...acts };
  }

  dispatch(actionName: string, payload?: unknown): unknown {
    const action = this._actions[actionName];
    if (!action) throw new Error(`Action ${actionName} not found`);
    return action(this, payload);
  }

  computed<R, K extends (keyof T)[]>(
    fields: K,
    combiner: (values: unknown[]) => R
  ): { get: () => R; subscribe: (cb: (val: R) => void) => () => void } {
    let lastValue: R | undefined;
    const compute = () => combiner(fields.map((f) => this.state[f]));

    return {
      get: () => compute(),
      subscribe: (cb: (val: R) => void) => {
        const checkAndNotify = () => {
          const val = compute();
          if (!Object.is(val, lastValue)) {
            lastValue = val;
            cb(val);
          }
        };

        const unsubs = fields.map((f) => this.subscribe(f, checkAndNotify));
        return () => unsubs.forEach((unsub) => unsub());
      },
    };
  }

  subscribersSize(): number {
    let total = this.subscribers.size;
    this.fieldSubscribers.forEach((s) => {
      total += s.size;
    });
    return total;
  }

  reset(initialState: T): void {
    const oldState = this.state;
    this.state = { ...initialState };
    const changedFields = Object.keys(initialState) as (keyof T)[];
    this._notify(oldState, changedFields);
  }
}

export function createStore<T extends Record<string, unknown>>(options: ZenStoreOptions<T>): ZenStore<T> {
  return new ZenStore<T>(options);
}
