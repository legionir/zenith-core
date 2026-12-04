import { effect } from '@zenith/state';

export type DriverName = 'local' | 'session' | 'memory' | 'indexeddb' | 'cookie';
export type QuotaPolicy = 'throw' | 'evict-oldest' | 'ignore';

export interface CookieOptions {
  domain?: string;
  maxAge?: number;
  path?: string;
  sameSite?: 'Strict' | 'Lax' | 'None';
  secure?: boolean;
}

export interface IDBOptions {
  db?: string;
  store?: string;
}

export interface DriverByNameOptions {
  cookie?: CookieOptions;
  indexedDB?: IDBOptions;
}

export interface StorageDriver {
  readonly name: DriverName | string;
  available(): boolean;
  ready?(): Promise<void>;
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
  clear(): void;
}

export interface IndexedDBDriver extends StorageDriver {
  onWriteError(cb: (err: unknown) => void): void;
}

export interface Serializer {
  parse(text: string): unknown;
  stringify(value: unknown): string;
}

export type DataValidator = ((value: unknown) => unknown) | { validate(value: unknown): unknown };

export interface SetOptions {
  ttl?: number | 'never';
}

export interface StorageRecord {
  d: unknown;
  e: number | null;
  t: number;
  v: number;
}

export interface StorageEventPayload<T = unknown> {
  key: string;
  origin: 'local' | 'tab' | 'remove';
  value: T | undefined;
}

export interface SyncBus {
  close(): void;
  publish(key: string, removed: boolean): void;
  subscribe(onMessage: (key: string, removed: boolean, localWrite: boolean) => void): () => void;
}

export interface StorageOptions {
  clock?: () => number;
  cookie?: CookieOptions;
  driver?: DriverName | StorageDriver;
  indexedDB?: IDBOptions;
  migrate?: (old: unknown, fromVersion: number) => unknown;
  namespace?: string;
  onQuotaExceeded?: QuotaPolicy;
  seed?: Record<string, unknown>;
  sensitive?: boolean;
  serializer?: Serializer;
  sync?: boolean;
  syncBus?: () => SyncBus;
  ttl?: number | 'never';
  validate?: DataValidator;
  version?: number;
}

export interface StorageSignal<T = unknown> {
  get(): T;
  set(value: T): void;
  subscribe(cb: (value: T) => void): () => void;
  dispose(): void;
}

export interface ZenithStorage {
  readonly driverName: string;
  ready: Promise<void>;
  get<T = unknown>(key: string, def?: T): T | undefined;
  set<T = unknown>(key: string, valueOrOpts: T | { value: T; opts?: SetOptions }, opts?: SetOptions): void;
  has(key: string): boolean;
  remove(key: string): boolean;
  keys(): string[];
  clear(): void;
  signal<T = unknown>(key: string, initial: T): StorageSignal<T>;
  subscribe<T = unknown>(key: string, cb: (payload: StorageEventPayload<T>) => void): () => void;
  dispose(): void;
}

export const DEFAULTS: Readonly<{
  namespace: string;
  version: number;
  ttl: number | 'never';
  sync: boolean;
  sensitive: boolean;
  onQuotaExceeded: 'evict-oldest';
  serializer: Serializer;
  cookie: {
    path: string;
    sameSite: 'Strict';
    secure: boolean;
  };
}> = Object.freeze({
  namespace: '',
  version: 1,
  ttl: 'never' as const,
  sync: false,
  sensitive: false,
  onQuotaExceeded: 'evict-oldest' as const,
  serializer: {
    parse: (text: string) => JSON.parse(text),
    stringify: (value: unknown) => JSON.stringify(value),
  },
  cookie: {
    path: '/',
    sameSite: 'Strict' as const,
    secure: false,
  },
});

export function memoryDriver(): StorageDriver {
  const store = new Map<string, string>();
  return {
    name: 'memory',
    available: () => true,
    get: (k) => store.get(k),
    set: (k, v) => {
      store.set(k, v);
    },
    remove: (k) => {
      store.delete(k);
    },
    keys: () => Array.from(store.keys()),
    clear: () => {
      store.clear();
    },
  };
}

