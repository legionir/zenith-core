import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-angular-install-config',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-angular-install-config-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">نصب و پیکربندی در Angular 21</h1>
        <p class="text-slate-600 dark:text-slate-400">راه‌اندازی استاندارد بدون Zone با استفاده از provideAppInitializer، سرویس‌های مبتنی بر Signal و دایرکتیوهای مستقل.</p>
      </div>

      <div class="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-start gap-3 text-slate-700 dark:text-slate-300">
        <mat-icon class="text-indigo-500 dark:text-indigo-400 mt-1">info</mat-icon>
        <div class="space-y-1">
          <p class="font-semibold text-sm">معماری مدرن Angular 21</p>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            متد <code class="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded text-[11px] font-mono">provideZenith</code> از <code class="font-mono">provideAppInitializer</code> استفاده می‌کند و در کنار ثبت وب‌کامپوننت‌ها، سرویس‌های موبایل‌محور (<code class="font-mono">ZenKeyboard</code>، <code class="font-mono">ZenSafeArea</code> و <code class="font-mono">ZenBackHandler</code>) را راه‌اندازی می‌کند.
          </p>
        </div>
      </div>

      <div class="space-y-6">
        <div class="bg-slate-50 dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span class="w-6 h-6 flex items-center justify-center bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">۱</span>
            پیکربندی ارائه‌دهنده ریشه (app.config.ts)
          </h3>
          <zen-code-block [code]="configSnippet" language="typescript"></zen-code-block>
        </div>

        <div class="bg-slate-50 dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span class="w-6 h-6 flex items-center justify-center bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">۲</span>
            استفاده از سرویس‌های Signal و دایرکتیوها
          </h3>
          <zen-code-block [code]="serviceSnippet" language="typescript"></zen-code-block>
        </div>

        <div class="bg-slate-50 dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-200 dark:border-[#27272A]/40">
            <mat-icon class="text-indigo-500 dark:text-indigo-400 text-sm">tune</mat-icon>
            گزینه‌های ZenithProviderConfig
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="p-4 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
              <span class="block font-bold text-indigo-600 dark:text-indigo-400 font-mono">rtl / locale / theme</span>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">کنترل جهت سند، زبان و همگام‌سازی تم روشن و تاریک از طریق <code class="font-mono">zenCore</code>.</p>
            </div>
            <div class="p-4 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
              <span class="block font-bold text-indigo-600 dark:text-indigo-400 font-mono">keyboard / safeArea / backHandler</span>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">فعال‌سازی خودکار مدیریت کیبورد مجازی، فضای امن نمایشگر و دکمه بازگشت اندروید.</p>
            </div>
            <div class="p-4 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
              <span class="block font-bold text-indigo-600 dark:text-indigo-400 font-mono">pwaServiceWorkerUrl / devPanel</span>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">ثبت سرویس‌ورکر واقعی (<code class="font-mono">/sw.js</code>) و فعال‌سازی اختیاری پنل توسعه.</p>
            </div>
          </div>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="provideZenith() داخل محیط سرور با ایمنی کامل از اجرای DOM خودداری کرده و تنها در مرورگر registerZenithComponents() را اجرا می‌کند."
        a11yNote="فعال‌سازی backHandler و keyboard در سطح برنامه ناوبری موبایل و تمرکز کیبورد در شیت‌ها را یکپارچه می‌سازد."
        edgeNote="ثبت تکراری provideZenith() ایمن است و تگ‌های سفارشی از قبل ثبت‌شده را بازتعریف نمی‌کند."
      />
    </div>
  `,
})
export class ZenAngularInstallConfig {
  readonly configSnippet = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideZenith } from '@zenith/angular';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideZenith({
      rtl: true,
      locale: 'fa',
      theme: 'dark',
      keyboard: true,
      safeArea: true,
      backHandler: true,
      pwaServiceWorkerUrl: '/sw.js'
    })
  ]
};`;

  readonly serviceSnippet = `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ZenThemeService, ZenKeyboardService, ZenNotificationService } from '@zenith/angular';

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button (click)="theme.toggleTheme()">
      {{ theme.isDark() ? 'حالت روشن' : 'حالت تاریک' }}
    </button>
    <p>ارتفاع کیبورد: {{ keyboard.height() }}px</p>
  \`
})
export class ShellComponent {
  readonly theme = inject(ZenThemeService);
  readonly keyboard = inject(ZenKeyboardService);
  readonly notifications = inject(ZenNotificationService);
}`;
}

export default ZenAngularInstallConfig;
