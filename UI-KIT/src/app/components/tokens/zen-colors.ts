import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-colors',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-colors-doc-container">
      <!-- Header -->
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">توکن‌های رنگ (Color Tokens)</h1>
        <p class="text-slate-600 dark:text-slate-400">سیستم رنگ‌بندی جامع و چندلایه Zenith با پشتیبانی بومی از حالت روشن، تاریک و رنگ‌های معنایی پویا</p>
      </div>

      <!-- Quick Alert Info -->
      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">style</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">نحوه استفاده در پروژه (Using Variable Tokens)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            شما می‌توانید به سادگی هر یک از متغیرهای زیر را در استایل‌های محلی یا کلاس‌های دلخواه خود فراخوانی کنید:
            <code class="bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold block mt-2 text-left" dir="ltr">color: var(--zen-primary-500);</code>
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
        <!-- Palette Display Card -->
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">طیف رنگ اصلی (Primary Brand Colors)</h3>

          <div class="space-y-2">
            @for (shade of primaryShades; track shade.name) {
              <div class="flex items-center gap-3 justify-between p-2 rounded-xl bg-slate-900 border border-slate-800/60">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg shadow-sm border border-white/5" [style.backgroundColor]="shade.hex"></div>
                  <div>
                    <p class="text-xs font-bold text-slate-200">{{ shade.label }}</p>
                    <p class="text-[10px] text-slate-400 font-mono text-left" dir="ltr">{{ shade.name }}</p>
                  </div>
                </div>
                <span class="text-[10px] font-mono text-slate-400 font-medium" dir="ltr">{{ shade.hex }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Semantic and Neutral Colors -->
        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">رنگ‌های معنایی (Semantic Status Colors)</h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              @for (sem of semanticColors; track sem.name) {
                <div class="p-3 bg-slate-900 border border-slate-800/70 rounded-xl space-y-2">
                  <div class="flex items-center gap-2">
                    <span class="w-3.5 h-3.5 rounded-full" [style.backgroundColor]="sem.hex"></span>
                    <span class="text-xs font-bold text-slate-200">{{ sem.label }}</span>
                  </div>
                  <p class="text-[10px] text-slate-400 font-mono text-left" dir="ltr">{{ sem.name }}</p>
                  <p class="text-[10px] text-slate-400 leading-relaxed">{{ sem.desc }}</p>
                </div>
              }
            </div>
          </div>

          <!-- Neutral/Surface States -->
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">زمینه‌ها و سطوح چندلایه (Neutral Surfaces)</h3>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div class="p-4 rounded-xl border border-slate-300 dark:border-slate-700" style="background-color: var(--zen-surface); color: var(--zen-text)">
                <span class="block text-xs font-bold">سطح اصلی</span>
                <span class="text-[9px] font-mono opacity-75" dir="ltr">--zen-surface</span>
              </div>
              <div class="p-4 rounded-xl border border-slate-300 dark:border-slate-700" style="background-color: var(--zen-surface-2); color: var(--zen-text)">
                <span class="block text-xs font-bold">سطح ثانویه</span>
                <span class="text-[9px] font-mono opacity-75" dir="ltr">--zen-surface-2</span>
              </div>
              <div class="p-4 rounded-xl border border-slate-300 dark:border-slate-700" style="background-color: var(--zen-surface-3); color: var(--zen-text)">
                <span class="block text-xs font-bold">سطح متمایز</span>
                <span class="text-[9px] font-mono opacity-75" dir="ltr">--zen-surface-3</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Docs Code block -->
      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
          <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
          پیکربندی استایل ریشه توکن‌های رنگ
        </h3>
        <zen-code-block [code]="snippet" language="css"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="توکن‌های رنگ بر پایه CSS Custom Properties تعریف شده‌اند و در خروجی SSR بدون نیاز به جاوااسکریپت روی :root و [data-theme] اعمال می‌شوند."
        a11yNote="نسبت کنتراست متن اصلی (--zen-text) روی سطوح --zen-surface در هر دو حالت روشن و تاریک مطابق استاندارد WCAG AA تنظیم شده است."
        edgeNote="برای جابجایی فوری تم بدون پرش تصویر، از ThemeRegistry یا صفت data-theme روی html استفاده کنید."
      />
    </div>
  `
})
export class ZenColorsDoc {
  readonly primaryShades = [
    { name: '--zen-primary-50', hex: '#eef2ff', label: 'Indigo 50 (فوق‌العاده روشن)' },
    { name: '--zen-primary-100', hex: '#e0e7ff', label: 'Indigo 100 (بسیار ملایم)' },
    { name: '--zen-primary-200', hex: '#c7d2fe', label: 'Indigo 200 (ملایم)' },
    { name: '--zen-primary-300', hex: '#a5b4fc', label: 'Indigo 300 (نیمه‌روشن)' },
    { name: '--zen-primary-400', hex: '#818cf8', label: 'Indigo 400 (روشن)' },
    { name: '--zen-primary-500', hex: '#6366f1', label: 'Indigo 500 (رنگ پایه / برند)' },
    { name: '--zen-primary-600', hex: '#4f46e5', label: 'Indigo 600 (پررنگ تمیز)' },
    { name: '--zen-primary-700', hex: '#4338ca', label: 'Indigo 700 (تیره)' },
    { name: '--zen-primary-800', hex: '#3730a3', label: 'Indigo 800 (پررنگ تیره)' },
    { name: '--zen-primary-900', hex: '#312e81', label: 'Indigo 900 (عمیق)' }
  ];

  readonly semanticColors = [
    { name: '--zen-success', hex: '#22c55e', label: 'موفقیت (Success)', desc: 'تایید عملیات‌ها، کارهای با موفقیت انجام گرفته، فیش تسویه حساب سبز.' },
    { name: '--zen-warning', hex: '#f59e0b', label: 'هشدار (Warning)', desc: 'وضعیت‌های تعلیق، خطرهای بالقوه، اخطارهای قبل از مسدودسازی.' },
    { name: '--zen-danger', hex: '#ef4444', label: 'خطا / بحران (Danger)', desc: 'شکست عملیات، حذف قطعی اطلاعات، دکمه خروج پرریسک.' },
    { name: '--zen-info', hex: '#3b82f6', label: 'پیام ویژه (Info)', desc: 'اطلاع‌رسانی عمومی، راهنمای بخش‌ها، پیشنهادات خواندنی.' }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '--zen-primary-50..900', kind: 'CSS Token', type: 'color', defaultValue: '#6366f1 (500)', description: 'پالت ۱۰ مرحله‌ای رنگ اصلی برند' },
    { name: '--zen-surface', kind: 'CSS Token', type: 'color', defaultValue: '#ffffff / #0f172a', description: 'پس‌زمینه اصلی سطوح در تم روشن و تاریک' },
    { name: '--zen-surface-2', kind: 'CSS Token', type: 'color', defaultValue: '#f8fafc / #1e293b', description: 'پس‌زمینه کارت‌ها و لایه‌های ثانویه' },
    { name: '--zen-border', kind: 'CSS Token', type: 'color', defaultValue: '#e2e8f0 / #334155', description: 'رنگ مرزها و جداکننده‌ها' },
    { name: '--zen-text', kind: 'CSS Token', type: 'color', defaultValue: '#0f172a / #f8fafc', description: 'رنگ متن اصلی با کنتراست بالا' },
    { name: '--zen-success | warning | danger | info', kind: 'CSS Token', type: 'color', defaultValue: '#22c55e ...', description: 'رنگ‌های معنایی برای وضعیت‌ها و پیام‌ها' }
  ];

  readonly snippet = `:root {
  /* رنگ اصلی */
  --zen-primary-50:  #eef2ff;
  --zen-primary-100: #e0e7ff;
  --zen-primary-200: #c7d2fe;
  --zen-primary-300: #a5b4fc;
  --zen-primary-400: #818cf8;
  --zen-primary-500: #6366f1; /* پایه */
  --zen-primary-600: #4f46e5;
  --zen-primary-700: #4338ca;
  --zen-primary-800: #3730a3;
  --zen-primary-900: #312e81;

  /* معنایی */
  --zen-success:  #22c55e;
  --zen-warning:  #f59e0b;
  --zen-danger:   #ef4444;
  --zen-info:     #3b82f6;

  /* خنثی */
  --zen-surface:     #ffffff;
  --zen-surface-2:   #f8fafc;
  --zen-surface-3:   #f1f5f9;
  --zen-border:      #e2e8f0;
  --zen-text:        #0f172a;
  --zen-text-muted:  #64748b;
  --zen-text-subtle: #94a3b8;
}

[data-theme="dark"] {
  --zen-surface:     #0f172a;
  --zen-surface-2:   #1e293b;
  --zen-surface-3:   #334155;
  --zen-border:      #334155;
  --zen-text:        #f8fafc;
  --zen-text-muted:  #94a3b8;
  --zen-text-subtle: #64748b;
}`;
}
export default ZenColorsDoc;