function createWebStorageDriver(name: 'local' | 'session', getStorage: () => Storage | null): StorageDriver {
  return {
    name,
    available() {
      try {
        const s = getStorage();
        if (!s) return false;
        const probe = '__zenith_probe__';
        s.setItem(probe, '1');
        s.removeItem(probe);
        return true;
      } catch {
        return false;
      }
    },
    get(k) {
      try {
        const s = getStorage();
        const v = s?.getItem(k);
        return v === null || v === undefined ? undefined : v;
      } catch {
        return undefined;
      }
    },
    set(k, v) {
      const s = getStorage();
      if (!s) throw new Error('Storage unavailable');
      s.setItem(k, v);
    },
    remove(k) {
      try {
        getStorage()?.removeItem(k);
      } catch {
        // ignore
      }
    },
    keys() {
      try {
        const s = getStorage();
        if (!s) return [];
        const out: string[] = [];
        for (let i = 0; i < s.length; i++) {
          const key = s.key(i);
          if (key !== null) out.push(key);
        }
        return out;
      } catch {
        return [];
      }
    },
    clear() {
      try {
        getStorage()?.clear();
      } catch {
        // ignore
      }
    },
  };
}

export const localDriver: StorageDriver = createWebStorageDriver('local', () =>
  typeof localStorage !== 'undefined' ? localStorage : null,
);

export const sessionDriver: StorageDriver = createWebStorageDriver('session', () =>
  typeof sessionStorage !== 'undefined' ? sessionStorage : null,
);

export function buildCookieString(key: string, value: string, opts: Partial<CookieOptions> | undefined): string {
  const attrs = [`path=${opts?.path ?? '/'}`];
  if (opts?.domain) attrs.push(`domain=${opts.domain}`);
  if (typeof opts?.maxAge === 'number') attrs.push(`Max-Age=${opts.maxAge}`);
  if (opts?.sameSite) attrs.push(`SameSite=${opts.sameSite}`);
  if (opts?.secure && (typeof location === 'undefined' || location.protocol === 'https:')) {
    attrs.push('Secure');
  }
  return `${encodeURIComponent(key)}=${encodeURIComponent(value)}; ${attrs.join('; ')}`;
}

export function cookieDriver(opts: CookieOptions = {}): StorageDriver {
  return {
    name: 'cookie',
    available: () => typeof document !== 'undefined',
    get(k) {
      if (typeof document === 'undefined') return undefined;
      const prefix = encodeURIComponent(k) + '=';
      for (const part of document.cookie.split(';')) {
        const trimmed = part.trim();
        if (trimmed.startsWith(prefix)) {
          return decodeURIComponent(trimmed.slice(prefix.length));
        }
      }
      return undefined;
    },
    set(k, v) {
      if (typeof document !== 'undefined') {
        document.cookie = buildCookieString(k, v, opts);
      }
    },
    remove(k) {
      if (typeof document !== 'undefined') {
        document.cookie = buildCookieString(k, '', { ...opts, maxAge: 0 });
      }
    },
    keys() {
      if (typeof document === 'undefined' || !document.cookie) return [];
      return document.cookie
        .split(';')
        .map((part) => decodeURIComponent(part.trim().split('=')[0] ?? ''))
        .filter(Boolean);
    },
    clear() {
      for (const k of this.keys()) {
        this.remove(k);
      }
    },
  };
}

export function indexedDBDriver(options: IDBOptions = {}): IndexedDBDriver {
  const dbName = options.db ?? 'zenith-storage';
  const storeName = options.store ?? 'kv';
  const cache = new Map<string, string>();
  const errorListeners = new Set<(err: unknown) => void>();
  let dbInstance: IDBDatabase | null = null;
  let idbUsable = typeof indexedDB !== 'undefined' && indexedDB !== null;

  const readyPromise = new Promise<void>((resolve) => {
    if (!idbUsable) {
      resolve();
      return;
    }
    try {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };
      req.onsuccess = () => {
        dbInstance = req.result;
        try {
          const tx = dbInstance.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const getAllReq = store.getAllKeys();
          getAllReq.onsuccess = () => {
            const keys = getAllReq.result as IDBValidKey[];
            let pending = keys.length;
            if (pending === 0) {
              resolve();
              return;
            }
            for (const k of keys) {
              const g = store.get(k);
              g.onsuccess = () => {
                if (typeof g.result === 'string') {
                  cache.set(String(k), g.result);
                }
                if (--pending === 0) resolve();
              };
              g.onerror = () => {
                if (--pending === 0) resolve();
              };
            }
          };
          getAllReq.onerror = () => resolve();
        } catch {
          resolve();
        }
      };
      req.onerror = () => {
        idbUsable = false;
        resolve();
      };
    } catch {
      idbUsable = false;
      resolve();
    }
  });

  const emitWriteError = (err: unknown) => {
    for (const cb of errorListeners) {
      try {
        cb(err);
      } catch {
        // ignore listener errors
      }
    }
  };

  return {
    get name(): DriverName {
      return idbUsable ? 'indexeddb' : 'memory';
    },
    available: () => idbUsable,
    ready: () => readyPromise,
    onWriteError(cb) {
      errorListeners.add(cb);
    },
    get: (k) => cache.get(k),
    set(k, v) {
      cache.set(k, v);
      if (dbInstance) {
        try {
          const tx = dbInstance.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(v, k);
          tx.onerror = () => emitWriteError(tx.error);
        } catch (err) {
          emitWriteError(err);
        }
      }
    },
    remove(k) {
      cache.delete(k);
      if (dbInstance) {
        try {
          const tx = dbInstance.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).delete(k);
        } catch (err) {
          emitWriteError(err);
        }
      }
    },
    keys: () => Array.from(cache.keys()),
    clear() {
      cache.clear();
      if (dbInstance) {
        try {
          const tx = dbInstance.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).clear();
        } catch (err) {
          emitWriteError(err);
        }
      }
    },
  };
}

