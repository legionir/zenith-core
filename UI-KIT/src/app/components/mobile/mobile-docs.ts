import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import {
  ZenBackHandler,
  ZenKeyboard,
  ZenOrientationManager,
  ZenPullGuard,
  ZenSafeArea,
} from '@zenith/mobile';
import { ZenKeyboardService, ZenNotificationService } from '@zenith/angular';

@Component({
  selector: 'app-zen-keyboard-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenKeyboard — مدیریت کیبورد مجازی</h1>
        <p class="text-slate-600 dark:text-slate-400">تشخیص دقیق باز/بسته شدن کیبورد مجازی با Visual Viewport API و همگام‌سازی متغیرهای زنده CSS.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/50">
          <div class="text-xs text-slate-500 mb-1">وضعیت کیبورد</div>
          <div class="text-lg font-bold text-slate-900 dark:text-slate-100">{{ keyboard.isOpen() ? 'باز' : 'بسته' }}</div>
        </div>
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/50">
          <div class="text-xs text-slate-500 mb-1">ارتفاع زنده</div>
          <div class="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ keyboard.height() }}px</div>
        </div>
        <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/50">
          <div class="text-xs text-slate-500 mb-1">ارتفاع Viewport</div>
          <div class="text-lg font-bold font-mono text-slate-900 dark:text-slate-100" dir="ltr">{{ keyboard.viewportHeight() }}px</div>
        </div>
      </div>

      <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/40 space-y-3">
        <label for="kbd-test" class="block text-sm font-medium text-slate-800 dark:text-slate-200">فیلد آزمایشی روی موبایل:</label>
        <input id="kbd-test" type="text" placeholder="برای تست تغییر متغیر --zen-keyboard-height اینجا کلیک کنید..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#27272A] bg-white dark:bg-[#09090B] text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-indigo-500" />
      </div>

      <zen-doc-api-table title="جدول API سرویس ZenKeyboard" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در SSR بدون visualViewport به شکل ایمن مقادیر پیش‌فرض صفر برگردانده می‌شود و شنونده تنها در مرورگر ثبت می‌گردد."
        a11yNote="مخفی شدن خودکار bottom-nav هنگام باز شدن کیبورد مانع پوشانده شدن فیلد فوکوس‌شده می‌شود."
        browserSupport="iOS Safari 13+, Chrome Android 62+, Desktop Browsers (بدون خطا)"
      />
    </div>
  `,
})
export class ZenKeyboardDoc {
  readonly keyboard = inject(ZenKeyboardService);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenKeyboard.init()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'شروع پایش visualViewport و به‌روزرسانی متغیرهای ریشه CSS' },
    { name: '--zen-keyboard-height', kind: 'CSS Token', type: 'length (px)', defaultValue: '0px', description: 'ارتفاع تخمینی کیبورد مجازی' },
    { name: '[keyboard-open]', kind: 'Attribute', type: 'boolean', defaultValue: 'false', description: 'صفت افزوده‌شده به تگ <html> هنگام باز بودن کیبورد' },
  ];
  readonly snippet = `import { ZenKeyboard } from '@zenith/mobile';

ZenKeyboard.init();
// --zen-keyboard-height, --zen-viewport-height, html[keyboard-open]`;

  constructor() {
    ZenKeyboard.init();
  }
}

@Component({
  selector: 'app-zen-safe-area-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenSafeArea — محاسبه فضای امن نمایشگر</h1>
        <p class="text-slate-600 dark:text-slate-400">تبدیل داینامیک env(safe-area-inset-*) به متغیرهای CSS قابل استفاده در تمامی کامپوننت‌ها.</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        @for (item of insets(); track item.label) {
          <div class="p-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181b]/50">
            <div class="text-xs text-slate-500 mb-1 font-mono" dir="ltr">{{ item.label }}</div>
            <div class="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ item.value }}px</div>
          </div>
        }
      </div>

      <button type="button" (click)="refresh()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer">
        به‌روزرسانی مقادیر
      </button>

      <zen-doc-api-table title="جدول API ماژول ZenSafeArea" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در محیط Node/SSR بدون دسترسی به document، خروجی { top: 0, right: 0, bottom: 0, left: 0 } بازگردانده می‌شود."
        edgeNote="برای اعمال واقعی ناچ در iOS حتماً viewport-fit=cover را در متای viewport قرار دهید."
      />
    </div>
  `,
})
export class ZenSafeAreaDoc {
  readonly insets = signal<{ label: string; value: number }[]>([]);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenSafeArea.init()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'خواندن ابعاد safe-area و ثبت متغیرهای CSS' },
    { name: 'ZenSafeArea.getInsets()', kind: 'Method', type: '{ top, right, bottom, left }', defaultValue: '0', description: 'بازگرداندن مقادیر عددی حاشیه امن به پیکسل' },
  ];
  readonly snippet = `import { ZenSafeArea } from '@zenith/mobile';

ZenSafeArea.init();
const current = ZenSafeArea.getInsets();`;

  constructor() {
    this.refresh();
  }

  refresh(): void {
    ZenSafeArea.init();
    const values = ZenSafeArea.getInsets();
    this.insets.set([
      { label: '--zen-safe-top', value: values.top },
      { label: '--zen-safe-right', value: values.right },
      { label: '--zen-safe-bottom', value: values.bottom },
      { label: '--zen-safe-left', value: values.left },
    ]);
  }
}

@Component({
  selector: 'app-zen-pull-guard-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenPullGuard — کنترل Pull-Down و Overscroll</h1>
        <p class="text-slate-600 dark:text-slate-400">جلوگیری از Pull-to-Refresh ناخواسته و کنترل دقیق رفتار کشش در مرزهای اسکرول.</p>
      </div>

      <div class="flex items-center gap-3">
        <button type="button" (click)="toggleGuard()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer">
          {{ active() ? 'غیرفعال‌سازی محافظ' : 'فعال‌سازی محافظ' }}
        </button>
        <span class="text-sm text-slate-600 dark:text-slate-400">وضعیت: {{ active() ? 'فعال' : 'غیرفعال' }}</span>
      </div>

      <zen-doc-api-table title="جدول API ماژول ZenPullGuard" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در سرور از دستکاری touchstart/touchmove خودداری شده و تابع cleanup خالی بازمی‌گردد."
        edgeNote="فراخوانی تابع بازگشتی cleanup در ngOnDestroy برای آزادسازی شنونده‌های لمسی ضروری است."
      />
    </div>
  `,
})
export class ZenPullGuardDoc implements OnDestroy {
  readonly active = signal(false);
  private unguard: (() => void) | null = null;
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenPullGuard.guard(el, opts)', kind: 'Method', type: '(el, opts) => () => void', defaultValue: '—', description: 'مسدودسازی کشش بیش از حد در لبه بالا/پایین و بازگرداندن تابع پاکسازی' },
  ];
  readonly snippet = `import { ZenPullGuard } from '@zenith/mobile';

const unguard = ZenPullGuard.guard(element, { blockTop: true, blockBottom: false });
unguard();`;

  toggleGuard(): void {
    if (this.active()) {
      this.unguard?.();
      this.unguard = null;
      this.active.set(false);
      return;
    }
    this.unguard = ZenPullGuard.guard(document.body, { blockTop: true, blockBottom: false });
    this.active.set(true);
  }

  ngOnDestroy(): void {
    this.unguard?.();
  }
}

