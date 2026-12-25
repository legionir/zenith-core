import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ZenDocApiRow {
  readonly name: string;
  readonly kind: 'Attribute' | 'Property' | 'Event' | 'Method' | 'Slot' | 'CSS Token' | 'API';
  readonly type: string;
  readonly defaultValue: string;
  readonly description: string;
}

@Component({
  selector: 'zen-doc-api-table',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="my-8 space-y-3" dir="rtl" aria-label="مرجع API">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">{{ title() }}</h2>
        <span class="text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">{{ rows().length }} entries</span>
      </div>
      <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] shadow-xs">
        <table class="w-full text-right text-sm border-collapse">
          <thead class="bg-slate-50 dark:bg-[#18181B] text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-[#27272A]">
            <tr>
              <th scope="col" class="p-3 font-semibold whitespace-nowrap">نام / شناسه</th>
              <th scope="col" class="p-3 font-semibold whitespace-nowrap">نوع عضو</th>
              <th scope="col" class="p-3 font-semibold whitespace-nowrap">نوع داده</th>
              <th scope="col" class="p-3 font-semibold whitespace-nowrap">پیش‌فرض</th>
              <th scope="col" class="p-3 font-semibold min-w-[220px]">توضیحات</th>
            </tr>
          </thead>
          <tbody class="text-slate-700 dark:text-slate-300 divide-y divide-slate-200 dark:divide-[#27272A]">
            @for (row of rows(); track row.name + ':' + row.kind) {
              <tr class="hover:bg-slate-50/70 dark:hover:bg-[#18181B]/60 transition-colors">
                <td class="p-3 font-mono text-xs text-rose-600 dark:text-rose-400 font-semibold whitespace-nowrap" dir="ltr">{{ row.name }}</td>
                <td class="p-3 whitespace-nowrap">
                  <span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/20" dir="ltr">
                    {{ row.kind }}
                  </span>
                </td>
                <td class="p-3 font-mono text-xs text-emerald-700 dark:text-emerald-400" dir="ltr">{{ row.type }}</td>
                <td class="p-3 font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap" dir="ltr">{{ row.defaultValue }}</td>
                <td class="p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{{ row.description }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class ZenDocApiTable {
  readonly title = input('مرجع کامل API (Attributes, Events & Methods)');
  readonly rows = input.required<readonly ZenDocApiRow[]>();
}

@Component({
  selector: 'zen-doc-notes',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="my-8 rounded-2xl border border-slate-200 dark:border-[#27272A] bg-slate-50/80 dark:bg-[#121214] p-5 space-y-4" dir="rtl" aria-label="نکات فنی، دسترسی‌پذیری و SSR">
      <div class="flex items-center gap-2 border-b border-slate-200 dark:border-[#27272A] pb-3">
        <span class="material-icons text-indigo-600 dark:text-indigo-400 text-[20px]">verified_user</span>
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">{{ heading() }}</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
        <div class="p-3.5 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#27272A] space-y-1">
          <div class="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <span class="material-icons text-emerald-600 dark:text-emerald-400 text-[16px]">dns</span>
            <span>سازگاری SSR و محیط سرور</span>
          </div>
          <p class="text-slate-600 dark:text-slate-400">{{ ssrNote() }}</p>
        </div>

        <div class="p-3.5 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#27272A] space-y-1">
          <div class="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <span class="material-icons text-sky-600 dark:text-sky-400 text-[16px]">accessibility_new</span>
            <span>دسترسی‌پذیری (A11y) و کیبورد</span>
          </div>
          <p class="text-slate-600 dark:text-slate-400">{{ a11yNote() }}</p>
        </div>

        <div class="p-3.5 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#27272A] space-y-1">
          <div class="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <span class="material-icons text-amber-600 dark:text-amber-400 text-[16px]">warning_amber</span>
            <span>حالت‌های مرزی (Edge Cases) و موبایل</span>
          </div>
          <p class="text-slate-600 dark:text-slate-400">{{ edgeNote() }}</p>
        </div>

        <div class="p-3.5 rounded-xl bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#27272A] space-y-1">
          <div class="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <span class="material-icons text-purple-600 dark:text-purple-400 text-[16px]">devices</span>
            <span>پشتیبانی مرورگرها</span>
          </div>
          <p class="text-slate-600 dark:text-slate-400">{{ browserSupport() }}</p>
        </div>
      </div>
    </section>
  `,
})
export class ZenDocNotes {
  readonly heading = input('نکات مهندسی، SSR، دسترسی‌پذیری و پشتیبانی مرورگر');
  readonly ssrNote = input('ایمن برای اجرای SSR و Prerender در Angular؛ دستکاری DOM تنها در سمت مرورگر و پس از اتصال المان انجام می‌شود.');
  readonly a11yNote = input('پشتیبانی کامل از ناوبری کیبورد، برچسب‌های ARIA و جهت‌دهی استاندارد RTL برای فارسی در کنار ایزوله‌سازی LTR برای داده‌های فنی.');
  readonly edgeNote = input('تمام ورودی‌ها در برابر مقادیر خالی، تغییر اندازه موبایل (375px) و نشت حافظه هنگام حذف از DOM محافظت شده‌اند.');
  readonly browserSupport = input('Chrome 90+, Edge 90+, Firefox 90+, Safari 15+, iOS Safari & Android WebView (مبتنی بر Custom Elements v1).');
}
