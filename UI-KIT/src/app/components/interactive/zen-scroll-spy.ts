import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-scroll-spy-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-scroll-spy</h1>
        <p class="text-slate-600 dark:text-slate-400">ردیابی بخش فعال صفحه هنگام اسکرول و علامت‌گذاری لینک ناوبری</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-scroll-spy</code> بخش هدف با آیدی مشخص را
        از طریق <code class="font-mono" dir="ltr">IntersectionObserver</code> پایش کرده و کلاس فعال را به لینک اضافه می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">شبیه‌سازی بخش فعال</h2>
        <div class="flex flex-wrap gap-2">
          @for (sec of ['معرفی', 'ویژگی‌ها', 'مرجع API']; track sec) {
            <button
              type="button"
              (click)="activeSection.set(sec)"
              class="px-3 py-1.5 rounded-lg text-xs border transition-colors"
              [class.bg-indigo-600]="activeSection() === sec"
              [class.text-white]="activeSection() === sec"
              [class.border-indigo-600]="activeSection() === sec"
              [class.border-slate-300]="activeSection() !== sec"
              [class.dark:border-[#27272A]]="activeSection() !== sec"
            >
              {{ sec }}
            </button>
          }
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال کاربردی</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="پس از اجرای apply در مرورگر و بررسی IntersectionObserver فعال می‌شود."
        a11yNote="برای لینک فعال ناوبری در کنار کلاس ظاهری، بروزرسانی aria-current='location' توصیه می‌شود."
        edgeNote="محدوده ردیابی با rootMargin: '-50% 0px -50% 0px' تنظیم شده تا بخش مرکزی viewport فعال شناخته شود."
      />
    </div>
  `,
})
export class ZenScrollSpyDoc {
  readonly activeSection = signal('معرفی');

  readonly htmlExample = `<a zen-scroll-spy="section-about" zen-spy-class="text-indigo-500 font-semibold">
  درباره ما
</a>
<section id="section-about">...</section>

<script type="module">
  import { ZenScrollSpy } from 'zenith/directives/zen-scroll-spy';
  ZenScrollSpy.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-scroll-spy', kind: 'Attribute', type: 'string (element ID)', defaultValue: "''", description: 'شناسه (id) بخش هدف که دیده شدن آن بررسی می‌شود.' },
    { name: 'zen-spy-class', kind: 'Attribute', type: 'string (CSS classes)', defaultValue: "'zen-spy-active'", description: 'نام کلاس یا کلاس‌های اضافه‌شده هنگام فعال بودن بخش هدف.' },
    { name: 'ZenScrollSpy.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'راه‌اندازی ناظر برای تمام لینک‌های [zen-scroll-spy] داخل root.' },
  ];
}
