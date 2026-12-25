import { ZenBaseElement, escapeHtml } from './base-element';
export class ZenCodeEditor extends ZenBaseElement {
  private textareaEl: HTMLTextAreaElement | null = null;
  private lineNumbersEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;
  private containerEl: HTMLDivElement | null = null;

  private codeValue = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'label', 'language', 'height', 'placeholder'];
  }

  connectedCallback() {
    this.render();
  }

  get value(): string {
    return this.codeValue;
  }

  set value(val: string) {
    this.codeValue = val || '';
    this.setAttribute('value', this.codeValue);
    if (this.textareaEl) {
      this.textareaEl.value = this.codeValue;
    }
    this.updateLineNumbers();
  }

  get language(): string {
    return this.getAttribute('language') || 'javascript';
  }

  set language(val: string) {
    this.setAttribute('language', val);
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.codeValue) {
        this.codeValue = newValue || '';
        if (this.textareaEl) {
          this.textareaEl.value = this.codeValue;
        }
        this.updateLineNumbers();
      }
    }
    if (name === 'disabled') {
      if (this.textareaEl) {
        if (newValue !== null) {
          this.textareaEl.setAttribute('disabled', 'true');
        } else {
          this.textareaEl.removeAttribute('disabled');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'language' || name === 'height' || name === 'placeholder' || name === 'label') {
      this.render();
    }
  }

  private updateLineNumbers() {
    if (!this.lineNumbersEl || !this.textareaEl) return;
    const lines = this.textareaEl.value.split('\n');
    const lineCount = Math.max(1, lines.length);
    
    let numbersHTML = '';
    for (let i = 1; i <= lineCount; i++) {
      numbersHTML += `<div class="leading-relaxed h-[21px] text-[#3e4451]">${i}</div>`;
    }
    this.lineNumbersEl.innerHTML = numbersHTML;
  }

  private handleTabKey(e: KeyboardEvent) {
    if (e.key === 'Tab' && this.textareaEl) {
      e.preventDefault();
      const start = this.textareaEl.selectionStart;
      const end = this.textareaEl.selectionEnd;

      // Insert 2 spaces for tab
      const val = this.textareaEl.value;
      this.textareaEl.value = val.substring(0, start) + '  ' + val.substring(end);
      
      // Put caret at right position
      this.textareaEl.selectionStart = this.textareaEl.selectionEnd = start + 2;
      this.codeValue = this.textareaEl.value;
      this.setAttribute('value', this.codeValue);
      this.updateLineNumbers();

      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: this.codeValue }
      }));
    }
  }

  private handleScroll() {
    if (this.textareaEl && this.lineNumbersEl) {
      this.lineNumbersEl.scrollTop = this.textareaEl.scrollTop;
    }
  }

  private handleInput() {
    if (this.textareaEl) {
      this.codeValue = this.textareaEl.value;
      this.setAttribute('value', this.codeValue);
      this.updateLineNumbers();

      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: this.codeValue }
      }));
    }
  }

  private render() {
    const label = this.getAttribute('label') || 'ویرایشگر کد (Code Editor)';
    const placeholder = this.getAttribute('placeholder') || 'کد منبع خود را در این بخش بنویسید...';
    const height = this.getAttribute('height') || '200px';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';
    const lang = this.language;

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right font-sans" dir="rtl">
        ${label ? `
          <div class="flex items-center justify-between select-none mb-0.5">
            <label class="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <span>${escapeHtml(label)}</span>
              ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
            </label>
            <span class="px-2 py-0.5 bg-[#1e1e24] text-indigo-400 rounded text-[10px] uppercase tracking-wider font-bold border border-indigo-500/10">${escapeHtml(lang)}</span>
          </div>
        ` : ''}

        <div class="zen-editor-container border border-[#27272A] bg-[#09090B] rounded-lg overflow-hidden flex flex-col w-full relative">
          <!-- Editor Title bar mimicking VS Code -->
          <div class="flex items-center justify-between px-3 py-1.5 border-b border-[#1e1e20] bg-[#101012] select-none">
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></span>
            </div>
            <span class="text-[10px] text-slate-500 font-mono">zen-editor.ts</span>
          </div>

          <div class="flex items-stretch font-mono text-sm leading-relaxed relative" style="height: ${escapeHtml(height)};" dir="ltr">
            <!-- Line Numbers Drawer -->
            <div class="zen-line-numbers select-none text-right px-3 py-3 bg-[#0d0d10] border-r border-[#1a1a20] text-slate-700 overflow-hidden flex flex-col text-xs leading-none">
              <div class="leading-relaxed h-[21px] text-[#3e4451]">1</div>
            </div>

            <!-- Editor Core Area -->
            <textarea 
              class="zen-editor-textarea flex-1 p-3 bg-[#09090B]/40 text-slate-200 placeholder:text-slate-700 outline-none resize-none border-none font-mono text-xs leading-[21px] whitespace-pre overflow-auto scrollbar-thin scrollbar-thumb-[#27272A]"
              placeholder="${escapeHtml(placeholder)}"
              ${disabled ? 'disabled' : ''}
            ></textarea>
          </div>
        </div>

        <div class="zen-editor-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.containerEl = this.querySelector('.zen-editor-container');
    this.textareaEl = this.querySelector('.zen-editor-textarea');
    this.lineNumbersEl = this.querySelector('.zen-line-numbers');
    this.errorEl = this.querySelector('.zen-editor-error-msg');
    if (this.textareaEl) {
      this.textareaEl.value = this.codeValue;
    }

    this.textareaEl?.addEventListener('keydown', (e) => this.handleTabKey(e));
    this.textareaEl?.addEventListener('scroll', () => this.handleScroll());
    this.textareaEl?.addEventListener('input', () => this.handleInput());

    this.updateLineNumbers();

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.codeValue) {
      this.setAttribute('error', 'وارد کردن کد منبع معتبر الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.codeValue = '';
    this.removeAttribute('value');
    this.removeAttribute('error');
    if (this.textareaEl) {
      this.textareaEl.value = '';
    }
    this.updateLineNumbers();
  }

  private updateErrorState(errorMessage: string) {
    if (!this.containerEl || !this.errorEl) return;

    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
      this.containerEl.classList.remove('border-[#27272A]');
      this.containerEl.classList.add('border-rose-500/80');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
      this.containerEl.classList.remove('border-rose-500/80');
      this.containerEl.classList.add('border-[#27272A]');
    }
  }
}
