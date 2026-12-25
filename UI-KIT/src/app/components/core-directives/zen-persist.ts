import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-persist-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-persist</h1>
        <p class="text-slate-600 dark:text-slate-400">ذخیره‌سازی و بازیابی خودکار مقادیر فرم در مرورگر (localStorage)</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          با افزودن دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-persist</code>، مقادیر فیلدهای ورودی به صورت خودکار در <code dir="ltr">localStorage</code> ذخیره شده و پس از بارگذاری مجدد صفحه بازیابی می‌شوند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">مثال کاربردی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="دسترسی به localStorage در سرور وجود ندارد؛ متد ZenPersist.apply تنها پس از اتصال در مرورگر اجرا می‌شود."
          edgeNote="اطلاعات حساس (مانند رمز عبور یا توکن) را هرگز با zen-persist در localStorage ذخیره نکنید."
        />
      </div>
    </div>
  `
})
export class ZenPersistDoc {
  readonly htmlSnippet = `<label for="draft-email">ایمیل پیش‌نویس</label>
<input id="draft-email" type="email" zen-persist="draft-email" placeholder="ایمیل شما" />`;

  readonly tsSnippet = `import { ZenPersist } from '@zenith/index';

const dispose = ZenPersist.apply(document.body);
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-persist', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'کلید یکتای ذخیره‌سازی مقدار فیلد در localStorage مرورگر' },
    { name: 'ZenPersist.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'بازیابی مقادیر ذخیره‌شده و اتصال شنونده ذخیره خودکار روی فرم' }
  ];
}
export default ZenPersistDoc;
