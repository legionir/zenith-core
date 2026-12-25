import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-secure-field-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-secure-field</h1>
        <p class="text-slate-600 dark:text-slate-400">ایمن‌سازی فیلدهای ورودی حساس در فرم‌ها</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          این دایرکتیو ذخیره‌شدن تاریخچه خودکار مرورگر (<code dir="ltr">autocomplete</code>) و عملیات کپی و برش را روی فیلدهای حساس غیرفعال می‌کند.
        </p>

        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="تنظیم صفات امنیتی ورودی و شنونده‌های رویداد روی فیلدها در مرورگر اجرا می‌شود."
          a11yNote="برای فیلدهای رمز عبور همچنان برچسب واضح (<label for>) و راهنمای خطا قرار دهید."
        />
      </div>
    </div>
  `
})
export class ZenSecureFieldDoc {
  readonly htmlSnippet = `<label for="secure-pass">رمز عبور</label>
<input id="secure-pass" type="password" zen-secure-field />`;

  readonly tsSnippet = `import { ZenSecureField } from '@zenith/index';

const dispose = ZenSecureField.apply(document.body);
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-secure-field', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'غیرفعال‌سازی autocomplete و جلوگیری از کپی/برش در فیلدهای حساس' },
    { name: 'ZenSecureField.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال تنظیمات امنیتی روی ورودی‌های [zen-secure-field]' }
  ];
}
export default ZenSecureFieldDoc;
