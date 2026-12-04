import { createRoot, effect, isSignal, signal, untrack, type Signal } from '@zenith/state';
import { flushSync } from '@zenith/scheduler';
import { createBindingContext, evaluateExpression } from '@zenith/expressions';
import { initEventDelegation, setLinkNavigationHandler } from '@zenith/events';
import { clearError, errorSignal, onError, reportError } from '@zenith/error-boundary';
import {
  clearActions,
  getAction,
  listActions,
  registerAction,
  type ActionFn,
  type ActionMetadata,
} from '@zenith/actions';
import { sanitizeHTML } from '@zenith/security';
import { processPermission, processRole } from '@zenith/permission';
import { createTransition } from '@zenith/transition';

export interface RouteState {
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
}

export interface RouteRecord {
  path: string;
  src?: string;
  element?: HTMLElement;
}

export const routeSignal = signal<RouteState>({
  path: typeof window !== 'undefined' ? window.location.pathname : '/',
  params: {},
  query: parseQueryString(typeof window !== 'undefined' ? window.location.search : ''),
});

function parseQueryString(search: string): Record<string, string> {
  const query: Record<string, string> = {};
  if (!search) return query;
  const qs = search.startsWith('?') ? search.slice(1) : search;
  if (!qs) return query;
  const params = new URLSearchParams(qs);
  params.forEach((v, k) => {
    query[k] = v;
  });
  return query;
}

export function findMatchingRoute<T extends { path: string }>(
  routes: T[] = [],
  fullPath: string,
): { route: T; params: Record<string, string> } | null {
  const path = fullPath.split('?')[0].split('#')[0] || '/';
  const normalizedPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  const pathParts = normalizedPath === '/' ? [] : normalizedPath.slice(1).split('/');

  let wildcardRoute: T | null = null;

  for (const r of routes) {
    if (r.path === '*' || r.path === '**') {
      if (!wildcardRoute) wildcardRoute = r;
      continue;
    }

    const rNormalized = r.path === '/' ? '/' : r.path.replace(/\/+$/, '');
    const rParts = rNormalized === '/' ? [] : rNormalized.slice(1).split('/');

    if (rParts.length !== pathParts.length) continue;

    const params: Record<string, string> = {};
    let matched = true;
    for (let i = 0; i < rParts.length; i++) {
      const rp = rParts[i];
      const ap = pathParts[i];
      if (rp.startsWith(':')) {
        params[rp.slice(1)] = decodeURIComponent(ap);
      } else if (rp !== ap) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return { route: r, params };
    }
  }

  if (wildcardRoute) {
    return { route: wildcardRoute, params: {} };
  }
  return null;
}

interface MountEntry {
  dispose: () => void;
  context: Record<string, any>;
}

const activeMounts = new WeakMap<Element, MountEntry>();
const processedElements = new WeakSet<Element>();
const componentRegistry = new Map<string, string>();
const routeHtmlCache = new Map<string, { html: string; timestamp: number }>();
const ROUTE_CACHE_TTL_MS = 5 * 60 * 1000;

interface RouterController {
  outlet: HTMLElement;
  routes: RouteRecord[];
  baseHref: string;
  context: Record<string, any>;
  rawState: Record<string, any>;
  activeDisposes: Array<() => void>;
  navigate(path: string, pushHistory?: boolean): Promise<void>;
}

const activeRouters = new Set<RouterController>();

const initialDocumentHref =
  typeof window !== 'undefined' ? window.location.href : 'http://localhost/';

function buildRuntimeContext(stateObj: Record<string, any>): Record<string, any> {
  const base = createBindingContext(stateObj);
  if (!('$route' in base)) {
    Object.defineProperty(base, '$route', {
      enumerable: true,
      configurable: true,
      get: () => routeSignal.get(),
    });
  }
  return base;
}

function setImmutablePath(obj: any, path: string[], value: any): any {
  if (path.length === 0) return value;
  const [head, ...tail] = path;
  const clone = Array.isArray(obj) ? [...obj] : obj && typeof obj === 'object' ? { ...obj } : {};
  clone[head] = tail.length === 0 ? value : setImmutablePath(clone[head], tail, value);
  return clone;
}

function writeModelExpression(
  expr: string,
  rawState: Record<string, any>,
  context: Record<string, any>,
  value: any,
): void {
  const clean = expr.trim();
  if (!clean) return;
  const parts = clean.split('.').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return;

  const firstRaw = parts[0];
  const rootName = firstRaw.startsWith('$') ? firstRaw.slice(1) : firstRaw;
  const rest = parts.slice(1);

  const stateTarget = rawState[rootName] ?? rawState[firstRaw];

  if (rest.length === 0) {
    if (isSignal(stateTarget)) {
      stateTarget.set(value);
      return;
    }
    const ctxKey = firstRaw.startsWith('$') ? firstRaw : `$${rootName}`;
    context[ctxKey] = value;
    return;
  }

  if (isSignal(stateTarget)) {
    const current = stateTarget.peek();
    stateTarget.set(setImmutablePath(current, rest, value));
    return;
  }

  let targetObj =
    stateTarget ??
    context[firstRaw.startsWith('$') ? firstRaw : `$${rootName}`] ??
    context[rootName];

  if (!targetObj || typeof targetObj !== 'object') return;
  for (let i = 0; i < rest.length - 1; i++) {
    targetObj = targetObj[rest[i]];
    if (!targetObj || typeof targetObj !== 'object') return;
  }
  targetObj[rest[rest.length - 1]] = value;
}

