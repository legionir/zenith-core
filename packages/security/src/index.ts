import { secureId } from '@zenith/shared';

export { secureId };

export interface SanitizeOptions {
  allowTags?: string[];
  allowedTags?: string[];
  forbidTags?: string[];
  allowedAttributes?: string[];
  allowForms?: boolean;
}

export interface CSPOptions {
  allowInlineScript?: boolean;
  allowInlineStyle?: boolean;
  allowWebSockets?: boolean;
  extraImgSrc?: string[];
  extraScriptSrc?: string[];
  extraStyleSrc?: string[];
  nonce?: string;
  requireTrustedTypes?: boolean;
  strictDynamic?: boolean;
}

export interface SafeInnerHTMLOptions {
  html: string;
  trusted?: boolean;
}

export interface TrustedTypePolicy {
  createHTML(input: string): unknown;
  createScriptURL(input: string): unknown;
}

export interface TrustedTypePolicyFactory {
  createPolicy(
    name: string,
    rules: {
      createHTML?: (input: string) => string;
      createScriptURL?: (input: string) => string;
    },
  ): TrustedTypePolicy;
}

export const DEFAULTS: Readonly<{
  allowDataAttributes: true;
  strictDynamic: false;
  requireTrustedTypes: false;
}> = Object.freeze({
  allowDataAttributes: true,
  strictDynamic: false,
  requireTrustedTypes: false,
});

const DANGEROUS_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'applet',
  'frame',
  'frameset',
  'svg',
  'math',
  'form',
  'input',
  'textarea',
  'button',
  'select',
  'option',
  'link',
  'meta',
  'base',
  'noscript',
  'template',
]);

const URL_ATTRS = new Set([
  'href',
  'src',
  'action',
  'formaction',
  'poster',
  'cite',
  'data',
  'xlink:href',
]);

const FORBIDDEN_SCHEMES = /^\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i;

export function sanitizeUrl(url: string): string {
  const cleaned = String(url ?? '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return '';
  if (FORBIDDEN_SCHEMES.test(cleaned)) {
    return '#';
  }
  const normalized = cleaned.replace(/[\s\u0000-\u0020]+/g, '');
  if (FORBIDDEN_SCHEMES.test(normalized)) {
    return '#';
  }
  return cleaned;
}

export function escapeHTML(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeNodeTree(root: Element, options?: SanitizeOptions): void {
  const rawAllowedTags = options?.allowTags ?? options?.allowedTags;
  const allowedTags = rawAllowedTags ? new Set(rawAllowedTags.map((t) => t.toLowerCase())) : null;
  const forbidTags = options?.forbidTags ? new Set(options.forbidTags.map((t) => t.toLowerCase())) : null;
  const allowedAttrs = options?.allowedAttributes
    ? new Set(options.allowedAttributes.map((a) => a.toLowerCase()))
    : null;

  const walk = (parent: Node) => {
    const children = Array.from(parent.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) {
        const el = child as Element;
        const tag = el.tagName.toLowerCase();

        const isFormTag =
          tag === 'form' || tag === 'input' || tag === 'textarea' || tag === 'button' || tag === 'select' || tag === 'option';
        const isDangerous =
          (DANGEROUS_TAGS.has(tag) && !(options?.allowForms && isFormTag)) ||
          Boolean(forbidTags?.has(tag)) ||
          Boolean(allowedTags && !allowedTags.has(tag));

        if (isDangerous) {
          parent.removeChild(el);
          continue;
        }

        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (name.startsWith('on') || name === 'srcdoc' || name === 'formaction') {
            el.removeAttribute(attr.name);
            continue;
          }
          if (allowedAttrs && !allowedAttrs.has(name)) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (URL_ATTRS.has(name)) {
            const safe = sanitizeUrl(attr.value);
            if (safe === '#') {
              el.removeAttribute(attr.name);
            } else {
              el.setAttribute(attr.name, safe);
            }
          }
        }

        walk(el);
      } else if (child.nodeType === 8) {
        parent.removeChild(child);
      }
    }
  };

  walk(root);
}

