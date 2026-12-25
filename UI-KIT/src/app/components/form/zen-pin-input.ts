import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-pin-input-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-pin-input&gt;</h1>
        <p class="text-slate-400">ورودی کد امنیتی و رمز عبور بانکی عددی (PIN) دارای قابلیت پنهان‌سازی مقتدرانه ورودی‌ها (Masking) و کنترل خودکار کیبورد و جابه جایی فوکوس</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده درگاه امنیتی رمز دوم بانک</span>
          <span class="text-xs text-slate-500">موبایل‌محور LTR/RTL</span>
        </div>
        
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Sample Interactive PIN Box -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-5 text-center">
            <span class="material-icons text-indigo-500 text-3xl">lock</span>
            <div class="space-y-1">
              <h4 class="text-xs font-semibold text-slate-200">رمز کارت بانکی را وارد نمایید</h4>
              <p class="text-[10px] text-slate-500">کد امنیتی ۵ رقمی کارت خود را به صورت پنهان وارد کنید.</p>
            </div>

            <!-- PIN Component instance -->
            <div class="py-2">
              <zen-pin-input 
                id="sh-pin" 
                length="5" 
                [attr.mask]="isMasked() ? 'true' : 'false'"
                [attr.value]="pinValue()"
                (input)="onPinInput($event)"
                (zen-complete)="onPinComplete($event)"
              ></zen-pin-input>
            </div>

            <div class="flex items-center justify-between text-[11px] pt-2 border-t border-[#27272A]/50 select-none">
              <button
                type="button"
                (click)="toggleMask()"
                class="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1">
                <span class="material-icons text-[12px]">{{ isMasked() ? 'visibility' : 'visibility_off' }}</span>
                <span>{{ isMasked() ? 'نمایش کاراکترها' : 'پنهان‌سازی مجدد' }}</span>
              </button>

              <button
                type="button"
                (click)="resetPin()"
                class="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer">
                پاکسازی کل صفحه فیلد
              </button>
            </div>
          </div>

          <!-- Log Reflection Monitor -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] space-y-4">
            <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none">
              <span>دیده‌بان رویداد امنیتی</span>
              <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Secret Listener</span>
            </h4>

            <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-2">
              <p class="text-slate-400">Current Code: <span class="text-[#F43F5E] font-semibold">"{{ pinValue() }}"</span></p>
              <p class="text-slate-400">Status: 
                @if (isComplete()) {
                  <span class="text-emerald-400 font-semibold bg-emerald-950/40 px-2 py-0.5 rounded">ارسال شد</span>
                } @else {
                  <span class="text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded">نامکمل...</span>
                }
              </p>
              
              @if (isComplete()) {
                <p class="text-emerald-400 text-[10px] leading-relaxed border-t border-[#27272A] pt-2 mt-2">
                  ✓ رمز شما به صورت امن ثبت گردید و رویداد <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#F43F5E]">zen-complete</code> صادر یافت.
                </p>
              }
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر رمزبور (zen-pin-input Attributes)</h2>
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
                <td class="p-3 font-mono text-[#F43F5E] select-all">length</td>
                <td class="p-3">number | string</td>
                <td class="p-3">4</td>
                <td class="p-3">تعداد نویسه‌ها و کادر تفکیکی رمزوور عددی (PIN)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">mask</td>
                <td class="p-3">boolean</td>
                <td class="p-3">true</td>
                <td class="p-3">ستاره‌گذاری و تبدیل فیلد به فرم پنهان رمز عبور (Password Mode)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته رمز عبوری ثبت شده توسط کاربر به صورت بایند دوطرفه پویا</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی و قفل فیلدهای رمز عبور</td>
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
            <p class="text-slate-200 font-semibold font-mono text-[#10B981]">zen-complete</p>
            <p class="text-slate-400 mt-1">پس از درج موفقیت‌آمیز آخرین رقم از رمز عبور صادر شده و مقدار پین را در قالب جزئیات واگذار می‌نماید:</p>
            <pre class="bg-[#18181B] p-2.5 rounded text-xs text-slate-300 font-mono mt-1 select-all">event.detail = &#123; value: '18925' &#125;</pre>
          </div>
        </div>
      </div>

      <div class="prose prose-invert prose-slate max-w-none">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">مثال اعلانی ساده (HTML)</h2>
        <zen-code-block language="html" [code]="htmlSnippet"></zen-code-block>
      </div>

      <zen-doc-notes
        ssrNote="تولید خانه‌های ورودی و مدیریت فوکوس خودکار تنها در محیط مرورگر انجام می‌شود."
        a11yNote="پشتیبانی از جابجایی خودکار فوکوس به چپ/راست با Backspace، چسباندن (Paste) یکجا و ترتیب چپ‌به‌راست ارقام."
        edgeNote="حالت mask به‌صورت پیش‌فرض نوع ورودی را روی password تنظیم می‌کند تا در حضور دیگران مخفی بماند."
      />
    </div>
  `
})
export class ZenPinInputDoc {
  readonly htmlSnippet = `<zen-pin-input length="4" mask="true"></zen-pin-input>`;
  pinValue = signal('');
  isComplete = signal(false);
  isMasked = signal(true);

  onPinInput(event: Event) {
    const target = event.target as HTMLInputElement | null;
    this.pinValue.set(target?.value || '');
    this.isComplete.set(false);
  }

  onPinComplete(event: Event) {
    const detail = (event as CustomEvent<{ value?: string }>).detail;
    this.pinValue.set(detail?.value || '');
    this.isComplete.set(true);
  }

  toggleMask() {
    this.isMasked.update(val => !val);
  }

  resetPin() {
    this.pinValue.set('');
    this.isComplete.set(false);
    
    const element = document.getElementById('sh-pin') as (HTMLElement & { reset?: () => void }) | null;
    element?.reset?.();
  }
}
