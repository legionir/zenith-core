import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-stack-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-stack</h1>
        <p class="text-slate-600 dark:text-slate-400">چیدمان عمودی یا افقی فرزندان با کنترل فاصله و ترازبندی</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-stack&gt;</code> چیدمان انعطاف‌پذیر
        (<code class="font-mono" dir="ltr">column</code> یا <code class="font-mono" dir="ltr">row</code>) را با صفات ساده فراهم می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش جهت چیدمان</h2>
          <button type="button" (click)="direction.set(direction() === 'column' ? 'row' : 'column')" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            direction: {{ direction() }}
          </button>
        </div>
        <zen-stack [attr.direction]="direction()" gap="0.75rem" align="stretch" class="flex">
          <div class="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-xs text-slate-700 dark:text-slate-300">آیتم اول</div>
          <div class="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-xs text-slate-700 dark:text-slate-300">آیتم دوم</div>
          <div class="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] text-xs text-slate-700 dark:text-slate-300">آیتم سوم</div>
        </zen-stack>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="خواص Flexbox بدون نیاز به محاسبه اندازه پنجره اعمال می‌شوند و در رندر سمت سرور ثبات دارند."
        a11yNote="از تغییر جهت بصری row-reverse برای معکوس‌سازی ترتیب منطقی فرم‌ها خودداری کنید."
        edgeNote="برای جلوگیری از بیرون‌زدگی افقی در موبایل (375px)، برای ردیف‌های شلوغ کلاس flex-wrap اضافه کنید."
      />
    </div>
  `,
})
export class ZenStackDoc {
  readonly direction = signal<'column' | 'row'>('row');

  readonly htmlExample = `<zen-stack direction="column" gap="1.5rem" align="center" justify="space-between">
  <div>آیتم ۱</div>
  <div>آیتم ۲</div>
</zen-stack>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'direction', kind: 'Attribute', type: "'column' | 'row' | 'column-reverse' | 'row-reverse'", defaultValue: "'column'", description: 'جهت چیدمان فرزندان.' },
    { name: 'gap', kind: 'Attribute', type: 'CSS length', defaultValue: "'1rem'", description: 'فاصله یکنواخت بین آیتم‌های درون استک.' },
    { name: 'align', kind: 'Attribute', type: 'CSS align-items', defaultValue: "'stretch'", description: 'ترازبندی فرزندان در محور عمود بر محور اصلی.' },
    { name: 'justify', kind: 'Attribute', type: 'CSS justify-content', defaultValue: "'flex-start'", description: 'نحوه توزیع فضا در محور اصلی.' },
  ];
}
