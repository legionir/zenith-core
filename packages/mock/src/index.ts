export interface MockContext {
  request: Request;
  params: Record<string, string>;
  signal: AbortSignal;
}

export type MockHandlerFn = (ctx: MockContext) => Response | Promise<Response>;

export interface MockHandler {
  method: string;
  path: string;
  handler: MockHandlerFn;
}

export interface RespondOptions {
  status?: number;
  json?: unknown;
  body?: BodyInit | null;
  headers?: Record<string, string>;
}

export function respond(dataOrOptions: RespondOptions | unknown, status = 200): Response {
  let opts: RespondOptions;
  if (
    dataOrOptions &&
    typeof dataOrOptions === 'object' &&
    ('json' in (dataOrOptions as object) ||
      'status' in (dataOrOptions as object) ||
      'body' in (dataOrOptions as object) ||
      'headers' in (dataOrOptions as object))
  ) {
    opts = dataOrOptions as RespondOptions;
  } else {
    opts = { json: dataOrOptions, status };
  }

  const finalStatus = opts.status ?? status ?? 200;
  const headers = new Headers(opts.headers);
  let body: BodyInit | null = opts.body ?? null;

  if (opts.json !== undefined) {
    body = JSON.stringify(opts.json);
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/json');
    }
  }

  return new Response(body, {
    status: finalStatus,
    headers,
  });
}

function makeRoute(method: string, path: string, handler: MockHandlerFn): MockHandler {
  return { method: method.toUpperCase(), path, handler };
}

export const rest = {
  get: (path: string, handler: MockHandlerFn) => makeRoute('GET', path, handler),
  post: (path: string, handler: MockHandlerFn) => makeRoute('POST', path, handler),
  put: (path: string, handler: MockHandlerFn) => makeRoute('PUT', path, handler),
  patch: (path: string, handler: MockHandlerFn) => makeRoute('PATCH', path, handler),
  delete: (path: string, handler: MockHandlerFn) => makeRoute('DELETE', path, handler),
  head: (path: string, handler: MockHandlerFn) => makeRoute('HEAD', path, handler),
  options: (path: string, handler: MockHandlerFn) => makeRoute('OPTIONS', path, handler),
  all: (path: string, handler: MockHandlerFn) => makeRoute('*', path, handler),
};

export interface MockServerOptions {
  baseURL?: string;
  latency?: number;
  onUnhandledRequest?: 'bypass' | 'error' | 'warn';
  record?: boolean;
}

function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  if (pattern === '*') return {};
  const cleanPattern = pattern.split('?')[0];
  const cleanPath = pathname.split('?')[0];

  const patternParts = cleanPattern.split('/').filter(Boolean);
  const pathParts = cleanPath.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const pp = patternParts[i];
    const ap = pathParts[i];
    if (pp.startsWith(':')) {
      params[pp.slice(1)] = decodeURIComponent(ap);
    } else if (pp === '*') {
      continue;
    } else if (pp !== ap) {
      return null;
    }
  }
  return params;
}

export function createMockServer(
  initialHandlers: MockHandler[] = [],
  options: MockServerOptions = {},
) {
  let handlers = [...initialHandlers];
  const records: Array<{ method: string; url: string; status: number }> = [];
  let originalFetch: typeof globalThis.fetch | null = null;
  let active = false;

  const baseURL = options.baseURL ?? (typeof globalThis.location !== 'undefined' ? globalThis.location.origin : 'http://localhost');

  const handleRequest = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response | null> => {
    let request: Request;
    if (input instanceof Request) {
      request = input;
    } else {
      const resolvedUrl = new URL(String(input), baseURL).toString();
      request = new Request(resolvedUrl, init);
    }

    const url = new URL(request.url, baseURL);
    const method = request.method.toUpperCase();
    const pathname = url.pathname;

    let matched: { handler: MockHandler; params: Record<string, string> } | null = null;
    for (const h of handlers) {
      if (h.method !== '*' && h.method !== method) continue;
      const params = matchPath(h.path, pathname);
      if (params !== null) {
        matched = { handler: h, params };
        break;
      }
    }

    if (!matched) {
      return null;
    }

    const controller = new AbortController();
    const upstreamSignal = init?.signal ?? request.signal;
    if (upstreamSignal) {
      if (upstreamSignal.aborted) {
        controller.abort(upstreamSignal.reason);
      } else {
        upstreamSignal.addEventListener('abort', () => controller.abort(upstreamSignal.reason), { once: true });
      }
    }

    const latency = options.latency ?? 0;
    if (latency > 0) {
      await new Promise<void>((resolve, reject) => {
        if (controller.signal.aborted) {
          reject(controller.signal.reason ?? new DOMException('Aborted', 'AbortError'));
          return;
        }
        const timer = setTimeout(() => resolve(), latency);
        controller.signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            reject(controller.signal.reason ?? new DOMException('Aborted', 'AbortError'));
          },
          { once: true },
        );
      });
    }

    const response = await matched.handler.handler({
      request,
      params: matched.params,
      signal: controller.signal,
    });

    if (options.record) {
      records.push({ method, url: request.url, status: response.status });
    }

    return response;
  };

  const server = {
    listen() {
      if (active) return;
      originalFetch = globalThis.fetch.bind(globalThis);
      active = true;

      globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const res = await handleRequest(input, init);
        if (res) return res;

        const mode = options.onUnhandledRequest ?? 'bypass';
        if (mode === 'error') {
          throw new Error(`Unhandled request: ${typeof input === 'string' ? input : input instanceof Request ? input.url : String(input)}`);
        }
        if (mode === 'warn') {
          console.warn('[mock] Unhandled request:', input);
        }
        if (originalFetch) {
          return originalFetch(input, init);
        }
        return respond({ status: 404, json: { error: 'Not Found' } });
      };
    },
    async handle(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const res = await handleRequest(input, init);
      if (res) return res;
      return respond({ status: 404, json: { error: 'Not found' } });
    },
    use(...extra: MockHandler[]) {
      handlers = [...extra, ...handlers];
    },
    reset() {
      handlers = [...initialHandlers];
      records.length = 0;
    },
    dispose() {
      if (active && originalFetch) {
        globalThis.fetch = originalFetch;
        originalFetch = null;
      }
      active = false;
    },
    close() {
      this.dispose();
    },
    get history() {
      return [...records];
    },
  };

  return server;
}

export default {
  createMockServer,
  rest,
  respond,
};
