import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-divider-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-divider</h1>
        <p class="text-slate-600 dark:text-slate-400">خط جداکننده افقی و عمودی با کنترل فاصله</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-divider&gt;</code> برای تفکیک بخش‌های محتوایی و
        آیتم‌های منو به‌صورت افقی یا عمودی طراحی شده است.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش تعاملی</h2>
          <button type="button" (click)="vertical.set(!vertical())" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            جهت: {{ vertical() ? 'عمودی (vertical)' : 'افقی (horizontal)' }}
          </button>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-4 flex items-center justify-center min-h-24" [class.flex-col]="!vertical()">
          <span class="text-xs text-slate-700 dark:text-slate-300">بخش اول</span>
          <zen-divider [attr.vertical]="vertical() ? '' : null" spacing="1rem" class="h-6"></zen-divider>
          <span class="text-xs text-slate-700 dark:text-slate-300">بخش دوم</span>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="کامپوننت فاقد وابستگی سنگین به DOM مرورگر بوده و در بازگشت به کلاینت سریعا سبک‌دهی می‌شود."
        a11yNote="برای جداکننده‌های معنادار، قرار دادن role='separator' و aria-orientation توصیه می‌شود."
        edgeNote="در حالت عمودی، کانتینر والد باید display: flex و ارتفاع مشخص داشته باشد تا خط عمودی دیده شود."
      />
    </div>
  `,
})
export class ZenDividerDoc {
  readonly vertical = signal(false);

  readonly htmlExample = `<div>بخش اول</div>
<zen-divider spacing="2rem"></zen-divider>
<div>بخش دوم</div>

<div style="display: flex; height: 24px;">
  <span>عنوان</span>
  <zen-divider vertical spacing="1rem"></zen-divider>
  <span>توضیح</span>
</div>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'vertical', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'در صورت وجود، خط جداکننده به‌صورت عمودی نمایش داده می‌شود.' },
    { name: 'spacing', kind: 'Attribute', type: 'CSS length', defaultValue: "'1rem'", description: 'فاصله حاشیه (margin) بالا/پایین یا چپ/راست اطراف جداکننده.' },
  ];
}
