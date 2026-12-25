import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-voice-input-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-voice-input&gt;</h1>
        <p class="text-slate-400">فیلد کاملاً آماده دریافت دستورات یا اطلاعات به صورت صوتی (Web Speech Speech-to-Text Component) با همگام‌سازی آنی ترنسکریپت، نمایشگر پویای موج‌های صوتی تعاملی (Audio Waveform Active Indicators) و پشتیبانی از گویش شیرین پارسی و انگلیسی</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">درگاه تعاملی گفتار صوتی به متن فارسی</span>
          <span class="text-xs text-slate-500 font-mono">Web Speech Recognition Input</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">یادداشت صوتی روزانه</h3>
            
            <zen-voice-input 
              id="playground-voiceinput"
              label="تایپ صوتی هوشمند" 
              lang="fa-IR"
              placeholder="برای ضبط متن صحبت خود دکمه رادیویی میکروفون را کلیک کنید..."
              required
              [attr.value]="voiceValue()"
              (change)="onChange($event)">
            </zen-voice-input>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاکسازی متن خروجی
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>نمای پیش‌نمایش واژگان استخراج شده (Processed Voice Transcript)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">Raw State</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs flex flex-col items-start justify-center min-h-[160px] relative">
                @if (voiceValue()) {
                  <p class="text-slate-200 leading-relaxed text-right w-full"> "{{ voiceValue() }}" </p>
                  <div class="mt-4 border-t border-[#27272A] pt-2 w-full">
                    <span class="text-[9px] text-[#10B981] font-sans flex items-center gap-1">
                      <span class="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-ping"></span>
                      <span>متن با موفقیت به سیستم ارسال گردید.</span>
                    </span>
                  </div>
                } @else {
                  <span class="text-slate-600 text-center text-xs leading-relaxed w-full">با زدن روی کلید میکروفون و اتمام سخن خود، متن تصحیح‌شده و تحلیل گفتار در این بخش پدیدار خواهد شد.</span>
                }
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 font-sans">ویژگی‌های کانتینر تایپ صوتی (zen-voice-input Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیحات پارامتری</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">'ورودی صوتی (Voice Input)'</td>
                <td class="p-3">برچسب یا راهنمای متنی زیبای بالای المان صوتی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">lang</td>
                <td class="p-3">string</td>
                <td class="p-3">'fa-IR'</td>
                <td class="p-3">شناسه زبانی مورد نظر جهت تفسیر گفتار (پشتیبانی از 'fa-IR', 'en-US' و غیره)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">رشته متنی تشخیص داده شده نهایی از پردازش فرکانس گفتار صوتی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">disabled</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">غیرفعال‌سازی دکمه استارت ضبط صدا و ممانعت از باز شدن درگاه‌های صوتی مرورگر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Usage Instructions -->
      <div class="my-8 space-y-4">
        <h2 class="text-lg font-semibold text-slate-100 mb-2">طرز استفاده درون کدهای پلتفرم</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <zen-code-block language="html">
&lt;zen-voice-input 
  label="شرح صوتی خرابی سیستم" 
  lang="fa-IR" 
  placeholder="لطفاً شرح خرابی را با گفتار بیان کنید..." 
  required&gt;
&lt;/zen-voice-input&gt;
          </zen-code-block>
        </div>
      </div>

    </div>
  `
})
export class ZenVoiceInputDoc {
  voiceValue = signal('');

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.voiceValue.set(detail?.value || '');
  }

  resetPlayground() {
    this.voiceValue.set('');
    const el = document.getElementById('playground-voiceinput') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
