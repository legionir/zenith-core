import { ZenScheduler } from '../core/zen-scheduler';

interface ReactiveSource<T = unknown> {
  get(): T;
  subscribe(cb: (val: T) => void): () => void;
}

function isReactive(value: unknown): value is ReactiveSource {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ReactiveSource).get === 'function' &&
    typeof (value as ReactiveSource).subscribe === 'function'
  );
}

/**
 * ZenBind v2 - Fine-grained reactive DOM bindings.
 * Tracks individual node subscriptions so state updates mutate only the targeted element
 * via ZenScheduler without triggering full DOM rescans.
 */
export class ZenBind {
  private static instance: ZenBind;
  private cleanups = new WeakMap<Element, (() => void)[]>();

  static get(): ZenBind {
    if (!ZenBind.instance) {
      ZenBind.instance = new ZenBind();
    }
    return ZenBind.instance;
  }

  /**
   * Bind a single element's textContent directly to a reactive source (zero DOM scan).
   */
  bindText(el: Element, source: ReactiveSource): () => void {
    const update = (val: unknown) => {
      ZenScheduler.write(() => {
        el.textContent = val == null ? '' : String(val);
      });
    };
    el.textContent = source.get() == null ? '' : String(source.get());
    const unsub = source.subscribe(update);
    this.trackCleanup(el, unsub);
    return unsub;
  }

  /**
   * Bind a single element attribute reactively.
   */
  bindAttr(el: Element, attrName: string, source: ReactiveSource): () => void {
    const apply = (val: unknown) => {
      if (val === false || val == null) {
        el.removeAttribute(attrName);
      } else {
        el.setAttribute(attrName, val === true ? '' : String(val));
      }
    };
    apply(source.get());
    const unsub = source.subscribe((val) => ZenScheduler.write(() => apply(val)));
    this.trackCleanup(el, unsub);
    return unsub;
  }

  /**
   * Scan a root container once to wire declarative attributes and return a single dispose handle.
   */
  scan(root: HTMLElement | null = typeof document !== 'undefined' ? document.body : null, context?: Record<string, unknown>): () => void {
    if (!root || !context) return () => undefined;
    const disposers: (() => void)[] = [];

    // [zen-atom-text]
    root.querySelectorAll('[zen-atom-text]').forEach((el) => {
      const key = el.getAttribute('zen-atom-text');
      const source = key ? context[key] : undefined;
      if (isReactive(source)) {
        disposers.push(this.bindText(el, source));
      }
    });

    // [zen-atom-disable-if]
    root.querySelectorAll('[zen-atom-disable-if]').forEach((el) => {
      const parts = el.getAttribute('zen-atom-disable-if')?.split(':');
      if (!parts || parts.length < 2) return;
      const [key, condition] = parts;
      const source = context[key];
      if (!isReactive(source)) return;

      const update = (val: unknown) => {
        const shouldDisable = String(val) === condition;
        if (shouldDisable) el.setAttribute('disabled', 'true');
        else el.removeAttribute('disabled');
      };
      update(source.get());
      const unsub = source.subscribe((val) => ZenScheduler.write(() => update(val)));
      this.trackCleanup(el, unsub);
      disposers.push(unsub);
    });

    // [zen-atom-show]
    root.querySelectorAll('[zen-atom-show]').forEach((el) => {
      const key = el.getAttribute('zen-atom-show');
      const source = key ? context[key] : undefined;
      if (!isReactive(source)) return;

      const htmlEl = el as HTMLElement;
      const update = (val: unknown) => {
        htmlEl.hidden = !val;
      };
      update(source.get());
      const unsub = source.subscribe((val) => ZenScheduler.write(() => update(val)));
      this.trackCleanup(el, unsub);
      disposers.push(unsub);
    });

    // Legacy [zen-bind]
    disposers.push(ZenBind.apply(root, context));

    return () => {
      disposers.forEach((fn) => fn());
    };
  }

  /**
   * Release all subscriptions attached directly to an element.
   */
  unbind(el: Element): void {
    const list = this.cleanups.get(el);
    if (!list) return;
    list.forEach((fn) => fn());
    this.cleanups.delete(el);
  }

  /**
   * Legacy compatible static scan returning a cleanup function.
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): () => void {
    const disposers: (() => void)[] = [];
    const boundElements = root.querySelectorAll('[zen-bind]');

    boundElements.forEach((el) => {
      const bindingKey = el.getAttribute('zen-bind');
      if (!bindingKey || !(bindingKey in context)) return;
      const stateValue = context[bindingKey];

      if (isReactive(stateValue)) {
        ZenBind.updateElement(el as HTMLElement, stateValue.get());
        const unsub = stateValue.subscribe((newVal) => {
          ZenScheduler.write(() => ZenBind.updateElement(el as HTMLElement, newVal));
        });
        disposers.push(unsub);
      } else {
        ZenBind.updateElement(el as HTMLElement, stateValue);
      }
    });

    return () => {
      disposers.forEach((fn) => fn());
    };
  }

  private trackCleanup(el: Element, fn: () => void): void {
    const list = this.cleanups.get(el) || [];
    list.push(fn);
    this.cleanups.set(el, list);
  }

  private static updateElement(el: HTMLElement, value: unknown): void {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      el.value = value == null ? '' : String(value);
    } else {
      el.textContent = value == null ? '' : String(value);
    }
  }
}
