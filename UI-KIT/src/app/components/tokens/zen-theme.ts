import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ThemeRegistry, Zen, ToastManager } from '@zenith/index';

interface BrandPreset {
  id?: string;
  name: string;
  primary500: string;
  primary600: string;
  surface: string;
  radius: string;
}

@Component({
  selector: 'app-zen-theme',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-theme-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8 font-sans">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">سفارشی‌سازی تم (Theme Customization)</h1>
        <p class="text-slate-600 dark:text-slate-400">راهنما و ابزار کنترل ایجاد، پیکربندی و اعمال تم اختصاصی برند به صورت زنده در سیستم Zenith</p>
      </div>

      <div class="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/15 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300 font-sans">
        <mat-icon class="text-indigo-600 dark:text-indigo-400 mt-1">palette</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm text-slate-900 dark:text-slate-100">ثبت هوشمند به صورت Runtime (Dynamic Registration)</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            با استفاده از کلاس <code class="bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-1 rounded text-[10px] font-mono" dir="ltr">ThemeRegistry</code> می‌توانید در زمان اجرا تم‌های برند را ثبت و روی تمام وب‌کامپوننت‌ها اعمال کنید.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2 flex items-center gap-1.5">
            <mat-icon class="text-indigo-500 dark:text-indigo-400 text-sm">settings_suggest</mat-icon>
            کارگاه ساخت زنده تم شخصی برند (Custom Theme Factory)
          </h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            کدهای رنگ زیر را تغییر دهید و دکمه اعمال تم را بزنید:
          </p>

          <div class="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            <div class="space-y-2">
              <span class="block text-[11px] text-slate-400">قالب‌های از پیش‌آماده (Presets):</span>
              <div class="flex flex-wrap gap-2">
                @for (preset of brandPresets; track preset.name) {
                  <button
                    type="button"
                    (click)="applyPreset(preset)"
                    class="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all">
                    <span class="w-2.5 h-2.5 rounded-full" [style.backgroundColor]="preset.primary500"></span>
                    {{ preset.name }}
                  </button>
                }
              </div>
            </div>

            <hr class="border-slate-800" />

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="color-500-input" class="block text-[10px] text-slate-400 mb-1">رنگ ۵۰۰ اصلی (پایه برند):</label>
                <div class="flex gap-1">
                  <input
                    id="color-500-picker"
                    aria-label="انتخاب‌گر رنگ ۵۰۰"
                    type="color"
                    [value]="userPrimary500()"
                    (input)="onColorChange($event, '500')"
                    class="w-8 h-8 rounded border-none cursor-pointer bg-transparent shrink-0"
                  />
                  <input
                    id="color-500-input"
                    type="text"
                    [value]="userPrimary500()"
                    (input)="onTextChange($event, '500')"
                    class="w-full bg-slate-900 border border-slate-800 rounded px-2 text-xs text-slate-200 text-left font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label for="color-600-input" class="block text-[10px] text-slate-400 mb-1">رنگ ۶۰۰ اصلی (پررنگ):</label>
                <div class="flex gap-1">
                  <input
                    id="color-600-picker"
                    aria-label="انتخاب‌گر رنگ ۶۰۰"
                    type="color"
                    [value]="userPrimary600()"
                    (input)="onColorChange($event, '600')"
                    class="w-8 h-8 rounded border-none cursor-pointer bg-transparent shrink-0"
                  />
                  <input
                    id="color-600-input"
                    type="text"
                    [value]="userPrimary600()"
                    (input)="onTextChange($event, '600')"
                    class="w-full bg-slate-900 border border-slate-800 rounded px-2 text-xs text-slate-200 text-left font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="surface-input" class="block text-[10px] text-slate-400 mb-1">پس‌زمینه سطح (Surface):</label>
                <div class="flex gap-1">
                  <input
                    id="surface-picker"
                    aria-label="انتخاب‌گر رنگ سطح"
                    type="color"
                    [value]="userSurface()"
                    (input)="onColorChange($event, 'surface')"
                    class="w-8 h-8 rounded border-none cursor-pointer bg-transparent shrink-0"
                  />
                  <input
                    id="surface-input"
                    type="text"
                    [value]="userSurface()"
                    (input)="onTextChange($event, 'surface')"
                    class="w-full bg-slate-900 border border-slate-800 rounded px-2 text-xs text-slate-200 text-left font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label for="radius-select" class="block text-[10px] text-slate-400 mb-1">شعاع گوشه متوسط (MD):</label>
                <select
                  id="radius-select"
                  [value]="userRadius()"
                  (change)="onRadiusChange($event)"
                  class="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-200 outline-none">
                  <option value="0px">۰ پیکسل (کاملاً تخت و زاویه‌دار)</option>
                  <option value="4px">۴ پیکسل (لوکس تیز)</option>
                  <option value="8px">۸ پیکسل (استاندارد)</option>
                  <option value="16px">۱۶ پیکسل (خمیده فانتزی)</option>
                </select>
              </div>
            </div>

            <div class="pt-2">
              <button
                type="button"
                (click)="applyCustomTheme()"
                class="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl py-2.5 transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5">
                <mat-icon class="text-sm">auto_awesome</mat-icon>
                ثبت و اعمال تم شخصی برند در Zenith
              </button>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 border-b border-slate-200 dark:border-[#27272A] pb-2">سند خمش و رنگ‌های فعال شما</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            المان‌های آزمایشی زیر از متغیرهای ریشه Zenith ارجاع می‌گیرند و فوراً نسبت به تم انتخابی شما واکنش می‌دهند:
          </p>

          <div class="p-6 rounded-2xl border border-slate-300 dark:border-slate-800 space-y-4 transition-all" style="background-color: var(--zen-surface)">
            <div class="space-y-1">
              <h4 class="text-sm font-bold text-right" style="color: var(--zen-text)">کارت بومی ارجاعی زنیث</h4>
              <p class="text-[11px]" style="color: var(--zen-text-muted)">خمیدگی‌های لبه و پس‌زمینه کارت تماماً از متغیر تأمین می‌شود.</p>
            </div>

            <div class="flex gap-2">
              <button
                type="button"
                class="text-white text-xs font-bold px-4 py-2 hover:opacity-90 transition-all flex items-center gap-1 shadow-md"
                style="background-color: var(--zen-primary-500); border-radius: var(--zen-radius-md)">
                <mat-icon class="text-xs w-auto h-auto leading-none">star</mat-icon>
                رنگ ۵۰۰
              </button>

              <button
                type="button"
                class="text-white text-xs font-bold px-4 py-2 hover:opacity-90 transition-all"
                style="background-color: var(--zen-primary-600); border-radius: var(--zen-radius-md)">
                رنگ ۶۰۰
              </button>
            </div>

            <div class="text-[10px] text-left font-mono border-t border-slate-700/20 pt-3" style="color: var(--zen-text-subtle)" dir="ltr">
              Active Variables Connected Successfully
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 font-sans">
        <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
          <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
          نمونه کد ثبت و اعمال تم
        </h3>
        <zen-code-block [code]="snippet" language="typescript"></zen-code-block>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="متدهای ThemeRegistry.register و Zen.config از typeof document محافظت شده‌اند و در SSR خطایی ایجاد نمی‌کنند."
        edgeNote="هنگام اعمال تم سفارشی، حتماً تضاد رنگ متن (--zen-text) و پس‌زمینه (--zen-surface) را برای خوانایی حفظ کنید."
      />
    </div>
  `
})
export class ZenThemeDoc {
  readonly userPrimary500 = signal('#eab308');
  readonly userPrimary600 = signal('#ca8a04');
  readonly userSurface = signal('#09090b');
  readonly userRadius = signal('8px');

  readonly brandPresets: readonly BrandPreset[] = [
    { id: 'gold', name: 'قالب برند طلا (Gold Lux)', primary500: '#d97706', primary600: '#b45309', surface: '#0a0a0a', radius: '4px' },
    { id: 'nature', name: 'قالب سبز (Nature Clean)', primary500: '#10b981', primary600: '#059669', surface: '#060f0e', radius: '16px' },
    { id: 'crimson', name: 'قالب سرخ (Crimson Core)', primary500: '#dc2626', primary600: '#b91c1c', surface: '#0f0505', radius: '8px' }
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ThemeRegistry.register(name, config)', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت یک تم جدید با پالت رنگ، شعاع گوشه و فونت اختصاصی در زمان اجرا' },
    { name: 'ThemeRegistry.apply(name)', kind: 'Method', type: 'boolean', defaultValue: 'false', description: 'اعمال تم ثبت‌شده روی ریشه سند (document.documentElement)' },
    { name: 'Zen.config({ theme })', kind: 'API', type: 'ZenConfig', defaultValue: '-', description: 'تنظیم و فعال‌سازی سراسری تم در کل اپلیکیشن Zenith' },
    { name: '[data-theme="dark"]', kind: 'CSS Token', type: 'selector', defaultValue: 'auto', description: 'انتخابگر استاندارد حالت تاریک در DOM' }
  ];

  readonly snippet = `import { ThemeRegistry, Zen, ToastManager } from '@zenith/index';

ThemeRegistry.register('brand-gold', {
  colors: {
    primary: { 500: '#d97706', 600: '#b45309' },
    surface: '#0a0a0a',
    text: '#f5f0e8'
  },
  radius: { md: '4px', lg: '8px' },
  fonts: { sans: "'Vazirmatn', sans-serif" }
});

Zen.config({ theme: 'brand-gold' });
ToastManager.success('تم اختصاصی با موفقیت بارگذاری شد!');`;

  applyPreset(preset: BrandPreset) {
    this.userPrimary500.set(preset.primary500);
    this.userPrimary600.set(preset.primary600);
    this.userSurface.set(preset.surface);
    this.userRadius.set(preset.radius);
    this.applyCustomTheme();
  }

  onColorChange(event: Event, shade: string) {
    const target = event.target as HTMLInputElement;
    if (shade === '500') this.userPrimary500.set(target.value);
    if (shade === '600') this.userPrimary600.set(target.value);
    if (shade === 'surface') this.userSurface.set(target.value);
  }

  onTextChange(event: Event, shade: string) {
    const target = event.target as HTMLInputElement;
    if (shade === '500') this.userPrimary500.set(target.value);
    if (shade === '600') this.userPrimary600.set(target.value);
    if (shade === 'surface') this.userSurface.set(target.value);
  }

  onRadiusChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.userRadius.set(target.value);
  }

  applyCustomTheme() {
    ThemeRegistry.register('custom-playground-theme', {
      colors: {
        primary: {
          500: this.userPrimary500(),
          600: this.userPrimary600()
        },
        surface: this.userSurface(),
        text: '#f8fafc'
      },
      radius: {
        md: this.userRadius(),
        lg: this.userRadius()
      }
    });

    Zen.config({ theme: 'custom-playground-theme' });
    ToastManager.success('تم ویژه با موفقیت تولید و اعمال گشت');
  }
}
export default ZenThemeDoc;
