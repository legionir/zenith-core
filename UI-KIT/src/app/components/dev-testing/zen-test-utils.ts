import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenTestUtils } from '@zenith/index';

interface TestResult {
  title: string;
  success: boolean;
  error?: string;
}

@Component({
  selector: 'app-zen-test-utils-doc',
  standalone: true,
  imports: [CommonModule, MatIconModule, ZenCodeBlock],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2 font-sans font-medium">ابزارهای تست (ZenTestUtils)</h1>
        <p class="text-slate-400 font-sans">تسهیل نوشتن واحدهای آزمون و سناریوهای تستی برای اعتبارسنجی DOM، دسترسی‌پذیری عالی (A11y) و وضعیت سیگنال‌ها.</p>
      </div>

      <!-- Main Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        
        <!-- Live Run Playground -->
        <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 space-y-6">
          <div class="flex items-center justify-between border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
            <h3 class="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
              <mat-icon class="text-sm">flaky</mat-icon>
              آزمون‌گر زنده مرورگر (In-Browser Test Runner)
            </h3>
            <button 
              (click)="runSuite()"
              class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all active:scale-95 flex items-center gap-1">
              <mat-icon class="text-xs">play_arrow</mat-icon>
              اجرای سناریوهای تست
            </button>
          </div>

          <p class="text-xs text-slate-400 leading-relaxed">
            کلیک روی دکمه فوق، کدهایی را به کمک متد <code class="text-pink-400 font-mono text-[11px]">ZenTestUtils.render()</code> رندر کرده و ادعاهای تستی را ارزیابی می‌کند:
          </p>

          <!-- Suite Results List -->
          <div class="space-y-3">
            @if (results().length === 0) {
              <div class="text-center py-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-xs">
                جهت ممیزی و ارزیابی ادعاهای تست، دکمه بالا را کلیک کنید.
              </div>
            } @else {
              @for (res of results(); track res.title) {
                <div 
                  [class]="res.success ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300' : 'bg-rose-950/20 border-rose-500/20 text-rose-300'"
                  class="flex items-start gap-2.5 p-3.5 border rounded-xl text-xs transition-opacity duration-300">
                  <mat-icon [class]="res.success ? 'text-emerald-400' : 'text-rose-400'" class="mt-0.5">
                    {{ res.success ? 'check_circle' : 'cancel' }}
                  </mat-icon>
                  <div class="space-y-1 flex-1">
                    <p class="font-bold text-slate-200">{{ res.title }}</p>
                    <p class="text-[11px] text-slate-400">نتیجه ادعا: {{ res.success ? 'عبور موفقیت‌آمیز (PASSED)' : 'شکست ادعا (FAILED)' }}</p>
                    @if (res.error) {
                      <pre class="bg-black/40 p-2 rounded text-[10px] text-rose-400 font-mono text-left overflow-x-auto mt-1" dir="ltr">{{ res.error }}</pre>
                    }
                  </div>
                </div>
              }
            }
          </div>
        </div>

        <!-- Documentation Details -->
        <div class="space-y-6">
          <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
              <mat-icon class="text-sm text-indigo-400">code</mat-icon>
              مثال استفاده از ابزار تست Zenith
            </h3>

            <p class="text-xs text-slate-400 leading-relaxed mb-4">
              نمونه‌ای از نوشتن آزمون‌های واحد سبک برای دکمه‌ها و فرم‌ها بدون نیاز به راه‌اندازی‌های سنگین:
            </p>

            <zen-code-block [code]="testUtilsSnippet" language="typescript"></zen-code-block>
          </div>

          <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
            <h3 class="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 border-b border-slate-200/10 dark:border-[#27272A]/40 pb-3">
              <mat-icon class="text-sm text-indigo-400">verified</mat-icon>
              لیست کامل متدهای ادعا (Assertions)
            </h3>

            <ul class="text-xs text-slate-400 space-y-2 leading-relaxed">
              <li><code class="text-pink-400 font-mono">ZenTestUtils.render(html)</code>: رندرگیری ایمن در سند مجاز مجازی.</li>
              <li><code class="text-pink-400 font-mono">ZenTestUtils.click(element)</code>: شبیه‌سازی کلیک واقعی با پشتیبانی کامل از Event propagation.</li>
              <li><code class="text-pink-400 font-mono">ZenTestUtils.fill(element, val)</code>: تکمیل فیلدهای ورودی و تحریک رویدادهای input/change.</li>
              <li><code class="text-pink-400 font-mono">ZenTestUtils.toBeAccessible(element)</code>: ادعای تضمین عدم وجود ارورهای دسترسی کدهای کاربر.</li>
              <li><code class="text-pink-400 font-mono">ZenTestUtils.hasFiredEvent(el, name)</code>: رصد دریافت پیام یا ثبت رویداد مشخص.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: []
})
export class ZenTestUtilsDoc {
  results = signal<TestResult[]>([]);

