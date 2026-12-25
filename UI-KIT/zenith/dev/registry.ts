export interface AtomRecord {
  id: string;
  get: () => unknown;
  set: (val: unknown) => void;
  subscribersCount: number;
}

export interface StoreRecord {
  id: string;
  get: () => unknown;
  set: (val: unknown) => void;
  subscribersCount: number;
}

export interface EventRecord {
  timestamp: string;
  name: string;
  payload: unknown;
}

export interface NetworkRecord {
  timestamp: string;
  url: string;
  method: string;
  status: number;
  type: string;
}

export interface PerformanceRecord {
  timestamp: string;
  name: string;
  duration: number;
}

interface ReactiveRefLike<T = unknown> {
  get: () => T;
  set: (val: T) => void;
  subscribersSize?: () => number;
}

export class ZenDevRegistry {
  private static atomsList: AtomRecord[] = [];
  private static storesList: StoreRecord[] = [];
  private static eventsList: EventRecord[] = [];
  private static networkList: NetworkRecord[] = [];
  private static performanceList: PerformanceRecord[] = [];

  static registerAtom<T = unknown>(id: string, ref: ReactiveRefLike<T>): void {
    if (!this.atomsList.some(a => a.id === id)) {
      this.atomsList.push({
        id,
        get: () => ref.get(),
        set: (val: unknown) => ref.set(val as T),
        get subscribersCount() { return ref.subscribersSize?.() || 0; }
      });
    }
  }

  static registerStore<T = unknown>(id: string, ref: ReactiveRefLike<T>): void {
    if (!this.storesList.some(s => s.id === id)) {
      this.storesList.push({
        id,
        get: () => ref.get(),
        set: (val: unknown) => ref.set(val as T),
        get subscribersCount() { return ref.subscribersSize?.() || 0; }
      });
    }
  }

  static logEvent(name: string, payload: unknown): void {
    this.eventsList.unshift({
      timestamp: new Date().toLocaleTimeString('fa-IR'),
      name,
      payload
    });
    if (this.eventsList.length > 100) this.eventsList.pop();
  }

  static logNetwork(url: string, method: string, status: number, type = 'fetch'): void {
    this.networkList.unshift({
      timestamp: new Date().toLocaleTimeString('fa-IR'),
      url,
      method,
      status,
      type
    });
    if (this.networkList.length > 50) this.networkList.pop();
  }

  static logPerformance(name: string, duration: number): void {
    this.performanceList.unshift({
      timestamp: new Date().toLocaleTimeString('fa-IR'),
      name,
      duration
    });
    if (this.performanceList.length > 50) this.performanceList.pop();
  }

  static getAtoms(): AtomRecord[] { return this.atomsList; }
  static getStores(): StoreRecord[] { return this.storesList; }
  static getEvents(): EventRecord[] { return this.eventsList; }
  static getNetwork(): NetworkRecord[] { return this.networkList; }
  static getPerformance(): PerformanceRecord[] { return this.performanceList; }
}