function upgradeSuspenseElement(el: HTMLElement): {
  beginPending: () => void;
  endSuccess: () => void;
  endError: (msg: string) => void;
} {
  const existing = (el as any).__zenSuspenseController;
  if (existing) return existing;

  const fallbackTpl = el.querySelector(':scope > template[zen-fallback]') as HTMLTemplateElement | null;
  const timeoutTpl = el.querySelector(':scope > template[zen-timeout]') as HTMLTemplateElement | null;
  const errorTpl = el.querySelector(':scope > template[zen-error]') as HTMLTemplateElement | null;

  let fallbackEl = el.querySelector(':scope > .zen-suspense-fallback') as HTMLElement | null;
  let timeoutEl = el.querySelector(':scope > .zen-suspense-timeout') as HTMLElement | null;
  let errorEl = el.querySelector(':scope > .zen-suspense-error') as HTMLElement | null;

  if (!fallbackEl && fallbackTpl) {
    fallbackEl = document.createElement('div');
    fallbackEl.className = 'zen-suspense-fallback';
    fallbackEl.style.display = 'none';
    fallbackEl.appendChild(fallbackTpl.content.cloneNode(true));
    fallbackTpl.remove();
    el.appendChild(fallbackEl);
  }
  if (!timeoutEl && timeoutTpl) {
    timeoutEl = document.createElement('div');
    timeoutEl.className = 'zen-suspense-timeout';
    timeoutEl.style.display = 'none';
    timeoutEl.appendChild(timeoutTpl.content.cloneNode(true));
    timeoutTpl.remove();
    el.appendChild(timeoutEl);
  }
  if (!errorEl && errorTpl) {
    errorEl = document.createElement('div');
    errorEl.className = 'zen-suspense-error';
    errorEl.style.display = 'none';
    errorEl.appendChild(errorTpl.content.cloneNode(true));
    errorTpl.remove();
    el.appendChild(errorEl);
  }

  let pendingCount = 0;
  let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
  const timeoutMs = Number(el.getAttribute('timeout')) || 0;

  const updateContentVisibility = (mode: 'content' | 'loading' | 'timeout' | 'error') => {
    for (const child of Array.from(el.children)) {
      const hc = child as HTMLElement;
      if (
        hc.classList.contains('zen-suspense-fallback') ||
        hc.classList.contains('zen-suspense-timeout') ||
        hc.classList.contains('zen-suspense-error')
      ) {
        continue;
      }
      hc.style.display = mode === 'content' ? '' : 'none';
    }
    if (fallbackEl) fallbackEl.style.display = mode === 'loading' ? '' : 'none';
    if (timeoutEl) timeoutEl.style.display = mode === 'timeout' ? '' : 'none';
    if (errorEl) errorEl.style.display = mode === 'error' ? '' : 'none';
  };

  const controller = {
    beginPending() {
      pendingCount++;
      updateContentVisibility('loading');
      if (timeoutMs > 0) {
        if (timeoutTimer) clearTimeout(timeoutTimer);
        timeoutTimer = setTimeout(() => {
          if (pendingCount > 0) {
            updateContentVisibility('timeout');
          }
        }, timeoutMs);
      }
    },
    endSuccess() {
      pendingCount = Math.max(0, pendingCount - 1);
      if (pendingCount === 0) {
        if (timeoutTimer) {
          clearTimeout(timeoutTimer);
          timeoutTimer = null;
        }
        updateContentVisibility('content');
      }
    },
    endError(_msg: string) {
      pendingCount = Math.max(0, pendingCount - 1);
      if (timeoutTimer) {
        clearTimeout(timeoutTimer);
        timeoutTimer = null;
      }
      updateContentVisibility('error');
    },
  };

  (el as any).__zenSuspenseController = controller;
  return controller;
}

