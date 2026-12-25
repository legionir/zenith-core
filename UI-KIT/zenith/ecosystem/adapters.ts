import { registerComponents } from '../components';

export interface VueAppLike {
  config: {
    globalProperties: Record<string, unknown>;
    compilerOptions?: { isCustomElement?: (tag: string) => boolean };
  };
  provide(key: string | symbol, value: unknown): void;
}

export interface ReactRuntimeLike {
  createElement(
    type: string | unknown,
    props?: Record<string, unknown> | null,
    ...children: unknown[]
  ): unknown;
  forwardRef?<P = Record<string, unknown>>(
    render: (props: P, ref: unknown) => unknown
  ): unknown;
}

export interface AngularAdapterSummary {
  readonly schema: 'CUSTOM_ELEMENTS_SCHEMA';
  readonly customElementPrefix: 'zen-';
  register(): void;
  directiveSelectors: readonly string[];
}

export class ZenAngularAdapter {
  static readonly directiveSelectors: readonly string[] = [
    'zenPullGuard',
    'zenSafeArea',
    'zenValueAccessor',
    'zenT',
  ];

  static register(): void {
    registerComponents();
  }

  static getInfo(): AngularAdapterSummary {
    return {
      schema: 'CUSTOM_ELEMENTS_SCHEMA',
      customElementPrefix: 'zen-',
      register: () => registerComponents(),
      directiveSelectors: this.directiveSelectors,
    };
  }
}

export class ZenVueAdapter {
  static isZenTag(tag: string): boolean {
    return tag.startsWith('zen-');
  }

  static install(app: VueAppLike, options: { registerAll?: boolean } = {}): void {
    if (options.registerAll !== false) {
      registerComponents();
    }
    if (app.config.compilerOptions) {
      const prev = app.config.compilerOptions.isCustomElement;
      app.config.compilerOptions.isCustomElement = (tag: string) =>
        this.isZenTag(tag) || Boolean(prev?.(tag));
    } else {
      app.config.compilerOptions = {
        isCustomElement: (tag: string) => this.isZenTag(tag),
      };
    }
    const bridge = { registerComponents, isZenTag: (tag: string) => this.isZenTag(tag) };
    app.config.globalProperties['$zenith'] = bridge;
    app.provide('zenith', bridge);
  }

  static bindZenModel<T>(
    getter: () => T,
    setter: (value: T) => void,
    eventName = 'zen-change'
  ): Record<string, unknown> {
    return {
      value: getter(),
      [`on${eventName[0].toUpperCase()}${eventName.slice(1)}`]: (ev: CustomEvent<{ value?: T }>) => {
        if (ev?.detail && 'value' in ev.detail) {
          setter(ev.detail.value as T);
        }
      },
    };
  }
}

export class ZenReactAdapter {
  static mapProps(props: Record<string, unknown> = {}): Record<string, unknown> {
    const mapped: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(props)) {
      if (key === 'className') {
        mapped['class'] = val;
      } else if (key.startsWith('onZen') && typeof val === 'function') {
        const kebab = key
          .slice(2)
          .replace(/([A-Z])/g, (m) => `-${m.toLowerCase()}`)
          .replace(/^-/, '');
        mapped[`data-listener-${kebab}`] = val;
      } else {
        mapped[key] = val;
      }
    }
    return mapped;
  }

  static createWrapper(
    tagName: string,
    react: ReactRuntimeLike
  ): (props?: Record<string, unknown> & { children?: unknown }) => unknown {
    registerComponents();
    const render = (props: Record<string, unknown> & { children?: unknown } = {}, ref?: unknown) => {
      const { children, ...rest } = props;
      const mapped = this.mapProps(rest);
      if (ref !== undefined) mapped['ref'] = ref;
      return react.createElement(tagName, mapped, children);
    };
    return (typeof react.forwardRef === 'function'
      ? react.forwardRef(render)
      : render) as (props?: Record<string, unknown> & { children?: unknown }) => unknown;
  }
}