@Component({
  selector: 'app-zen-back-handler-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenBackHandler — مدیریت دکمه بازگشت اندروید</h1>
        <p class="text-slate-600 dark:text-slate-400">ثبت پشته LIFO برای intercept کردن دکمه بازگشت فیزیکی در موبایل و بستن امن دیالوگ‌ها و شیت‌ها.</p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button type="button" (click)="registerHandler()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer">
          ثبت هندلر تست
        </button>
        <button type="button" (click)="unregisterAll()" class="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#27272A] text-slate-800 dark:text-slate-200 text-sm font-medium cursor-pointer">
          پاک‌سازی هندلر
        </button>
        <span class="text-xs text-slate-500">تعداد هندلر فعال: {{ count() }}</span>
      </div>

      <zen-doc-api-table title="جدول API ماژول ZenBackHandler" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="رویداد popstate و کلید تاریخچه مرورگر تنها در محیط مرورگر فعال می‌شود."
        a11yNote="بستن مودال با دکمه بازگشت فیزیکی همانند Escape فوکوس را مدیریت کرده و مانع خروج ناخواسته از مسیر می‌شود."
        edgeNote="ثبت هندلرها به ترتیب LIFO اجرا می‌شود؛ همیشه تابع dispose را در زمان بستن لایه فراخوانی کنید."
      />
    </div>
  `,
})
export class ZenBackHandlerDoc implements OnDestroy {
  private readonly notifications = inject(ZenNotificationService);
  private readonly cleanups: (() => void)[] = [];
  readonly count = signal(0);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenBackHandler.init()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'فعال‌سازی شنونده popstate و پشته بازگشت' },
    { name: 'ZenBackHandler.register(cb)', kind: 'Method', type: '(() => boolean) => () => void', defaultValue: '—', description: 'ثبت هندلر LIFO و بازگرداندن تابع لغو ثبت' },
    { name: 'ZenBackHandler.destroy()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'پاکسازی کامل شنونده و پشته' },
  ];
  readonly snippet = `import { ZenBackHandler } from '@zenith/mobile';

ZenBackHandler.init();
const dispose = ZenBackHandler.register(() => {
  if (sheetIsOpen) {
    closeSheet();
    return true;
  }
  return false;
});`;

  registerHandler(): void {
    ZenBackHandler.init();
    const dispose = ZenBackHandler.register(() => {
      this.notifications.info('رویداد دکمه بازگشت توسط ZenBackHandler مدیریت شد.');
      return true;
    });
    this.cleanups.push(dispose);
    this.count.set(this.cleanups.length);
  }

  unregisterAll(): void {
    while (this.cleanups.length > 0) {
      this.cleanups.pop()?.();
    }
    this.count.set(0);
  }

  ngOnDestroy(): void {
    this.unregisterAll();
  }
}

@Component({
  selector: 'app-zen-orientation-manager-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">ZenOrientationManager — مدیریت جهت صفحه</h1>
        <p class="text-slate-600 dark:text-slate-400">قفل‌گذاری و آزادسازی ایمن جهت نمایشگر (Portrait/Landscape) همراه با یکپارچگی تمام‌صفحه در ویدیوپلیر.</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <button type="button" (click)="lock('landscape')" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium cursor-pointer">
          قفل افقی (Landscape)
        </button>
        <button type="button" (click)="lock('portrait')" class="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium cursor-pointer">
          قفل عمودی (Portrait)
        </button>
        <button type="button" (click)="unlock()" class="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#27272A] text-slate-800 dark:text-slate-200 text-sm font-medium cursor-pointer">
          آزادسازی قفل
        </button>
      </div>

      <div class="text-sm text-slate-600 dark:text-slate-400">
        وضعیت: <strong class="font-mono text-indigo-600 dark:text-indigo-400" dir="ltr">{{ status() }}</strong>
      </div>

      <zen-doc-api-table title="جدول API ماژول ZenOrientationManager" [rows]="apiRows" />
      <zen-code-block [code]="snippet" language="typescript" />
      <zen-doc-notes
        ssrNote="در سرور مقدار پیش‌فرض portrait برگردانده می‌شود و متدهای قفل با true/false صادقانه پاسخ می‌دهند."
        edgeNote="API استاندارد screen.orientation.lock در اغلب مرورگرهای دسکتاپ یا خارج از حالت تمام‌صفحه مقدار false برمی‌گرداند."
        browserSupport="Chrome Android & Installed PWAs (Fullscreen API required for orientation lock)"
      />
    </div>
  `,
})
export class ZenOrientationManagerDoc {
  readonly status = signal<string>(ZenOrientationManager.current);
  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenOrientationManager.current', kind: 'Property', type: "'portrait' | 'landscape'", defaultValue: "'portrait'", description: 'تشخیص جهت فعلی نمایشگر' },
    { name: 'ZenOrientationManager.lock(type)', kind: 'Method', type: 'Promise<boolean>', defaultValue: 'false', description: 'درخواست قفل جهت صفحه به شکل غیرهمزمان' },
    { name: 'ZenOrientationManager.unlock()', kind: 'Method', type: 'Promise<void>', defaultValue: '—', description: 'آزادسازی قفل جهت صفحه' },
  ];
  readonly snippet = `import { ZenOrientationManager } from '@zenith/mobile';

await ZenOrientationManager.lock('landscape');
await ZenOrientationManager.unlock();`;

  async lock(orientation: 'portrait' | 'landscape'): Promise<void> {
    const ok = await ZenOrientationManager.lock(orientation);
    this.status.set(ok ? `locked:${orientation}` : 'unsupported-or-denied');
  }

  async unlock(): Promise<void> {
    await ZenOrientationManager.unlock();
    this.status.set(ZenOrientationManager.current);
  }
}
