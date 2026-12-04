import { effect, signal } from '@zenith/state';
import { createDisposer, type Cleanup, type Disposable, type Readable } from '@zenith/shared';
import { escapeHTML } from '@zenith/security';

export type HeadTitleTemplate = string | ((title: string) => string);
export type HeadDedupe = boolean | readonly ('name' | 'property' | 'rel+href' | 'key')[];
export type HeadValue<T> = T | Readable<T>;

export interface HeadScript {
  innerHTML?: unknown;
  json?: unknown;
  key?: string;
  type?: string;
}

export interface HeadInput {
  base?: HeadValue<Record<string, string>>;
  bodyAttrs?: HeadValue<Record<string, string>>;
  htmlAttrs?: HeadValue<Record<string, string>>;
  jsonLd?: HeadValue<Record<string, unknown> | Array<Record<string, unknown>>>;
  link?: HeadValue<Array<Record<string, string>>>;
  meta?: HeadValue<Array<Record<string, string>>>;
  script?: HeadValue<HeadScript[]>;
  title?: HeadValue<string | undefined>;
  titleTemplate?: HeadValue<HeadTitleTemplate | undefined>;
}

export interface HeadOptions {
  allowScript?: readonly string[];
  dedupe?: HeadDedupe;
  document?: Document;
  maxTags?: number;
  nonce?: string;
  titleTemplate?: HeadTitleTemplate;
}

export interface ResolvedHeadInput {
  base?: Record<string, string>;
  bodyAttrs: Record<string, string>;
  htmlAttrs: Record<string, string>;
  jsonLd?: Array<Record<string, unknown>>;
  link: Array<Record<string, string>>;
  meta: Array<Record<string, string>>;
  title?: string;
}

export interface HeadEntry extends Disposable {
  patch(input: HeadInput | (() => HeadInput)): void;
}

export interface HeadManager extends Disposable {
  readonly options: Readonly<HeadOptions>;
  push(input: HeadInput | (() => HeadInput)): HeadEntry;
  resolve(): ResolvedHeadInput;
  use(input: HeadInput | (() => HeadInput)): HeadEntry;
}

export interface HeadBindContext {
  context: Record<string, unknown>;
  evaluate?(): unknown;
  expr: string;
  skipChildren?(): void;
  state?: Record<string, unknown>;
}

export interface HeadAppHost {
  directive(definition: {
    name: string;
    tag?: string;
    meta?: unknown;
    bind(el: HTMLElement, context: HeadBindContext): Cleanup;
  }): Cleanup;
  provide(key: string | symbol, value: unknown): unknown;
}

export const DEFAULTS: Readonly<{
  titleTemplate: '%s';
  dedupe: true;
  maxTags: 100;
  allowScript: readonly string[];
}> = Object.freeze({
  titleTemplate: '%s',
  dedupe: true,
  maxTags: 100,
  allowScript: Object.freeze([]),
});

export const headOptions = {
  DEFAULTS: DEFAULTS as unknown as Readonly<HeadOptions>,
  resolve(value: unknown): HeadOptions {
    return {
      ...DEFAULTS,
      ...(value && typeof value === 'object' ? (value as HeadOptions) : {}),
    };
  },
  schema: {} as unknown,
};

function unwrap<T>(v: HeadValue<T> | undefined): T | undefined {
  if (v && typeof v === 'object' && 'get' in v && typeof (v as Readable<T>).get === 'function') {
    return (v as Readable<T>).get();
  }
  return v as T | undefined;
}

function applyTemplate(title: string, tpl?: HeadTitleTemplate): string {
  if (!tpl) return title;
  if (typeof tpl === 'function') return tpl(title);
  return tpl.includes('%s') ? tpl.replace(/%s/g, title) : tpl;
}

export function titleFromRoute(
  route: { path: string; meta?: Record<string, unknown> },
  template?: string,
): string {
  const raw = typeof route.meta?.title === 'string' ? route.meta.title : route.path;
  return applyTemplate(raw, template);
}

