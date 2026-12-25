import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-npm-install',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">نصب از npm</h1>
        <p class="text-slate-600 dark:text-slate-400">راهنمای نصب بسته زنیث از طریق مدیریت بسته‌های Node</p>
      </div>
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          نصب زنیث بسیار ساده است. برای شروع، بسته اصلی زنیث را از طریق npm یا pnpm نصب کرده و سپس در پروژه وارد کنید.
        </p>
        <zen-code-block [code]="installSnippet" language="shell"></zen-code-block>
        <zen-code-block [code]="importSnippet" language="typescript"></zen-code-block>
        <div class="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-800 dark:text-indigo-300">
          <strong class="font-medium text-indigo-900 dark:text-indigo-200">توجه:</strong> زنیث به صورت بومی با Angular و Web Components سازگار است و نیازی به ابزارهای جانبی سنگین ندارد.
        </div>
        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="ماژول اصلی زنیث در محیط Node SSR قابل ایمپورت است و توابع ثبت DOM در زمان اجرای سرور به صورت ایمن رد می‌شوند."
          edgeNote="پیشنهاد می‌شود نسخه‌های Node.js 20+ و TypeScript 5+ استفاده شود."
        />
      </div>
    </div>
  `
})
export class NpmInstall {
  readonly installSnippet = `# نصب با npm
npm install @zenith-ui/core

# نصب با pnpm
pnpm add @zenith-ui/core`;

  readonly importSnippet = `import { Zen, registerZenithElements } from '@zenith/index';

registerZenithElements();
Zen.config({ theme: 'dark', rtl: true });`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '@zenith/index', kind: 'API', type: 'ESM Barrel', defaultValue: '-', description: 'نقطه ورود یکپارچه تمام کامپوننت‌ها، دایرکتیوها و سرویس‌ها' },
    { name: 'registerZenithElements()', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت خودکار تمامی Custom Elements در مرورگر' }
  ];
}
export default NpmInstall;
