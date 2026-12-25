import { ChangeDetectionStrategy, Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';
import { ZenI18n, ZenTDirective } from '@zenith/index';

@Component({
  selector: 'app-zen-i18n-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock, ZenTDirective, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl" id="zen-i18n-doc-container">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2 font-sans">سیستم ترجمه و محلی‌سازی (ZenI18n)</h1>
        <p class="text-slate-600 dark:text-slate-400 font-sans">مدیریت ترجمه‌ها همراه با جایگذاری متغیرها، جمع خودکار و همگام‌سازی واکنشی</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6 space-y-6">
          <div class="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#27272A] justify-between">
            <h3 class="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <mat-icon class="text-sm">translate</mat-icon>
              پنل تعاملی زبان و ویژگی‌ها
            </h3>
            <div class="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800">
              <button
                type="button"
                (click)="switchLang('fa')"
                [class]="currentLang() === 'fa' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-100'"
                class="px-3 py-1 rounded text-xs transition-colors">فارسی</button>
              <button
                type="button"
                (click)="switchLang('en')"
                [class]="currentLang() === 'en' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-100'"
                class="px-3 py-1 rounded text-xs transition-colors">English</button>
            </div>
          </div>

          <div class="space-y-2">
            <label for="i18n-name" class="block text-xs text-slate-600 dark:text-slate-400 font-medium">نام کاربر جهت خوش‌آمدگویی (Interpolation):</label>
            <input
              id="i18n-name"
              type="text"
              [value]="userName()"
              (input)="updateName($event)"
              placeholder="مثلاً پویا"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono text-left"
              dir="ltr"
            />
          </div>

          <div class="space-y-2">
            <div class="flex justify-between items-center text-xs">
              <label for="i18n-qty" class="text-slate-600 dark:text-slate-400 font-medium">تعداد آیتم‌ها (Pluralization):</label>
              <span class="text-indigo-600 dark:text-indigo-400 font-bold font-mono">{{ itemQuantity() }}</span>
            </div>
            <input
              id="i18n-qty"
              type="range"
              min="0"
              max="15"
              [value]="itemQuantity()"
              (input)="updateQuantity($event)"
              class="w-full accent-indigo-500"
            />
          </div>

          <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-[#27272A]">
            <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300">خروجی زنده متد ZenI18n.t:</h4>
            <div class="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>ترجمه ساده (welcome):</span>
                <span class="text-slate-100 font-medium">{{ textWelcome() }}</span>
              </div>
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>جایگذاری نام (user.greeting):</span>
                <span class="text-indigo-400 font-medium">{{ textGreeting() }}</span>
              </div>
              <div class="flex justify-between items-center text-xs text-slate-400">
                <span>ترجمه جمع (cart.items):</span>
                <span class="text-emerald-400 font-medium">{{ textCartItems() }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-[#27272A]">
            <h4 class="text-xs font-bold text-slate-700 dark:text-slate-300">استفاده مستقیم در HTML با Directive:</h4>
            <div class="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-500/10 space-y-2 text-right">
              <div class="text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span zen-t="welcome"></span>
              </div>
              <div class="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                <span zen-t="user.greeting" [zen-t-name]="userName()"></span>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
              <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">code</mat-icon>
              راهنمای استفاده و راه‌اندازی (ZenI18n)
            </h3>
            <zen-code-block [code]="initCode" language="typescript"></zen-code-block>
          </div>

          <div class="bg-white dark:bg-[#18181b]/40 border border-slate-200 dark:border-[#27272A] rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200 dark:border-[#27272A] pb-3">
              <mat-icon class="text-sm text-indigo-500 dark:text-indigo-400">integration_instructions</mat-icon>
              کدهای الگو در کامپوننت انگولار
            </h3>
            <zen-code-block [code]="angularHtmlCode" language="html"></zen-code-block>
          </div>
        </div>
      </div>

      <zen-doc-api-table [rows]="apiRows" />
      <zen-doc-notes
        ssrNote="در اجرای SSR حتماً فرهنگ پیش‌فرض (locale) و دیکشنری‌ها را پیش از رندر بارگذاری کنید تا متن اولیه در HTML خروجی قرار گیرد."
        edgeNote="برای کلیدهای مفقود، مقدار fallback و یا خود کلید بازگردانده می‌شود تا رابط کاربری هرگز خالی نماند."
      />
    </div>
  `
})
export class ZenI18nDoc implements OnInit {
  readonly currentLang = signal('fa');
  readonly userName = signal('پویا');
  readonly itemQuantity = signal(3);

  readonly textWelcome = computed(() => {
    this.currentLang();
    return ZenI18n.t('welcome');
  });

  readonly textGreeting = computed(() => {
    this.currentLang();
    return ZenI18n.t('user.greeting', { name: this.userName() });
  });

  readonly textCartItems = computed(() => {
    this.currentLang();
    return ZenI18n.t('cart.items', { count: this.itemQuantity() });
  });

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenI18n.init(config)', kind: 'Method', type: 'Promise<void>', defaultValue: '-', description: 'مقداردهی اولیه زبان فعال و زبان جایگزین' },
    { name: 'ZenI18n.load(locale, dict)', kind: 'Method', type: 'void', defaultValue: '-', description: 'ثبت دیکشنری کلید-مقدار برای یک زبان مشخص' },
    { name: 'ZenI18n.setLocale(locale)', kind: 'Method', type: 'void', defaultValue: "'fa'", description: 'تغییر زبان فعال در زمان اجرا' },
    { name: 'ZenI18n.t(key, params?)', kind: 'Method', type: 'string', defaultValue: 'key', description: 'ترجمه کلید همراه با جایگذاری پارامترها و پشتیبانی جمع' },
    { name: '[zen-t]', kind: 'API', type: 'Angular Directive', defaultValue: '-', description: 'دایرکتیو مستقیم انگولار برای بایند خودکار متن ترجمه در قالب' }
  ];

  readonly initCode = `import { ZenI18n } from '@zenith/index';

await ZenI18n.init({ locale: 'fa', fallback: 'en', lazy: true });

ZenI18n.load('fa', {
  'welcome': 'خوش آمدید',
  'user.greeting': 'سلام {{name}} عزیز',
  'cart.items': 'شما {{count}} آیتم دارید'
});`;

  readonly angularHtmlCode = `<span zen-t="welcome"></span>
<span zen-t="user.greeting" [zen-t-name]="userName()"></span>`;

  constructor() {
    effect(() => {
      ZenI18n.setLocale(this.currentLang());
    });
  }

  ngOnInit() {
    ZenI18n.load('fa', {
      'welcome': 'خوش آمدید',
      'user.greeting': 'سلام {{name}} عزیز',
      'cart.items': 'شما {{count}} آیتم دارید',
      'cart.items_plural': 'شما {{count}} آیتم در سبد دارید'
    });

    ZenI18n.load('en', {
      'welcome': 'Welcome',
      'user.greeting': 'Hello dear {{name}}',
      'cart.items': 'You have {{count}} item',
      'cart.items_plural': 'You have {{count}} items in cart'
    });
  }

  switchLang(lang: string) {
    this.currentLang.set(lang);
  }

  updateName(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.userName.set(value || 'پویا');
  }

  updateQuantity(event: Event) {
    const value = parseInt((event.target as HTMLInputElement).value, 10);
    this.itemQuantity.set(isNaN(value) ? 3 : value);
  }
}
export default ZenI18nDoc;
