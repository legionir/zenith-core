import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-html-theme',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">پیکربندی تم اولیه در HTML</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت لایه‌ها، تم، و جهت راست‌چین در سند ریشه HTML</p>
      </div>
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          برای راه‌اندازی صحیح زنیث، المان ریشه
          <code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs" dir="ltr">&lt;html&gt;</code>
          باید صفت
          <code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs" dir="ltr">dir="rtl"</code>
          و حالت تم فعال (<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs" dir="ltr">data-theme="dark"</code> یا روشن) را دریافت کند.
        </p>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="configSnippet" language="typescript"></zen-code-block>
        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="تنظیم dir='rtl' و تم پیش‌فرض در index.html مانع از پرش ظاهری (FOUC) پیش از لود جاوااسکریپت در SSR می‌شود."
          edgeNote="تغییر کلاس dark و صفت data-theme به صورت هم‌زمان باعث همگام‌سازی کلاس‌های Tailwind و توکن‌های CSS زنیث می‌گردد."
        />
      </div>
    </div>
  `
})
export class HtmlTheme {
  readonly htmlSnippet = `<!doctype html>
<html lang="fa" dir="rtl" class="dark" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>`;

  readonly configSnippet = `import { Zen } from '@zenith/index';

Zen.config({ theme: 'dark', rtl: true, locale: 'fa' });`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'dir="rtl" | "ltr"', kind: 'Attribute', type: "'rtl' | 'ltr'", defaultValue: "'rtl'", description: 'تعیین جهت جریان متن و لایوت در ریشه سند' },
    { name: 'data-theme', kind: 'Attribute', type: "'light' | 'dark'", defaultValue: "'dark'", description: 'فعال‌سازی مجموعه توکن‌های روشن یا تاریک در CSS' },
    { name: 'Zen.config({ theme, rtl })', kind: 'Method', type: 'void', defaultValue: '-', description: 'تغییر پویای تم و جهت در زمان اجرا' }
  ];
}
export default HtmlTheme;
