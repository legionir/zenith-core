import { ZenBaseElement, escapeHtml } from './base-element';

const ALLOWED_RICH_TAGS = new Set([
  'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'p', 'br', 'div', 'span', 'blockquote', 'code', 'pre'
]);

function sanitizeRichHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (typeof DOMParser === 'undefined') {
    return escapeHtml(rawHtml);
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');
  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        const tag = el.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object' || tag === 'embed') {
          el.remove();
          continue;
        }
        if (!ALLOWED_RICH_TAGS.has(tag)) {
          const text = document.createTextNode(el.textContent || '');
          el.replaceWith(text);
          continue;
        }
        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (name === 'style') {
            const safeAlign = el.style.textAlign;
            el.removeAttribute('style');
            if (safeAlign && ['left', 'right', 'center', 'justify'].includes(safeAlign)) {
              el.style.textAlign = safeAlign;
            }
          } else {
            el.removeAttribute(attr.name);
          }
        }
        walk(el);
      }
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}
export class ZenRichTextEditor extends ZenBaseElement {
  private editorEl: HTMLDivElement | null = null;
  private containerEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;
  
  private shadowValue = '';

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'label', 'placeholder'];
  }

  connectedCallback() {
    this.render();
    this.setupToolbarEvents();
  }

  get value(): string {
    return this.shadowValue;
  }

  set value(val: string) {
    this.shadowValue = sanitizeRichHtml(val || '');
    this.setAttribute('value', this.shadowValue);
    if (this.editorEl && this.editorEl.innerHTML !== this.shadowValue) {
      this.editorEl.innerHTML = this.shadowValue;
    }
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      const sanitized = sanitizeRichHtml(newValue || '');
      if (sanitized !== this.shadowValue) {
        this.shadowValue = sanitized;
        if (this.editorEl && this.editorEl.innerHTML !== this.shadowValue) {
          this.editorEl.innerHTML = this.shadowValue;
        }
      }
    }
    if (name === 'disabled') {
      if (this.editorEl) {
        if (newValue !== null) {
          this.editorEl.setAttribute('contenteditable', 'false');
          this.editorEl.classList.add('opacity-40', 'cursor-not-allowed');
        } else {
          this.editorEl.setAttribute('contenteditable', 'true');
          this.editorEl.classList.remove('opacity-40', 'cursor-not-allowed');
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'placeholder' || name === 'label') {
      this.render();
      this.setupToolbarEvents();
    }
  }

  private setupToolbarEvents() {
    const toolbar = this.querySelector('.zen-rte-toolbar');
    if (!toolbar) return;

    toolbar.querySelectorAll('[data-command]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.hasAttribute('disabled')) return;

        const cmd = btn.getAttribute('data-command') || '';
        const arg = btn.getAttribute('data-arg') || '';

        // Execute browser rich editing command on the active selection
        document.execCommand(cmd, false, arg);
        
        // Return focus to editor
        this.editorEl?.focus();
        this.handleEditorChange();
      });
    });

    if (this.editorEl) {
      this.editorEl.addEventListener('input', () => this.handleEditorChange());
      this.editorEl.addEventListener('blur', () => this.handleEditorChange());
    }
  }

  private handleEditorChange() {
    if (!this.editorEl) return;
    const currentHTML = this.editorEl.innerHTML;
    // Normalize empty editor values
    const cleanHTML = currentHTML === '<br>' || currentHTML === '<div><br></div>' ? '' : sanitizeRichHtml(currentHTML);
    
    this.shadowValue = cleanHTML;
    this.setAttribute('value', this.shadowValue);

    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true,
      composed: true,
      detail: { value: this.shadowValue }
    }));
  }

  private render() {
    const label = this.getAttribute('label') || 'ویرایشگر متن پیشرفته (WYSIWYG)';
    const placeholder = this.getAttribute('placeholder') || 'شرح تفصیلی یا متن با قالب‌بندی آزاد را در این کادر درج کنید...';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-1.5 w-full text-right font-sans" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}

        <div class="zen-rte-container border border-[#27272A] bg-[#09090B] rounded-lg overflow-hidden flex flex-col w-full">
          
          <!-- Formatting Toolbar -->
          <div class="zen-rte-toolbar flex flex-wrap items-center gap-1 p-1.5 border-b border-[#1e1e20] bg-[#101012] select-none text-slate-300">
            <button type="button" data-command="bold" title="ضخیم کردن متن (Ctrl+B)" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_bold</span>
            </button>
            <button type="button" data-command="italic" title="مایل کردن متن (Ctrl+I)" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_italic</span>
            </button>
            <button type="button" data-command="underline" title="خط زیرین متن (Ctrl+U)" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_underlined</span>
            </button>

            <span class="w-[1px] h-5 bg-[#27272A] mx-1"></span>

            <button type="button" data-command="insertUnorderedList" title="لیست نقطه‌ای" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_list_bulleted</span>
            </button>
            <button type="button" data-command="insertOrderedList" title="لیست شمارشی" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_list_numbered</span>
            </button>

            <span class="w-[1px] h-5 bg-[#27272A] mx-1"></span>

            <button type="button" data-command="justifyLeft" title="تراز چپ" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_align_left</span>
            </button>
            <button type="button" data-command="justifyCenter" title="تراز وسط" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_align_center</span>
            </button>
            <button type="button" data-command="justifyRight" title="تراز راست" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-slate-400 hover:text-slate-200 cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_align_right</span>
            </button>

            <span class="w-[1px] h-5 bg-[#27272A] mx-1"></span>

            <button type="button" data-command="removeFormat" title="حذف قالب‌بندی" class="w-8 h-8 rounded border border-[#1e1e20] hover:bg-[#27272a]/50 text-[#f43f5e] cursor-pointer flex items-center justify-center transition-colors">
              <span class="material-icons text-base">format_clear</span>
            </button>
          </div>

          <!-- Sandbox Editing Space -->
          <div 
            class="zen-rte-editor flex-1 p-4 text-slate-200 min-h-[160px] max-h-[350px] overflow-y-auto outline-none text-xs leading-relaxed transition-all focus:bg-[#070709] cursor-text"
            contenteditable="${!disabled}"
            data-placeholder="${escapeHtml(placeholder)}"
          ></div>
        </div>

        <div class="zen-rte-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    // Inject styles for ContentEditable component placeholder support which isn't standard in HTML tags
    const styleId = 'zen-rte-custom-placeholder-styles';
    if (!document.getElementById(styleId)) {
      const styles = document.createElement('style');
      styles.id = styleId;
      styles.innerHTML = `
        .zen-rte-editor:empty:before {
          content: attr(data-placeholder);
          color: #4b5563; /* slate-600 */
          pointer-events: none;
          display: block; /* For empty element */
        }
        /* Style list elements properly in dark editor */
        .zen-rte-editor ul {
          list-style-type: disc !important;
          padding-right: 1.25rem !important;
          margin: 0.5rem 0 !important;
        }
        .zen-rte-editor ol {
          list-style-type: decimal !important;
          padding-right: 1.25rem !important;
          margin: 0.5rem 0 !important;
        }
      `;
      document.head.appendChild(styles);
    }

    this.containerEl = this.querySelector('.zen-rte-container');
    this.editorEl = this.querySelector('.zen-rte-editor');
    this.errorEl = this.querySelector('.zen-rte-error-msg');
    if (this.editorEl && this.shadowValue) {
      this.editorEl.innerHTML = sanitizeRichHtml(this.shadowValue);
    }

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.shadowValue) {
      this.setAttribute('error', 'وارد کردن محتوای تفصیلی الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.shadowValue = '';
    this.removeAttribute('value');
    this.removeAttribute('error');
    if (this.editorEl) {
      this.editorEl.innerHTML = '';
    }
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
