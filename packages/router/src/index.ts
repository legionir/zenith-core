import {
  Zen,
  routeSignal,
  findMatchingRoute,
  type RouteState,
  type RouteRecord,
} from '@zenith/runtime';
import { installRouteAnnouncer as a11yInstallRouteAnnouncer, type LiveRegionOptions } from '@zenith/a11y';
import type { HeadManager } from '@zenith/head';

export { Zen, routeSignal, findMatchingRoute, type RouteState, type RouteRecord };

export const DEFAULTS = Object.freeze({
  mode: 'hash' as const,
  replace: false as const,
});

export interface NavigateOptions {
  replace?: boolean;
  transition?: boolean;
}

export type NavigationAfterHook = (to: string, from: string) => void | Promise<void>;
export type NavigationGuard = (to: string, from: string) => boolean | string | Promise<boolean | string>;

export interface Route {
  path: string;
  component?: string | (() => Promise<unknown>);
  children?: Route[];
  guard?: (params: Record<string, string>) => boolean | Promise<boolean>;
  lazy?: boolean;
  meta?: Record<string, unknown>;
  prefetch?: boolean;
}

export interface RouteContext {
  name?: string;
  params: Record<string, string>;
  path: string;
  query: Record<string, string>;
}

export interface ScrollPosition {
  left: number;
  top: number;
}

export type ScrollBehaviorFn = (
  to: string,
  optionsOrFrom: { from: string; savedPosition: ScrollPosition | null } | string,
  savedPosition?: ScrollPosition | null,
) => ScrollPosition | { el: string; behavior?: ScrollBehavior } | false | null | undefined;

export interface RouterRouteAnnouncerOptions extends LiveRegionOptions {
  focusMain?: boolean;
  focusSelector?: string;
  formatAnnouncement?: (to: string) => string;
  head?: HeadManager;
  mainSelector?: string;
  message?: (title: string) => string;
  routes?: readonly Route[];
  title?: (to: string) => string;
  titleTemplate?: string;
}

export type RouteAnnouncerOptions = RouterRouteAnnouncerOptions;

const beforeHooks = new Set<NavigationGuard>();
const afterHooks = new Set<NavigationAfterHook>();
const routerCleanups = new Set<() => void>();

export function beforeEach(guard: NavigationGuard): () => void {
  beforeHooks.add(guard);
  return () => beforeHooks.delete(guard);
}

export function afterEach(hook: NavigationAfterHook): () => void {
  afterHooks.add(hook);
  return () => afterHooks.delete(hook);
}

export function defineRoutes(routes: Route[]): Route[] {
  return routes;
}

export function matchRoute(pattern: string, path: string): Record<string, string> | null {
  const matched = findMatchingRoute([{ path: pattern }], path);
  return matched ? matched.params : null;
}

export function syncActiveRouteLinks(currentPath: string, root: ParentNode | undefined = typeof document !== 'undefined' ? document : undefined): void {
  if (!root) return;
  const clean = currentPath.split('?')[0]?.split('#')[0] || '/';
  root.querySelectorAll<HTMLAnchorElement>('a[href], a[zen-link]').forEach((a) => {
    const href = a.getAttribute('href') ?? a.getAttribute('zen-link') ?? '';
    const hrefClean = href.split('?')[0]?.split('#')[0] || '';
    if (hrefClean && hrefClean === clean) {
      a.setAttribute('aria-current', 'page');
    } else if (a.getAttribute('aria-current') === 'page') {
      a.removeAttribute('aria-current');
    }
  });
}

export async function navigate(path: string, options: NavigateOptions = {}): Promise<void> {
  const from = routeSignal.peek().path;
  for (const guard of beforeHooks) {
    const res = await guard(path, from);
    if (res === false) return;
    if (typeof res === 'string') {
      path = res;
    }
  }

  if (options.replace && typeof window !== 'undefined' && window.history?.replaceState) {
    try {
      window.history.replaceState({ path }, '', path);
    } catch {
      // ignore
    }
    await Zen.navigate(path);
  } else {
    await Zen.navigate(path);
  }

  syncActiveRouteLinks(path);
  for (const hook of afterHooks) {
    await hook(path, from);
  }
}

