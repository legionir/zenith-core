import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-typography',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-typography-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">توکن‌های تایپوگرافی (Typography Tokens)</h1>
        <p class="text-slate-600 dark:text-slate-400">تنظیم ابعاد متن، قلم‌ها، فواصل خطوط و ضخامت‌های استاندارد بومی زبان‌های لاتین و فارسی</p>
      </div>

      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">title</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">فونت بومی (Vazirmatn & JetBrains Mono)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            فریم‌ورک برای متون فارسی از <code class="bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-1 rounded text-[10px] font-mono" dir="ltr">Vazirmatn</code> و برای کدها از <code class="bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-1 rounded text-[10px] font-mono" dir="ltr">JetBrains Mono</code> استفاده می‌کند.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">سایز متن‌های استاندارد (Text Sizes)</h3>
          <div class="space-y-3">
            @for (size of textSizes; track size.name) {
              <div class="p-3 bg-slate-900 border border-slate-800/70 rounded-xl space-y-1.5">
                <div class="flex justify-between items-center text-[10px] text-slate-400">
                  <span class="font-mono text-indigo-400 font-semibold" dir="ltr">{{ size.name }}</span>
                  <span class="font-mono" dir="ltr">{{ size.px }}px / {{ size.rem }}rem</span>
                </div>
                <p class="text-slate-100 font-semibold" [style.fontSize]="size.rem + 'rem'">
                  سامانه نرم‌افزاری زنیث
                </p>
              </div>
            }
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">ضخامت کلمات (Font Weights)</h3>
            <div class="grid grid-cols-2 gap-3">
              @for (w of fontWeights; track w.name) {
                <div class="p-3 bg-slate-900 border border-slate-800/60 rounded-xl space-y-1">
                  <span class="block text-[10px] text-indigo-400 font-mono text-left" dir="ltr">{{ w.name }} ({{ w.weight }})</span>
                  <p class="text-slate-100 text-xs" [style.fontWeight]="w.weight">{{ w.label }}</p>
                </div>
              }
            </div>
          </div>

          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">ارتفاع و فواصل خطوط (Line Heights)</h3>
            <div class="space-y-3">
              @for (lh of lineHeights; track lh.name) {
                <div class="p-4 bg-slate-900 border border-slate-800/60 rounded-xl space-y-2">
                  <div class="flex justify-between items-center text-[10px] text-slate-400">
                    <span class="font-mono text-indigo-400 font-semibold" dir="ltr">{{ lh.name }}</span>
                    <span>ضریب ارتفاع: {{ lh.val }}</span>
                  </div>
                  <p class="text-xs text-slate-300 text-right" [style.lineHeight]="lh.val">
                    نمونه متن خوانای فارسی برای نمایش ارتفاع خطوط در کارت‌ها و پاراگراف‌های مستندات.
                  </p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 font-sans">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
          <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
          پیکربندی استایل ریشه توکن‌های تایپوگرافی
        </h3>
        <zen-code-block [code]="snippet" language="css"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="توکن‌های تایپوگرافی در CSS تعریف شده و در خروجی SSR بلافاصله با استایل پایه اعمال می‌شوند."
        a11yNote="استفاده از واحد rem تضمین می‌کند بزرگ‌نمایی متن مرورگر کاربر بدون شکستن لایوت اعمال شود."
      />
    </div>
  `
})
export class ZenTypographyDoc {
  readonly textSizes = [
    { name: '--zen-text-xs', px: 12, rem: 0.75 },
    { name: '--zen-text-sm', px: 14, rem: 0.875 },
    { name: '--zen-text-base', px: 16, rem: 1 },
    { name: '--zen-text-lg', px: 18, rem: 1.125 },
    { name: '--zen-text-xl', px: 20, rem: 1.25 },
    { name: '--zen-text-2xl', px: 24, rem: 1.5 },
    { name: '--zen-text-3xl', px: 30, rem: 1.875 },
    { name: '--zen-text-4xl', px: 36, rem: 2.25 }
  ];

  readonly fontWeights = [
    { name: '--zen-font-normal', weight: 400, label: 'قلم معمولی (Normal)' },
    { name: '--zen-font-medium', weight: 500, label: 'قلم متوسط (Medium)' },
    { name: '--zen-font-semibold', weight: 600, label: 'قلم نیمه‌ضخیم (SemiBold)' },
    { name: '--zen-font-bold', weight: 700, label: 'قلم ضخیم (Bold)' }
  ];

  readonly lineHeights = [
    { name: '--zen-leading-tight', val: 1.25 },
    { name: '--zen-leading-normal', val: 1.5 },
    { name: '--zen-leading-loose', val: 1.75 }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '--zen-font-sans', kind: 'CSS Token', type: 'font-family', defaultValue: 'Vazirmatn, Inter, sans-serif', description: 'خانواده فونت اصلی رابط کاربری' },
    { name: '--zen-font-mono', kind: 'CSS Token', type: 'font-family', defaultValue: 'JetBrains Mono, monospace', description: 'فونت کدهای فنی و مقادیر عددی' },
    { name: '--zen-text-xs..4xl', kind: 'CSS Token', type: 'length (rem)', defaultValue: '0.75rem..2.25rem', description: 'مقیاس اندازه متن بر پایه rem' },
    { name: '--zen-font-normal..bold', kind: 'CSS Token', type: 'number', defaultValue: '400..700', description: 'ضخامت فونت استاندارد' },
    { name: '--zen-leading-tight..loose', kind: 'CSS Token', type: 'number', defaultValue: '1.25..1.75', description: 'ضریب ارتفاع خط برای خوانایی فارسی' }
  ];

  readonly snippet = `:root {
  --zen-font-sans:  'Vazirmatn', 'Inter', system-ui, sans-serif;
  --zen-font-mono:  'JetBrains Mono', 'Fira Code', monospace;

  --zen-text-xs:   0.75rem;   /* 12px */
  --zen-text-sm:   0.875rem;  /* 14px */
  --zen-text-base: 1rem;      /* 16px */
  --zen-text-lg:   1.125rem;  /* 18px */
  --zen-text-xl:   1.25rem;   /* 20px */
  --zen-text-2xl:  1.5rem;    /* 24px */
  --zen-text-3xl:  1.875rem;  /* 30px */
  --zen-text-4xl:  2.25rem;   /* 36px */

  --zen-font-normal:    400;
  --zen-font-medium:    500;
  --zen-font-semibold:  600;
  --zen-font-bold:      700;

  --zen-leading-tight:  1.25;
  --zen-leading-normal: 1.5;
  --zen-leading-loose:  1.75;
}`;
}
export default ZenTypographyDoc;
