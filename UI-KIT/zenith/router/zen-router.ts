import { ZenLayoutEngine } from '../dx/zen-layout-engine';

export type ZenRouteGuard = (
  to: ZenRouteMatch,
  from: ZenRouteMatch | null
) => boolean | Promise<boolean>;

export interface ZenRoute {
  path: string;
  component?: string;
  layout?: string;
  animation?: string;
  load?: () => Promise<unknown>;
  resolve?: () => Promise<Record<string, unknown>> | Record<string, unknown>;
  beforeEnter?: ZenRouteGuard;
  beforeLeave?: ZenRouteGuard;
  afterEnter?: (to: ZenRouteMatch) => void;
  afterLeave?: (from: ZenRouteMatch) => void;
  children?: ZenRoute[];
  action?: () => void;
}

export interface ZenRouteMatch {
  route: ZenRoute;
  parentChain: ZenRoute[];
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
  data: Record<string, unknown>;
}

/**
 * ZenRouter - Advanced SSR-safe router supporting true nested DOM outlets,
 * ZenLayoutEngine auto-wrapping, lazy loading, resolvers, lifecycle guards,
 * scroll restoration, route animations, query params, and prefetching.
 */
export class ZenRouter {
  private static instance: ZenRouter;
  private routes: ZenRoute[] = [];
  private currentMatch: ZenRouteMatch | null = null;
  private outletElement: HTMLElement | null = null;
  private subscribers = new Set<(path: string, match: ZenRouteMatch | null) => void>();
  private scrollPositions = new Map<string, number>();
  private prefetched = new Set<string>();
  private initialized = false;

  private constructor() {
    this.hijackNavigation();
  }

  static getInstance(): ZenRouter {
    if (!ZenRouter.instance) {
      ZenRouter.instance = new ZenRouter();
    }
    return ZenRouter.instance;
  }

  register(routes: ZenRoute[]): void {
    this.routes = [...this.routes, ...routes];
  }

  define(routes: ZenRoute[]): void {
    this.routes = [...routes];
  }

  setOutlet(element: HTMLElement | null): void {
    this.outletElement = element;
  }

  getCurrentMatch(): ZenRouteMatch | null {
    return this.currentMatch;
  }

  getQueryParams(): Record<string, string> {
    if (typeof window === 'undefined') return {};
    const params: Record<string, string> = {};
    new URLSearchParams(window.location.search).forEach((v, k) => {
      params[k] = v;
    });
    return params;
  }