export function createHead(rawOptions: HeadOptions = {}): HeadManager {
  const options: Readonly<HeadOptions> = Object.freeze({
    ...DEFAULTS,
    ...rawOptions,
  });
  const doc = options.document ?? (typeof document !== 'undefined' ? document : undefined);
  const initialTitle = doc?.title ?? '';
  const entries: Array<{ id: number; getInput: () => HeadInput }> = [];
  const rev = signal(0);
  let nextId = 1;
  let disposed = false;

  const resolve = (): ResolvedHeadInput => {
    rev.get();
    let title: string | undefined;
    let template: HeadTitleTemplate | undefined = options.titleTemplate;
    const metaMap = new Map<string, Record<string, string>>();
    const linkMap = new Map<string, Record<string, string>>();
    const htmlAttrs: Record<string, string> = {};
    const bodyAttrs: Record<string, string> = {};
    let base: Record<string, string> | undefined;
    let jsonLd: Array<Record<string, unknown>> | undefined;

    for (const entry of entries) {
      const inp = entry.getInput();
      const tt = unwrap(inp.titleTemplate);
      if (tt !== undefined) template = tt;
      const t = unwrap(inp.title);
      if (t !== undefined) title = t;

      const metas = unwrap(inp.meta);
      if (metas) {
        metas.forEach((m, idx) => {
          const key = m['zen-head-key'] ?? (m.name ? `name:${m.name}` : m.property ? `prop:${m.property}` : `idx:${entry.id}:${idx}`);
          metaMap.set(key, m);
        });
      }

      const links = unwrap(inp.link);
      if (links) {
        links.forEach((l, idx) => {
          const key = l['zen-head-key'] ?? (l.rel && l.href ? `${l.rel}:${l.href}` : `idx:${entry.id}:${idx}`);
          linkMap.set(key, l);
        });
      }

      const ha = unwrap(inp.htmlAttrs);
      if (ha) Object.assign(htmlAttrs, ha);
      const ba = unwrap(inp.bodyAttrs);
      if (ba) Object.assign(bodyAttrs, ba);
      const b = unwrap(inp.base);
      if (b) base = b;
      const jl = unwrap(inp.jsonLd);
      if (jl) {
        jsonLd = Array.isArray(jl) ? jl : [jl];
      }
    }

    return {
      title: title !== undefined ? applyTemplate(title, template) : undefined,
      meta: Array.from(metaMap.values()),
      link: Array.from(linkMap.values()),
      htmlAttrs,
      bodyAttrs,
      base,
      jsonLd,
    };
  };

  const syncDom = () => {
    if (!doc || disposed) return;
    const resolved = resolve();
    if (resolved.title !== undefined) {
      doc.title = resolved.title;
    }
    const headEl = doc.head;
    if (!headEl) return;

    headEl.querySelectorAll('[data-zen-head]').forEach((node) => node.remove());

    for (const m of resolved.meta) {
      const existing = m.name ? headEl.querySelector(`meta[name="${m.name}"]:not([data-zen-head])`) : null;
      if (existing) existing.remove();
      const el = doc.createElement('meta');
      el.setAttribute('data-zen-head', 'true');
      for (const [k, v] of Object.entries(m)) {
        if (k !== 'zen-head-key') el.setAttribute(k, v);
      }
      headEl.appendChild(el);
    }

    for (const l of resolved.link) {
      const el = doc.createElement('link');
      el.setAttribute('data-zen-head', 'true');
      for (const [k, v] of Object.entries(l)) {
        if (k !== 'zen-head-key') el.setAttribute(k, v);
      }
      headEl.appendChild(el);
    }
  };

  const stopSync = effect(() => {
    if (disposed) return;
    syncDom();
  });

  const push = (input: HeadInput | (() => HeadInput)): HeadEntry => {
    let getter = typeof input === 'function' ? input : () => input;
    const record = { id: nextId++, getInput: () => getter() };
    entries.push(record);
    rev.set(rev.peek() + 1);
    syncDom();
    return {
      patch(next) {
        getter = typeof next === 'function' ? next : () => next;
        rev.set(rev.peek() + 1);
        syncDom();
      },
      dispose() {
        const idx = entries.indexOf(record);
        if (idx >= 0) entries.splice(idx, 1);
        rev.set(rev.peek() + 1);
        if (!disposed) {
          syncDom();
          if (entries.length === 0 && doc) {
            doc.title = initialTitle;
          }
        }
      },
    };
  };

  return {
    options,
    push,
    use: push,
    resolve,
    dispose() {
      if (disposed) return;
      disposed = true;
      stopSync();
      entries.length = 0;
      if (doc) {
        doc.head?.querySelectorAll('[data-zen-head]').forEach((n) => n.remove());
        doc.title = initialTitle;
      }
    },
  };
}