if (typeof document !== 'undefined') {
  const upgradeAllSuspense = () => {
    document.querySelectorAll('zen-suspense').forEach((s) => {
      upgradeSuspenseElement(s as HTMLElement);
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', upgradeAllSuspense, { once: true });
  } else {
    upgradeAllSuspense();
  }
}

function registerComponents(root: Element): void {
  const defs = Array.from(root.querySelectorAll('zen-component'));
  for (const def of defs) {
    const name = def.getAttribute('name')?.trim().toLowerCase();
    const tpl = def.querySelector('template');
    if (name && tpl) {
      componentRegistry.set(name, tpl.innerHTML);
    }
    def.remove();
  }
}

function parseForExpression(expr: string): { itemVar: string; indexVar: string | null; listExpr: string } | null {
  const match = /^\s*(?:\(\s*([A-Za-z_$][\w$]*)\s*,\s*([A-Za-z_$][\w$]*)\s*\)|([A-Za-z_$][\w$]*))\s+in\s+([\s\S]+)$/.exec(
    expr,
  );
  if (!match) return null;
  if (match[1]) {
    return { itemVar: match[1], indexVar: match[2], listExpr: match[4].trim() };
  }
  return { itemVar: match[3], indexVar: null, listExpr: match[4].trim() };
}

async function fetchRouteHtml(src: string, baseHref: string): Promise<string> {
  const resolved = new URL(src, baseHref).toString();
  const cached = routeHtmlCache.get(resolved);
  if (cached && Date.now() - cached.timestamp < ROUTE_CACHE_TTL_MS) {
    return cached.html;
  }
  const res = await fetch(resolved);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading ${src}`);
  }
  const html = await res.text();
  routeHtmlCache.set(resolved, { html, timestamp: Date.now() });
  return html;
}

function prefetchHref(path: string): void {
  for (const router of activeRouters) {
    const match = findMatchingRoute(router.routes, path);
    if (match?.route.src) {
      void fetchRouteHtml(match.route.src, router.baseHref).catch(() => {});
    }
  }
}

function processNodeList(
  nodes: ChildNode[],
  context: Record<string, any>,
  rawState: Record<string, any>,
  disposes: Array<() => void>,
): void {
  let i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    if (node.nodeType !== 1) {
      i++;
      continue;
    }

    const el = node as HTMLElement;

    // Leave [zen-error] subtrees intact so demos/error-boundary can capture pristine HTML
    // unless already being walked manually, OR wait: Zen.start should NOT wire zen-text
    // by stripping it; we don't strip zen-text, but wait - let's check zen-if chains first!
    if (el.hasAttribute('zen-if')) {
      const chain: Array<{
        type: 'if' | 'else-if' | 'else';
        expr: string;
        templateEl: HTMLElement;
        transitionName: string | null;
      }> = [];

      const firstTemplate = el.cloneNode(true) as HTMLElement;
      firstTemplate.removeAttribute('zen-if');
      chain.push({
        type: 'if',
        expr: el.getAttribute('zen-if') || 'false',
        templateEl: firstTemplate,
        transitionName: el.getAttribute('zen-transition'),
      });

      const toRemove: ChildNode[] = [el];
      let j = i + 1;
      while (j < nodes.length) {
        const nextNode = nodes[j];
        if (nextNode.nodeType === 3 && !nextNode.textContent?.trim()) {
          j++;
          continue;
        }
        if (nextNode.nodeType === 8) {
          j++;
          continue;
        }
        if (nextNode.nodeType === 1) {
          const nextEl = nextNode as HTMLElement;
          if (nextEl.hasAttribute('zen-else-if')) {
            const tpl = nextEl.cloneNode(true) as HTMLElement;
            tpl.removeAttribute('zen-else-if');
            chain.push({
              type: 'else-if',
              expr: nextEl.getAttribute('zen-else-if') || 'false',
              templateEl: tpl,
              transitionName: nextEl.getAttribute('zen-transition'),
            });
            toRemove.push(nextEl);
            j++;
            continue;
          }
          if (nextEl.hasAttribute('zen-else')) {
            const tpl = nextEl.cloneNode(true) as HTMLElement;
            tpl.removeAttribute('zen-else');
            chain.push({
              type: 'else',
              expr: 'true',
              templateEl: tpl,
              transitionName: nextEl.getAttribute('zen-transition'),
            });
            toRemove.push(nextEl);
            j++;
            break;
          }
        }
        break;
      }

      const parent = el.parentNode;
      if (parent) {
        const anchor = document.createComment('zen-if');
        parent.insertBefore(anchor, el);
        for (const rem of toRemove) {
          if (rem.parentNode === parent) parent.removeChild(rem);
        }

        let activeIndex = -1;
        let activeEl: HTMLElement | null = null;
        let activeDisposes: Array<() => void> = [];
        let activeTransition: ReturnType<typeof createTransition> | null = null;

        const stop = effect(() => {
          let nextIndex = -1;
          for (let b = 0; b < chain.length; b++) {
            const branch = chain[b];
            if (branch.type === 'else') {
              nextIndex = b;
              break;
            }
            try {
              const val = evaluateExpression(branch.expr, context);
              if (val) {
                nextIndex = b;
                break;
              }
            } catch (err) {
              reportError({
                message: err instanceof Error ? err.message : String(err),
                source: 'zen-if',
                expression: branch.expr,
                element: anchor.parentElement ?? undefined,
              });
            }
          }

          if (nextIndex === activeIndex) return;

          // Tear down previous branch
          for (const d of activeDisposes) {
            try {
              d();
            } catch {
              // ignore cleanup errors
            }
          }
          activeDisposes = [];

          if (activeEl) {
            const prevEl = activeEl;
            const prevTransName = chain[activeIndex]?.transitionName;
            activeTransition?.cancel();
            activeTransition = null;
            if (prevTransName) {
              const tr = createTransition(prevTransName);
              const handle = tr.leave(prevEl);
              handle.finished.then(() => {
                if (prevEl.parentNode) prevEl.remove();
              });
            } else if (prevEl.parentNode) {
              prevEl.remove();
            }
            activeEl = null;
          }

          activeIndex = nextIndex;
          if (nextIndex >= 0 && anchor.parentNode) {
            const branch = chain[nextIndex];
            const fresh = branch.templateEl.cloneNode(true) as HTMLElement;
            const branchDisposes: Array<() => void> = [];
            anchor.parentNode.insertBefore(fresh, anchor);
            untrack(() => {
              processElement(fresh, context, rawState, branchDisposes);
            });
            activeEl = fresh;
            activeDisposes = branchDisposes;

            if (branch.transitionName) {
              const tr = createTransition(branch.transitionName);
              tr.enter(fresh);
              activeTransition = {
                enter: tr.enter,
                leave: tr.leave,
              };
            }
          }
        });

        disposes.push(() => {
          stop();
          for (const d of activeDisposes) {
            try {
              d();
            } catch {
              // ignore
            }
          }
          activeDisposes = [];
          if (activeEl && activeEl.parentNode) {
            activeEl.remove();
          }
        });
      }

      i = j;
      continue;
    }

    processElement(el, context, rawState, disposes);
    i++;
  }
}

function processElement(
  el: HTMLElement,
  context: Record<string, any>,
  rawState: Record<string, any>,
  disposes: Array<() => void>,
): void {
  if (processedElements.has(el)) return;
  processedElements.add(el);

  const tag = el.tagName.toLowerCase();

  // 1. zen-cloak
  if (el.hasAttribute('zen-cloak')) {
    el.removeAttribute('zen-cloak');
  }

  // 2. Custom component tag (<zen-greeting>, <user-card>, <profile-widget>, ...)
  if (componentRegistry.has(tag)) {
    const tplHtml = componentRegistry.get(tag)!;
    const parent = el.parentNode;
    if (!parent) return;

    const compCtx = Object.create(context);
    const attrs = Array.from(el.attributes);

    for (const attr of attrs) {
      if (attr.name.startsWith('prop:')) {
        const propName = attr.name.slice(5);
        const expr = attr.value;
        const getter = () => evaluateExpression(expr, context);
        Object.defineProperty(compCtx, `$${propName}`, {
          enumerable: true,
          configurable: true,
          get: getter,
        });
        Object.defineProperty(compCtx, propName, {
          enumerable: true,
          configurable: true,
          get: getter,
        });
      } else if (
        !attr.name.startsWith('zen-') &&
        attr.name !== 'class' &&
        attr.name !== 'style' &&
        attr.name !== 'id'
      ) {
        compCtx[`$${attr.name}`] = attr.value;
        compCtx[attr.name] = attr.value;
      }
    }

    // Collect slot nodes from host element before replacing
    const defaultSlotNodes: ChildNode[] = [];
    const namedSlots = new Map<string, ChildNode[]>();

    for (const child of Array.from(el.childNodes)) {
      if (child.nodeType === 1 && (child as Element).hasAttribute('slot')) {
        const slotName = (child as Element).getAttribute('slot')!;
        (child as Element).removeAttribute('slot');
        const bucket = namedSlots.get(slotName) ?? [];
        bucket.push(child);
        namedSlots.set(slotName, bucket);
      } else {
        defaultSlotNodes.push(child);
      }
    }

    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = tplHtml;
    const frag = document.createDocumentFragment();
    while (tempContainer.firstChild) {
      frag.appendChild(tempContainer.firstChild);
    }

    // Find <slot> tags BEFORE inserting into DOM and keep track of their slot replacements
    // so slot content gets evaluated in `context` (parent), while template uses `compCtx`.
    const slotPlacements: Array<{ nodes: ChildNode[] }> = [];
    const slots = Array.from(frag.querySelectorAll('slot'));
    for (const slotEl of slots) {
      const slotName = slotEl.getAttribute('name');
      const replacementNodes = slotName ? namedSlots.get(slotName) ?? [] : defaultSlotNodes;
      const slotFrag = document.createDocumentFragment();
      const inserted: ChildNode[] = [];
      for (const rn of replacementNodes) {
        inserted.push(rn);
        slotFrag.appendChild(rn);
      }
      if (inserted.length === 0 && slotEl.childNodes.length > 0) {
        // Fallback default slot content inside <slot>...</slot>
        for (const fb of Array.from(slotEl.childNodes)) {
          slotFrag.appendChild(fb);
          // fallback belongs to component template context
        }
        slotEl.parentNode?.replaceChild(slotFrag, slotEl);
      } else {
        slotEl.parentNode?.replaceChild(slotFrag, slotEl);
        slotPlacements.push({ nodes: inserted });
      }
    }

    // Process template nodes with compCtx, except mark slot nodes as parent-owned
    const slotNodeSet = new Set<ChildNode>();
    for (const sp of slotPlacements) {
      for (const sn of sp.nodes) {
        slotNodeSet.add(sn);
        if (sn.nodeType === 1) {
          processedElements.add(sn as Element);
        }
      }
    }

    const insertedRoots = Array.from(frag.childNodes);
    parent.replaceChild(frag, el);

    processNodeList(insertedRoots, compCtx, rawState, disposes);

    // Now unmark and process slot nodes in PARENT context!
    for (const sp of slotPlacements) {
      for (const sn of sp.nodes) {
        if (sn.nodeType === 1) {
          processedElements.delete(sn as Element);
        }
      }
      processNodeList(sp.nodes, context, rawState, disposes);
    }
    return;
  }

  // 3. zen-for="item in listExpr"
  if (el.hasAttribute('zen-for')) {
    const rawFor = el.getAttribute('zen-for') || '';
    const parsed = parseForExpression(rawFor);
    if (!parsed) return;

    const keyExpr = el.getAttribute('zen-key');
    const templateEl = el.cloneNode(true) as HTMLElement;
    templateEl.removeAttribute('zen-for');
    templateEl.removeAttribute('zen-key');
    processedElements.delete(templateEl);

    const parent = el.parentNode;
    if (!parent) return;

    const anchor = document.createComment('zen-for');
    parent.replaceChild(anchor, el);

    interface ForRow {
      key: unknown;
      el: HTMLElement;
      itemSignal: Signal<any>;
      indexSignal: Signal<number>;
      disposes: Array<() => void>;
    }

    let currentRows: ForRow[] = [];

    const createRowContext = (itemSig: Signal<any>, idxSig: Signal<number>) => {
      const ctx = Object.create(context);
      const getItem = () => itemSig.get();
      const getIndex = () => idxSig.get();

      Object.defineProperty(ctx, parsed.itemVar, { enumerable: true, configurable: true, get: getItem });
      Object.defineProperty(ctx, `$${parsed.itemVar}`, { enumerable: true, configurable: true, get: getItem });
      const idxName = parsed.indexVar || 'index';
      Object.defineProperty(ctx, idxName, { enumerable: true, configurable: true, get: getIndex });
      Object.defineProperty(ctx, `$${idxName}`, { enumerable: true, configurable: true, get: getIndex });
      return ctx;
    };

    const stop = effect(() => {
      let listVal: any[] = [];
      try {
        const evaluated = evaluateExpression(parsed.listExpr, context);
        listVal = Array.isArray(evaluated) ? evaluated : [];
      } catch (err) {
        reportError({
          message: err instanceof Error ? err.message : String(err),
          source: 'zen-for',
          expression: parsed.listExpr,
          element: anchor.parentElement ?? undefined,
        });
        listVal = [];
      }

      const nextKeys: unknown[] = listVal.map((item, idx) => {
        if (!keyExpr) return idx;
        const tempCtx = Object.create(context);
        tempCtx[parsed.itemVar] = item;
        tempCtx[`$${parsed.itemVar}`] = item;
        const idxName = parsed.indexVar || 'index';
        tempCtx[idxName] = idx;
        tempCtx[`$${idxName}`] = idx;
        try {
          return evaluateExpression(keyExpr, tempCtx);
        } catch {
          return idx;
        }
      });

      const oldByKey = new Map<unknown, ForRow>();
      if (keyExpr) {
        for (const r of currentRows) {
          oldByKey.set(r.key, r);
        }
      }

      const nextRows: ForRow[] = [];
      const reusedKeys = new Set<unknown>();

      for (let idx = 0; idx < listVal.length; idx++) {
        const k = nextKeys[idx];
        const existing = keyExpr ? oldByKey.get(k) : undefined;

        if (existing && !reusedKeys.has(k)) {
          reusedKeys.add(k);
          untrack(() => {
            existing.itemSignal.set(listVal[idx]);
            existing.indexSignal.set(idx);
          });
          nextRows.push(existing);
        } else {
          const itemSignal = signal(listVal[idx]);
          const indexSignal = signal(idx);
          const fresh = templateEl.cloneNode(true) as HTMLElement;
          const rowDisposes: Array<() => void> = [];
          const rowCtx = createRowContext(itemSignal, indexSignal);
          nextRows.push({ key: k, el: fresh, itemSignal, indexSignal, disposes: rowDisposes });
          untrack(() => {
            processElement(fresh, rowCtx, rawState, rowDisposes);
          });
        }
      }

      // Dispose removed rows
      for (const oldRow of currentRows) {
        if (!nextRows.includes(oldRow)) {
          oldRow.disposes.forEach((d) => {
            try {
              d();
            } catch {
              // ignore
            }
          });
          if (oldRow.el.parentNode) oldRow.el.remove();
        }
      }

      // Reconcile DOM order right before anchor
      if (anchor.parentNode) {
        for (let idx = 0; idx < nextRows.length; idx++) {
          const rowEl = nextRows[idx].el;
          if (rowEl.parentNode !== anchor.parentNode || rowEl.nextSibling !== anchor) {
            // Position sequentially before anchor
            const expectedNext = idx + 1 < nextRows.length ? nextRows[idx + 1].el : anchor;
            if (rowEl.nextSibling !== expectedNext || rowEl.parentNode !== anchor.parentNode) {
              anchor.parentNode.insertBefore(rowEl, anchor);
            }
          }
        }
      }

      currentRows = nextRows;
    });

    disposes.push(() => {
      stop();
      for (const r of currentRows) {
        r.disposes.forEach((d) => d());
        if (r.el.parentNode) r.el.remove();
      }
      currentRows = [];
    });
    return;
  }

  // 4. <zen-router>
  if (tag === 'zen-router') {
    const routes: RouteRecord[] = [];
    for (const child of Array.from(el.querySelectorAll('zen-route'))) {
      const path = child.getAttribute('path') || '/';
      const src = child.getAttribute('src') || undefined;
      routes.push({ path, src });
    }
    el.innerHTML = '';

    const controller: RouterController = {
      outlet: el,
      routes,
      baseHref: initialDocumentHref,
      context,
      rawState,
      activeDisposes: [],
      async navigate(path: string, pushHistory = true) {
        const cleanPath = path.split('?')[0].split('#')[0] || '/';
        const qIdx = path.indexOf('?');
        const query = qIdx >= 0 ? parseQueryString(path.slice(qIdx)) : {};
        const match = findMatchingRoute(routes, cleanPath);
        const params = match?.params ?? {};

        if (pushHistory && typeof window !== 'undefined' && window.history?.pushState) {
          try {
            window.history.pushState({ path }, '', path);
          } catch {
            // ignore pushState errors in sandboxed contexts
          }
        }

        routeSignal.set({ path: cleanPath, params, query });

        controller.activeDisposes.forEach((d) => {
          try {
            d();
          } catch {
            // ignore
          }
        });
        controller.activeDisposes = [];

        if (!match?.route.src) {
          el.innerHTML = '<div class="zen-router-error">مسیر یافت نشد</div>';
          return;
        }

        el.innerHTML = '<div class="zen-router-loading">در حال بارگذاری...</div>';
        try {
          const html = await fetchRouteHtml(match.route.src, controller.baseHref);
          el.innerHTML = html;
          const children = Array.from(el.childNodes);
          processNodeList(children, controller.context, controller.rawState, controller.activeDisposes);
        } catch (err) {
          el.innerHTML = `<div class="zen-router-error">خطا در بارگذاری صفحه: ${
            err instanceof Error ? err.message : String(err)
          }</div>`;
        }
      },
    };

    activeRouters.add(controller);
    disposes.push(() => {
      activeRouters.delete(controller);
      controller.activeDisposes.forEach((d) => d());
      controller.activeDisposes = [];
    });

    const curPath = routeSignal.peek().path;
    if (findMatchingRoute(routes, curPath)) {
      void controller.navigate(curPath, false);
    }
    return;
  }

  // 5. <zen-suspense>
  if (tag === 'zen-suspense') {
    upgradeSuspenseElement(el);
  }

  // 6. zen-link hover prefetch & accessibility cursor
  if (el.hasAttribute('zen-link')) {
    const href = el.getAttribute('zen-link') || '/';
    if (!el.hasAttribute('href') && tag === 'a') {
      el.setAttribute('href', href);
    }
    const onEnter = () => prefetchHref(href);
    el.addEventListener('mouseenter', onEnter);
    disposes.push(() => el.removeEventListener('mouseenter', onEnter));
  }

  // 7. zen-fetch / zen-resource with zen-state
  let elementChildContext = context;
  if (el.hasAttribute('zen-fetch') || el.hasAttribute('zen-resource')) {
    const urlExpr = el.getAttribute('zen-fetch') ?? el.getAttribute('zen-resource') ?? '';
    const stateName = el.getAttribute('zen-state') || 'resource';
    const resSignal = signal<{ loading: boolean; error: string | null; data: any }>({
      loading: true,
      error: null,
      data: null,
    });

    const childCtx = Object.create(context);
    Object.defineProperty(childCtx, `$${stateName}`, {
      enumerable: true,
      configurable: true,
      get: () => resSignal.get(),
    });
    Object.defineProperty(childCtx, stateName, {
      enumerable: true,
      configurable: true,
      get: () => resSignal.get(),
    });
    elementChildContext = childCtx;

    const suspenseHost = el.closest('zen-suspense') as HTMLElement | null;
    const suspenseCtrl = suspenseHost ? upgradeSuspenseElement(suspenseHost) : null;

    let fetchSeq = 0;
    const stopFetch = effect(() => {
      let urlStr = '';
      try {
        const evaluated = evaluateExpression(urlExpr, context);
        urlStr = evaluated !== null && evaluated !== undefined ? String(evaluated) : '';
      } catch {
        urlStr = urlExpr;
      }

      if (!urlStr) return;

      const seq = ++fetchSeq;
      resSignal.set({ loading: true, error: null, data: resSignal.peek().data });
      suspenseCtrl?.beginPending();

      fetch(urlStr)
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (seq !== fetchSeq) return;
          resSignal.set({ loading: false, error: null, data });
          suspenseCtrl?.endSuccess();
        })
        .catch((err) => {
          if (seq !== fetchSeq) return;
          const message = err instanceof Error ? err.message : String(err);
          resSignal.set({ loading: false, error: message, data: null });
          suspenseCtrl?.endError(message);
        });
    });

    disposes.push(stopFetch);
  }

  // 8. zen-permission / zen-role
  if (el.hasAttribute('zen-permission')) {
    const expr = el.getAttribute('zen-permission') || '';
    el.removeAttribute('zen-permission');
    disposes.push(processPermission(el, expr));
  }
  if (el.hasAttribute('zen-role')) {
    const expr = el.getAttribute('zen-role') || '';
    el.removeAttribute('zen-role');
    disposes.push(processRole(el, expr));
  }

  // 9. zen-text
  if (el.hasAttribute('zen-text')) {
    const expr = el.getAttribute('zen-text') || '';
    disposes.push(
      effect(() => {
        try {
          const val = evaluateExpression(expr, elementChildContext);
          el.textContent = val === null || val === undefined ? '' : String(val);
        } catch (err) {
          el.textContent = '';
          reportError({
            message: err instanceof Error ? err.message : String(err),
            source: 'zen-text',
            expression: expr,
            element: el,
          });
        }
      }),
    );
  }

  // 10. zen-html (sanitized!)
  if (el.hasAttribute('zen-html')) {
    const expr = el.getAttribute('zen-html') || '';
    disposes.push(
      effect(() => {
        try {
          const val = evaluateExpression(expr, elementChildContext);
          el.innerHTML = sanitizeHTML(val);
        } catch (err) {
          el.innerHTML = '';
          reportError({
            message: err instanceof Error ? err.message : String(err),
            source: 'zen-html',
            expression: expr,
            element: el,
          });
        }
      }),
    );
  }

  // 11. zen-show / zen-hide
  if (el.hasAttribute('zen-show')) {
    const expr = el.getAttribute('zen-show') || '';
    const origDisplay = el.style.display;
    disposes.push(
      effect(() => {
        try {
          const val = evaluateExpression(expr, elementChildContext);
          el.style.display = val ? origDisplay : 'none';
        } catch {
          el.style.display = 'none';
        }
      }),
    );
  }
  if (el.hasAttribute('zen-hide')) {
    const expr = el.getAttribute('zen-hide') || '';
    const origDisplay = el.style.display;
    disposes.push(
      effect(() => {
        try {
          const val = evaluateExpression(expr, elementChildContext);
          el.style.display = val ? 'none' : origDisplay;
        } catch {
          el.style.display = origDisplay;
        }
      }),
    );
  }

  // 12. zen-model (two-way binding, supports nested paths on Signal objects & Stores!)
  if (el.hasAttribute('zen-model')) {
    const expr = el.getAttribute('zen-model') || '';
    const isCheckbox = el instanceof HTMLInputElement && el.type === 'checkbox';
    const isNumber = el instanceof HTMLInputElement && el.type === 'number';

    disposes.push(
      effect(() => {
        try {
          const val = evaluateExpression(expr, elementChildContext);
          if (isCheckbox) {
            (el as HTMLInputElement).checked = Boolean(val);
          } else if (
            el instanceof HTMLInputElement ||
            el instanceof HTMLTextAreaElement ||
            el instanceof HTMLSelectElement
          ) {
            const strVal = val === null || val === undefined ? '' : String(val);
            if (el.value !== strVal) el.value = strVal;
          }
        } catch {
          // ignore read error
        }
      }),
    );

    const onInput = () => {
      let nextVal: any;
      if (isCheckbox) {
        nextVal = (el as HTMLInputElement).checked;
      } else if (isNumber) {
        const raw = (el as HTMLInputElement).value;
        nextVal = raw === '' ? '' : Number(raw);
      } else if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement
      ) {
        nextVal = el.value;
      }
      writeModelExpression(expr, rawState, elementChildContext, nextVal);
    };

    const eventName = isCheckbox || el instanceof HTMLSelectElement ? 'change' : 'input';
    el.addEventListener(eventName, onInput);
    disposes.push(() => el.removeEventListener(eventName, onInput));
  }

  // 13. zen-bind:*, zen-class:*, zen-style:*
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('zen-bind:')) {
      const targetAttr = attr.name.slice('zen-bind:'.length);
      const expr = attr.value;
      disposes.push(
        effect(() => {
          try {
            const val = evaluateExpression(expr, elementChildContext);
            if (targetAttr === 'class' && typeof val === 'object' && val !== null) {
              for (const [cls, active] of Object.entries(val)) {
                if (active) el.classList.add(cls);
                else el.classList.remove(cls);
              }
            } else if (targetAttr === 'style' && typeof val === 'object' && val !== null) {
              for (const [prop, sVal] of Object.entries(val)) {
                el.style.setProperty(prop, sVal === null || sVal === undefined ? '' : String(sVal));
              }
            } else if (targetAttr === 'disabled' || targetAttr === 'checked' || targetAttr === 'readonly' || targetAttr === 'selected') {
              if (val) el.setAttribute(targetAttr, '');
              else el.removeAttribute(targetAttr);
              if (targetAttr in el) {
                (el as any)[targetAttr] = Boolean(val);
              }
            } else if (val === null || val === undefined || val === false) {
              el.removeAttribute(targetAttr);
            } else {
              el.setAttribute(targetAttr, String(val));
              if (targetAttr === 'value' && 'value' in el) {
                (el as HTMLInputElement).value = String(val);
              }
            }
          } catch (err) {
            reportError({
              message: err instanceof Error ? err.message : String(err),
              source: `zen-bind:${targetAttr}`,
              expression: expr,
              element: el,
            });
          }
        }),
      );
    } else if (attr.name.startsWith('zen-class:')) {
      const clsName = attr.name.slice('zen-class:'.length);
      const expr = attr.value;
      disposes.push(
        effect(() => {
          try {
            const val = evaluateExpression(expr, elementChildContext);
            if (val) el.classList.add(clsName);
            else el.classList.remove(clsName);
          } catch {
            el.classList.remove(clsName);
          }
        }),
      );
    } else if (attr.name.startsWith('zen-style:')) {
      const propName = attr.name.slice('zen-style:'.length);
      const expr = attr.value;
      disposes.push(
        effect(() => {
          try {
            const val = evaluateExpression(expr, elementChildContext);
            el.style.setProperty(propName, val === null || val === undefined ? '' : String(val));
          } catch {
            // ignore
          }
        }),
      );
    }
  }

  // Recurse into children
  if (el.childNodes.length > 0) {
    processNodeList(Array.from(el.childNodes), elementChildContext, rawState, disposes);
  }
}

function resolveRoot(rootElOrSelector?: HTMLElement | string | null): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  if (!rootElOrSelector) return document.getElementById('app') || document.body;
  if (typeof rootElOrSelector === 'string') return document.querySelector(rootElOrSelector);
  return rootElOrSelector;
}

type ActionRegisterHelper = ((name: string, fn: ActionFn, meta?: ActionMetadata) => () => void) & {
  list: typeof listActions;
  register: typeof registerAction;
  get: typeof getAction;
  clear: typeof clearActions;
};

const actionFn = ((name: string, fn: ActionFn, meta?: ActionMetadata) =>
  registerAction(name, fn, meta)) as ActionRegisterHelper;
actionFn.list = listActions;
actionFn.register = registerAction;
actionFn.get = getAction;
actionFn.clear = clearActions;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const path = window.location.pathname;
    const query = parseQueryString(window.location.search);
    routeSignal.set({ path, params: {}, query });
    for (const router of activeRouters) {
      void router.navigate(path + window.location.search, false);
    }
  });
}

setLinkNavigationHandler((path: string) => {
  void Zen.navigate(path);
});

export const Zen = {
  action: actionFn,
  route: routeSignal,
  flushSync,
  onError,
  reportError,
  clearError,
  errorSignal,

  start(
    rootElOrSelector?: HTMLElement | string | null,
    state: Record<string, any> = {},
    options?: { delegationRoot?: Element | Document },
  ): () => void {
    const rootEl = resolveRoot(rootElOrSelector);
    if (!rootEl) return () => {};

    const previous = activeMounts.get(rootEl);
    if (previous) {
      previous.dispose();
    }

    registerComponents(rootEl);

    const context = buildRuntimeContext(state);
    const disposes: Array<() => void> = [];

    const disposeRoot = createRoot((disposeScope) => {
      processElement(rootEl, context, state, disposes);

      const undelegate = initEventDelegation(state, {
        root: options?.delegationRoot ?? rootEl,
        getContext: () => context,
      });

      return () => {
        undelegate();
        for (const d of disposes) {
          try {
            d();
          } catch {
            // ignore
          }
        }
        disposes.length = 0;
        disposeScope();
      };
    });

    activeMounts.set(rootEl, { dispose: disposeRoot, context });
    return disposeRoot;
  },

  stop(rootElOrSelector?: HTMLElement | string | null): void {
    const rootEl = resolveRoot(rootElOrSelector);
    if (!rootEl) return;
    const entry = activeMounts.get(rootEl);
    if (entry) {
      entry.dispose();
      activeMounts.delete(rootEl);
    }
  },

  async navigate(path: string, options?: { replace?: boolean }): Promise<void> {
    if (path.startsWith('#')) {
      const target = typeof document !== 'undefined' ? document.querySelector(path) : null;
      target?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const cleanPath = path.split('?')[0].split('#')[0] || '/';
    const qIdx = path.indexOf('?');
    const query = qIdx >= 0 ? parseQueryString(path.slice(qIdx)) : {};

    if (typeof window !== 'undefined' && window.history) {
      try {
        if (options?.replace) {
          window.history.replaceState({ path }, '', path);
        } else {
          window.history.pushState({ path }, '', path);
        }
      } catch {
        // ignore history error
      }
    }

    routeSignal.set({ path: cleanPath, params: {}, query });

    for (const router of activeRouters) {
      await router.navigate(path, false);
    }
  },

  use(plugin: any, options?: any) {
    if (typeof plugin === 'function') {
      return plugin(Zen, options);
    }
    if (plugin && typeof plugin.install === 'function') {
      return plugin.install(Zen, options);
    }
    return undefined;
  },
};

export function createApp(
  rootSelector: HTMLElement | string,
  state: Record<string, any> = {},
  options?: { delegationRoot?: Element | Document },
) {
  let stopFn: (() => void) | null = null;
  return {
    mount() {
      stopFn = Zen.start(rootSelector, state, options);
      return stopFn;
    },
    unmount() {
      stopFn?.();
      stopFn = null;
    },
  };
}

export default Zen;
