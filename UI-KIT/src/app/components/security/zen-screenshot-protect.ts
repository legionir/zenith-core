import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-screenshot-protect-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-screenshot-protect</h1>
        <p class="text-slate-600 dark:text-slate-400">محافظت نمایشی در برابر خروج فوکوس و چاپ صفحه</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          این دایرکتیو هنگام خروج فوکوس از صفحه یا اجرای دستور چاپ، محتوای حساس را به صورت خودکار تار یا مخفی می‌سازد.
        </p>

        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="رویدادهای blur و visibilitychange تنها در مرورگر متصل می‌شوند."
          edgeNote="تارشدگی محتوا مانع بازداری در سطح UI است و امکان جلوگیری مطلق از عکسبرداری سخت‌افزاری یا سیستم‌عامل را ندارد."
        />
      </div>
    </div>
  `
})
export class ZenScreenshotProtectDoc {
  readonly htmlSnippet = `<div zen-screenshot-protect>اطلاعات محرمانه حساب</div>`;

  readonly tsSnippet = `import { ZenScreenshotProtect } from '@zenith/index';

const dispose = ZenScreenshotProtect.apply(document.body);
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-screenshot-protect', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'اعمال افکت محوشدگی هنگام از دست رفتن فوکوس و چاپ' },
    { name: 'ZenScreenshotProtect.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال شنونده‌های فوکوس و بازگرداندن تابع cleanup' }
  ];
}
export default ZenScreenshotProtectDoc;
