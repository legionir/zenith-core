import { ZenBaseElement } from './base-element';
export class ZenJsonViewer extends ZenBaseElement {
  private _data: unknown = null;
  private _isInitialized = false;

  static get observedAttributes() {
    return ['depth', 'copy-button', 'theme'];
  }

  get data(): unknown {
    return this._data;
  }

  set data(value: unknown) {
    this._data = value;
    this.render();
  }

  connectedCallback() {
    this._isInitialized = true;
    this.render();
    this.setupListeners();
  }

  attributeChangedCallback() {
    if (this._isInitialized) {
      this.render();
      this.setupListeners();
    }
  }

  private setupListeners() {
    // Click delegation for collapsible nodes
    this.addEventListener('click', (e) => {
      const header = (e.target as HTMLElement).closest('.zen-json-header');
      if (!header) return;

      const node = header.closest('.zen-json-node');
      if (!node) return;

      const children = node.querySelector('.zen-json-children');
      const arrow = node.querySelector('.zen-json-arrow');
      const summary = node.querySelector('.zen-json-summary');

      if (children) {
        const isHidden = children.classList.contains('hidden');
        if (isHidden) {
          children.classList.remove('hidden');
          arrow?.classList.add('rotate-90');
          summary?.classList.add('hidden');
        } else {
          children.classList.add('hidden');
          arrow?.classList.remove('rotate-90');
          summary?.classList.remove('hidden');
        }
      }
    });

    // Copy Button click handler
    const copyBtn = this.querySelector('.zen-json-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.copyToClipboard();
      });
    }
  }

  private copyToClipboard() {
    if (!this._data) return;

    try {
      const jsonStr = JSON.stringify(this._data, null, 2);
      navigator.clipboard.writeText(jsonStr).then(() => {
        const copyText = this.querySelector('.zen-json-copy-text');
        const copyIcon = this.querySelector('.zen-json-copy-icon');
        if (copyText && copyIcon) {
          const originalText = copyText.innerHTML;
          copyText.innerHTML = 'کپی شد!';
          copyIcon.innerHTML = 'done';
          
          setTimeout(() => {
            copyText.innerHTML = originalText;
            copyIcon.innerHTML = 'content_copy';
          }, 2000);
        }
      });
    } catch (err) {
      console.error('Failed to copy JSON:', err);
    }
  }

  private render() {
    this.style.display = 'block';

    const hasCopyButton = this.hasAttribute('copy-button');
    const depthAttr = this.getAttribute('depth');
    const depth = depthAttr ? parseInt(depthAttr, 10) : 2;

    let toolbarHtml = '';
    if (hasCopyButton) {
      toolbarHtml = `
        <div class="px-4 py-3 bg-[#18181B] border-b border-[#27272A] flex items-center justify-between" dir="rtl">
          <div class="flex items-center gap-1.5">
            <span class="material-icons text-indigo-400 text-[18px]">data_object</span>
            <span class="text-xs font-bold text-slate-205">نمایشگر اطلاعات (JSON Viewer)</span>
          </div>
          <button class="zen-json-copy-btn flex items-center gap-1 px-2 py-1 text-[10px] font-sans font-medium rounded border border-[#27272A]/80 hover:bg-[#202024] text-slate-350 hover:text-slate-100 transition-colors cursor-pointer outline-none select-none">
            <span class="material-icons text-[12px] zen-json-copy-icon">content_copy</span>
            <span class="zen-json-copy-text">کپی اطلاعات</span>
          </button>
        </div>
      `;
    }

    let bodyHtml = '';
    if (this._data !== null && typeof this._data !== 'undefined') {
      bodyHtml = `
        <div class="p-5 font-mono text-xs overflow-x-auto text-left leading-relaxed text-slate-300" style="font-family: inherit;">
          ${this.renderJsonNode(this._data, 0, depth)}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="p-6 text-center text-xs text-slate-500 font-sans italic" dir="rtl">
          هیچ داده‌ای برای نمایش یافت نشد (داده خالی است).
        </div>
      `;
    }

    this.innerHTML = `
      <div class="bg-[#09090B] border border-[#27272A] rounded-xl overflow-hidden shadow-inner font-mono text-left" dir="ltr" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;">
        ${toolbarHtml}
        ${bodyHtml}
      </div>
    `;
  }

  private renderJsonNode(val: unknown, currentDepth: number, maxDepth: number, key?: string): string {
    const isKeyPresent = typeof key !== 'undefined';
    const keyHtml = isKeyPresent ? `<span class="text-indigo-450 font-semibold select-none">${key}: </span>` : '';

    if (val === null) {
      return `<div class="py-0.5">${keyHtml}<span class="text-rose-400 font-bold">null</span></div>`;
    }
    if (typeof val === 'undefined') {
      return `<div class="py-0.5">${keyHtml}<span class="text-zinc-500 italic">undefined</span></div>`;
    }
    if (typeof val === 'boolean') {
      return `<div class="py-0.5">${keyHtml}<span class="text-amber-400 font-bold">${val}</span></div>`;
    }
    if (typeof val === 'number') {
      return `<div class="py-0.5">${keyHtml}<span class="text-cyan-400">${val}</span></div>`;
    }
    if (typeof val === 'string') {
      return `<div class="py-0.5 break-all">${keyHtml}<span class="text-emerald-450">"${this.escapeHtml(val)}"</span></div>`;
    }

    if (Array.isArray(val)) {
      const isEmpty = val.length === 0;
      const isInitiallyExpanded = currentDepth < maxDepth;

      if (isEmpty) {
        return `<div class="py-0.5">${keyHtml}<span class="text-slate-500">[]</span> <span class="text-zinc-600 text-[10px] select-none">(0 items)</span></div>`;
      }

      return `
        <div class="py-0.5 zen-json-node">
          <div class="flex items-center gap-1 cursor-pointer select-none py-0.5 text-slate-350 hover:text-slate-150 zen-json-header">
            <span class="material-icons text-[14px] transition-transform duration-200 text-slate-500 zen-json-arrow ${isInitiallyExpanded ? 'rotate-90' : ''}">chevron_right</span>
            ${keyHtml}
            <span class="text-slate-550">[</span>
            <span class="text-zinc-500 text-[10px] zen-json-summary ${isInitiallyExpanded ? 'hidden' : ''}"> ... Array(${val.length}) ... </span>
            <span class="text-slate-550">]</span>
          </div>
          <div class="zen-json-children ml-4 border-l border-[#27272A]/80 pl-3.5 py-0.5 space-y-0.5 ${isInitiallyExpanded ? '' : 'hidden'}">
            ${val.map((item, idx) => this.renderJsonNode(item, currentDepth + 1, maxDepth, idx.toString())).join('')}
          </div>
        </div>
      `;
    }

    if (typeof val === 'object') {
      const keys = Object.keys(val);
      const isEmpty = keys.length === 0;
      const isInitiallyExpanded = currentDepth < maxDepth;

      if (isEmpty) {
        return `<div class="py-0.5">${keyHtml}<span class="text-slate-500">{}</span> <span class="text-zinc-650 text-[10px] select-none">(empty)</span></div>`;
      }

      return `
        <div class="py-0.5 zen-json-node">
          <div class="flex items-center gap-1 cursor-pointer select-none py-0.5 text-slate-350 hover:text-slate-150 zen-json-header">
            <span class="material-icons text-[14px] transition-transform duration-200 text-slate-500 zen-json-arrow ${isInitiallyExpanded ? 'rotate-90' : ''}">chevron_right</span>
            ${keyHtml}
            <span class="text-slate-550">{</span>
            <span class="text-zinc-500 text-[10px] zen-json-summary ${isInitiallyExpanded ? 'hidden' : ''}"> ... Object(${keys.length}) ... </span>
            <span class="text-slate-550">}</span>
          </div>
          <div class="zen-json-children ml-4 border-l border-[#27272A]/80 pl-3.5 py-0.5 space-y-0.5 ${isInitiallyExpanded ? '' : 'hidden'}">
            ${keys.map(k => this.renderJsonNode((val as Record<string, unknown>)[k], currentDepth + 1, maxDepth, k)).join('')}
          </div>
        </div>
      `;
    }

    return `<div class="py-0.5">${keyHtml}<span class="text-slate-400">${val}</span></div>`;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
