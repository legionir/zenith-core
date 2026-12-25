import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-core-principles',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4 mb-6">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">اصول بنیادین</h1>
        <p class="text-slate-600 dark:text-slate-400">فلسفه وجودی، اصول طراحی اتمیک، استقلال از فریم‌ورک و استانداردهای کیفیت کیت رابط کاربری زنیث</p>
      </div>

      <!-- Interactive Pillar Selector Playground -->
      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">کاوشگر تعاملی ستون‌های معماری زنیث</h2>
          <div class="flex flex-wrap gap-2">
            @for (pillar of pillars; track pillar.id) {
              <button
                type="button"
                (click)="activePillar.set(pillar.id)"
                [class]="activePillar() === pillar.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-[#18181B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#27272A]'"
                class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                {{ pillar.title }}
              </button>
            }
          </div>
        </div>

        @for (pillar of pillars; track pillar.id) {
          @if (activePillar() === pillar.id) {
            <div class="rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#09090B] p-4 space-y-2">
              <div class="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                <span class="material-icons text-[18px]">{{ pillar.icon }}</span>
                <span>{{ pillar.title }}</span>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{{ pillar.summary }}</p>
              <div class="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 pt-1" dir="ltr">
                Contract: {{ pillar.contract }}
              </div>
            </div>
          }
        }
      </section>

      <div class="grid gap-6">
        <div class="bg-white dark:bg-[#121214] border border-slate-200 dark:border-[#27272A] rounded-xl p-6">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <span class="material-icons">speed</span>
            </div>
            <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">عملکرد در بالاترین سطح (Zoneless + Native DOM)</h3>
          </div>
          <p class="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            زنیث با استفاده از Web Components بومی و عدم وابستگی به Zone.js در انگولار، بالاترین نرخ فریم و کمترین سربار پردازشی را برای برنامه‌های مدرن و رندر سمت سرور (SSR) به ارمغان می‌آورد.
          </p>
        </div>

        <div class="bg-white dark:bg-[#121214] border border-slate-200 dark:border-[#27272A] rounded-xl p-6">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <span class="material-icons">architecture</span>
            </div>
            <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">معماری ماژولار و امن</h3>
          </div>
          <p class="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            استفاده از رویکرد اتمیک در مدیریت وضعیت، ارث‌بری یکپارچه از <code dir="ltr">ZenBaseElement</code> و پاکسازی خودکار لیسنرها در <code dir="ltr">disconnectedCallback()</code> تضمین‌کننده پایداری در برنامه‌های تک‌صفحه‌ای است.
          </p>
        </div>

        <div class="bg-white dark:bg-[#121214] border border-slate-200 dark:border-[#27272A] rounded-xl p-6">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <span class="material-icons">palette</span>
            </div>
            <h3 class="text-lg font-medium text-slate-900 dark:text-slate-200">طراحی منسجم RTL + Dual Theme</h3>
          </div>
          <p class="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            استفاده از توکن‌های طراحی یکپارچه CSS، پشتیبانی هم‌زمان از حالت روشن و تاریک و جداسازی جهت <code dir="ltr">LTR</code> برای بلوک‌های کد و داده‌های عددی در کنار رابط کاربری راست‌چین فارسی.
          </p>
        </div>
      </div>

      <zen-doc-api-table title="قراردادهای پایه و توکن‌های هسته" [rows]="apiRows" />

      <div class="space-y-4">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">نمونه پیاده‌سازی در Angular Standalone و HTML بومی</h2>
        <zen-code-block [code]="vanillaSnippet" language="html" />
        <zen-code-block [code]="angularSnippet" language="typescript" />
      </div>

      <zen-doc-notes
        ssrNote="تمامی کلاس‌های Custom Element پیش از تعریف بررسی SSR دارند (ZenBaseElement) تا در Node.js خطای HTMLElement/window ایجاد نشود."
        a11yNote="المان‌های تعاملی دارای نقش ARIA، مدیریت فوکوس بازگشتی و کلید Escape استاندارد هستند."
        edgeNote="ثبت المان‌ها از طریق registerZenithComponents() از خطای ثبت تکراری جلوگیری می‌کند (idempotent)."
      />
    </div>
  `,
})
export class CorePrinciples {
  readonly activePillar = signal<'perf' | 'security' | 'rtl'>('perf');

  readonly pillars = [
    {
      id: 'perf' as const,
      title: 'Zoneless & Web Components',
      icon: 'speed',
      summary: 'کامپوننت‌های زنیث مستقل از Zone.js اجرا می‌شوند و با Signals و Angular 21 SSR هماهنگ هستند.',
      contract: 'registerZenithComponents() + ChangeDetectionStrategy.OnPush',
    },
    {
      id: 'security' as const,
      title: 'XSS Hardening & Cleanup',
      icon: 'security',
      summary: 'تمامی مقادیر ورودی از escapeHtml و sanitizeUrl عبور می‌کنند و لیسنرها در disconnectedCallback پاک می‌شوند.',
      contract: 'ZenBaseElement + escapeHtml() + sanitizeUrl()',
    },
    {
      id: 'rtl' as const,
      title: 'RTL-First & Token Parity',
      icon: 'translate',
      summary: 'پشتیبانی بومی از فارسی، تاریخ جلالی و ارقام فارسی همراه با توکن‌های رنگ برای Light و Dark.',
      contract: ':root & [data-theme="dark"] + dir="ltr" code isolation',
    },
  ];

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'ZenBaseElement', kind: 'API', type: 'class', defaultValue: '—', description: 'کلاس پایه مشترک برای تمامی وب‌کامپوننت‌ها با پشتیبانی SSR و متدهای کمکی' },
    { name: 'escapeHtml(str)', kind: 'Method', type: 'string => string', defaultValue: '—', description: 'کدگذاری کاراکترهای خطرناک HTML پیش از درج در DOM' },
    { name: 'sanitizeUrl(url)', kind: 'Method', type: 'string => string', defaultValue: '"#"', description: 'اعتبارسنجی پروتکل لینک و مسدودسازی طرح‌های javascript: و data:' },
    { name: 'registerZenithComponents()', kind: 'Method', type: '() => void', defaultValue: '—', description: 'ثبت ایمن تمامی تگ‌های سفارشی <zen-*> در مرورگر' },
  ];

  readonly vanillaSnippet = `<script type="module">
  import { registerZenithComponents } from '@zenith/components';
  registerZenithComponents();
</script>
<zen-card title="سلام زنیث">رابط کاربری استاندارد بدون وابستگی فریم‌ورک</zen-card>`;

  readonly angularSnippet = `import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { registerZenithComponents } from '@zenith/components';

registerZenithComponents();

@Component({
  selector: 'app-welcome',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<zen-input [attr.value]="title()" label="عنوان"></zen-input>\`,
})
export class WelcomeComponent {
  readonly title = signal('زنیث ۲۱');
}`;
}
