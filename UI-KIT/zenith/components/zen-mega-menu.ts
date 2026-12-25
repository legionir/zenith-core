import { ZenBaseElement, sanitizeUrl } from './base-element';

export interface ZenMegaMenuLink {
  readonly label: string;
  readonly href?: string;
  readonly description?: string;
}

export interface ZenMegaMenuGroup {
  readonly title: string;
  readonly links: ZenMegaMenuLink[];
}

export interface ZenMegaMenuSection {
  readonly id: string;
  readonly label: string;
  readonly groups: ZenMegaMenuGroup[];
}

/**
 * <zen-mega-menu> - Accessible multi-column dropdown navigation menu with
 * click/focus/Escape controls and responsive wrapping.
 */
export class ZenMegaMenu extends ZenBaseElement {
  private _sections: ZenMegaMenuSection[] = [];
  private openId: string | null = null;
  private boundOutside = (e: MouseEvent) => {
    if (!this.contains(e.target as Node) && this.openId) {
      this.openId = null;
      this.render();
    }
  };
  private boundKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.openId) {
      this.openId = null;
      this.render();
    }
  };

  get sections(): ZenMegaMenuSection[] {
    return this._sections;
  }

  set sections(value: ZenMegaMenuSection[]) {
    this._sections = Array.isArray(value) ? value : [];
    this.render();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', this.boundOutside);
    document.addEventListener('keydown', this.boundKey);
    this.render();
  }

  disconnectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.removeEventListener('click', this.boundOutside);
    document.removeEventListener('keydown', this.boundKey);
  }

  private render(): void {
    if (typeof document === 'undefined') return;
    this.style.display = 'block';
    this.style.position = 'relative';

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'منوی اصلی');
    nav.style.cssText = 'position:relative;width:100%;';

    const bar = document.createElement('div');
    bar.style.cssText = [
      'display:flex',
      'flex-wrap:wrap',
      'align-items:center',
      'gap:4px',
      'padding:6px 10px',
      'border-radius:12px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    for (const sec of this._sections) {
      const isOpen = this.openId === sec.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.textContent = `${sec.label} ${isOpen ? '▴' : '▾'}`;
      btn.style.cssText = [
        'min-height:40px',
        'padding:0 12px',
        'border:none',
        'border-radius:8px',
        'font-size:13px',
        'font-weight:500',
        'cursor:pointer',
        'color:inherit',
        `background:${isOpen ? 'rgba(99,102,241,0.14)' : 'transparent'}`,
      ].join(';');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openId = isOpen ? null : sec.id;
        this.render();
      });
      bar.appendChild(btn);
    }

    nav.appendChild(bar);

    const active = this._sections.find((s) => s.id === this.openId);
    if (active) {
      const panel = document.createElement('div');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', active.label);
      panel.style.cssText = [
        'position:relative',
        'margin-top:6px',
        'padding:16px',
        'border-radius:12px',
        'border:1px solid var(--zen-border, #cbd5e1)',
        'background:var(--zen-surface, #ffffff)',
        'color:var(--zen-text, #0f172a)',
        'box-shadow:0 12px 30px rgba(15,23,42,0.14)',
        'display:grid',
        'grid-template-columns:repeat(auto-fit, minmax(180px, 1fr))',
        'gap:16px',
      ].join(';');

      for (const group of active.groups) {
        const col = document.createElement('div');
        col.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
        const heading = document.createElement('div');
        heading.textContent = group.title;
        heading.style.cssText = 'font-size:12px;font-weight:700;opacity:0.65;margin-bottom:2px;';
        col.appendChild(heading);

        for (const link of group.links) {
          const a = document.createElement('a');
          a.href = sanitizeUrl(link.href, '#');
          a.style.cssText =
            'display:flex;flex-direction:column;padding:6px 8px;border-radius:8px;text-decoration:none;color:inherit;';
          const title = document.createElement('span');
          title.textContent = link.label;
          title.style.cssText = 'font-size:13px;font-weight:500;';
          a.appendChild(title);
          if (link.description) {
            const desc = document.createElement('span');
            desc.textContent = link.description;
            desc.style.cssText = 'font-size:11px;opacity:0.65;';
            a.appendChild(desc);
          }
          a.addEventListener('click', (e) => {
            if (!link.href || link.href === '#') e.preventDefault();
            this.dispatchEvent(
              new CustomEvent('zen-menu-select', {
                detail: { section: active.id, group: group.title, link },
                bubbles: true,
              })
            );
            this.openId = null;
            this.render();
          });
          col.appendChild(a);
        }
        panel.appendChild(col);
      }

      nav.appendChild(panel);
    }

    this.replaceChildren(nav);
  }
}
