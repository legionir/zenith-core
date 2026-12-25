import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-rules-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-rules</h1>
        <p class="text-slate-600 dark:text-slate-400">اعتبارسنجی اعلانی و لحظه‌ای روی فیلدهای فرم</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-rules</code> قوانین اعتبارسنجی را به صورت رشته‌ای روی فیلدها اعمال کرده و در صورت خطا کلاس <code dir="ltr">zen-invalid</code> را اضافه می‌کند.
        </p>

        <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200 mt-6 mb-3">مثال کاربردی</h3>
        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="قوانین اعتبارسنجی DOM در مرورگر اجرا می‌شوند؛ اعتبارسنجی نهایی سمت سرور همچنان الزامی است."
          a11yNote="در کنار کلاس zen-invalid می‌توانید aria-invalid را برای اطلاع‌رسانی به صفحه‌خوان‌ها تنظیم کنید."
        />
      </div>
    </div>
  `
})
export class ZenRulesDoc {
  readonly htmlSnippet = `<label for="email-rule">ایمیل کاری</label>
<input id="email-rule" type="email" zen-rules="required | email | min:5" />`;

  readonly tsSnippet = `import { ZenRules } from '@zenith/index';

const dispose = ZenRules.apply(document.body);
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-rules', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'لیست قوانین جداشده با | مانند required، email، min:n و max:n' },
    { name: 'ZenRules.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال شنونده‌های اعتبارسنجی روی ورودی‌های زیرمجموعه root' }
  ];
}
export default ZenRulesDoc;
