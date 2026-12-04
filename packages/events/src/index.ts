/* eslint-disable */
import { getAction, listActions } from '@zenith/actions';
import { evaluateExpression } from '@zenith/expressions';
import { reportError } from '@zenith/error-boundary';

export type DelegationRoot = Document | HTMLElement | ShadowRoot;
export type EventModifierHandler = (
  event: Event,
  modifiers: string[],
  element: HTMLElement,
) => boolean | void;
export type LinkNavigationHandler = (path: string, element: HTMLAnchorElement, event: MouseEvent) => void;

export interface ParsedEventBinding {
  event: string;
  actionName: string;
  argExprs: string[];
  modifiers: string[];
}

export interface InitEventDelegationOptions {
  root?: DelegationRoot;
  getContext?: () => Record<string, any>;
}

export const DELEGATED_EVENTS = [
  'click',
  'dblclick',
  'submit',
  'input',
  'change',
  'keydown',
  'keyup',
  'keypress',
  'mousedown',
  'mouseup',
] as const;

export const BUILTIN_MODIFIERS = [
  'prevent',
  'stop',
  'enter',
  'escape',
  'esc',
  'tab',
  'space',
  'ctrl',
  'shift',
  'alt',
  'meta',
  'self',
  'once',
] as const;

const customModifiers = new Map<string, EventModifierHandler>();
const bindingCache = new WeakMap<HTMLElement, Map<string, ParsedEventBinding>>();
let linkHandler: LinkNavigationHandler | null = null;

export function registerEventModifier(name: string, fn: EventModifierHandler): void {
  customModifiers.set(name, fn);
}

export function unregisterEventModifier(name: string): void {
  customModifiers.delete(name);
}

export function getEventModifier(name: string): EventModifierHandler | undefined {
  return customModifiers.get(name);
}

export function hasEventModifier(name: string): boolean {
  return customModifiers.has(name);
}

export function clearEventModifiers(): void {
  customModifiers.clear();
}

export function setLinkNavigationHandler(handler: LinkNavigationHandler | null): void {
  linkHandler = handler;
}

export function getLinkNavigationHandler(): LinkNavigationHandler | null {
  return linkHandler;
}

