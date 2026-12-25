import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-initial-setup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">راه‌اندازی اولیه</h1>
        <p class="text-slate-600 dark:text-slate-400">انجام تنظیمات پایه‌ای برای شروع کار با زنیث</p>
      </div>
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          پس از نصب، توکن‌های رنگ و استایل پایه را در فایل استایل سراسری پروژه اضافه کرده و کامپوننت‌های زنیث را در نقطه شروع برنامه ثبت کنید.
        </p>
        <zen-code-block [code]="cssSnippet" language="css"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>
        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="فراخوانی registerZenithElements به طور ایمن وجود customElements را بررسی می‌کند تا در SSR خطایی رخ ندهد."
          edgeNote="اطمینان حاصل کنید که فایل ui-tokens.css پیش از کامپوننت‌های سفارشی لود شده باشد."
        />
      </div>
    </div>
  `
})
export class InitialSetup {
  readonly cssSnippet = `/* src/styles.css */
@import "../zenith/ui-tokens.css";
@import url('https://fonts.googleapis.com/icon?family=Material+Icons');`;

  readonly tsSnippet = `import { Zen, registerZenithElements } from '@zenith/index';

Zen.config({ theme: 'dark', rtl: true, locale: 'fa' });
registerZenithElements();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ui-tokens.css', kind: 'CSS Token', type: 'stylesheet', defaultValue: '-', description: 'تعریف متغیرهای پایه رنگ، تایپوگرافی، فاصله و سایه‌ها' },
    { name: 'Zen.config(config)', kind: 'Method', type: 'void', defaultValue: '-', description: 'تنظیم اولیه لوکال، جهت صفحه و تم پیش‌فرض' },
    { name: 'registerZenithElements()', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت یکپارچه تمام وب‌کامپوننت‌های زنیث' }
  ];
}
export default InitialSetup;
