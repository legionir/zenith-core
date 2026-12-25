import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-shadows',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-shadows-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">سایه‌ها (Shadow Tokens)</h1>
        <p class="text-slate-600 dark:text-slate-400">توکن‌های کنترل عمق بصری و فواصل لایه‌های رابط کاربری از طریق سایه‌های بهینه</p>
      </div>

      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">layers</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">سایه شیشه‌ای (Glassmorphism Shadow)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            با استفاده از <code class="bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-1 rounded text-[10px] font-mono" dir="ltr">--zen-shadow-glass</code> می‌توانید پنل‌های شیشه‌ای نیمه‌شفاف با فیلتر بلور بسازید.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
        @for (sh of shadows; track sh.name) {
          <div
            class="bg-white dark:bg-[#18181b]/50 border border-slate-200 dark:border-[#27272A]/60 rounded-2xl p-6 flex flex-col items-center justify-between min-h-[200px] transition-all hover:-translate-y-1"
            [style.boxShadow]="'var(' + sh.name + ')'"
            [class.backdrop-blur-md]="sh.name === '--zen-shadow-glass'">
            <span class="block text-xs font-bold text-slate-700 dark:text-slate-300 font-mono text-left w-full" dir="ltr">{{ sh.name }}</span>
            <div class="py-4 text-center">
              <span class="text-sm font-bold text-slate-900 dark:text-slate-200">{{ sh.label }}</span>
              <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{{ sh.desc }}</p>
            </div>
            <span class="text-[10px] font-mono text-slate-500 w-full text-right leading-none" dir="ltr">Elevation Token</span>
          </div>
        }
      </div>

      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 font-sans">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
          <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
          کدهای متناظر لایه استایل سایه‌ها
        </h3>
        <zen-code-block [code]="snippet" language="css"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="توکن‌های سایه کاملاً در CSS تعریف می‌شوند و بدون وابستگی به جاوااسکریپت روی سرور و مرورگر رندر می‌گردند."
        edgeNote="در صفحات موبایل و دستگاه‌های ضعیف‌تر، از سایه‌های بزرگ روی انیمیشن‌های مکرر پرهیز کنید تا نرخ فریم حفظ شود."
      />
    </div>
  `
})
export class ZenShadowsDoc {
  readonly shadows = [
    { name: '--zen-shadow-sm', label: 'سایه ملایم (Small)', desc: 'برای لایه‌های هم‌سطح نظیر دکمه‌ها و کنترل‌های کوچک فرم.' },
    { name: '--zen-shadow-md', label: 'سایه متوسط (Medium)', desc: 'برای کارت‌های محصولات، ورودی‌های جستجو و منوهای کشویی کوچک.' },
    { name: '--zen-shadow-lg', label: 'سایه عمیق (Large)', desc: 'ایده‌آل برای دراورها، پاپ‌اورها و پنل‌های شناور.' },
    { name: '--zen-shadow-xl', label: 'سایه کلان (Extra Large)', desc: 'برای دیالوگ‌های اصلی و هشدارهای سطح بالا.' },
    { name: '--zen-shadow-glass', label: 'سایه شیشه‌ای (Glassmorphism)', desc: 'ترکیب لایه شیشه و سایه‌افکنی رنگی برای کارت‌های ویژه.' }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '--zen-shadow-sm', kind: 'CSS Token', type: 'box-shadow', defaultValue: '0 1px 2px rgb(0 0 0 / 0.05)', description: 'سایه ظریف برای سطح اول' },
    { name: '--zen-shadow-md', kind: 'CSS Token', type: 'box-shadow', defaultValue: '0 4px 6px ...', description: 'سایه استاندارد کارت‌ها و منوها' },
    { name: '--zen-shadow-lg', kind: 'CSS Token', type: 'box-shadow', defaultValue: '0 10px 15px ...', description: 'سایه عمق متوسط برای منوهای شناور' },
    { name: '--zen-shadow-xl', kind: 'CSS Token', type: 'box-shadow', defaultValue: '0 20px 25px ...', description: 'سایه عمق بالا برای مودال و دراور' },
    { name: '--zen-shadow-glass', kind: 'CSS Token', type: 'box-shadow', defaultValue: '0 8px 32px ...', description: 'سایه اختصاصی کارت‌های شیشه‌ای' }
  ];

  readonly snippet = `:root {
  --zen-shadow-sm:  0 1px 2px 0 rgb(0 0 0 / 0.05);
  --zen-shadow-md:  0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --zen-shadow-lg:  0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --zen-shadow-xl:  0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  --zen-shadow-glass: 0 8px 32px 0 rgba(31, 38, 135, 0.1);
}`;
}
export default ZenShadowsDoc;
