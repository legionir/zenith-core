import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-lazy-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-lazy</h1>
        <p class="text-slate-600 dark:text-slate-400">مدیریت Lazy Loading منابع تصویری و المان‌ها برای بهینه‌سازی کارایی</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          با دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-lazy</code>، تصاویر و آی‌فریم‌ها تنها هنگام ورود به محدوده دید کاربر (Viewport) از طریق <code dir="ltr">IntersectionObserver</code> بارگذاری می‌شوند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">مثال کاربردی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="در اجرای SSR مقدار صفت zen-lazy به عنوان متن باقی می‌ماند و مشاهده‌گر تقاطع تنها در مرورگر متصل می‌شود."
          edgeNote="در صورت نبود IntersectionObserver در محیط‌های قدیمی، منبع تصویر بلافاصله به عنوان fallback تنظیم می‌شود."
        />
      </div>
    </div>
  `
})
export class ZenLazyDoc {
  readonly htmlSnippet = `<img zen-lazy="/assets/hero.webp" alt="تصویر نمونه" />`;

  readonly tsSnippet = `import { ZenLazy } from '@zenith/index';

const dispose = ZenLazy.apply(document.body);
// هنگام خروج از صفحه:
dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-lazy', kind: 'Attribute', type: 'string (URL)', defaultValue: '-', description: 'نشانی منبع تصویر یا فریم که هنگام ورود به Viewport روی src قرار می‌گیرد' },
    { name: 'ZenLazy.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'فعال‌سازی ناظر بارگذاری تنبل زیرمجموعه root و بازگرداندن تابع cleanup' }
  ];
}
export default ZenLazyDoc;
