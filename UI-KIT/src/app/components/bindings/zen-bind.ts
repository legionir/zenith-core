import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-bind-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenBind — بایندینگ اعلانی</h1>
        <p class="text-slate-600 dark:text-slate-400">اتصال مستقیم مقادیر State به المان‌های DOM بدون نیاز به کدهای اضافی</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          سیستم <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">ZenBind</code> به صورت خودکار المان‌های دارای صفت <code class="font-mono" dir="ltr">zen-bind</code> را شناسایی کرده و با تغییر مقدار اتم‌ها، متن یا مقدار ورودی آن‌ها را به‌روزرسانی می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">نمونه کد عملیاتی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <div class="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-800 dark:text-indigo-300 mt-6">
          <strong class="font-medium text-indigo-900 dark:text-indigo-200">ایمنی XSS:</strong> مقادیر متنی از طریق <code dir="ltr">textContent</code> روی DOM اعمال می‌شوند تا تزریق HTML ناخواسته رخ ندهد.
        </div>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="فراخوانی ZenBind.apply در سمت سرور تنها پس از رندر مرورگر (onMount / afterNextRender) اجرا شود."
          edgeNote="تابع cleanup بازگشتی از ZenBind.apply را در زمان حذف کامپوننت صدا بزنید تا اشتراک اتم‌ها آزاد شود."
        />
      </div>
    </div>
  `
})
export class ZenBindDoc {
  readonly htmlSnippet = `<h1>کاربر: <span zen-bind="userName"></span></h1>`;

  readonly tsSnippet = `import { atom, ZenBind } from '@zenith/index';

const userName = atom('علی');
const dispose = ZenBind.apply(document.body, { userName });

userName.set('زهرا');
// در زمان پاکسازی:
dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenBind.apply(root, bindings)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال المان‌های [zen-bind] زیرمجموعه root به اتم‌های وضعیت و بازگرداندن تابع cleanup' },
    { name: 'zen-bind', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام کلید اتم متناظر در آبجکت bindings' }
  ];
}
export default ZenBindDoc;
