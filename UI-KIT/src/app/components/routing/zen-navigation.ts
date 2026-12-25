import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-navigation-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ناوبری برنامه‌ای (Programmatic Navigation)</h1>
        <p class="text-slate-600 dark:text-slate-400">جابجایی بین مسیرها از طریق کد و کنترل جریان کاربر</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          علاوه بر لینک‌های دارای <code dir="ltr">zen-link</code>، می‌توانید کاربر را از طریق متد <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zenRouter.navigate()</code> به مسیرهای ثبت‌شده هدایت کنید.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="navSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="فراخوانی navigate در محیط بدون window بدون خطا نادیده گرفته می‌شود تا در SSR تداخلی پیش نیاید."
          edgeNote="تغییر مسیر همگام با History API مرورگر (pushState / popstate) کار می‌کند."
        />
      </div>
    </div>
  `
})
export class ZenNavigationDoc {
  readonly navSnippet = `import { zenRouter } from '@zenith/index';

async function onLoginSuccess() {
  await zenRouter.navigate('/dashboard');
}`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zenRouter.navigate(path)', kind: 'Method', type: 'Promise<boolean>', defaultValue: '-', description: 'انتقال برنامه‌ای به مسیر هدف همراه با اجرای گاردها و ثبت در تاریخچه' },
    { name: 'zenRouter.back()', kind: 'Method', type: 'void', defaultValue: '-', description: 'بازگشت به مسیر قبلی در تاریخچه مرورگر' },
    { name: 'zen-link', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'فعال‌سازی ناوبری SPA روی تگ‌های <a> بدون بارگذاری مجدد صفحه' }
  ];
}
export default ZenNavigationDoc;
