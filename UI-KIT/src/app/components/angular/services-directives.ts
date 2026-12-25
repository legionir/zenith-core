import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import {
  ZenKeyboardService,
  ZenNotificationService,
  ZenPullGuardDirective,
  ZenSafeAreaDirective,
  ZenThemeService,
} from '@zenith/angular';

@Component({
  selector: 'app-zen-angular-services-directives',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenPullGuardDirective, ZenSafeAreaDirective, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" zenPullGuard zenSafeArea="horizontal">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">سرویس‌ها و دایرکتیوهای Angular 21</h1>
        <p class="text-slate-600 dark:text-slate-400">سرویس‌های تزریق‌پذیر مبتنی بر Signal و دایرکتیوهای مستقل از جمله ControlValueAccessor برای فرم‌های واکنشی.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/40 space-y-2">
          <div class="font-bold text-sm text-slate-900 dark:text-slate-100">ZenThemeService</div>
          <p class="text-xs text-slate-600 dark:text-slate-400">تم فعلی: <span class="font-mono">{{ theme.theme() }}</span></p>
          <button type="button" (click)="theme.toggleTheme()" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium cursor-pointer">
            تغییر تم
          </button>
        </div>
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/40 space-y-2">
          <div class="font-bold text-sm text-slate-900 dark:text-slate-100">ZenNotificationService</div>
          <p class="text-xs text-slate-600 dark:text-slate-400">ارتفاع کیبورد: <span class="font-mono">{{ keyboard.height() }}px</span></p>
          <button type="button" (click)="notify()" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium cursor-pointer">
            نمایش اعلان
          </button>
        </div>
      </div>

      <zen-doc-api-table title="سرویس‌ها و دایرکتیوهای رسمی Angular" [rows]="apiRows" />

      <zen-code-block [code]="snippet" language="typescript" />

      <zen-doc-notes
        ssrNote="تمامی سرویس‌های Angular از Signal بهره می‌برند و در سرور هنگام تزریق خطای window ایجاد نمی‌کنند."
        a11yNote="دایرکتیو ZenValueAccessorDirective کنترل‌های بومی <zen-*> را مستقیماً به Reactive Forms و برچسب‌های خطا متصل می‌کند."
        edgeNote="دایرکتیوهای ZenPullGuardDirective و ZenSafeAreaDirective هنگام تخریب کامپوننت به صورت خودکار پاکسازی می‌شوند."
      />
    </div>
  `,
})
export class ZenAngularServicesDirectivesDoc {
  readonly theme = inject(ZenThemeService);
  readonly keyboard = inject(ZenKeyboardService);
  private readonly notifications = inject(ZenNotificationService);

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenThemeService', kind: 'API', type: 'Injectable', defaultValue: 'dark/light', description: 'مدیریت تم با سیگنال‌های theme()، isDark() و متد toggleTheme()' },
    { name: 'ZenKeyboardService', kind: 'API', type: 'Injectable', defaultValue: '0px', description: 'رصد زنده ارتفاع کیبورد مجازی و وضعیت باز/بسته' },
    { name: 'ZenNotificationService / ZenModalService', kind: 'API', type: 'Injectable', defaultValue: '—', description: 'نمایش Toast/Notification و دیالوگ‌های تایید غیرهمزمان' },
    { name: 'ZenValueAccessorDirective', kind: 'API', type: 'ControlValueAccessor', defaultValue: '—', description: 'پل استاندارد Reactive Forms برای تمامی کامپوننت‌های ورودی <zen-*>' },
    { name: 'ZenPullGuardDirective / ZenSafeAreaDirective', kind: 'API', type: 'Directive', defaultValue: '—', description: 'کنترل Pull-to-Refresh و فاصله امن موبایل روی المان میزبان' },
  ];

  readonly snippet = `import {
  ZenThemeService,
  ZenKeyboardService,
  ZenModalService,
  ZenNotificationService,
  ZenPullGuardDirective,
  ZenSafeAreaDirective,
  ZenValueAccessorDirective
} from '@zenith/angular';`;

  notify(): void {
    this.notifications.success('سرویس ZenNotificationService با موفقیت فراخوانی شد.');
  }
}

export default ZenAngularServicesDirectivesDoc;
