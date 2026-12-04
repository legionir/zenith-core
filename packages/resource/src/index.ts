import { signal, type Signal } from '@zenith/state';

export interface ResourceState<T = any> {
  loading: boolean;
  error: string | null;
  data: T | null;
  isStale: boolean;
  lastUpdated: number | null;
}

export interface ResourceConfig {
  url: string;
  staleTime?: number;
  retryCount?: number;
  retryDelay?: number;
  optimistic?: boolean;
  headers?: Record<string, string>;
}

export class Resource<T = any> {
  readonly signal: Signal<ResourceState<T>>;
  readonly config: Required<Pick<ResourceConfig, 'url' | 'staleTime' | 'retryCount' | 'retryDelay' | 'optimistic'>> & {
    headers?: Record<string, string>;
  };
  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private disposed = false;

  constructor(config: ResourceConfig) {
    this.config = {
      url: config.url,
      staleTime: config.staleTime ?? 5000,
      retryCount: config.retryCount ?? 0,
      retryDelay: config.retryDelay ?? 300,
      optimistic: config.optimistic ?? false,
      headers: config.headers,
    };

    this.signal = signal<ResourceState<T>>({
      loading: false,
      error: null,
      data: null,
      isStale: false,
      lastUpdated: null,
    });
  }

  private async fetchWithRetry(url: string, init?: RequestInit): Promise<Response> {
    let lastError: unknown = null;
    const attempts = Math.max(0, this.config.retryCount) + 1;

    for (let i = 0; i < attempts; i++) {
      try {
        const res = await fetch(url, init);
        if (!res.ok) {
          let errMsg = `HTTP ${res.status}`;
          try {
            const body = await res.json();
            if (body && typeof body.message === 'string') errMsg = body.message;
          } catch {
            // ignore JSON parse failure
          }
          throw new Error(errMsg);
        }
        return res;
      } catch (err) {
        lastError = err;
        if (i < attempts - 1 && !this.disposed) {
          await new Promise((r) => setTimeout(r, this.config.retryDelay));
        }
      }
    }

    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }

  async list(force = false): Promise<{ success: boolean; data: T | null; fromCache?: boolean; error?: string }> {
    const cur = this.signal.peek();
    const isFresh =
      cur.data !== null &&
      cur.lastUpdated !== null &&
      Date.now() - cur.lastUpdated < this.config.staleTime;

    if (!force && isFresh) {
      return { success: true, data: cur.data, fromCache: true };
    }

    this.signal.set({
      ...cur,
      loading: true,
      error: null,
    });

    try {
      const res = await this.fetchWithRetry(this.config.url, {
        method: 'GET',
        headers: this.config.headers,
      });
      const data = (await res.json()) as T;
      this.signal.set({
        loading: false,
        error: null,
        data,
        isStale: false,
        lastUpdated: Date.now(),
      });
      return { success: true, data, fromCache: false };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const latest = this.signal.peek();
      this.signal.set({
        ...latest,
        loading: false,
        error: message,
        isStale: true,
      });
      return { success: false, data: latest.data, error: message };
    }
  }

  setData(updaterOrValue: T | ((prev: T | null) => T)): void {
    const cur = this.signal.peek();
    const nextData =
      typeof updaterOrValue === 'function'
        ? (updaterOrValue as (prev: T | null) => T)(cur.data)
        : updaterOrValue;

    this.signal.set({
      ...cur,
      data: nextData,
    });
  }

  async create(item: unknown): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(this.config.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(this.config.headers ?? {}) },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async update(id: string | number, item: unknown): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch(`${this.config.url}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(this.config.headers ?? {}) },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async delete(id: string | number): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${this.config.url}/${id}`, {
        method: 'DELETE',
        headers: this.config.headers,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async createOptimistic(item: any) {
    return this.create(item);
  }

  async updateOptimistic(id: string | number, item: any) {
    return this.update(id, item);
  }

  async deleteOptimistic(id: string | number) {
    return this.delete(id);
  }

  startAutoRefresh(intervalMs = 5000): void {
    this.stopAutoRefresh();
    this.refreshTimer = setInterval(() => {
      if (!this.disposed) {
        void this.list(true);
      }
    }, intervalMs);
  }

  stopAutoRefresh(): void {
    if (this.refreshTimer !== null) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.stopAutoRefresh();
  }
}

const resourceRegistry = new Map<string, Resource>();

export function createResource<T = any>(name: string, config: ResourceConfig): Resource<T> {
  const existing = resourceRegistry.get(name);
  if (existing) {
    existing.dispose();
  }
  const resource = new Resource<T>(config);
  resourceRegistry.set(name, resource);
  return resource;
}

export function getResource<T = any>(name: string): Resource<T> | undefined {
  return resourceRegistry.get(name) as Resource<T> | undefined;
}

export default {
  Resource,
  createResource,
  getResource,
};
