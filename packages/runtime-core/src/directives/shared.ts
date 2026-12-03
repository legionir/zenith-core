import { createBindingContext, evaluateExpression } from '@zenith/expressions';
import type { App } from '../types';
import { handleAppError } from '../errors';

export interface MemoMarkedElement extends HTMLElement {
  __zenMemoUnchanged?: boolean;
}

/** انتساب property نامتعارف style بدون any (CSS OM در غیاب تایپ index-based). */
function setStyleProp(el: HTMLElement, prop: string, value: unknown): void {
  (el.style as unknown as Record<string, unknown>)[prop] = value ?? '';
}

export const createEvalContext = createBindingContext;

export function evalExpr(
  expr: string,
  options: { ctx: Record<string, unknown>; app: App },
): unknown;
/** @deprecated #55 — positional form; use `evalExpr(expr, { ctx, app })`. */
export function evalExpr(expr: string, ctx: Record<string, unknown>, app: App): unknown;
export function evalExpr(
  expr: string,
  ctxOrOptions: Record<string, unknown> | { ctx: Record<string, unknown>; app: App },
  app?: App,
): unknown {
  const ctx =
    app !== undefined
      ? (ctxOrOptions as Record<string, unknown>)
      : (ctxOrOptions as { ctx: Record<string, unknown> }).ctx;
  const resolvedApp = app ?? (ctxOrOptions as { app: App }).app;
  try {
    return evaluateExpression(expr, ctx);
  } catch (err) {
    handleAppError(resolvedApp, err);
    return undefined;
  }
}

export function resolveRawTarget(
  expr: string,
  options: { state: Record<string, unknown>; locals: Record<string, unknown> },
): unknown;
/** @deprecated #55 — positional form; use `resolveRawTarget(expr, { state, locals })`. */
export function resolveRawTarget(
  expr: string,
  state: Record<string, unknown>,
  locals: Record<string, unknown>,
): unknown;
export function resolveRawTarget(
  expr: string,
  stateOrOptions:
    Record<string, unknown> | { state: Record<string, unknown>; locals: Record<string, unknown> },
  locals?: Record<string, unknown>,
): unknown {
  const state =
    locals !== undefined
      ? (stateOrOptions as Record<string, unknown>)
      : (stateOrOptions as { state: Record<string, unknown> }).state;
  const resolvedLocals = locals ?? (stateOrOptions as { locals: Record<string, unknown> }).locals;
  const trimmed = expr.trim().replace(/^\$/, '');
  if (trimmed in resolvedLocals) return resolvedLocals[trimmed];
  if (trimmed in state) return state[trimmed];
  return undefined;
}

export function applyAttributeBinding(
  el: HTMLElement,
  options: { attr: string; val: unknown },
): void;
/** @deprecated #55 — positional form; use `applyAttributeBinding(el, { attr, val })`. */
export function applyAttributeBinding(el: HTMLElement, attr: string, val: unknown): void;
export function applyAttributeBinding(
  el: HTMLElement,
  attrOrOptions: string | { attr: string; val: unknown },
  value?: unknown,
): void {
  const attr = typeof attrOrOptions === 'string' ? attrOrOptions : attrOrOptions.attr;
  const val = typeof attrOrOptions === 'string' ? value : attrOrOptions.val;
  if (attr === 'class') {
    if (typeof val === 'string') {
      el.className = val;
    } else if (Array.isArray(val)) {
      el.className = val.filter(Boolean).join(' ');
    } else if (val && typeof val === 'object') {
      el.className = Object.entries(val as Record<string, unknown>)
        .filter(([, on]) => Boolean(on))
        .map(([cls]) => cls)
        .join(' ');
    }
    return;
  }
  if (attr === 'style') {
    if (typeof val === 'string') {
      el.setAttribute('style', val);
    } else if (val && typeof val === 'object') {
      for (const [prop, styleVal] of Object.entries(val as Record<string, unknown>)) {
        setStyleProp(el, prop, styleVal);
      }
    }
    return;
  }
  if (attr === 'value' && 'value' in el) {
    (el as HTMLInputElement).value = val === undefined || val === null ? '' : String(val);
    return;
  }
  if (attr === 'checked' && 'checked' in el) {
    (el as HTMLInputElement).checked = Boolean(val);
    return;
  }
  if (val === false || val === null || val === undefined) {
    el.removeAttribute(attr);
  } else if (val === true) {
    el.setAttribute(attr, '');
  } else {
    el.setAttribute(attr, String(val));
  }
}
