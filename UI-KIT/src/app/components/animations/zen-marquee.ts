import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocApiRow, ZenDocApiTable, ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  imports: [ZenCodeBlock, ZenDocApiTable, ZenDocNotes],
  selector: 'zen-marquee-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8" dir="rtl">
      <div class="border-b border-slate-200 dark:border-[#27272A] pb-4">
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">zen-marquee</h1>
        <p class="text-slate-600 dark:text-slate-400">حرکت پیوسته و نامحدود محتوا به‌صورت افقی</p>
      </div>

      <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        دایرکتیو <code class="font-mono text-rose-600 dark:text-rose-400" dir="ltr">zen-marquee</code> با تزریق استایل کی‌فریم یکتا و تکرار محتوا،
        نوار اعلان یا خبر متحرک بدون پرش تولید می‌کند.
      </p>

      <section class="rounded-2xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">پیش‌نمایش وضعیت</h2>
          <button type="button" (click)="paused.set(!paused())" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white">
            {{ paused() ? 'ادامه حرکت' : 'توقف موقت' }}
          </button>
        </div>
        <div class="overflow-hidden rounded-xl border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#18181B] px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
          وضعیت فعلی نوار اعلان: {{ paused() ? 'متوقف شده (Paused)' : 'در حال حرکت افقی (Running)' }}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">مثال استفاده</h2>
        <zen-code-block language="html" [code]="htmlExample" />
      </section>

      <zen-doc-api-table [rows]="apiRows" />

      <zen-doc-notes
        ssrNote="تزریق تگ <style id='zen-marquee-styles'> تنها در محیط مرورگر توسط apply انجام می‌شود."
        a11yNote="برای اعلان‌های متحرک، امکان توقف یا احترام به prefers-reduced-motion را در طراحی لحاظ کنید."
        edgeNote="محتوای درون المان به‌صورت دو نسخه پشت‌سرهم تکرار می‌شود تا حلقه بدون شکاف نمایش داده شود."
      />
    </div>
  `,
})
export class ZenMarqueeDoc {
  readonly paused = signal(false);

  readonly htmlExample = `<div zen-marquee="12s" data-zen-direction="normal">
  اطلاعیه جدید نسخه ۲.۴ منتشر شد • پشتیبانی کامل از RTL
</div>

<script type="module">
  import { ZenMarquee } from 'zenith/directives/zen-marquee';
  ZenMarquee.apply(document.body);
</script>`;

  readonly apiRows: readonly ZenDocApiRow[] = [
    { name: 'zen-marquee', kind: 'Attribute', type: 'CSS duration', defaultValue: "'20s'", description: 'مدت زمان یک چرخه کامل حرکت افقی (مثلاً 10s یا 20s).' },
    { name: 'data-zen-direction', kind: 'Attribute', type: "'normal' | 'reverse' | 'alternate'", defaultValue: "'normal'", description: 'جهت حرکت انیمیشن CSS.' },
    { name: 'ZenMarquee.apply(root)', kind: 'Method', type: '(root: HTMLElement) => void', defaultValue: '-', description: 'راه‌اندازی نوار متحرک روی المان‌های [zen-marquee] داخل root.' },
  ];
}
