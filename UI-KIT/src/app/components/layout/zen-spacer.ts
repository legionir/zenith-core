import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-spacer-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-spacer</h1>
        <p class="text-slate-600 dark:text-slate-400">ایجاد فضای منعطف (Flex Grow) بین المان‌های داخل ردیف یا ستون</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-spacer&gt;</code> تمام فضای باقی‌مانده داخل کانتینر فلکس را
        اشغال می‌کند تا المان‌های دو طرف به لبه‌ها هدایت شوند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش توزیع فضا</h2>
          <button type="button" (click)="enabled.set(!enabled())" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            {{ enabled() ? 'حذف Spacer' : 'فعال‌سازی Spacer' }}
          </button>
        </div>
        <div class="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-4 text-xs">
          <span class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white">لوگو</span>
          @if (enabled()) {
            <zen-spacer></zen-spacer>
          }
          <span class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#27272A] text-slate-700 dark:text-slate-200">منوی حساب</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="المان فاقد محتوای متنی یا شنونده رویداد است و مستقیما با CSS flex: 1 1 auto رندر می‌شود."
        a11yNote="به‌عنوان المان چیدمان خالص، برای صفحه‌خوان‌ها مزاحمتی ایجاد نمی‌کند."
        edgeNote="تنها درون کانتینرهایی با display: flex یا zen-stack تاثیر دارد."
      />
    </div>
  `,
})
export class ZenSpacerDoc {
  readonly enabled = signal(true);

  readonly htmlExample = `<div style="display: flex; align-items: center;">
  <span>لوگو</span>
  <zen-spacer></zen-spacer>
  <span>ورود به حساب</span>
</div>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'flex', kind: 'CSS Token', type: 'flex: 1 1 0%', defaultValue: 'automatic', description: 'گسترش خودکار برای پر کردن فضای خالی موجود در محور اصلی کانتینر Flex.' },
  ];
}
