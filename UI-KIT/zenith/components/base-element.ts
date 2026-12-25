/**
 * Shared SSR-safe base class and XSS-escaping utilities for Zenith Web Components.
 */
export const ZenBaseElement = (
  typeof HTMLElement !== 'undefined' ? HTMLElement : class {}
) as typeof HTMLElement;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url: string | null | undefined, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function moveChildNodes(from: Node, to: Node, exclude?: Node | null): void {
  const nodes = Array.from(from.childNodes);
  for (const node of nodes) {
    if (node !== exclude) {
      to.appendChild(node);
    }
  }
}
