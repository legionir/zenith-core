import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-copy-protect-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-copy-protect</h1>
        <p class="text-slate-600 dark:text-slate-400">محافظت از متن در برابر کپی، برش و انتخاب ناخواسته</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          با اعمال دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-copy-protect</code> روی المان‌ها، از رویدادهای <code dir="ltr">copy</code>، <code dir="ltr">cut</code> و کلیک‌راست در بخش‌های حساس جلوگیری می‌شود.
        </p>

        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="اتصال شنونده‌های کپی و منوی زمینه در سمت مرورگر اجرا می‌شود و در SSR رندر متن عادی مختل نمی‌گردد."
          edgeNote="این ابزار یک لایه بازدارنده سطح رابط کاربری است و جایگزین کنترل دسترسی یا رمزنگاری سمت سرور نیست."
        />
      </div>
    </div>
  `
})
export class ZenCopyProtectDoc {
  readonly htmlSnippet = `<div zen-copy-protect>محتوای محافظت‌شده</div>`;

  readonly tsSnippet = `import { ZenCopyProtect } from '@zenith/index';

const dispose = ZenCopyProtect.apply(document.body);
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-copy-protect', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'غیرفعال‌سازی انتخاب متن، کپی و کلیک‌راست روی محدوده مشخص‌شده' },
    { name: 'ZenCopyProtect.apply(root)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'اتصال شنونده‌های محافظت کپی با بازگرداندن تابع cleanup' }
  ];
}
export default ZenCopyProtectDoc;