export function isStorageAvailable(driver: DriverName | StorageDriver): boolean {
  if (typeof driver !== 'string') return driver.available();
  return driverByName(driver).available();
}

export function driverByName(
  name: DriverName | StorageDriver,
  optionsOrCookie?: DriverByNameOptions | CookieOptions,
  idbOpts?: IDBOptions,
): StorageDriver {
  if (typeof name === 'object' && name !== null) return name;
  const cookieOpts =
    optionsOrCookie && 'cookie' in optionsOrCookie
      ? optionsOrCookie.cookie
      : (optionsOrCookie as CookieOptions | undefined);
  const resolvedIdbOpts =
    optionsOrCookie && 'indexedDB' in optionsOrCookie ? optionsOrCookie.indexedDB : idbOpts;

  switch (name) {
    case 'local':
      return localDriver;
    case 'session':
      return sessionDriver;
    case 'cookie':
      return cookieDriver(cookieOpts);
    case 'indexeddb':
      return indexedDBDriver(resolvedIdbOpts);
    default:
      return memoryDriver();
  }
}

export function createStorage(opts: StorageOptions = {}): ZenithStorage {
  const requestedDriver =
    typeof opts.driver === 'object' && opts.driver !== null
      ? opts.driver
      : driverByName((opts.driver as DriverName | undefined) ?? 'local', {
          cookie: opts.cookie,
          indexedDB: opts.indexedDB,
        });

  let activeDriver: StorageDriver = requestedDriver.available() ? requestedDriver : memoryDriver();

  const ready = Promise.resolve()
    .then(() => activeDriver.ready?.())
    .then(() => {
      if (!activeDriver.available()) {
        activeDriver = memoryDriver();
      }
    })
    .catch(() => {
      activeDriver = memoryDriver();
    });

  const ns = opts.namespace ?? '';
  const fullKey = (k: string) => (ns ? `${ns}:${k}` : k);
  const prefix = ns ? `${ns}:` : '';
  const listeners = new Map<string, Set<(payload: StorageEventPayload<any>) => void>>();
  const serializer = opts.serializer ?? DEFAULTS.serializer;
  const quotaPolicy = opts.onQuotaExceeded ?? DEFAULTS.onQuotaExceeded;

  const notify = (key: string, value: unknown, origin: 'local' | 'tab' | 'remove') => {
    const subs = listeners.get(key);
    if (!subs) return;
    for (const cb of subs) {
      try {
        cb({ key, origin, value });
      } catch {
        // ignore listener errors
      }
    }
  };

  return {
    get driverName() {
      return String(activeDriver.name);
    },
    ready,
    get<T = unknown>(key: string, def?: T): T | undefined {
      const raw = activeDriver.get(fullKey(key));
      if (raw === undefined || raw === null) return def;

      let parsed: unknown;
      try {
        parsed = serializer.parse(raw);
      } catch {
        parsed = raw;
      }

      try {
        if (opts.migrate) {
          parsed = opts.migrate(parsed, 0);
        }
        if (opts.validate) {
          parsed =
            typeof opts.validate === 'function' ? opts.validate(parsed) : opts.validate.validate(parsed);
        }
        return parsed as T;
      } catch {
        activeDriver.remove(fullKey(key));
        return def;
      }
    },
    set<T = unknown>(
      key: string,
      valueOrOpts: T | { value: T; opts?: SetOptions },
      _optsArg?: SetOptions,
    ): void {
      const val =
        valueOrOpts &&
        typeof valueOrOpts === 'object' &&
        'value' in valueOrOpts &&
        Object.keys(valueOrOpts).every((k) => k === 'value' || k === 'opts')
          ? (valueOrOpts as { value: T }).value
          : (valueOrOpts as T);

      const serialized = serializer.stringify(val);
      try {
        activeDriver.set(fullKey(key), serialized);
        notify(key, val, 'local');
      } catch (err) {
        if (quotaPolicy === 'throw') throw err;
        // QuotaExceededError (or similar): try evicting oldest key in namespace or drop write cleanly
        if (quotaPolicy === 'evict-oldest') {
          const existing = activeDriver
            .keys()
            .filter((k) => (!prefix || k.startsWith(prefix)) && k !== fullKey(key));
          if (existing.length > 0) {
            activeDriver.remove(existing[0]!);
            try {
              activeDriver.set(fullKey(key), serialized);
              notify(key, val, 'local');
              return;
            } catch {
              // drop write below
            }
          }
        }
        console.warn('ZEN-1102: storage quota exceeded; write dropped', key);
      }
    },
    has(key: string): boolean {
      return activeDriver.get(fullKey(key)) !== undefined;
    },
    remove(key: string): boolean {
      const existed = this.has(key);
      activeDriver.remove(fullKey(key));
      notify(key, undefined, 'remove');
      return existed;
    },
    keys(): string[] {
      const all = activeDriver.keys();
      if (!prefix) return all;
      return all.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));
    },
    clear(): void {
      for (const k of this.keys()) {
        activeDriver.remove(fullKey(k));
      }
    },
    signal<T = unknown>(key: string, initial: T): StorageSignal<T> {
      let current = this.get<T>(key, initial) as T;
      const subs = new Set<(v: T) => void>();
      return {
        get: () => current,
        set: (value: T) => {
          current = value;
          this.set(key, value);
          subs.forEach((cb) => cb(value));
        },
        subscribe: (cb) => {
          subs.add(cb);
          return () => subs.delete(cb);
        },
        dispose: () => {
          subs.clear();
        },
      };
    },
    subscribe<T = unknown>(key: string, cb: (payload: StorageEventPayload<T>) => void): () => void {
      let set = listeners.get(key);
      if (!set) {
        set = new Set();
        listeners.set(key, set);
      }
      set.add(cb);
      return () => {
        set?.delete(cb);
      };
    },
    dispose(): void {
      listeners.clear();
    },
  };
}

