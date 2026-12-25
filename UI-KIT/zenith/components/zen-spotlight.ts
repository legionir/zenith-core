import { ZenBaseElement } from './base-element';
import { ZenBackHandler } from '../mobile/zen-back-handler';

export interface ZenSpotlightItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly subtitle?: string;
  readonly icon?: string;
}

/**
 * <zen-spotlight> - Categorized global search modal with fuzzy filter,
 * keyboard navigation, Escape and Android back-button dismissal.
 */
export class ZenSpotlight extends ZenBaseElement {
  private _items: ZenSpotlightItem[] = [];
  private isOpen = false;
  private overlay: HTMLDivElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private listEl: HTMLDivElement | null = null;
  private filtered: ZenSpotlightItem[] = [];
  private activeIdx = 0;
  private unregisterBack: (() => void) | null = null;
  private boundKey = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.toggle();
    } else if (e.key === 'Escape' && this.isOpen) {
      e.preventDefault();
      this.close();
    }
  };

  get items(): ZenSpotlightItem[] {
    return this._items;
  }

  set items(value: ZenSpotlightItem[]) {
    this._items = Array.isArray(value) ? value : [];
    if (this.isOpen) this.renderList();
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', this.boundKey);
  }

  disconnectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.removeEventListener('keydown', this.boundKey);
    this.unregisterBack?.();
    this.unregisterBack = null;
    this.overlay?.remove();
    this.overlay = null;
  }

  open(): void {
    if (typeof document === 'undefined' || this.isOpen) return;
    this.isOpen = true;
    this.ensureOverlay();
    if (this.overlay) this.overlay.style.display = 'flex';
    if (this.inputEl) {
      this.inputEl.value = '';
      this.inputEl.focus();
    }
    this.activeIdx = 0;
    this.renderList();
    this.unregisterBack = ZenBackHandler.register(() => {
      this.close();
      return true;
    });
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    if (this.overlay) this.overlay.style.display = 'none';
    this.unregisterBack?.();
    this.unregisterBack = null;
    this.dispatchEvent(new CustomEvent('zen-close', { bubbles: true }));
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  private ensureOverlay(): void {
    if (this.overlay) return;
    const overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'جستجوی سراسری');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:1000',
      'display:none',
      'align-items:flex-start',
      'justify-content:center',
      'padding:10vh 16px 16px',
      'background:rgba(15,23,42,0.5)',
      'backdrop-filter:blur(4px)',
    ].join(';');

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });

    const panel = document.createElement('div');
    panel.style.cssText = [
      'width:100%',
      'max-width:560px',
      'border-radius:14px',
      'overflow:hidden',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'box-shadow:0 20px 50px rgba(15,23,42,0.28)',
    ].join(';');

    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'جستجو در صفحات، دستورات و ابزارها...';
    input.setAttribute('aria-label', 'عبارت جستجو');
    input.style.cssText = [
      'width:100%',
      'padding:14px 16px',
      'border:none',
      'border-bottom:1px solid var(--zen-border, #cbd5e1)',
      'background:transparent',
      'color:inherit',
      'font-size:15px',
      'outline:none',
      'box-sizing:border-box',
    ].join(';');

    const list = document.createElement('div');
    list.setAttribute('role', 'listbox');
    list.style.cssText = 'max-height:320px;overflow-y:auto;padding:8px;';

    input.addEventListener('input', () => {
      this.activeIdx = 0;
      this.renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (this.filtered.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.activeIdx = (this.activeIdx + 1) % this.filtered.length;
        this.renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.activeIdx = (this.activeIdx - 1 + this.filtered.length) % this.filtered.length;
        this.renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.select(this.filtered[this.activeIdx]);
      }
    });

    panel.append(input, list);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    this.overlay = overlay;
    this.inputEl = input;
    this.listEl = list;
  }

  private renderList(): void {
    if (!this.listEl || !this.inputEl) return;
    const q = this.inputEl.value.trim().toLowerCase();
    this.filtered = q
      ? this._items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.category.toLowerCase().includes(q) ||
            (i.subtitle?.toLowerCase().includes(q) ?? false)
        )
      : this._items;

    if (this.filtered.length === 0) {
      const empty = document.createElement('div');
      empty.textContent = 'نتیجه‌ای یافت نشد.';
      empty.style.cssText = 'padding:20px;text-align:center;font-size:13px;opacity:0.65;';
      this.listEl.replaceChildren(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    let lastCategory = '';
    this.filtered.forEach((item, idx) => {
      if (item.category !== lastCategory) {
        lastCategory = item.category;
        const cat = document.createElement('div');
        cat.textContent = item.category;
        cat.style.cssText = 'padding:6px 10px 4px;font-size:11px;font-weight:600;opacity:0.6;';
        frag.appendChild(cat);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === this.activeIdx));
      btn.style.cssText = [
        'width:100%',
        'display:flex',
        'align-items:center',
        'gap:10px',
        'padding:9px 10px',
        'border:none',
        'border-radius:8px',
        'text-align:start',
        'cursor:pointer',
        'color:inherit',
        `background:${idx === this.activeIdx ? 'rgba(99,102,241,0.14)' : 'transparent'}`,
      ].join(';');

      if (item.icon) {
        const ic = document.createElement('span');
        ic.className = 'material-icons';
        ic.textContent = item.icon;
        ic.style.cssText = 'font-size:18px;opacity:0.75;';
        btn.appendChild(ic);
      }

      const txt = document.createElement('span');
      txt.style.cssText = 'display:flex;flex-direction:column;';
      const t = document.createElement('span');
      t.textContent = item.title;
      t.style.fontSize = '13px';
      txt.appendChild(t);
      if (item.subtitle) {
        const sub = document.createElement('span');
        sub.textContent = item.subtitle;
        sub.style.cssText = 'font-size:11px;opacity:0.65;';
        txt.appendChild(sub);
      }

      btn.appendChild(txt);
      btn.addEventListener('click', () => this.select(item));
      frag.appendChild(btn);
    });

    this.listEl.replaceChildren(frag);
  }

  private select(item: ZenSpotlightItem): void {
    this.dispatchEvent(new CustomEvent('zen-spotlight-select', { detail: { item }, bubbles: true }));
    this.close();
  }
}
