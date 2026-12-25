import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';

/**
 * Pure XSS-safe Markdown-to-HTML subset renderer (headings, bold, italic,
 * inline code, code blocks, links, lists, blockquotes).
 */
export function renderSafeMarkdown(markdown: string): string {
  const formatInline = (raw: string): string => {
    let s = escapeHtml(raw);
    s = s.replace(/`([^`]+)`/g, '<code style="font-family:monospace;padding:1px 5px;border-radius:4px;background:rgba(99,102,241,0.12);">$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text: string, href: string) => {
      const safe = escapeHtml(sanitizeUrl(href.replace(/&amp;/g, '&'), '#'));
      return `<a href="${safe}" rel="noopener noreferrer" style="color:var(--zen-primary-500,#6366f1);text-decoration:underline;">${text}</a>`;
    });
    return s;
  };

  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        inCode = false;
        out.push(
          `<pre dir="ltr" style="text-align:left;overflow-x:auto;padding:10px 12px;border-radius:8px;background:#0f172a;color:#e2e8f0;font-size:12px;"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
        );
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (!line.trim()) {
      closeList();
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      closeList();
      const level = heading[1].length;
      const size = level === 1 ? '1.35em' : level === 2 ? '1.15em' : '1em';
      out.push(`<h${level} style="font-size:${size};font-weight:700;margin:8px 0 4px;">${formatInline(heading[2])}</h${level}>`);
      continue;
    }

    const listItem = /^[-*]\s+(.*)$/.exec(line);
    if (listItem) {
      if (!inList) {
        out.push('<ul style="margin:6px 0;padding-inline-start:20px;list-style:disc;">');
        inList = true;
      }
      out.push(`<li style="margin:2px 0;">${formatInline(listItem[1])}</li>`);
      continue;
    }

    closeList();

    if (line.startsWith('> ')) {
      out.push(
        `<blockquote style="margin:6px 0;padding-inline-start:12px;border-inline-start:3px solid #6366f1;opacity:0.85;">${formatInline(line.slice(2))}</blockquote>`
      );
      continue;
    }

    out.push(`<p style="margin:4px 0;line-height:1.7;">${formatInline(line)}</p>`);
  }

  if (inCode) {
    out.push(
      `<pre dir="ltr" style="text-align:left;overflow-x:auto;padding:10px 12px;border-radius:8px;background:#0f172a;color:#e2e8f0;font-size:12px;"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
    );
  }
  closeList();

  return out.join('\n');
}

/**
 * <zen-markdown-editor> - Toolbar + split/tabbed Markdown editor with XSS-safe live preview.
 */
export class ZenMarkdownEditor extends ZenBaseElement {
  static observedAttributes = ['value', 'placeholder'];

  private textarea: HTMLTextAreaElement | null = null;
  private preview: HTMLDivElement | null = null;
  private mode: 'split' | 'write' | 'preview' = 'split';
  private bodyGrid: HTMLDivElement | null = null;

  get value(): string {
    return this.textarea?.value ?? this.getAttribute('value') ?? '';
  }

  set value(val: string) {
    this.setAttribute('value', val);
    if (this.textarea) {
      this.textarea.value = val;
      this.updatePreview();
    }
  }

  connectedCallback(): void {
    if (typeof document === 'undefined') return;
    if (!this.textarea) this.render();
    this.updatePreview();
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null): void {
    if (!this.textarea) return;
    if (name === 'value' && next !== null && this.textarea.value !== next) {
      this.textarea.value = next;
      this.updatePreview();
    }
    if (name === 'placeholder') {
      this.textarea.placeholder = next ?? '';
    }
  }

  private wrapSelection(prefix: string, suffix = prefix): void {
    if (!this.textarea) return;
    const start = this.textarea.selectionStart ?? 0;
    const end = this.textarea.selectionEnd ?? 0;
    const val = this.textarea.value;
    const selected = val.slice(start, end) || 'متن';
    this.textarea.value = val.slice(0, start) + prefix + selected + suffix + val.slice(end);
    this.textarea.focus();
    this.textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    this.updatePreview();
    this.emitChange();
  }

  private render(): void {
    this.style.display = 'block';

    const shell = document.createElement('div');
    shell.style.cssText = [
      'border:1px solid var(--zen-border, #cbd5e1)',
      'border-radius:12px',
      'overflow:hidden',
      'background:var(--zen-surface, #ffffff)',
      'color:var(--zen-text, #0f172a)',
    ].join(';');

    const toolbar = document.createElement('div');
    toolbar.style.cssText = [
      'display:flex',
      'flex-wrap:wrap',
      'align-items:center',
      'justify-content:space-between',
      'gap:6px',
      'padding:8px 10px',
      'border-bottom:1px solid var(--zen-border, #cbd5e1)',
    ].join(';');

    const formatGroup = document.createElement('div');
    formatGroup.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;';

    const actions: { label: string; title: string; run: () => void }[] = [
      { label: 'B', title: 'ضخیم', run: () => this.wrapSelection('**') },
      { label: 'I', title: 'مورب', run: () => this.wrapSelection('*') },
      { label: 'H2', title: 'تیتر', run: () => this.wrapSelection('## ', '') },
      { label: '</>', title: 'کد', run: () => this.wrapSelection('`') },
      { label: '•', title: 'لیست', run: () => this.wrapSelection('- ', '') },
      { label: '❝', title: 'نقل‌قول', run: () => this.wrapSelection('> ', '') },
    ];

    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = act.label;
      btn.title = act.title;
      btn.setAttribute('aria-label', act.title);
      btn.style.cssText =
        'min-width:32px;height:32px;padding:0 8px;border:1px solid var(--zen-border, #cbd5e1);border-radius:6px;background:transparent;color:inherit;font-size:12px;font-weight:600;cursor:pointer;';
      btn.addEventListener('click', act.run);
      formatGroup.appendChild(btn);
    }

    const modeGroup = document.createElement('div');
    modeGroup.style.cssText = 'display:flex;gap:4px;';
    const modeButtons: HTMLButtonElement[] = [];
    const modes: { id: 'write' | 'split' | 'preview'; label: string }[] = [
      { id: 'write', label: 'ویرایش' },
      { id: 'split', label: 'دوستونه' },
      { id: 'preview', label: 'پیش‌نمایش' },
    ];
    for (const m of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = m.label;
      btn.dataset['mode'] = m.id;
      btn.style.cssText =
        'height:30px;padding:0 10px;border:none;border-radius:6px;cursor:pointer;font-size:12px;color:inherit;background:transparent;';
      btn.addEventListener('click', () => {
        this.mode = m.id;
        this.syncMode(modeButtons);
      });
      modeButtons.push(btn);
      modeGroup.appendChild(btn);
    }

    toolbar.append(formatGroup, modeGroup);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;min-height:180px;';

    const ta = document.createElement('textarea');
    ta.placeholder = this.getAttribute('placeholder') || 'متن Markdown را وارد کنید...';
    ta.value = this.getAttribute('value') || '';
    ta.setAttribute('aria-label', 'ویرایشگر مارک‌داون');
    ta.style.cssText = [
      'width:100%',
      'min-height:180px',
      'padding:12px',
      'border:none',
      'border-inline-end:1px solid var(--zen-border, #cbd5e1)',
      'background:transparent',
      'color:inherit',
      'font-size:13px',
      'line-height:1.7',
      'resize:vertical',
      'outline:none',
      'box-sizing:border-box',
    ].join(';');

    const prev = document.createElement('div');
    prev.style.cssText = 'padding:12px;font-size:13px;overflow-x:auto;';

    ta.addEventListener('input', () => {
      this.updatePreview();
      this.emitChange();
    });

    grid.append(ta, prev);
    shell.append(toolbar, grid);
    this.replaceChildren(shell);

    this.textarea = ta;
    this.preview = prev;
    this.bodyGrid = grid;
    this.syncMode(modeButtons);
  }

  private syncMode(buttons: HTMLButtonElement[]): void {
    if (!this.textarea || !this.preview || !this.bodyGrid) return;
    buttons.forEach((b) => {
      const active = b.dataset['mode'] === this.mode;
      b.style.background = active ? 'rgba(99,102,241,0.16)' : 'transparent';
      b.style.fontWeight = active ? '600' : '400';
    });
    if (this.mode === 'write') {
      this.bodyGrid.style.gridTemplateColumns = '1fr';
      this.textarea.style.display = 'block';
      this.preview.style.display = 'none';
    } else if (this.mode === 'preview') {
      this.bodyGrid.style.gridTemplateColumns = '1fr';
      this.textarea.style.display = 'none';
      this.preview.style.display = 'block';
    } else {
      this.bodyGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';
      this.textarea.style.display = 'block';
      this.preview.style.display = 'block';
    }
  }

  private updatePreview(): void {
    if (!this.preview || !this.textarea) return;
    this.preview.innerHTML = renderSafeMarkdown(this.textarea.value);
  }

  private emitChange(): void {
    if (!this.textarea) return;
    this.dispatchEvent(new CustomEvent('zen-change', { detail: { value: this.textarea.value }, bubbles: true }));
  }
}
