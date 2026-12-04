/* eslint-disable */
import { signal } from '@zenith/state';

export interface ZenithError {
  message: string;
  source?: string;
  expression?: string;
  element?: HTMLElement | null;
  error?: unknown;
  timestamp: number;
}

export const errorSignal = signal<ZenithError | null>(null);
const listeners = new Set<(err: ZenithError) => void>();

export function onError(handler: (err: ZenithError) => void): () => void {
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
}

export function clearError(): void {
  errorSignal.set(null);
}

export function reportError(err: string | Partial<ZenithError>, extra?: Partial<ZenithError>): ZenithError {
  const normalized: ZenithError =
    typeof err === 'string'
      ? { message: err, timestamp: Date.now(), ...extra }
      : {
          message: err.message || 'Unknown runtime error',
          source: err.source || 'runtime',
          expression: err.expression,
          element: err.element,
          error: err.error,
          timestamp: err.timestamp ?? Date.now(),
        };

  errorSignal.set(normalized);
  for (const fn of Array.from(listeners)) {
    try {
      fn(normalized);
    } catch (handlerErr) {
      console.error('[Zenith] Error inside onError handler:', handlerErr);
    }
  }
  return normalized;
}

export function processErrorBoundary(
  el: HTMLElement,
  processChildren?: (node: HTMLElement, disposes: Array<() => void>) => void,
  disposes: Array<() => void> = [],
): void {
  if (!el) return;
  const template = el.querySelector(':scope > template[zen-fallback]') as HTMLTemplateElement | null;
  if (template) {
    (el as any).__zenithFallback__ = template.content.cloneNode(true);
    template.remove();
  }
  if (typeof processChildren === 'function') {
    for (const child of Array.from(el.children) as HTMLElement[]) {
      processChildren(child, disposes);
    }
  }
}

export function showFallback(el: HTMLElement, fallback: DocumentFragment | HTMLElement | string | null): void {
  if (!el) return;
  el.innerHTML = '';
  if (!fallback) return;
  if (typeof fallback === 'string') {
    el.textContent = fallback;
  } else {
    el.appendChild(fallback.cloneNode(true));
  }
}

export default {
  errorSignal,
  onError,
  clearError,
  reportError,
  processErrorBoundary,
  showFallback,
};