export function clearBindingCache(): void {
  // WeakMap entries are GC'd; marker function for API compatibility
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let cur = '';
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let quote: string | null = null;

  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < argStr.length) {
        cur += argStr[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket--;
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace--;
    else if (ch === ',' && depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
      if (cur.trim()) args.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

export function parseBinding(attrName: string, attrValue: string): ParsedEventBinding {
  let event = 'click';
  let modifiers: string[] = [];

  if (attrName === 'zen-action') {
    event = 'click';
  } else if (attrName.startsWith('zen-action:')) {
    const parts = attrName.slice('zen-action:'.length).split('.');
    event = parts[0] || 'click';
    modifiers = parts.slice(1);
  } else if (attrName.startsWith('zen-on:')) {
    const parts = attrName.slice('zen-on:'.length).split('.');
    event = parts[0] || 'click';
    modifiers = parts.slice(1);
  }

  const trimmed = (attrValue || '').trim();
  const parenIdx = trimmed.indexOf('(');
  let actionName = trimmed;
  let argExprs: string[] = [];

  if (parenIdx > 0 && trimmed.endsWith(')')) {
    actionName = trimmed.slice(0, parenIdx).trim();
    const rawArgs = trimmed.slice(parenIdx + 1, -1).trim();
    if (rawArgs.length > 0) {
      argExprs = splitTopLevelArgs(rawArgs);
    }
  }

  return { event, actionName, argExprs, modifiers };
}

export function checkKeyboardModifiers(event: Event, modifiers: string[]): boolean {
  if (event instanceof KeyboardEvent || 'key' in event) {
    const ke = event as KeyboardEvent;
    if (modifiers.includes('enter') && ke.key !== 'Enter') return false;
    if ((modifiers.includes('esc') || modifiers.includes('escape')) && ke.key !== 'Escape') return false;
    if (modifiers.includes('tab') && ke.key !== 'Tab') return false;
    if (modifiers.includes('space') && ke.key !== ' ' && ke.code !== 'Space') return false;
  }
  if (modifiers.includes('shift') && !(event as MouseEvent | KeyboardEvent).shiftKey) return false;
  if (modifiers.includes('ctrl')) {
    const me = event as MouseEvent | KeyboardEvent;
    if (!me.ctrlKey && !me.metaKey) return false;
  }
  if (modifiers.includes('alt') && !(event as MouseEvent | KeyboardEvent).altKey) return false;
  if (modifiers.includes('meta') && !(event as MouseEvent | KeyboardEvent).metaKey) return false;
  return true;
}

export function applyBehaviorModifiers(event: Event, modifiers: string[]): void {
  if (modifiers.includes('prevent')) event.preventDefault();
  if (modifiers.includes('stop')) event.stopPropagation();
}

function getElementBindingsForEvent(el: HTMLElement, eventType: string): Array<{ attrName: string; binding: ParsedEventBinding }> {
  let elMap = bindingCache.get(el);
  if (!elMap) {
    elMap = new Map();
    bindingCache.set(el, elMap);
  }
  const matched: Array<{ attrName: string; binding: ParsedEventBinding }> = [];
  for (const attr of Array.from(el.attributes)) {
    if (attr.name === 'zen-action' || attr.name.startsWith('zen-action:') || attr.name.startsWith('zen-on:')) {
      const cacheKey = `${attr.name}=${attr.value}`;
      let parsed = elMap.get(cacheKey);
      if (!parsed) {
        parsed = parseBinding(attr.name, attr.value);
        elMap.set(cacheKey, parsed);
      }
      if (parsed.event === eventType) {
        matched.push({ attrName: attr.name, binding: parsed });
      }
    }
  }
  return matched;
}

export function initEventDelegation(
  stateOrRoot?: Record<string, any> | DelegationRoot | null,
  options: InitEventDelegationOptions = {},
): () => void {
  let state: Record<string, any> = {};
  let root: DelegationRoot | null = options.root ?? null;

  if (stateOrRoot) {
    if (typeof (stateOrRoot as any).addEventListener === 'function') {
      root = stateOrRoot as DelegationRoot;
    } else {
      state = stateOrRoot as Record<string, any>;
    }
  }
  if (!root && typeof document !== 'undefined') {
    root = document;
  }
  if (!root) return () => {};

  const listeners: Array<{ type: string; fn: EventListener }> = [];

  const handleEvent = (event: Event) => {
    // Handle zen-link clicks
    if (event.type === 'click' && linkHandler && event.target instanceof Element) {
      const linkEl = event.target.closest('a[zen-link]') as HTMLAnchorElement | null;
      if (linkEl) {
        const href = linkEl.getAttribute('zen-link') || linkEl.getAttribute('href') || '/';
        event.preventDefault();
        linkHandler(href, linkEl, event as MouseEvent);
        return;
      }
    }

    let target = event.target as HTMLElement | null;
    const stopCheck = { stopped: false };
    const origStop = event.stopPropagation.bind(event);
    (event as any).stopPropagation = () => {
      stopCheck.stopped = true;
      origStop();
    };

    while (target && target !== (root as any)) {
      if (target.attributes) {
        const bindings = getElementBindingsForEvent(target, event.type);
        for (const { binding } of bindings) {
          const { modifiers, actionName, argExprs } = binding;
          if (!checkKeyboardModifiers(event, modifiers)) continue;

          // Run custom registered modifiers (e.g. .debug)
          let cancelledByCustom = false;
          for (const mod of modifiers) {
            const customFn = customModifiers.get(mod);
            if (customFn) {
              const res = customFn(event, modifiers, target);
              if (res === false) {
                cancelledByCustom = true;
                break;
              }
            }
          }
          if (cancelledByCustom) continue;

          applyBehaviorModifiers(event, modifiers);

          const actionFn = getAction(actionName);
          if (actionFn) {
            const ctxObj = options.getContext ? options.getContext() : {};
            const args = argExprs.map((expr) => evaluateExpression(expr, ctxObj));
            try {
              const result = actionFn({ state, event, element: target, args });
              if (result && typeof (result as any).catch === 'function') {
                (result as Promise<unknown>).catch((err) => {
                  reportError({
                    message: err instanceof Error ? err.message : String(err),
                    source: `action:${actionName}`,
                    element: target,
                    error: err,
                  });
                });
              }
            } catch (err) {
              reportError({
                message: err instanceof Error ? err.message : String(err),
                source: `action:${actionName}`,
                element: target,
                error: err,
              });
            }
          }
        }
      }
      if (stopCheck.stopped) break;
      target = target.parentElement;
    }
  };

  for (const evtName of DELEGATED_EVENTS) {
    root.addEventListener(evtName, handleEvent);
    listeners.push({ type: evtName, fn: handleEvent });
  }

  return () => {
    for (const { type, fn } of listeners) {
      root!.removeEventListener(type, fn);
    }
  };
}

export { listActions };

export default {
  DELEGATED_EVENTS,
  BUILTIN_MODIFIERS,
  registerEventModifier,
  unregisterEventModifier,
  getEventModifier,
  hasEventModifier,
  clearEventModifiers,
  setLinkNavigationHandler,
  getLinkNavigationHandler,
  clearBindingCache,
  parseBinding,
  checkKeyboardModifiers,
  applyBehaviorModifiers,
  initEventDelegation,
};
