import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-long-press-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-long-press</h1>
        <p class="text-slate-600 dark:text-slate-400">تشخیص نگه داشتن طولانی کلیک یا لمس با پاک‌سازی کامل</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-long-press</code> با پایش رویدادهای ماوس و تاچ،
        در صورت نگه داشتن بیش از مدت <code class="font-mono" dir="ltr">data-zen-delay</code> متد هدف را صدا می‌زند و تابع cleanup برمی‌گرداند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش وضعیت</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" (click)="triggerCount.set(triggerCount() + 1)" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">
            شبیه‌سازی فراخوانی Long Press
          </button>
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300" dir="ltr">triggered: {{ triggerCount() }}</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="شنونده‌های لمس و ماوس تنها در مرورگر متصل می‌شوند و با فراخوانی تابع بازگشتی () => void قابل پاک‌سازی هستند."
        a11yNote="از آنجا که long press روی کیبورد معادل مستقیمی ندارد، برای کاربران کیبورد کلید میانبر یا دکمه صریح نیز قرار دهید."
        edgeNote="با رها شدن ماوس یا خروج نشانگر (mouseleave/touchend) تایمر فورا clearTimeout می‌شود."
      />
    </div>
  `,
})
export class ZenLongPressDoc {
  readonly triggerCount = signal(0);

  readonly htmlExample = `<div zen-long-press="showMenu" data-zen-delay="800">
  برای باز شدن منو نگه دارید
</div>

<script type="module">
  import { ZenLongPress } from 'zenith/directives/zen-long-press';
  const cleanup = ZenLongPress.apply(document.body, {
    showMenu: () => console.log('Long press detected!'),
  });
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-long-press', kind: 'Attribute', type: 'string (method key)', defaultValue: "''", description: 'نام متد داخل context که پس از پایان تاخیر با رویداد اصلی فراخوانی می‌شود.' },
    { name: 'data-zen-delay', kind: 'Attribute', type: 'string (ms)', defaultValue: "'500'", description: 'مدت زمان نگه داشتن مورد نیاز بر حسب میلی‌ثانیه.' },
    { name: 'ZenLongPress.apply(root, context)', kind: 'Method', type: '(root: HTMLElement, context: Record<string, unknown>) => () => void', defaultValue: '-', description: 'اتصال دایرکتیو و بازگرداندن تابع cleanup برای حذف شنونده‌ها و تایمرها.' },
  ];
}
