export interface ZenLayoutHeaderConfig {
  component: string;
  props?: Record<string, unknown>;
  slots?: Record<string, string>;
}

export interface ZenLayoutFooterConfig {
  component: string;
  items?: { icon: string; label: string; href: string }[];
}

export interface ZenLayoutSidebarConfig {
  component: string;
  position: 'left' | 'right';
  width: string;
}

export interface ZenLayoutDefinition {
  header?: ZenLayoutHeaderConfig | null;
  sidebar?: ZenLayoutSidebarConfig | null;
  footer?: ZenLayoutFooterConfig | null;
}

export interface ZenLayoutEngineConfig {
  layouts: Record<string, ZenLayoutDefinition>;
  defaults?: Record<string, Record<string, unknown>>;
}

export interface ZenLayoutShell {
  root: HTMLElement;
  content: HTMLElement;
}

/**
 * ZenLayoutEngine - Centralized layout configuration registry and shell builder
 * that eliminates repetitive page chrome across routes.
 */
export class ZenLayoutEngine {
  private static config: ZenLayoutEngineConfig = {
    layouts: {},
    defaults: {},
  };

  static define(config: ZenLayoutEngineConfig): void {
    this.config = {
      layouts: { ...this.config.layouts, ...config.layouts },
      defaults: { ...(this.config.defaults || {}), ...(config.defaults || {}) },
    };
  }

  static getLayout(name = 'default'): ZenLayoutDefinition | undefined {
    return this.config.layouts[name];
  }

  static getDefaults(componentName: string): Record<string, unknown> {
    return this.config.defaults?.[componentName] || {};
  }

  static getLayoutNames(): string[] {
    return Object.keys(this.config.layouts);
  }

  static createShell(name = 'default'): ZenLayoutShell {
    const def = this.getLayout(name) || {};
    const root = document.createElement('div');
    root.setAttribute('data-zen-layout', name);
    root.style.cssText = 'display:flex;flex-direction:column;min-height:100%;width:100%;';

    if (def.header) {
      const header = document.createElement(def.header.component);
      const mergedProps = { ...this.getDefaults('navbar'), ...(def.header.props || {}) };
      Object.entries(mergedProps).forEach(([k, v]) => {
        header.setAttribute(k, typeof v === 'string' ? v : String(v));
      });
      root.appendChild(header);
    }

    const middle = document.createElement('div');
    middle.style.cssText = 'display:flex;flex:1;min-height:0;width:100%;';

    if (def.sidebar) {
      const sidebar = document.createElement(def.sidebar.component);
      sidebar.setAttribute('position', def.sidebar.position);
      sidebar.style.width = def.sidebar.width;
      middle.appendChild(sidebar);
    }

    const content = document.createElement('main');
    content.style.cssText = 'flex:1;min-width:0;';
    middle.appendChild(content);
    root.appendChild(middle);

    if (def.footer) {
      const footer = document.createElement(def.footer.component);
      if (def.footer.items?.length) {
        footer.setAttribute('items', JSON.stringify(def.footer.items));
      }
      root.appendChild(footer);
    }

    return { root, content };
  }
}