  testUtilsSnippet = `import { ZenTestUtils } from '@zenith/test';

describe('Zenith Button component tests', () => {
  it('should click correct button and log action', async () => {
    // 1. Render element
    const btn = await ZenTestUtils.render('<button class="active">کلیک کنید</button>');

    // 2. Assertions
    expect(ZenTestUtils.hasClass(btn, 'active')).toBe(true);

    // 3. Simulated Events
    await ZenTestUtils.click(btn);
    expect(ZenTestUtils.hasFiredEvent(btn, 'click')).toBe(true);

    // 4. Cleanup
    ZenTestUtils.cleanup();
  });
});`;

  async runSuite() {
    const list: TestResult[] = [];

    // Test 1: Class Check
    try {
      const el = await ZenTestUtils.render('<button class="btn btn-primary bg-indigo-600">زنیت</button>');
      const hasClass = ZenTestUtils.hasClass(el, 'btn-primary');
      list.push({
        title: 'بررسی کلاس استایل دکمه (hasClass)',
        success: hasClass,
        error: hasClass ? undefined : 'کلاس btn-primary روی عنصر یافت نشد'
      });
      ZenTestUtils.cleanup();
    } catch (e: unknown) {
      list.push({ title: 'بررسی کلاس استایل دکمه (hasClass)', success: false, error: e instanceof Error ? e.message : String(e) });
    }

    // Test 2: Click Simulation
    try {
      const el = await ZenTestUtils.render('<button>ثبت نام جدید</button>');
      await ZenTestUtils.click(el);
      const clicked = ZenTestUtils.hasFiredEvent(el, 'click');
      list.push({
        title: 'شبیه‌ساز و ارزیاب کلید در سیستم (click event verification)',
        success: clicked,
        error: clicked ? undefined : 'رویداد کلیک در شنودگر ثبت نگردید'
      });
      ZenTestUtils.cleanup();
    } catch (e: unknown) {
      list.push({ title: 'شبیه‌ساز و ارزیاب کلید در سیستم (click event verification)', success: false, error: e instanceof Error ? e.message : String(e) });
    }

    // Test 3: Fill/Inputs Validation
    try {
      const el = await ZenTestUtils.render('<input type="text" value="" id="txt-username" />') as HTMLInputElement;
      await ZenTestUtils.fill(el, 'amir_zenith');
      const valCorrect = el.value === 'amir_zenith';
      list.push({
        title: 'ارزیابی خودکار پرکردن فیلد ورودی متن (fill input assertion)',
        success: valCorrect,
        error: valCorrect ? undefined : 'مقدار ورودی مچ نشده است'
      });
      ZenTestUtils.cleanup();
    } catch (e: unknown) {
      list.push({ title: 'ارزیابی خودکار پرکردن فیلد ورودی متن (fill input assertion)', success: false, error: e instanceof Error ? e.message : String(e) });
    }

    // Test 4: Accessibility Failure Test Case (Critical issue missing alt)
    try {
      const el = await ZenTestUtils.render('<img src="avatar.jpg" />'); // Fail on alt
      const accessible = await ZenTestUtils.toBeAccessible(el);
      list.push({
        title: 'ارزیاب دسترسی‌پذیری - تصویر بدون alt (a11y validation fail check)',
        success: !accessible, // It's expected to be not accessible! So success=true if is NOT accessible.
        error: accessible ? 'تصویر فاقد صفت alt تایید شد درحالی که خطا دارد!' : undefined
      });
      ZenTestUtils.cleanup();
    } catch (e: unknown) {
      list.push({ title: 'ارزیاب دسترسی‌پذیری - تصویر بدون alt', success: false, error: e instanceof Error ? e.message : String(e) });
    }

    this.results.set(list);
  }
}
export default ZenTestUtilsDoc;