export function useHead(value: HeadInput | (() => HeadInput), options: { head: HeadManager }): HeadEntry {
  return options.head.push(value);
}

export function renderHead(head: HeadManager | HeadInput): {
  headTags: string;
  htmlAttrs: string;
  bodyAttrs: string;
} {
  const resolved: ResolvedHeadInput =
    head && typeof (head as HeadManager).resolve === 'function'
      ? (head as HeadManager).resolve()
      : {
          title: unwrap((head as HeadInput).title),
          meta: unwrap((head as HeadInput).meta) ?? [],
          link: unwrap((head as HeadInput).link) ?? [],
          htmlAttrs: unwrap((head as HeadInput).htmlAttrs) ?? {},
          bodyAttrs: unwrap((head as HeadInput).bodyAttrs) ?? {},
        };

  const tags: string[] = [];
  if (resolved.title !== undefined) {
    tags.push(`<title>${escapeHTML(resolved.title)}</title>`);
  }
  for (const m of resolved.meta) {
    const attrs = Object.entries(m)
      .filter(([k]) => k !== 'zen-head-key')
      .map(([k, v]) => `${k}="${escapeHTML(v)}"`)
      .join(' ');
    tags.push(`<meta ${attrs}>`);
  }
  for (const l of resolved.link) {
    const attrs = Object.entries(l)
      .filter(([k]) => k !== 'zen-head-key')
      .map(([k, v]) => `${k}="${escapeHTML(v)}"`)
      .join(' ');
    tags.push(`<link ${attrs}>`);
  }

  const fmtAttrs = (attrs: Record<string, string>) =>
    Object.entries(attrs)
      .map(([k, v]) => `${k}="${escapeHTML(v)}"`)
      .join(' ');

  return {
    headTags: tags.join('\n'),
    htmlAttrs: fmtAttrs(resolved.htmlAttrs),
    bodyAttrs: fmtAttrs(resolved.bodyAttrs),
  };
}

export function headPlugin(options: HeadOptions = {}) {
  return {
    name: 'zenith:head',
    install(app: HeadAppHost): Cleanup {
      const owned = createDisposer();
      const head = createHead(options);
      owned.add(head);
      app.provide('zenith:head', head);

      owned.add(
        app.directive({
          name: 'head',
          tag: 'zen-head',
          bind(el, ctx) {
            ctx.skipChildren?.();
            const titleEl = el.querySelector('title');
            const metas = Array.from(el.querySelectorAll('meta')).map((m) => {
              const obj: Record<string, string> = {};
              for (const a of Array.from(m.attributes)) obj[a.name] = a.value;
              return obj;
            });
            const links = Array.from(el.querySelectorAll('link')).map((l) => {
              const obj: Record<string, string> = {};
              for (const a of Array.from(l.attributes)) obj[a.name] = a.value;
              return obj;
            });
            const entry = head.push({
              title: titleEl ? titleEl.textContent ?? '' : undefined,
              meta: metas,
              link: links,
            });
            el.style.display = 'none';
            return () => entry.dispose();
          },
        }),
      );

      owned.add(
        app.directive({
          name: 'head-title',
          bind(_el, ctx) {
            const entry = head.push({});
            const stop = effect(() => {
              const title = ctx.evaluate ? ctx.evaluate() : ctx.expr;
              if (title !== undefined && title !== null) {
                entry.patch({ title: String(title) });
              }
            });
            return () => {
              stop();
              entry.dispose();
            };
          },
        }),
      );

      return () => owned.dispose();
    },
  };
}

export default {
  DEFAULTS,
  headOptions,
  createHead,
  useHead,
  renderHead,
  titleFromRoute,
  headPlugin,
};
