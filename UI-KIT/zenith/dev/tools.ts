export interface ZenProfileEntry {
  readonly label: string;
  readonly durationMs: number;
  readonly timestamp: number;
}

export class ZenProfiler {
  private static entries: ZenProfileEntry[] = [];

  static measure<T>(label: string, fn: () => T): T {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      return fn();
    } finally {
      const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.entries.push({ label, durationMs: end - start, timestamp: Date.now() });
    }
  }

  static async measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      return await fn();
    } finally {
      const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.entries.push({ label, durationMs: end - start, timestamp: Date.now() });
    }
  }

  static getEntries(): readonly ZenProfileEntry[] {
    return [...this.entries];
  }

  static clear(): void {
    this.entries = [];
  }
}

export interface ZenMockRule {
  readonly match: string | RegExp;
  readonly status?: number;
  readonly body: unknown;
  readonly headers?: Record<string, string>;
}

export class ZenNetworkMock {
  private static originalFetch: typeof window.fetch | null = null;
  private static rules: ZenMockRule[] = [];

  static register(rule: ZenMockRule): () => void {
    this.rules.push(rule);
    return () => {
      this.rules = this.rules.filter((r) => r !== rule);
    };
  }

  static install(): void {
    if (typeof window === 'undefined' || this.originalFetch) return;
    this.originalFetch = window.fetch.bind(window);
    const orig = this.originalFetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const rule = this.rules.find((r) => (typeof r.match === 'string' ? url.includes(r.match) : r.match.test(url)));
      if (rule) {
        return new Response(JSON.stringify(rule.body), {
          status: rule.status ?? 200,
          headers: { 'Content-Type': 'application/json', ...(rule.headers ?? {}) },
        });
      }
      return orig(input, init);
    };
  }

  static uninstall(): void {
    if (typeof window === 'undefined' || !this.originalFetch) return;
    window.fetch = this.originalFetch;
    this.originalFetch = null;
    this.rules = [];
  }
}

export interface ZenResourceSummary {
  readonly totalBytes: number;
  readonly scriptBytes: number;
  readonly styleBytes: number;
  readonly resourceCount: number;
}

export class ZenBundleAnalyzer {
  static summarizeLoadedResources(): ZenResourceSummary {
    if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
      return { totalBytes: 0, scriptBytes: 0, styleBytes: 0, resourceCount: 0 };
    }
    const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    let totalBytes = 0;
    let scriptBytes = 0;
    let styleBytes = 0;
    entries.forEach((entry) => {
      const size = entry.transferSize || entry.encodedBodySize || 0;
      totalBytes += size;
      if (entry.initiatorType === 'script') scriptBytes += size;
      if (entry.initiatorType === 'link' || entry.initiatorType === 'css') styleBytes += size;
    });
    return { totalBytes, scriptBytes, styleBytes, resourceCount: entries.length };
  }
}
