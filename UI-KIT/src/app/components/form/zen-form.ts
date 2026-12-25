import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-form-doc',
  standalone: true,
  imports: [ZenCodeBlock, JsonPipe, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-form&gt;</h1>
        <p class="text-slate-400">کانتینر هوشمند مدیریت فرم‌ها جهت اعتبارسنجی خودکار، تجمیع‌سازی داده‌های خروجی (JSON serialization) و هدایت رویداد ارسال ارگانیک</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده همراه با اعتبارسنجی پویا</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          
          <!-- Sample Form Box -->
          <div class="border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">فرم ورود به سامانه</h3>
            
            <zen-form 
              id="showcase-form" 
              [attr.loading]="isLoading() ? '' : null"
              (zen-submit)="onFormSubmit($event)"
              (zen-error)="onFormError($event)"
            >
              <div class="space-y-4">
                <zen-input label="آدرس ایمیل" name="email" type="email" placeholder="example@domain.com" required></zen-input>
                <zen-input label="کلمه عبور" name="password" type="password" placeholder="••••••••" required></zen-input>
                
                <div class="flex items-center justify-between pt-2">
                  <label class="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                    <input type="checkbox" name="remember" value="true" class="rounded border-[#27272A] bg-[#09090B] text-indigo-600 focus:ring-0" />
                    <span>مرا به خاطر بسپار</span>
                  </label>
                  <a class="text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer">فراموشی رمز عبور؟</a>
                </div>

                <div class="pt-2">
                  <button 
                    type="submit" 
                    [disabled]="isLoading()"
                    class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50">
                    @if (isLoading()) {
                      <span class="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                      در حال بررسی...
                    } @else {
                      <span class="material-icons text-white text-sm">login</span>
                      ورود به حساب کاربری
                    }
                  </button>
                </div>
              </div>
            </zen-form>
          </div>

          <!-- Submitted Data Log Panel -->
          <div class="space-y-4 h-full flex flex-col justify-between">
            <div class="bg-[#18181b] border border-[#27272a] rounded-lg p-5 flex-grow min-h-[180px]">
              <h4 class="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2 select-none">
                <span class="w-2 h-2 rounded-full" [class.bg-emerald-500]="isSuccess()" [class.bg-slate-600]="!isSuccess()"></span>
                دیباگر خروجی داده‌های فرم (JSON)
              </h4>
              
              @if (submittedData()) {
                <pre class="text-xs text-emerald-400 font-mono bg-[#09090B] p-4 rounded border border-emerald-920/40 select-all overflow-x-auto">{{ submittedData() | json }}</pre>
              } @else if (errorStatus()) {
                <div class="p-4 rounded border border-rose-950 bg-rose-950/20 text-xs text-rose-400">
                  {{ errorStatus() }}
                </div>
              } @else {
                <div class="h-40 flex items-center justify-center text-xs text-slate-500 italic">
                  هنوز داده‌ای ارسال نشده است. فرم را تکمیل کرده و دکمه ورود را بزنید.
                </div>
              }
            </div>

            @if (submittedData()) {
              <button
                type="button"
                (click)="clearLogs()"
                class="px-4 py-2 border border-[#27272A] text-slate-400 hover:text-slate-100 hover:bg-[#27272A]/40 text-xs rounded transition-colors cursor-pointer select-none">
                پاکسازی لاگ‌ها
              </button>
            }
          </div>

        </div>
      </div>

      <!-- Attributes documentation -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر فرم (zen-form Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع داده‌ای</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">loading</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی دکمه سابمیت و نمایش انیمیشن لودینگ درون آن ملحق شده به فرم</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال ساختن دسته جمعی تمام فیلدهای ورودی درون فرم به صورت همزمان</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Methods documentation -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">توابع و متدها (JavaScript API Methods)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">متد</th>
                <th class="p-3">آرگومان‌ها</th>
                <th class="p-3 text-left">نوع خروجی</th>
                <th class="p-3">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">&nbsp;getFormData()</td>
                <td class="p-3">ندارد</td>
                <td class="p-3 text-left font-mono text-slate-500">Record&lt;string, any&gt;</td>
                <td class="p-3">استخراج و سریالی کردن داده‌های تمام فیلدهای درونی به شکل JSON</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">&nbsp;validateForm()</td>
                <td class="p-3">ندارد</td>
                <td class="p-3 text-left font-mono text-slate-500">boolean</td>
                <td class="p-3">اعتبارسنجی تمام المان‌های ورودی نیتیو و سفارشی و برگرداندن وضعیت نهایی صحت مدرک</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#10B981] select-all">&nbsp;reset()</td>
                <td class="p-3">ندارد</td>
                <td class="p-3 text-left font-mono text-slate-500">void</td>
                <td class="p-3">پاکسازی تمام فیلدها و خطاهای ظاهری و خالی کردن مقادیر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Events -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">رویدادها (Events)</h2>
        <div class="p-4 border border-[#27272A] bg-[#121214] rounded-lg space-y-4 text-sm">
          <div>
            <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-submit</p>
            <p class="text-slate-400 mt-1">به محض زدن دکمه سابمیت و به شرط صحت تمام اعتبارسنجی‌ها شلیک می‌شود و داده‌های فرم را ارسال می‌کند:</p>
            <pre class="bg-[#18181B] p-2.5 rounded text-xs text-slate-300 font-mono mt-1 select-all">event.detail = &#123; data: &#123; email: '...', password: '...' &#125; &#125;</pre>
          </div>
          <div class="border-t border-[#27272A] pt-4">
            <p class="text-slate-200 font-semibold font-mono text-[#F43F5E]">zen-error</p>
            <p class="text-slate-400 mt-1">هنگامی که اعتبارسنجی فیلدهای فرم با شکست مواجه شود منتشر می‌گردد.</p>
          </div>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">نمونه کد پیاده‌سازی فرم تعاملی با کنترل سفارشی (HTML)</h2>
        <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="رهگیری رویداد submit و فراخوانی validate() روی فرزندان سفارشی تنها در مرورگر انجام می‌شود."
        a11yNote="اولین فیلد دارای خطا هنگام ارسال نامعتبر مشخص شده و فرم‌های بومی با کلید Enter نیز ارسال می‌شوند."
        edgeNote="هنگام فعال بودن صفت loading یا disabled ارسال مجدد مسدود می‌شود تا از ثبت تکراری جلوگیری گردد."
      />
    </div>
  `
})
export class ZenFormDoc {
  readonly htmlSnippet = `<zen-form id="user-form">
  <zen-input label="نام کاربری" name="username" required></zen-input>
  <zen-input label="ایمیل" name="email" type="email" required></zen-input>
  <button type="submit">ثبت نام</button>
</zen-form>`;
  isLoading = signal(false);
  isSuccess = signal(false);
  submittedData = signal<Record<string, unknown> | null>(null);
  errorStatus = signal<string | null>(null);

  onFormSubmit(event: Event) {
    const detail = (event as CustomEvent<{ data?: Record<string, unknown> }>).detail;
    this.isLoading.set(true);
    this.errorStatus.set(null);
    this.submittedData.set(null);

    // Simulate API submission delay
    setTimeout(() => {
      this.isLoading.set(false);
      this.isSuccess.set(true);
      this.submittedData.set(detail?.data ?? null);
    }, 1500);
  }

  onFormError(event: Event) {
    const detail = (event as CustomEvent<{ message?: string }>).detail;
    this.isSuccess.set(false);
    this.errorStatus.set(detail?.message || 'خطا در ثبت اطلاعات.');
  }

  clearLogs() {
    this.isSuccess.set(false);
    this.submittedData.set(null);
    this.errorStatus.set(null);
    
    // Reset the dom component
    const form = document.getElementById('showcase-form') as (HTMLElement & { reset?: () => void }) | null;
    form?.reset?.();
  }
}