function regexSanitize(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<(iframe|object|embed|svg|math|style|link|meta|base|form)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|svg|math|style|link|meta|base|form)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src|action|formaction)\s*=\s*(['"])\s*(?:javascript|vbscript|data:text\/html):[^'"]*\2/gi, '');
}

function serializeSanitizedNode(node: Node): string {
  if (typeof XMLSerializer !== 'undefined') {
    const serializer = new XMLSerializer();
    let out = '';
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        out += escapeHTML(child.textContent ?? '');
      } else if (child.nodeType === 1) {
        const el = child as Element;
        const tag = el.tagName.toLowerCase();
        let attrs = '';
        for (const attr of Array.from(el.attributes)) {
          attrs += ` ${attr.name}="${escapeHTML(attr.value)}"`;
        }
        const voidTags = new Set(['br', 'hr', 'img', 'wbr', 'area', 'base', 'col', 'embed', 'input', 'link', 'meta', 'source', 'track']);
        if (voidTags.has(tag)) {
          out += `<${tag}${attrs}>`;
        } else {
          out += `<${tag}${attrs}>${serializeSanitizedNode(el)}</${tag}>`;
        }
      }
    }
    return out;
  }
  return (node as Element).innerHTML ?? '';
}

function tokenizerSanitize(input: string, options?: SanitizeOptions): string {
  let out = regexSanitize(input);
  if (options?.forbidTags?.length) {
    for (const tag of options.forbidTags) {
      const esc = tag.replace(/[^a-z0-9-]/gi, '');
      if (!esc) continue;
      out = out.replace(new RegExp(`<${esc}\\b[^>]*>[\\s\\S]*?<\\/${esc}>`, 'gi'), '');
      out = out.replace(new RegExp(`<${esc}\\b[^>]*\\/?>`, 'gi'), '');
    }
  }
  return out;
}

export function sanitizeHTMLInDocument(dirty: string, doc: Document): string {
  if (dirty === null || dirty === undefined) return '';
  const input = String(dirty);
  if (!input) return '';

  if (cachedPolicy) {
    return tokenizerSanitize(input);
  }

  const view = doc?.defaultView;
  const Parser = view && 'DOMParser' in view ? (view as unknown as { DOMParser: typeof DOMParser }).DOMParser : typeof DOMParser !== 'undefined' ? DOMParser : null;
  if (Parser) {
    try {
      const parsedDoc = new Parser().parseFromString(input, 'text/html');
      sanitizeNodeTree(parsedDoc.body);
      return serializeSanitizedNode(parsedDoc.body);
    } catch {
      return tokenizerSanitize(input);
    }
  }
  return tokenizerSanitize(input);
}

export function sanitizeHTMLWithOptions(dirty: string, options?: SanitizeOptions): string {
  if (dirty === null || dirty === undefined) return '';
  const input = String(dirty);
  if (!input) return '';

  if (cachedPolicy) {
    return tokenizerSanitize(input, options);
  }

  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(input, 'text/html');
      sanitizeNodeTree(doc.body, options);
      return serializeSanitizedNode(doc.body);
    } catch {
      return tokenizerSanitize(input, options);
    }
  }
  return tokenizerSanitize(input, options);
}

export function sanitizeHTML(html: string, options?: SanitizeOptions): string {
  return sanitizeHTMLWithOptions(html, options);
}

export function sanitizeHTMLTrusted(html: string): string {
  return String(html ?? '');
}

