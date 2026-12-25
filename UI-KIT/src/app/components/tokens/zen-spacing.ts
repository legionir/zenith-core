import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-spacing',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-spacing-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">فاصله‌گذاری (Spacing Tokens)</h1>
        <p class="text-slate-600 dark:text-slate-400">توکن‌های مقیاس‌گذاری فضاهای داخلی و خارجی اجزای برنامه منطبق بر استاندارد ۴ پیکسلی</p>
      </div>

      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">space_bar</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">معماری فاصله ۴ پیکسلی (Base 4px Grid)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            تمام فواصل لایوت کیت زنیت بر مبنای مضرب ۴ طراحی شده‌اند تا هماهنگی ریتم بصری کاملاً متوازن باشد.
          </p>
        </div>
      </div>

      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4 font-sans">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">مقیاس فاصله‌گذاری Zenith</h3>

        <div class="space-y-3">
          @for (sp of spaces; track sp.name) {
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-900 border border-slate-800/80 p-3 rounded-xl">
              <div class="w-full sm:w-48 shrink-0">
                <span class="block text-xs font-bold text-slate-200 font-mono" dir="ltr">{{ sp.name }}</span>
                <span class="text-[10px] text-slate-400">{{ sp.px }}px / {{ sp.rem }}rem</span>
              </div>
              <div class="flex-1 w-full bg-slate-950/90 border border-slate-800/60 p-2 rounded-lg flex items-center">
                <div class="h-4 bg-indigo-500 rounded-md transition-all" [style.width]="sp.rem + 'rem'"></div>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 font-sans">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
          <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
          تنظیمات توکن در فایل استایل پایه
        </h3>
        <zen-code-block [code]="snippet" language="css"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="توکن‌های فاصله‌گذاری در فایل پایه CSS بدون وابستگی به زمان اجرا بارگذاری می‌شوند."
        edgeNote="برای مقیاس‌پذیری صحیح با تنظیمات فونت کاربر، همه توکن‌های فاصله بر اساس واحد rem تعریف شده‌اند."
      />
    </div>
  `
})
export class ZenSpacingDoc {
  readonly spaces = [
    { name: '--zen-space-1', px: 4, rem: 0.25 },
    { name: '--zen-space-2', px: 8, rem: 0.5 },
    { name: '--zen-space-3', px: 12, rem: 0.75 },
    { name: '--zen-space-4', px: 16, rem: 1 },
    { name: '--zen-space-5', px: 20, rem: 1.25 },
    { name: '--zen-space-6', px: 24, rem: 1.5 },
    { name: '--zen-space-8', px: 32, rem: 2 },
    { name: '--zen-space-10', px: 40, rem: 2.5 },
    { name: '--zen-space-12', px: 48, rem: 3 },
    { name: '--zen-space-16', px: 64, rem: 4 }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = this.spaces.map((sp) => ({
    name: sp.name,
    kind: 'CSS Token',
    type: 'length (rem)',
    defaultValue: `${sp.rem}rem (${sp.px}px)`,
    description: `واحد فاصله‌گذاری استاندارد معادل ${sp.px} پیکسل`
  }));

  readonly snippet = `:root {
  --zen-space-1:  0.25rem;  /*  4px */
  --zen-space-2:  0.5rem;   /*  8px */
  --zen-space-3:  0.75rem;  /* 12px */
  --zen-space-4:  1rem;     /* 16px */
  --zen-space-5:  1.25rem;  /* 20px */
  --zen-space-6:  1.5rem;   /* 24px */
  --zen-space-8:  2rem;     /* 32px */
  --zen-space-10: 2.5rem;   /* 40px */
  --zen-space-12: 3rem;     /* 48px */
  --zen-space-16: 4rem;     /* 64px */
}`;
}
export default ZenSpacingDoc;
