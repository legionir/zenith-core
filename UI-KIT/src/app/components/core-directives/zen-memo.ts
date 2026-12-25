import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-memo-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-memo</h1>
        <p class="text-slate-600 dark:text-slate-400">بهینه‌سازی درخت رندر و ایزوله‌سازی بخش‌های ایستا از پردازش مجدد</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          با قرار دادن صفت <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-memo</code> روی شاخه‌های ثابت DOM، از بررسی و بایندینگ تکراری آن‌ها در چرخه‌های به‌روزرسانی جلوگیری می‌شود.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">مثال کاربردی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="فریز کردن شاخه‌های ایستا با SSR تداخلی ندارد و المان‌ها مستقیماً از HTML سرور حفظ می‌شوند."
          edgeNote="برای بخش‌هایی که به تغییر اتم‌ها نیاز دارند از zen-memo استفاده نکنید."
        />
      </div>
    </div>
  `
})
export class ZenMemoDoc {
  readonly htmlSnippet = `<section zen-memo>
  <h2>عنوان ثابت</h2>
  <p>محتوای ایستا بدون تغییر واکنشی.</p>
</section>`;

  readonly tsSnippet = `import { ZenMemo } from '@zenith/index';

ZenMemo.apply(document.body);`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-memo', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'نشانه‌گذاری زیردرخت DOM به عنوان ایستا برای پرش از به‌روزرسانی‌های مکرر' },
    { name: 'ZenMemo.apply(root)', kind: 'Method', type: 'void', defaultValue: '-', description: 'اعمال نشانه‌گذاری روی المان‌های دارای zen-memo در زیرمجموعه root' }
  ];
}
export default ZenMemoDoc;
