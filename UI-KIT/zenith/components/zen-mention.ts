import { ZenBaseElement } from './base-element';

export interface ZenMentionItem {
  readonly id: string;
  readonly label: string;
  readonly handle: string;
  readonly role?: string;
}

/**
 * <zen-mention> - Textarea with @mention and #hashtag suggestion popover,
 * full keyboard navigation, and custom zen-mention-select events.
 */
export class ZenMention extends ZenBaseElement {
  static observedAttributes = ['placeholder', 'value', 'disabled', 'triggers'];

  private _items: ZenMentionItem[] = [];
  private textarea: HTMLTextAreaElement | null = null;
  private menuEl: HTMLDivElement | null = null;
  private activeIndex = 0;
  private currentRange: { start: number; end: number; trigger: string; query: string } | null = null;
  private filtered: ZenMentionItem[] = [];
  private boundOutsideClick = (e: MouseEvent) => {
    if (!this.contains(e.target as Node)) this.closePopover();
  };

  get items(): ZenMentionItem[] {
    return this._items;
  }

  set items(value: ZenMentionItem[]) {
    this._items = Array.isArray(value) ? value : [];
    if (this.currentRange) this.refreshSuggestions();
  }

  get value(): string {
    return this.textarea?.value ?? this.getAttribute('value') ?? '';
  }

