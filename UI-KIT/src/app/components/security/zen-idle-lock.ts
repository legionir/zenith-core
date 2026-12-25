import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-idle-lock-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-idle-lock</h1>
        <p class="text-slate-600 dark:text-slate-400">قفل خودکار نشست پس از عدم فعالیت کاربر</p>
      </div>

      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          چنانچه کاربر برای مدت زمان تعیین‌شده در <code dir="ltr">data-zen-timeout</code> هیچ تعاملی (موس، کیبورد، لمس یا اسکرول) نداشته باشد، دایرکتیو <code class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">zen-idle-lock</code> تابع قفل‌کننده را اجرا می‌کند.
        </p>

        <zen-code-block [code]="htmlSnippet" language="html"></zen-code-block>
        <zen-code-block [code]="tsSnippet" language="typescript"></zen-code-block>

        <zen-doc-api-table [rows]="apiRows" />
        <zen-doc-notes
          ssrNote="تایمر و شنونده‌های تعامل کاربر فقط در محیط مرورگر ثبت می‌شوند و در SSR تایمر فعالی ایجاد نمی‌گردد."
          edgeNote="حتماً تابع cleanup بازگشتی را هنگام خروج کاربر یا پاکسازی کامپوننت صدا بزنید تا تایمر و شنونده‌های window آزاد شوند."
        />
      </div>
    </div>
  `
})
export class ZenIdleLockDoc {
  readonly htmlSnippet = `<div zen-idle-lock="lockApp" data-zen-timeout="60000"></div>`;

  readonly tsSnippet = `import { ZenIdleLock } from '@zenith/index';

const dispose = ZenIdleLock.apply(document.body, {
  lockApp: () => console.log('برنامه قفل شد')
});
// dispose();`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-idle-lock', kind: 'Attribute', type: 'string', defaultValue: '-', description: 'نام متد موجود در کانتکست برای اجرا پس از بیکاری کاربر' },
    { name: 'data-zen-timeout', kind: 'Attribute', type: 'number (ms)', defaultValue: '60000', description: 'مدت زمان عدم فعالیت به میلی‌ثانیه پیش از قفل شدن' },
    { name: 'ZenIdleLock.apply(root, ctx)', kind: 'Method', type: '() => void', defaultValue: '-', description: 'فعال‌سازی پایش تعامل کاربر و بازگرداندن تابع لغو تایمر و شنونده‌ها' }
  ];
}
export default ZenIdleLockDoc;
