import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-angular-setup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">راه‌اندازی در Angular</h1>
        <p class="text-slate-600 dark:text-slate-400">نحوه پیوند و ثبت کامپوننت‌های زنیث در فریم‌ورک Angular</p>
      </div>
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          از آنجا که کامپوننت‌های زنیث بر پایه استاندارد Web Components ساخته شده‌اند، افزودن
          <code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-xs" dir="ltr">CUSTOM_ELEMENTS_SCHEMA</code>
          در کامپوننت‌های میزبان به Angular اجازه می‌دهد تگ‌های سفارشی
          <code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-xs" dir="ltr">&lt;zen-*&gt;</code>
          را بدون خطای کامپایل بپذیرد.
        </p>
        <zen-code-block [code]="setupSnippet" language="typescript"></zen-code-block>
        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="فراخوانی registerZenithElements را با محافظ محیط مرورگر یا در app.config.ts انجام دهید تا رندر سمت سرور با خطا مواجه نشود."
          edgeNote="برای بایندینگ ویژگی‌های غیررشته‌ای (آرایه‌ها و آبجکت‌ها) در Angular از [prop] و برای رویدادهای سفارشی از (event) استفاده کنید."
        />
      </div>
    </div>
  `
})
export class AngularSetup {
  readonly setupSnippet = `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { registerZenithElements } from '@zenith/index';

registerZenithElements();

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: '<zen-button variant="primary">ذخیره</zen-button>'
})
export class AppComponent {}`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'CUSTOM_ELEMENTS_SCHEMA', kind: 'API', type: 'SchemaMetadata', defaultValue: '-', description: 'اجازه استفاده از تگ‌های Custom Element در قالب Angular' },
    { name: 'registerZenithElements()', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت کامل تگ‌های زنیث در customElements.define مرورگر' },
    { name: 'Zen.config(options)', kind: 'Method', type: 'void', defaultValue: '-', description: 'پیکربندی تم، جهت RTL و تنظیمات سراسری کیت' }
  ];
}
export default AngularSetup;