  set value(val: string) {
    this.setAttribute('value', val);
    if (this.textarea && this.textarea.value !== val) {
      this.textarea.value = val;
    }
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this.textarea) this.render();
    document.addEventListener('click', this.boundOutsideClick);
  }

  disconnectedCallback(): void {
    if (typeof document === 'undefined') return;
    document.removeEventListener('click', this.boundOutsideClick);
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null): void {
    if (!this.textarea) return;
    if (name === 'placeholder') this.textarea.placeholder = next ?? '';
    if (name === 'value' && next !== null && this.textarea.value !== next) this.textarea.value = next;
    if (name === 'disabled') this.textarea.disabled = next !== null && next !== 'false';
  }

  private getTriggers(): string[] {
    const raw = this.getAttribute('triggers') || '@,#';
    return raw.split(',').map((t) => t.trim()).filter(Boolean);
  }

  private render(): void {
    this.style.display = 'block';
    this.style.position = 'relative';

    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;width:100%;';

    const ta = document.createElement('textarea');
    ta.rows = 3;
    ta.placeholder = this.getAttribute('placeholder') || 'برای اشاره به کاربر @ یا برچسب # را تایپ کنید...';
    ta.value = this.getAttribute('value') || '';
    ta.disabled = this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
    ta.setAttribute('role', 'combobox');
    ta.setAttribute('aria-autocomplete', 'list');
    ta.setAttribute('aria-expanded', 'false');
    ta.style.cssText = [
      'width:100%',
      'min-height:92px',
      'padding:10px 12px',
      'border-radius:10px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'font-size:14px',
      'line-height:1.6',
      'resize:vertical',
      'outline:none',
      'box-sizing:border-box',
    ].join(';');

    const pop = document.createElement('div');
    pop.setAttribute('role', 'listbox');
    pop.style.cssText = [
      'position:absolute',
      'inset-inline:0',
      'top:calc(100% + 4px)',
      'z-index:50',
      'display:none',
      'max-height:220px',
      'overflow-y:auto',
      'border-radius:10px',
      'border:1px solid var(--zen-border, #cbd5e1)',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
      'box-shadow:0 8px 24px rgba(15,23,42,0.12)',
      'padding:4px',
    ].join(';');

    ta.addEventListener('input', () => {
      this.dispatchEvent(new CustomEvent('zen-change', { detail: { value: ta.value }, bubbles: true }));
      this.detectTrigger();
    });

    ta.addEventListener('keyup', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        this.detectTrigger();
      }
    });

    ta.addEventListener('keydown', (e) => {
      if (!this.currentRange || this.filtered.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.activeIndex = (this.activeIndex + 1) % this.filtered.length;
        this.renderPopoverItems();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.activeIndex = (this.activeIndex - 1 + this.filtered.length) % this.filtered.length;
        this.renderPopoverItems();
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        this.selectItem(this.filtered[this.activeIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.closePopover();
      }
    });

    wrap.append(ta, pop);
    this.replaceChildren(wrap);
    this.textarea = ta;
    this.menuEl = pop;
  }

  private detectTrigger(): void {
    if (!this.textarea) return;
    const caret = this.textarea.selectionStart ?? 0;
    const before = this.textarea.value.slice(0, caret);
    const triggers = this.getTriggers();
    let best: { start: number; end: number; trigger: string; query: string } | null = null;

    for (const trig of triggers) {
      const idx = before.lastIndexOf(trig);
      if (idx === -1) continue;
      if (idx > 0 && !/\s/.test(before[idx - 1])) continue;
      const query = before.slice(idx + trig.length);
      if (/\s/.test(query)) continue;
      if (!best || idx > best.start) {
        best = { start: idx, end: caret, trigger: trig, query };
      }
    }

    this.currentRange = best;
    if (!best) {
      this.closePopover();
      return;
    }
    this.refreshSuggestions();
  }

  private refreshSuggestions(): void {
    if (!this.currentRange || !this.menuEl || !this.textarea) return;
    const q = this.currentRange.query.toLowerCase();
    this.filtered = this._items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.handle.toLowerCase().includes(q) ||
        (it.role?.toLowerCase().includes(q) ?? false)
    );
    this.activeIndex = 0;

    if (this.filtered.length === 0) {
      this.closePopover();
      return;
    }
    this.renderPopoverItems();
    this.menuEl.style.display = 'block';
    this.textarea.setAttribute('aria-expanded', 'true');
  }

  private renderPopoverItems(): void {
    if (!this.menuEl) return;
    const frag = document.createDocumentFragment();
    this.filtered.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === this.activeIndex));
      btn.style.cssText = [
        'width:100%',
        'display:flex',
        'align-items:center',
        'justify-content:space-between',
        'gap:8px',
        'padding:8px 10px',
        'border:none',
        'border-radius:8px',
        'cursor:pointer',
        'text-align:start',
        'font-size:13px',
        `background:${idx === this.activeIndex ? 'rgba(99,102,241,0.12)' : 'transparent'}`,
        'color:inherit',
      ].join(';');

      const nameWrap = document.createElement('span');
      nameWrap.style.cssText = 'display:flex;flex-direction:column;';
      const labelEl = document.createElement('span');
      labelEl.textContent = item.label;
      labelEl.style.fontWeight = '500';
      nameWrap.appendChild(labelEl);

      if (item.role) {
        const roleEl = document.createElement('span');
        roleEl.textContent = item.role;
        roleEl.style.cssText = 'font-size:11px;opacity:0.7;';
        nameWrap.appendChild(roleEl);
      }

      const handleEl = document.createElement('span');
      handleEl.textContent = `${this.currentRange?.trigger ?? '@'}${item.handle}`;
      handleEl.dir = 'ltr';
      handleEl.style.cssText = 'font-family:monospace;font-size:12px;opacity:0.75;';

      btn.append(nameWrap, handleEl);
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.selectItem(item);
      });
      frag.appendChild(btn);
    });
    this.menuEl.replaceChildren(frag);
  }

  private selectItem(item: ZenMentionItem): void {
    if (!this.textarea || !this.currentRange) return;
    const { start, end, trigger } = this.currentRange;
    const inserted = `${trigger}${item.handle} `;
    const val = this.textarea.value;
    this.textarea.value = val.slice(0, start) + inserted + val.slice(end);
    const nextPos = start + inserted.length;
    this.textarea.setSelectionRange(nextPos, nextPos);
    this.textarea.focus();
    this.closePopover();
    this.dispatchEvent(
      new CustomEvent('zen-mention-select', {
        detail: { item, trigger, value: this.textarea.value },
        bubbles: true,
      })
    );
    this.dispatchEvent(new CustomEvent('zen-change', { detail: { value: this.textarea.value }, bubbles: true }));
  }

  private closePopover(): void {
    this.currentRange = null;
    if (this.menuEl) this.menuEl.style.display = 'none';
    this.textarea?.setAttribute('aria-expanded', 'false');
  }
}
