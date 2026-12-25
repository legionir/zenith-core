import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-architecture',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">معماری کلی</h1>
        <p class="text-slate-600 dark:text-slate-400">نمای سطح بالای سیستم، لایه‌بندی ماژول‌ها و ارتباط بین هسته زنیث و Angular 21 SSR</p>
      </div>

      <!-- Interactive Layer Inspector -->
      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">بازرس لایه‌های معماری (Interactive Layer Inspector)</h2>
          <div class="flex flex-wrap gap-2">
            @for (layer of layers; track layer.id) {
              <button
                type="button"
                (click)="selectedLayer.set(layer.id)"
                [class]="selectedLayer() === layer.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-[#18181B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#27272A]'"
                class="px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer"
                dir="ltr"
              >
                {{ layer.name }}
              </button>
            }
          </div>
        </div>

        @for (layer of layers; track layer.id) {
          @if (selectedLayer() === layer.id) {
            <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#09090B] space-y-2">
              <div class="text-sm font-semibold text-indigo-600 dark:text-indigo-400 font-mono" dir="ltr">{{ layer.entry }}</div>
              <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{{ layer.role }}</p>
            </div>
          }
        }
      </section>

      <div class="bg-white dark:bg-[#121214] border border-slate-200 dark:border-[#27272A] rounded-xl p-6 space-y-4">
        <h3 class="text-slate-900 dark:text-slate-200 font-medium">لایه‌های اصلی سیستم</h3>
        <ul class="space-y-2.5 text-sm text-slate-600 dark:text-slate-400 list-disc list-inside">
          <li><strong>مدیریت رویداد و State:</strong> با استفاده از <code dir="ltr">ZenAtom</code>، <code dir="ltr">ZenStore</code> و Signals.</li>
          <li><strong>هسته بصری:</strong> کامپوننت‌های نیتیو (Custom Elements) مبتنی بر <code dir="ltr">ZenBaseElement</code>.</li>
          <li><strong>یکپارچگی انگولار:</strong> <code dir="ltr">provideZenith()</code>، دایرکتیو CVA برای فرم‌ها و سرویس‌های واکنشی.</li>
          <li><strong>لایه موبایل و سخت‌افزار:</strong> پوشش استاندارد VisualViewport، BackHandler، NFC و USB با بررسی پشتیبانی واقعی.</li>
        </ul>

        <div class="p-5 bg-slate-900 dark:bg-[#1A1A1D] rounded-xl border border-slate-800 dark:border-[#27272A] font-mono text-xs text-slate-200 leading-relaxed" dir="ltr">
          <span class="text-indigo-400 block mb-2">// Architecture Topology:</span>
          [Angular 21 App / SSR Shell]<br>
          &nbsp;&nbsp;|-- provideZenith() &amp; ZenFormBridge<br>
          &nbsp;&nbsp;|-- [Zenith Directives] (zen-bind, zen-wire, zen-ripple)<br>
          &nbsp;&nbsp;|-- [Zenith Web Components] (102 &lt;zen-*&gt; custom tags)<br>
          &nbsp;&nbsp;+-- [Zenith Core / State / Mobile / i18n / PWA]
        </div>
      </div>

      <zen-doc-api-table title="ساختار پکیج‌ها و نقاط ورود معماری" [rows]="apiRows" />

      <div class="space-y-4">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">نمونه راه‌اندازی معماری</h2>
        <zen-code-block [code]="configSnippet" language="typescript" />
        <zen-code-block [code]="usageSnippet" language="html" />
      </div>

      <zen-doc-notes
        ssrNote="فراخوانی provideZenith() و ثبت تگ‌ها فقط در محیط مرورگر فعال می‌شود تا Node SSR با خطای DOM مواجه نشود."
        a11yNote="جریان فوکوس بین کامپوننت‌های وب و لایه روتینگ Angular با ZenBackHandler و مدیریت ARIA هماهنگ است."
        edgeNote="واردکردن جزئی از مسیرهای فرعی مانند @zenith/state یا @zenith/i18n امکان Tree-Shaking حداکثری را فراهم می‌کند."
      />
    </div>
  `,
})
export class Architecture {
  readonly selectedLayer = signal<'core' | 'state' | 'ui' | 'angular'>('core');

  readonly layers = [
    {
      id: 'core' as const,
      name: '@zenith/core',
      entry: 'zenith/core/index.ts',
      role: 'EventBus، تزریق وابستگی سبک (ZenDI)، خطایاب مرزی، تایمر زمان‌بند و مدیریت کانتکست.',
    },
    {
      id: 'state' as const,
      name: '@zenith/state',
      entry: 'zenith/state/index.ts',
      role: 'اتم‌ها، سلکتورهای مشتق‌شده، افکت‌های واکنشی و استور ساختارمند بدون نیاز به Zone.js.',
    },
    {
      id: 'ui' as const,
      name: '@zenith/components',
      entry: 'zenith/components/index.ts',
      role: 'بیش از ۱۰۰ تگ سفارشی HTML مبتنی بر ZenBaseElement برای فرم، نمودار، لیست، ناوبری و مدال.',
    },
    {
      id: 'angular' as const,
      name: '@zenith/angular',
      entry: 'zenith/angular/index.ts',
      role: 'پرووایدر standalone، سرویس‌های Signal-based کیبورد/اعلان و ControlValueAccessor برای فرم‌ها.',
    },
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: '@zenith/core', kind: 'API', type: 'Module', defaultValue: '—', description: 'زیرساخت رویداد، زمان‌بندی و DI' },
    { name: '@zenith/state', kind: 'API', type: 'Module', defaultValue: '—', description: 'atom, selector, effect, createStore' },
    { name: '@zenith/components', kind: 'API', type: 'Module', defaultValue: '—', description: 'وب‌کامپوننت‌های رابط کاربری' },
    { name: '@zenith/angular', kind: 'API', type: 'Module', defaultValue: '—', description: 'provideZenith و آداپتور فرم‌های Angular' },
    { name: '@zenith/mobile', kind: 'API', type: 'Module', defaultValue: '—', description: 'SafeArea, Keyboard, BackHandler, PullGuard' },
  ];

  readonly configSnippet = `import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideZenith } from '@zenith/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideZenith(),
  ],
};`;

  readonly usageSnippet = `<zen-app theme="dark">
  <zen-navbar title="داشبورد"></zen-navbar>
  <zen-page scroll>
    <zen-stack gap="16"><zen-card title="آماده"></zen-card></zen-stack>
  </zen-page>
</zen-app>`;
}
