import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-tree-shaking',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">نصب انتخابی (Tree-Shaking)</h1>
        <p class="text-slate-600 dark:text-slate-400">وارد کردن اختصاصی ماژول‌ها برای کاهش حجم باندل نهایی</p>
      </div>
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          به جای وارد کردن تمامی ابزارهای زنیث، می‌توانید تنها ماژول‌ها و کامپوننت‌های مورد نیاز خود را ایمپورت کنید تا باندلر کدهای استفاده‌نشده را حذف کند.
        </p>
        <zen-code-block [code]="treeShakeSnippet" language="typescript"></zen-code-block>
        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="ایمپورت انتخابی کامپوننت‌ها حجم باندل سرور و کلاینت را به حداقل می‌رساند و زمان بوت SSR را کاهش می‌دهد."
          edgeNote="در ساختار ES Modules، فقط فایل‌هایی که در برنامه ارجاع داده شوند در خروجی نهایی esbuild/Vite باقی می‌مانند."
        />
      </div>
    </div>
  `
})
export class TreeShaking {
  readonly treeShakeSnippet = `import { ZenButton, zenRipple, atom } from '@zenith/index';

if (typeof customElements !== 'undefined' && !customElements.get('zen-button')) {
  customElements.define('zen-button', ZenButton);
}

const counterAtom = atom(0);
console.log(zenRipple, counterAtom.get());`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '@zenith/index', kind: 'API', type: 'Tree-shakable ESM', defaultValue: '-', description: 'صادرات بدون سایدافکت برای حذف خودکار ماژول‌های استفاده‌نشده' },
    { name: 'ZenButton / zenRipple / atom', kind: 'API', type: 'Named Exports', defaultValue: '-', description: 'ایمپورت مستقیم کامپوننت، دایرکتیو یا اتم وضعیت به صورت مجزا' }
  ];
}
export default TreeShaking;
