import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'zen-scroll-area-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-scroll-area</h1>
        <p class="text-slate-600 dark:text-slate-400">ناحیه اسکرول کنترل‌شده با امکان مخفی‌سازی نوار اسکرول</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        کامپوننت <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">&lt;zen-scroll-area&gt;</code> ارتفاع و عرض کانتینر اسکرول‌شونده را
        تنظیم کرده و در صورت نیاز نوار اسکرول را در مرورگرهای مدرن مخفی می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش ناحیه اسکرول</h2>
          <button type="button" (click)="hideBar.set(!hideBar())" class="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
            نوار اسکرول: {{ hideBar() ? 'مخفی' : 'نمایش' }}
          </button>
        </div>
        <zen-scroll-area height="140px" [attr.hide-scrollbar]="hideBar() ? '' : null" class="block rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] p-3">
          @for (line of [1, 2, 3, 4, 5, 6, 7]; track line) {
            <div class="py-1.5 text-xs text-slate-700 dark:text-slate-300 border-b border-slate-200/70 dark:border-[#27272A]/70 last:border-0">
              ردیف محتوای شماره {{ line }} داخل ناحیه اسکرول
            </div>
          }
        </zen-scroll-area>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="ابعاد و استایل اسکرول با ویژگی‌های استاندارد CSS اعمال می‌شوند و برای SSR ایمن است."
        a11yNote="برای دسترس‌پذیری کیبورد در صورت نیاز به اسکرول مستقل، tabindex='0' و region label را اضافه کنید."
        edgeNote="مخفی کردن نوار اسکرول (hide-scrollbar) همچنان اسکرول ماوس، تاچ و کیبورد را فعال نگه می‌دارد."
      />
    </div>
  `,
})
export class ZenScrollAreaDoc {
  readonly hideBar = signal(false);

  readonly htmlExample = `<zen-scroll-area height="300px" hide-scrollbar>
  <div>محتوای طولانی...</div>
</zen-scroll-area>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'height', kind: 'Attribute', type: 'CSS length', defaultValue: "'100%'", description: 'ارتفاع ناحیه قابل اسکرول.' },
    { name: 'width', kind: 'Attribute', type: 'CSS length', defaultValue: "'100%'", description: 'عرض ناحیه قابل اسکرول.' },
    { name: 'hide-scrollbar', kind: 'Attribute', type: 'boolean attribute', defaultValue: 'false', description: 'مخفی‌سازی ظاهری اسکرول‌بار بدون از کار انداختن اسکرول.' },
  ];
}