  setQueryParams(updates: Record<string, string | null>, replace = true): void {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null) url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    });
    if (replace) {
      window.history.replaceState({}, '', url.toString());
    } else {
      window.history.pushState({}, '', url.toString());
    }
    if (this.currentMatch) {
      this.currentMatch = { ...this.currentMatch, query: this.getQueryParams() };
      this.subscribers.forEach((sub) => sub(this.currentMatch!.path, this.currentMatch));
    }
  }

  async prefetch(path: string): Promise<void> {
    if (this.prefetched.has(path)) return;
    const matched = this.matchRoute(path);
    if (matched?.route.load) {
      this.prefetched.add(path);
      try {
        await matched.route.load();
      } catch {
        this.prefetched.delete(path);
      }
    }
  }

  async navigate(path: string): Promise<boolean> {
    const cleanPath = path.split('?')[0];
    if (this.currentMatch?.path === cleanPath) return true;

    if (typeof window !== 'undefined' && this.currentMatch) {
      this.scrollPositions.set(this.currentMatch.path, window.scrollY);
    }

    return this.handleRoute(path, true);
  }

  subscribe(callback: (path: string, match: ZenRouteMatch | null) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private matchRoute(fullPath: string): ZenRouteMatch | null {
    const [pathname, queryStr] = fullPath.split('?');
    const query: Record<string, string> = {};
    if (queryStr) {
      new URLSearchParams(queryStr).forEach((v, k) => {
        query[k] = v;
      });
    }

    const search = (
      list: ZenRoute[],
      prefix = '',
      parents: ZenRoute[] = []
    ): ZenRouteMatch | null => {
      for (const route of list) {
        const joined = `${prefix}${route.path}`.replace(/\/+/g, '/') || '/';
        const params = this.extractParams(joined, pathname || '/');
        if (params !== null) {
          return { route, parentChain: parents, path: pathname || '/', params, query, data: {} };
        }
        if (route.children?.length) {
          const child = search(
            route.children,
            joined === '/' ? '' : joined,
            [...parents, route]
          );
          if (child) return child;
        }
      }
      return null;
    };

    return search(this.routes);
  }

  private extractParams(pattern: string, pathname: string): Record<string, string> | null {
    if (pattern === pathname) return {};
    const patParts = pattern.split('/').filter(Boolean);
    const pathParts = pathname.split('/').filter(Boolean);
    if (patParts.length !== pathParts.length) return null;

    const params: Record<string, string> = {};
    for (let i = 0; i < patParts.length; i++) {
      if (patParts[i].startsWith(':')) {
        params[patParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
      } else if (patParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  private async handleRoute(fullPath: string, pushHistory = false): Promise<boolean> {
    const nextMatch = this.matchRoute(fullPath);
    if (!nextMatch) {
      this.subscribers.forEach((sub) => sub(fullPath, null));
      return false;
    }

    const prevMatch = this.currentMatch;

    if (prevMatch?.route.beforeLeave) {
      const allowed = await prevMatch.route.beforeLeave(nextMatch, prevMatch);
      if (!allowed) return false;
    }

    if (nextMatch.route.beforeEnter) {
      const allowed = await nextMatch.route.beforeEnter(nextMatch, prevMatch);
      if (!allowed) return false;
    }

    for (const parent of nextMatch.parentChain) {
      if (parent.load) await parent.load();
    }
    if (nextMatch.route.load) {
      await nextMatch.route.load();
    }

    if (nextMatch.route.resolve) {
      nextMatch.data = await nextMatch.route.resolve();
    }

    if (pushHistory && typeof window !== 'undefined') {
      window.history.pushState({}, '', fullPath);
    }

    prevMatch?.route.afterLeave?.(prevMatch);
    this.currentMatch = nextMatch;
    nextMatch.route.action?.();

    this.renderMatch(nextMatch);

    if (typeof window !== 'undefined') {
      const savedY = this.scrollPositions.get(nextMatch.path) ?? 0;
      window.scrollTo({ top: savedY, behavior: 'auto' });
    }

    nextMatch.route.afterEnter?.(nextMatch);
    this.subscribers.forEach((sub) => sub(nextMatch.path, nextMatch));
    return true;
  }

  private renderMatch(match: ZenRouteMatch): void {
    if (!this.outletElement || typeof document === 'undefined') return;
    this.outletElement.replaceChildren();

    const chain = [...match.parentChain, match.route];
    const layoutName =
      match.route.layout ??
      [...match.parentChain].reverse().find((r) => Boolean(r.layout))?.layout;

    let mountTarget: HTMLElement = this.outletElement;

    if (layoutName && ZenLayoutEngine.getLayout(layoutName)) {
      const layoutShell = ZenLayoutEngine.createShell(layoutName);
      this.outletElement.appendChild(layoutShell.root);
      mountTarget = layoutShell.content;
    }

    for (const route of chain) {
      if (!route.component) continue;
      const el = document.createElement(route.component);
      el.classList.add(route.animation || 'zen-route-enter');
      Object.entries(match.params).forEach(([k, v]) => el.setAttribute(k, v));
      mountTarget.appendChild(el);

      const nestedOutlet = el.querySelector('[data-zen-outlet], zen-outlet') as HTMLElement | null;
      if (nestedOutlet) {
        mountTarget = nestedOutlet;
      } else {
        const createdOutlet = document.createElement('div');
        createdOutlet.setAttribute('data-zen-outlet', '');
        el.appendChild(createdOutlet);
        mountTarget = createdOutlet;
      }
    }
  }

  private hijackNavigation(): void {
    if (typeof window === 'undefined' || this.initialized) return;
    this.initialized = true;

    window.addEventListener('popstate', () => {
      void this.handleRoute(`${window.location.pathname}${window.location.search}`, false);
    });

    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (anchor && anchor.hasAttribute('zen-link')) {
        e.preventDefault();
        const href = anchor.getAttribute('href');
        if (href) {
          void this.navigate(href);
        }
      }
    });
  }
}

export const zenRouter = ZenRouter.getInstance();