export function sanitizeCSS(css: string): string {
  return String(css ?? '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/@import\b[^;]*;?/gi, '')
    .replace(/url\s*\(\s*(['"]?)\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^)]*\)/gi, 'none');
}

export function generateCSP(options: CSPOptions = {}): string {
  const directives: string[] = ["default-src 'self'"];
  const scriptSrc = ["'self'"];
  if (options.nonce) scriptSrc.push(`'nonce-${options.nonce}'`);
  if (options.strictDynamic) scriptSrc.push("'strict-dynamic'");
  if (options.allowInlineScript) scriptSrc.push("'unsafe-inline'");
  if (options.extraScriptSrc?.length) scriptSrc.push(...options.extraScriptSrc);
  directives.push(`script-src ${scriptSrc.join(' ')}`);

  const styleSrc = ["'self'"];
  if (options.nonce) styleSrc.push(`'nonce-${options.nonce}'`);
  if (options.allowInlineStyle) styleSrc.push("'unsafe-inline'");
  if (options.extraStyleSrc?.length) styleSrc.push(...options.extraStyleSrc);
  directives.push(`style-src ${styleSrc.join(' ')}`);

  const imgSrc = ["'self'", 'data:'];
  if (options.extraImgSrc?.length) imgSrc.push(...options.extraImgSrc);
  directives.push(`img-src ${imgSrc.join(' ')}`);

  if (options.allowWebSockets) {
    directives.push("connect-src 'self' ws: wss:");
  } else {
    directives.push("connect-src 'self'");
  }

  if (options.requireTrustedTypes) {
    directives.push("require-trusted-types-for 'script'");
    directives.push('trusted-types zenith');
  }

  return directives.join('; ');
}

let cachedPolicy: TrustedTypePolicy | null | undefined;
let cachedRawPolicy: TrustedTypePolicy | null | undefined;

export function resetTrustedTypesPolicyCache(): void {
  cachedPolicy = undefined;
  cachedRawPolicy = undefined;
}

export function createTrustedTypesPolicy(): TrustedTypePolicy | null {
  if (cachedPolicy !== undefined) return cachedPolicy;
  const tt =
    typeof globalThis !== 'undefined'
      ? ((globalThis as unknown as { trustedTypes?: TrustedTypePolicyFactory }).trustedTypes ?? null)
      : null;

  if (!tt || typeof tt.createPolicy !== 'function') {
    cachedPolicy = null;
    return null;
  }

  try {
    cachedPolicy = tt.createPolicy('zenith', {
      createHTML: (input: string) => sanitizeHTML(input),
      createScriptURL: (input: string) => sanitizeUrl(input),
    });
  } catch {
    cachedPolicy = null;
  }
  return cachedPolicy;
}

export function setSafeInnerHTML(
  el: Element,
  optionsOrHtml: SafeInnerHTMLOptions | string,
  trustedArg?: boolean,
): void {
  const html = typeof optionsOrHtml === 'string' ? optionsOrHtml : (optionsOrHtml?.html ?? '');
  const trusted = typeof optionsOrHtml === 'string' ? Boolean(trustedArg) : Boolean(optionsOrHtml?.trusted);

  const sanitized = trusted ? html : sanitizeHTML(html);
  const policy = createTrustedTypesPolicy();

  if (policy) {
    if (trusted && cachedRawPolicy === undefined) {
      const tt = (globalThis as unknown as { trustedTypes?: TrustedTypePolicyFactory }).trustedTypes;
      try {
        cachedRawPolicy = tt?.createPolicy('zenith-trusted', { createHTML: (v) => v }) ?? null;
      } catch {
        cachedRawPolicy = null;
      }
    }
    const targetPolicy = trusted && cachedRawPolicy ? cachedRawPolicy : policy;
    el.innerHTML = targetPolicy.createHTML(sanitized) as unknown as string;
    return;
  }

  el.innerHTML = sanitized;
}

export default {
  DEFAULTS,
  sanitizeHTML,
  sanitizeHTMLInDocument,
  sanitizeHTMLTrusted,
  sanitizeHTMLWithOptions,
  sanitizeCSS,
  sanitizeUrl,
  escapeHTML,
  generateCSP,
  createTrustedTypesPolicy,
  resetTrustedTypesPolicyCache,
  setSafeInnerHTML,
  secureId,
};
