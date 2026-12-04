import { computed, signal, type Computed, type Signal } from '@zenith/state';

export interface StoreContext<S = any, G = any> {
  state: S;
  getters: G;
  $patch(partialOrFn: Partial<S> | ((state: S) => void)): void;
  $reset(): void;
}

export interface StoreDefinition<S = any, G = Record<string, (state: S) => any>, A = Record<string, any>> {
  state?: () => S;
  getters?: G;
  actions?: A & ThisType<StoreContext<S, { [K in keyof G]: G[K] extends (s: S) => infer R ? R : any }>>;
}

export type Store<S = any, G = Record<string, any>, A = Record<string, any>> = {
  $id: string;
  state: S;
  getters: { [K in keyof G]: any };
  _versionSignal: Signal<number>;
  $patch(partialOrFn: Partial<S> | ((state: S) => void)): void;
  $reset(): void;
} & { [K in keyof G]: Computed<any> } & A;

const storeRegistry = new Map<string, Store<any, any, any>>();

function cloneValue<T>(val: T): T {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) => cloneValue(item)) as unknown as T;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(val)) {
    out[key] = cloneValue((val as Record<string, unknown>)[key]);
  }
  return out as T;
}

function createReactiveProxy<T extends object>(
  target: T,
  versionSignal: Signal<number>,
  proxyCache: WeakMap<object, any>,
): T {
  if (target === null || typeof target !== 'object') return target;
  if (proxyCache.has(target)) return proxyCache.get(target);

  const proxy = new Proxy(target, {
    get(obj, prop, receiver) {
      if (typeof prop === 'symbol') {
        return Reflect.get(obj, prop, receiver);
      }
      versionSignal.get();
      const val = Reflect.get(obj, prop, receiver);
      if (val && typeof val === 'object') {
        if (val instanceof Date || val instanceof RegExp || val instanceof Map || val instanceof Set) {
          return val;
        }
        return createReactiveProxy(val, versionSignal, proxyCache);
      }
      return val;
    },
    set(obj, prop, value, receiver) {
      const prev = Reflect.get(obj, prop, receiver);
      const ok = Reflect.set(obj, prop, value, receiver);
      if (ok && (!Object.is(prev, value) || (Array.isArray(obj) && prop === 'length'))) {
        versionSignal.set(versionSignal.peek() + 1);
      }
      return ok;
    },
    deleteProperty(obj, prop) {
      const had = prop in obj;
      const ok = Reflect.deleteProperty(obj, prop);
      if (ok && had) {
        versionSignal.set(versionSignal.peek() + 1);
      }
      return ok;
    },
  });

  proxyCache.set(target, proxy);
  return proxy;
}

export function defineStore<S extends object = any, G extends Record<string, (s: S) => any> = any, A extends Record<string, (...args: any[]) => any> = any>(
  id: string,
  config: StoreDefinition<S, G, A>,
): () => Store<S, G, A> {
  return function useStore(): Store<S, G, A> {
    if (storeRegistry.has(id)) {
      return storeRegistry.get(id) as Store<S, G, A>;
    }

    const versionSignal = signal(0);
    let rawState = cloneValue((config.state?.() ?? {}) as S);
    let proxyCache = new WeakMap<object, any>();
    let reactiveState = createReactiveProxy(rawState, versionSignal, proxyCache);

    const store: Record<string, any> = {
      $id: id,
      _versionSignal: versionSignal,
      get state() {
        return reactiveState;
      },
      $patch(partialOrFn: Partial<S> | ((state: S) => void)) {
        if (typeof partialOrFn === 'function') {
          partialOrFn(reactiveState);
        } else if (partialOrFn && typeof partialOrFn === 'object') {
          for (const [k, v] of Object.entries(partialOrFn)) {
            if (
              v &&
              typeof v === 'object' &&
              !Array.isArray(v) &&
              (rawState as any)[k] &&
              typeof (rawState as any)[k] === 'object' &&
              !Array.isArray((rawState as any)[k])
            ) {
              Object.assign((rawState as any)[k], cloneValue(v));
            } else {
              (rawState as any)[k] = cloneValue(v);
            }
          }
          versionSignal.set(versionSignal.peek() + 1);
        }
      },
      $reset() {
        rawState = cloneValue((config.state?.() ?? {}) as S);
        proxyCache = new WeakMap<object, any>();
        reactiveState = createReactiveProxy(rawState, versionSignal, proxyCache);
        versionSignal.set(versionSignal.peek() + 1);
      },
    };

    const gettersView: Record<string, any> = {};
    if (config.getters) {
      for (const [name, fn] of Object.entries(config.getters)) {
        const comp = computed(() => fn(reactiveState));
        store[name] = comp;
        Object.defineProperty(gettersView, name, {
          enumerable: true,
          get: () => comp.get(),
        });
      }
    }
    store.getters = gettersView;

    if (config.actions) {
      for (const [name, fn] of Object.entries(config.actions)) {
        if (typeof fn === 'function') {
          store[name] = (...args: unknown[]) => fn.apply(store, args);
        }
      }
    }

    storeRegistry.set(id, store as Store<S, G, A>);
    return store as Store<S, G, A>;
  };
}

export function getStore<T extends Store = Store>(id: string): T | undefined {
  return storeRegistry.get(id) as T | undefined;
}

export function clearStores(): void {
  storeRegistry.clear();
}

export default {
  defineStore,
  getStore,
  clearStores,
};
