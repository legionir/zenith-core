import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as Prism from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';

@Component({
  selector: 'zen-code-block',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="hidden" #sourceCode>
      <ng-content></ng-content>
    </div>
    <div
      dir="ltr"
      class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-900 dark:bg-[#121214] mb-6 overflow-hidden flex flex-col w-full relative max-w-full min-w-0 text-left shadow-sm"
    >
      <!-- Toolbar -->
      <div
        class="flex items-center justify-between px-4 py-2 border-b border-slate-800 dark:border-[#27272A] bg-slate-950/90 dark:bg-[#18181B] rounded-t-xl"
      >
        <div class="flex items-center gap-2">
          <span class="text-xs font-mono text-slate-400 uppercase">{{ language }}</span>
        </div>
        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="toggleWrap()"
            class="text-slate-400 hover:text-slate-100 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded p-0.5 cursor-pointer"
            [attr.aria-label]="isWrapped() ? 'Disable line wrap' : 'Enable line wrap'"
            [title]="isWrapped() ? 'Disable line wrap' : 'Enable line wrap'"
          >
            <span class="material-icons text-[18px] leading-none block">{{ isWrapped() ? 'wrap_text' : 'segment' }}</span>
          </button>
          <button
            type="button"
            (click)="copyCode()"
            class="text-slate-400 hover:text-slate-100 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded p-0.5 flex items-center justify-center relative w-5 h-5 cursor-pointer"
            aria-label="Copy code"
            title="Copy code"
          >
            <span
              class="material-icons text-[18px] leading-none transition-opacity duration-200 absolute"
              [class.opacity-0]="isCopied()"
              [class.opacity-100]="!isCopied()"
              >content_copy</span
            >
            <span
              class="material-icons text-[18px] leading-none text-emerald-400 transition-opacity duration-200 absolute"
              [class.opacity-0]="!isCopied()"
              [class.opacity-100]="isCopied()"
              >check</span
            >
          </button>
        </div>
      </div>

      <!-- Code Area (strictly LTR & self-scrolling) -->
      <div class="overflow-x-auto w-full max-w-full min-w-0" dir="ltr">
        <pre
          dir="ltr"
          class="m-0 p-4 font-mono text-[13px] leading-relaxed text-left text-slate-100 max-w-full"
          [class.whitespace-pre-wrap]="isWrapped()"
          [class.break-words]="isWrapped()"
          [class.whitespace-pre]="!isWrapped()"
        ><code dir="ltr" [innerHTML]="highlightedCode()" [class]="'language-' + language"></code></pre>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        direction: ltr;
      }
    `,
  ],
})
export class ZenCodeBlock implements AfterViewInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  @Input() language = 'typescript';

  private _code?: string;
  @Input()
  set code(val: string | undefined) {
    this._code = val;
    if (val !== undefined) {
      this.rawCode = val.trim();
      this.highlight();
    }
  }
  get code(): string | undefined {
    return this._code;
  }

  highlightedCode = signal<string>('');
  isWrapped = signal<boolean>(false);
  isCopied = signal<boolean>(false);
  rawCode = '';

  ngAfterViewInit(): void {
    if (this._code !== undefined) {
      return;
    }
    const sourceEl = this.el.nativeElement.querySelector('.hidden');
    if (sourceEl) {
      let text = sourceEl.innerHTML;
      text = text
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/<br\s*\/?>/g, '\n')
        .replace(/&nbsp;/g, ' ');
      this.rawCode = text.trim();
      this.highlight();
    }
  }

  ngOnDestroy(): void {
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
      this.copyTimer = null;
    }
  }

  highlight(): void {
    try {
      const grammar = Prism.languages[this.language] || Prism.languages['markup'];
      if (!grammar) {
        this.highlightedCode.set(this.escapeHtml(this.rawCode));
        return;
      }
      const html = Prism.highlight(this.rawCode, grammar, this.language);
      this.highlightedCode.set(html);
    } catch {
      this.highlightedCode.set(this.escapeHtml(this.rawCode));
    }
  }

  toggleWrap(): void {
    this.isWrapped.update((w) => !w);
  }

  copyCode(): void {
    const onSuccess = () => {
      this.isCopied.set(true);
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => {
        this.isCopied.set(false);
        this.copyTimer = null;
      }, 2000);
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(this.rawCode).then(onSuccess).catch(() => {
        this.fallbackCopy(onSuccess);
      });
    } else {
      this.fallbackCopy(onSuccess);
    }
  }

  private fallbackCopy(onSuccess: () => void): void {
    if (typeof document === 'undefined') return;
    const area = document.createElement('textarea');
    area.value = this.rawCode;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch {
      // Clipboard blocked in sandboxed environment
    } finally {
      area.remove();
    }
  }

  escapeHtml(unsafe: string): string {
    return unsafe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
