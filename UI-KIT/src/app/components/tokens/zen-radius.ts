import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-radius',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-radius-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">شعاع گوشه (Border Radius Tokens)</h1>
        <p class="text-slate-600 dark:text-slate-400">توکن‌های کنترل خمش لبه‌ها و زوایای عناصر مختلف جهت بهبود هویت بصری مدرن</p>
      </div>

      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">rounded_corner</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">هارمونی و نسبت خمش (Corner Radius Symmetry)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            مقیاس <code class="bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-1 rounded text-[10px] font-mono" dir="ltr">--zen-radius-*</code> برای هماهنگی تمام دکمه‌ها، کارت‌ها و مودال‌ها طراحی شده است.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 font-sans">
        @for (rad of radiuses; track rad.name) {
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 flex flex-col items-center justify-between space-y-4">
            <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono text-left w-full" dir="ltr">{{ rad.name }}</h4>
            <div
              class="w-full h-32 bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs"
              [style.borderRadius]="'var(' + rad.name + ')'">
              <span>خمیدگی: {{ rad.desc }}</span>
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono w-full text-right">
              اندازه: {{ rad.val }}
            </div>
          </div>
        }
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
        ssrNote="متغیرهای شعاع گوشه کاملاً مبتنی بر CSS هستند و بدون وابستگی به DOM در SSR رندر می‌شوند."
        edgeNote="برای کانتینرهای تو در تو، شعاع گوشه فرزند را ۱ پله کوچک‌تر از والد انتخاب کنید تا انحنا تراز بماند."
      />
    </div>
  `
})
export class ZenRadiusDoc {
  readonly radiuses = [
    { name: '--zen-radius-sm', val: '0.25rem (4px)', desc: 'دکمه‌های فشرده', label: 'کوچک' },
    { name: '--zen-radius-md', val: '0.5rem (8px)', desc: 'کارت‌های فرزند و اینپوت', label: 'متوسط' },
    { name: '--zen-radius-lg', val: '0.75rem (12px)', desc: 'کارت‌های اصلی و مودال‌ها', label: 'بزرگ' },
    { name: '--zen-radius-xl', val: '1rem (16px)', desc: 'دیالوگ‌های اصلی ریشه', label: 'خیلی بزرگ' },
    { name: '--zen-radius-2xl', val: '1.5rem (24px)', desc: 'پنل کاربری پس‌زمینه', label: 'فوق‌العاده بزرگ' },
    { name: '--zen-radius-full', val: '9999px', desc: 'کلیدهای بیضی و دایره‌ها', label: 'کامل' }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '--zen-radius-sm', kind: 'CSS Token', type: 'length', defaultValue: '0.25rem (4px)', description: 'انحنای کوچک برای برچسب‌ها و کنترل‌های فشرده' },
    { name: '--zen-radius-md', kind: 'CSS Token', type: 'length', defaultValue: '0.5rem (8px)', description: 'انحنای استاندارد ورودی‌ها و دکمه‌ها' },
    { name: '--zen-radius-lg', kind: 'CSS Token', type: 'length', defaultValue: '0.75rem (12px)', description: 'انحنای کارت‌ها و پنجره‌های بازشو' },
    { name: '--zen-radius-xl', kind: 'CSS Token', type: 'length', defaultValue: '1rem (16px)', description: 'انحنای دیالوگ‌ها و بخش‌های برجسته' },
    { name: '--zen-radius-2xl', kind: 'CSS Token', type: 'length', defaultValue: '1.5rem (24px)', description: 'انحنای کانتینرهای بزرگ صفحه' },
    { name: '--zen-radius-full', kind: 'CSS Token', type: 'length', defaultValue: '9999px', description: 'انحنای کامل دایره‌ای و کپسولی' }
  ];

  readonly snippet = `:root {
  --zen-radius-sm:   0.25rem;  /* 4px */
  --zen-radius-md:   0.5rem;   /* 8px */
  --zen-radius-lg:   0.75rem;  /* 12px */
  --zen-radius-xl:   1rem;     /* 16px */
  --zen-radius-2xl:  1.5rem;   /* 24px */
  --zen-radius-full: 9999px;
}`;
}
export default ZenRadiusDoc;
