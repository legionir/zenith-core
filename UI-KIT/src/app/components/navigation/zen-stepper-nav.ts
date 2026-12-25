import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-stepper-nav-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-stepper-nav&gt;</h1>
        <p class="text-slate-400">نمایشگر و مربی گام به گام مراحل (Stepper) جهت فرآیندهای ثبت‌نام، خرید اینترنتی چندمرحله‌ای با قابلیت کنترل پویا</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده همراه با دکمه کنترل پویا</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-6 items-center justify-center">
          
          <!-- Steper Dynamic Controller Demo  -->
          <div class="w-full max-w-xl border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-6">
            <h3 class="text-xs font-semibold text-slate-500">حالت افقی پویا (گام فعلی: {{ currentStep() }})</h3>
            
            <zen-stepper-nav [attr.current]="currentStep()">
              <zen-step label="اطلاعات خرید" description="سبد محصولات"></zen-step>
              <zen-step label="آدرس ارسال" description="محل تحویل مرسوله"></zen-step>
              <zen-step label="درگاه پرداخت" description="بانک سامان"></zen-step>
            </zen-stepper-nav>

            <div class="flex justify-between items-center pt-4 border-t border-[#27272A]/80">
              <button
                type="button"
                (click)="prevStep()"
                [disabled]="currentStep() === 1"
                class="px-4 py-2 text-xs border border-[#27272A] hover:bg-[#27272A]/50 text-slate-300 rounded disabled:opacity-40 disabled:pointer-events-none cursor-pointer">
                گام قبلی
              </button>
              <button
                type="button"
                (click)="nextStep()"
                [disabled]="currentStep() === 3"
                class="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded disabled:opacity-40 disabled:pointer-events-none cursor-pointer">
                گام بعدی
              </button>
            </div>
          </div>

          <!-- Stepper Vertical Mode -->
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-500 mb-2">حالت عمودی (vertical)</h3>
            
            <zen-stepper-nav current="2" vertical>
              <zen-step label="ساخت حساب کاربری" description="کاربر جدید وارد گردید"></zen-step>
              <zen-step label="اعتبارسنجی تلفن" description="ارسال رمزعبور پیامکی"></zen-step>
              <zen-step label="بررسی مدارک" description="تایید احراز هویت هوشمند"></zen-step>
            </zen-stepper-nav>
          </div>

        </div>
      </div>

      <!-- Item API Documentation Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر اصلی (zen-stepper-nav Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3">مقدار پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">current</td>
                <td class="p-3">number | string</td>
                <td class="p-3">'1'</td>
                <td class="p-3">گام فعال جاری فرآیند (بر پایه ایندکس یک شروع می‌شود)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">vertical</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">تغییر جهت نمایش فرآیندها از افقی به ساختار درختی عمودی</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Item Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های المان فرزند (zen-step Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3 max-w-[350px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">عنوان اصلی گام یا اسم فرآیند</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">description</td>
                <td class="p-3">string</td>
                <td class="p-3">توضیحات کوتاه یا وضعیت فرعی زیر عنوان گام</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال استفاده اعلانی همراه با زیرگروه‌ها (HTML)</h2>
        <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="با تغییر مقدار صفت current در کلاینت، وضعیت گام‌های تکمیل‌شده و فعال بلافاصله بروزرسانی می‌شود."
        a11yNote="گام‌های تکمیل‌شده با رنگ و نشان تیک متمایز می‌شوند و متن توضیحات با کنتراست بالا نمایش می‌یابد."
        edgeNote="برای فرم‌های دارای بیش از ۴ مرحله در صفحات موبایل (375px)، استفاده از صفت vertical خوانایی بهتری ایجاد می‌کند."
      />
    </div>
  `
})
export class ZenStepperNavDoc {
  readonly htmlSnippet = `<zen-stepper-nav current="2">
  <zen-step label="ثبت سفارش" description="گام اول"></zen-step>
  <zen-step label="پرداخت وجه" description="گام دوم"></zen-step>
  <zen-step label="تحویل" description="گام آخر"></zen-step>
</zen-stepper-nav>`;
  currentStep = signal(1);

  nextStep() {
    this.currentStep.update(val => Math.min(val + 1, 3));
  }

  prevStep() {
    this.currentStep.update(val => Math.max(val - 1, 1));
  }
}