let defaultStorageInstance: ZenithStorage | null = null;

export function getDefaultStorage(): ZenithStorage {
  if (!defaultStorageInstance) {
    defaultStorageInstance = createStorage();
  }
  return defaultStorageInstance;
}

export function resetDefaultStorage(): void {
  defaultStorageInstance?.dispose();
  defaultStorageInstance = null;
}

export function parsePersistAttr(
  key: string,
  attrs: { driver?: string | null; ttl?: string | null; version?: string | null; debounce?: string | null } = {},
) {
  return {
    key,
    driver: (attrs.driver as DriverName | undefined) ?? undefined,
    ttl: attrs.ttl === 'never' ? ('never' as const) : attrs.ttl ? Number(attrs.ttl) : undefined,
    version: attrs.version ? Number(attrs.version) : undefined,
    debounce: attrs.debounce ? Number(attrs.debounce) : undefined,
  };
}

export interface PersistOptions<S = unknown> {
  storage?: ZenithStorage;
  key: string;
  selector?: (state: S) => unknown;
  debounce?: number;
}

export interface PersistTarget<S = unknown> {
  $patch(partial: Partial<S>): void;
  $subscribe?(cb: (state: S) => void): () => void;
  readonly state: S;
  _versionSignal?: { get(): unknown };
}

export function persistStore<S extends object>(store: PersistTarget<S>, options: PersistOptions<S>): () => void {
  const storage = options.storage ?? createStorage();
  const debounceMs = options.debounce ?? 300;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let initialized = false;

  const saved = storage.get(options.key);
  if (saved && typeof saved === 'object') {
    store.$patch(saved as Partial<S>);
  }

  const stop = effect(() => {
    if (store._versionSignal) {
      store._versionSignal.get();
    } else {
      JSON.stringify(store.state);
    }

    if (!initialized) {
      initialized = true;
      return;
    }

    const slice = options.selector ? options.selector(store.state) : store.state;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        storage.set(options.key, slice);
      } catch {
        // ignore quota errors
      }
    }, debounceMs);
  });

  return () => {
    if (timer) clearTimeout(timer);
    stop();
  };
}

export default {
  DEFAULTS,
  createStorage,
  driverByName,
  localDriver,
  sessionDriver,
  memoryDriver,
  cookieDriver,
  indexedDBDriver,
  isStorageAvailable,
  buildCookieString,
  getDefaultStorage,
  resetDefaultStorage,
  parsePersistAttr,
  persistStore,
};
