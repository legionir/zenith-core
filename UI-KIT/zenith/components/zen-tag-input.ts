import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenTagInput extends ZenBaseElement {
  private containerEl: HTMLDivElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private tagsContainerEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  private _tags: string[] = [];

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'placeholder', 'label', 'max-tags'];
  }

  connectedCallback() {
    this.render();
  }

  get tags(): string[] {
    return this._tags;
  }

  set tags(val: string[]) {
    this._tags = val || [];
    this.setAttribute('value', this._tags.join(','));
    this.updateTagsUI();
  }

  get value(): string {
    return this._tags.join(',');
  }

  set value(val: string) {
    const nextTags = (val || '').split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);
    this._tags = nextTags;
    this.setAttribute('value', this.value);
    this.updateTagsUI();
  }

  get name(): string {
    return this.getAttribute('name') || '';
  }

  set name(val: string) {
    this.setAttribute('name', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      const nextTags = (newValue || '').split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);
      
      if (nextTags.join(',') !== this._tags.join(',')) {
        this._tags = nextTags;
        this.updateTagsUI();
      }
    }
    if (name === 'disabled') {
      if (this.inputEl && this.containerEl) {
        if (newValue !== null) {
          this.inputEl.setAttribute('disabled', 'true');
          this.containerEl.classList.add('opacity-40', 'cursor-not-allowed');
        } else {
          this.inputEl.removeAttribute('disabled');
          this.containerEl.classList.remove('opacity-40', 'cursor-not-allowed');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'placeholder' || name === 'label') {
      this.render();
    }
  }

  private addTag(tagText: string) {
    const cleanTag = tagText.trim();
    if (!cleanTag) return;

    const maxTagsAttr = this.getAttribute('max-tags');
    const maxTags = maxTagsAttr ? parseInt(maxTagsAttr, 10) : Infinity;

    if (this._tags.includes(cleanTag)) {
      // Don't add duplicate
      if (this.inputEl) this.inputEl.value = '';
      return;
    }

    if (this._tags.length >= maxTags) {
      this.setAttribute('error', `حداکثر می‌توانید ${maxTags} برچسب اضافه کنید.`);
      return;
    }

    this._tags.push(cleanTag);
    this.setAttribute('value', this._tags.join(','));
    this.updateTagsUI();
    if (this.inputEl) this.inputEl.value = '';

    // Clear tag limit error if user is back to valid limits
    this.removeAttribute('error');

    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { tags: this._tags, value: this.value }
    }));
  }

  private removeTag(index: number) {
    this._tags.splice(index, 1);
    this.setAttribute('value', this._tags.join(','));
    this.updateTagsUI();

    // Clear any tag limit errors
    const maxTagsAttr = this.getAttribute('max-tags');
    const maxTags = maxTagsAttr ? parseInt(maxTagsAttr, 10) : Infinity;
    if (this._tags.length < maxTags) {
      this.removeAttribute('error');
    }

    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { tags: this._tags, value: this.value }
    }));
  }

  private updateTagsUI() {
    if (!this.tagsContainerEl) return;

    const disabled = this.hasAttribute('disabled');

    this.tagsContainerEl.innerHTML = this._tags.map((tag, idx) => `
      <span class="flex items-center gap-1 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-xs select-none">
        <span>${escapeHtml(tag)}</span>
        ${!disabled ? `
          <button type="button" aria-label="حذف ${escapeHtml(tag)}" class="zen-tag-remove-btn flex items-center justify-center hover:bg-indigo-500/20 text-[10px] w-3.5 h-3.5 rounded-full transition-colors cursor-pointer select-none" data-index="${idx}">
            <span class="material-icons text-[11px]" aria-hidden="true">close</span>
          </button>
        ` : ''}
      </span>
    `).join('');

    // Attach click events to remove buttons
    this.tagsContainerEl.querySelectorAll('.zen-tag-remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const indexStr = btn.getAttribute('data-index');
        if (indexStr !== null) {
          this.removeTag(parseInt(indexStr, 10));
        }
      });
    });

    // Update Input Placeholder depending on whether tags are present
    if (this.inputEl) {
      const placeholder = this.getAttribute('placeholder') || 'برچسب وارد کنید و Enter بزنید...';
      this.inputEl.placeholder = this._tags.length > 0 ? '' : placeholder;
    }
  }

  private render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || 'برچسب وارد کنید و Enter بزنید...';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}
        
        <div class="zen-tag-container flex flex-wrap items-center gap-2 border border-[#27272A] bg-[#09090B] rounded-lg px-3 py-2 outline-none focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/30 transition-all ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-text'}">
          <div class="zen-tags-list flex flex-wrap items-center gap-1.5">
            <!-- Render tags list dynamically -->
          </div>
          
          <input 
            type="text" 
            placeholder="${this._tags.length > 0 ? '' : escapeHtml(placeholder)}" 
            ${disabled ? 'disabled' : ''}
            class="zen-tag-inner-input flex-1 min-w-[120px] bg-transparent outline-none border-none text-slate-200 text-sm py-0.5 px-1 placeholder:text-slate-600 focus:ring-0 focus:border-none ${disabled ? 'cursor-not-allowed' : ''}"
            autocomplete="off"
          />
        </div>
        
        <div class="zen-tag-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.containerEl = this.querySelector('.zen-tag-container');
    this.inputEl = this.querySelector('.zen-tag-inner-input');
    this.tagsContainerEl = this.querySelector('.zen-tags-list');
    this.errorEl = this.querySelector('.zen-tag-error-msg');

    this.containerEl?.addEventListener('click', () => {
      if (this.inputEl && !disabled) {
        this.inputEl.focus();
      }
    });

    this.inputEl?.addEventListener('keydown', (e: KeyboardEvent) => {
      if (disabled) return;

      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const val = this.inputEl?.value || '';
        this.addTag(val);
      } else if (e.key === 'Backspace' && !this.inputEl?.value && this._tags.length > 0) {
        e.preventDefault();
        this.removeTag(this._tags.length - 1);
      }
    });

    this.inputEl?.addEventListener('blur', () => {
      const val = this.inputEl?.value || '';
      if (val) {
        this.addTag(val);
      }
    });

    this.updateTagsUI();

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && this._tags.length === 0) {
      this.setAttribute('error', 'وارد کردن حداقل یک برچسب الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this._tags = [];
    this.removeAttribute('value');
    if (this.inputEl) {
      this.inputEl.value = '';
    }
    this.removeAttribute('error');
    this.updateTagsUI();
  }

  private updateErrorState(errorMessage: string) {
    if (!this.containerEl || !this.errorEl) return;

    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
      this.containerEl.classList.remove('border-[#27272A]', 'focus-within:border-indigo-500/50');
      this.containerEl.classList.add('border-rose-500/80', 'focus-within:border-rose-500');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
      this.containerEl.classList.remove('border-rose-500/80', 'focus-within:border-rose-500');
      this.containerEl.classList.add('border-[#27272A]', 'focus-within:border-indigo-500/50');
    }
  }
}