export function installRouteAnnouncer(options: RouterRouteAnnouncerOptions = {}): () => void {
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined);
  let headEntry: { patch(inp: { title?: string }): void; dispose(): void } | null = null;
  if (options.head) {
    headEntry = options.head.push({});
  }

  const releaseA11y = a11yInstallRouteAnnouncer({
    doc,
    politeness: options.politeness,
    clearAfter: options.clearAfter,
    mainSelector: options.mainSelector ?? options.focusSelector,
    focusMain: options.focusMain,
    message: options.message,
    title: options.title
      ? (r) => options.title!(typeof r === 'string' ? r : r.path)
      : undefined,
    router: {
      afterEach(cb) {
        return afterEach((to) => {
          const matched = options.routes ? findMatchingRoute([...options.routes], to) : null;
          const routeObj = matched?.route ?? { path: to };
          const metaTitle =
            typeof routeObj.meta?.title === 'string' ? routeObj.meta.title : undefined;

          if (headEntry && metaTitle) {
            headEntry.patch({ title: metaTitle });
          } else if (metaTitle && doc) {
            doc.title = options.titleTemplate
              ? options.titleTemplate.replace(/%s/g, metaTitle)
              : metaTitle;
          }

          cb(routeObj);
        });
      },
    },
  });

  return () => {
    releaseA11y();
    headEntry?.dispose();
  };
}

export function announceRouteChange(titleOrPath: string, doc?: Document): HTMLElement | null {
  if (!doc && typeof document === 'undefined') return null;
  const targetDoc = doc ?? document;
  let region = targetDoc.getElementById('zen-route-announcer');
  if (!region) {
    region = targetDoc.createElement('div');
    region.id = 'zen-route-announcer';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    targetDoc.body?.appendChild(region);
  }
  region.textContent = `رفتید به ${titleOrPath}`;
  return region;
}

export function useRoute(): RouteContext {
  const st = routeSignal.get();
  return { path: st.path, params: st.params, query: st.query };
}

export function setRouteParams(params: Record<string, string>): void {
  const cur = routeSignal.peek();
  routeSignal.set({ ...cur, params: { ...params } });
}

export function setScrollBehavior(_fn: ScrollBehaviorFn | null): () => void {
  return () => {};
}

export function prefetchRoute(src: string): void {
  if (typeof fetch !== 'undefined') {
    void fetch(src).catch(() => {});
  }
}

export function processRouter(
  el: HTMLElement,
  processChildren: (node: HTMLElement, disposes: (() => void)[]) => void,
  parentDisposes: (() => void)[],
): () => void {
  processChildren(el, parentDisposes);
  return () => {};
}

export function registerRouterCleanup(fn: () => void): () => void {
  routerCleanups.add(fn);
  return () => routerCleanups.delete(fn);
}

export function clearRouteCache(): void {}
export function installPopstateListener(): void {}
export function cleanupRouter(): void {
  beforeHooks.clear();
  afterHooks.clear();
  for (const fn of routerCleanups) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
  routerCleanups.clear();
}

export async function runWithRoute<T>(initialPath: string, fn: () => Promise<T> | T): Promise<T> {
  const prev = routeSignal.peek();
  routeSignal.set({ path: initialPath, params: {}, query: {} });
  try {
    return await fn();
  } finally {
    routeSignal.set(prev);
  }
}

export function runWithRouteSync<T>(initialPath: string, fn: () => T): T {
  const prev = routeSignal.peek();
  routeSignal.set({ path: initialPath, params: {}, query: {} });
  try {
    return fn();
  } finally {
    routeSignal.set(prev);
  }
}

export default Zen;
