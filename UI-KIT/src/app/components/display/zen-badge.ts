import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-badge-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-100 mb-2">نشان و بج گرافیکی — Badge Component</h1>
        <p class="text-slate-400">یک آیکون یا متن کوچک گرافیکی و جمع‌وجور جهت برجسته‌سازی وضعیت‌ها، برچسب‌ها، تعداد پیام‌ها، و ویژگی‌های شاخص در سیستم.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl flex items-center justify-center min-h-[175px] relative overflow-hidden">
            <div class="flex items-center gap-2 justify-center relative">
              @if (showParentDemo()) {
                <span class="text-xs text-slate-400 border border-slate-700/40 px-3 py-1.5 rounded bg-zinc-900 font-sans">پیام‌های دریافتی</span>
              }
              
              <!-- Web component under testing -->
              <zen-badge 
                [attr.variant]="playVariant()"
                [attr.size]="playSize()"
                [attr.shape]="playShape()"
                [attr.pulse]="playPulse() ? '' : null"
                [attr.dot]="playDot() ? '' : null">
                {{ playDot() ? '' : playContent() }}
              </zen-badge>
            </div>
          </div>
          
          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">کد تولید شده</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

        <!-- Playground Controls -->
        <div class="lg:col-span-2 bg-[#121214]/60 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span class="material-icons text-indigo-400">tune</span>
            تنظیمات و شخصی‌سازی نشان (Badge)
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Content (Text within) -->
            <div class="space-y-1.5 md:col-span-2">
              <label for="badge-play-content" class="text-xs font-bold text-slate-400">متن محتوای بج (Content)</label>
              <input id="badge-play-content" type="text" [value]="playContent()" (input)="onContentInput($event)" placeholder="مثلا: جدید، پرفروش، ۱۲+" [disabled]="playDot()" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors disabled:opacity-40">
            </div>

            <!-- Variant -->
            <div class="space-y-1.5">
              <label for="badge-play-variant" class="text-xs font-bold text-slate-400">تم رنگ‌بندی (Variant)</label>
              <select id="badge-play-variant" [value]="playVariant()" (change)="onVariantChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="default">معمولی / ترنسپرنت (default)</option>
                <option value="primary">رنگ اصلی بنفش (primary)</option>
                <option value="success">موفقیت‌آمیز سبز (success)</option>
                <option value="warning">هشدار نارنجی (warning)</option>
                <option value="destructive">مخرب قرمز (destructive)</option>
                <option value="info">اطلاعاتی آبی (info)</option>
              </select>
            </div>

            <!-- Size -->
            <div class="space-y-1.5">
              <label for="badge-play-size" class="text-xs font-bold text-slate-400">اندازه (Size)</label>
              <select id="badge-play-size" [value]="playSize()" (change)="onSizeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="sm">کوچک (sm)</option>
                <option value="md">متوسط (md)</option>
                <option value="lg">بزرگ (lg)</option>
              </select>
            </div>

            <!-- Shape -->
            <div class="space-y-1.5">
              <label for="badge-play-shape" class="text-xs font-bold text-slate-400">شکل هندسی بج (Shape)</label>
              <select id="badge-play-shape" [value]="playShape()" [disabled]="playDot()" (change)="onShapeChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors disabled:opacity-40">
                <option value="pill">بیضی کپسولی (pill)</option>
                <option value="rounded">مستطیلی دورگرد (rounded)</option>
              </select>
            </div>

            <!-- Checkboxes / Attribute Toggles -->
            <div class="space-y-2 pt-2 md:col-span-2">
              <span class="text-xs font-bold text-slate-400 block mb-1">ویژگی‌های تکمیلی (Attributes)</span>
              
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <!-- Dot mode -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="playDot()" (change)="toggleDot()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-300 select-none">نشانگر نقطه (dot)</span>
                </label>

                <!-- Pulse animation -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="playPulse()" (change)="togglePulse()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-300 select-none">پالس نوسانی (pulse)</span>
                </label>

                <!-- Parent demo simulator -->
                <label class="flex items-center gap-2 bg-[#18181B] p-2.5 rounded border border-[#27272A] hover:bg-[#202024] cursor-pointer transition-colors">
                  <input type="checkbox" [checked]="showParentDemo()" (change)="toggleParentDemo()" class="rounded border-slate-700 bg-[#121214] text-indigo-600 focus:ring-0">
                  <span class="text-xs font-medium text-slate-205 select-none">شبیه‌سازی هدر کادر</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Theme Variants Gallery -->
      <div class="space-y-4 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span class="material-icons text-indigo-400">palette</span>
          انواع تم‌های رنگی و بج‌های آماده (Theme Gallery)
        </h2>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
          <!-- Card 1: Standard tags -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 text-center">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">بج‌های معمولی و متنی (Pill Labels)</h3>
            <div class="flex items-center justify-center gap-2 flex-wrap">
              <zen-badge variant="default">توسعه هسته</zen-badge>
              <zen-badge variant="primary">جدید</zen-badge>
              <zen-badge variant="success">پرداخت موفق</zen-badge>
              <zen-badge variant="warning">در انتظار تایید</zen-badge>
              <zen-badge variant="destructive">خطای سیستمی</zen-badge>
              <zen-badge variant="info">بررسی مجدد</zen-badge>
            </div>
          </div>

          <!-- Card 2: Micro counts -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 text-center pb-6">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">شمارشگرهای اعلانات (Badge Counters)</h3>
            <div class="flex items-center justify-center gap-4">
              <div class="relative inline-block mt-1">
                <span class="material-icons text-slate-400 text-2xl">notifications</span>
                <zen-badge variant="destructive" size="sm" class="absolute -top-1.5 -right-1">۹</zen-badge>
              </div>
              
              <div class="relative inline-block mt-1">
                <span class="material-icons text-slate-400 text-2xl">mail_outline</span>
                <zen-badge variant="primary" size="sm" class="absolute -top-1 -right-1">+۹۹</zen-badge>
              </div>

              <div class="relative inline-block mt-1">
                <span class="material-icons text-slate-400 text-2xl">shopping_cart</span>
                <zen-badge variant="success" size="sm" class="absolute -top-1 -right-1">۲</zen-badge>
              </div>
            </div>
          </div>

          <!-- Card 3: Live Indicators -->
          <div class="bg-[#121214]/50 border border-[#27272A] rounded-xl p-5 space-y-4 text-center">
            <h3 class="text-xs font-semibold text-slate-400 border-b border-[#27272A] pb-2 w-full">نشانگرهای پالس زنده (Live Signal Dots)</h3>
            <div class="flex items-center justify-center gap-4">
              <div class="flex items-center gap-1.5">
                <zen-badge variant="success" dot pulse></zen-badge>
                <span class="text-[11px] text-slate-400 font-mono">LIVE / سبز</span>
              </div>
              <div class="flex items-center gap-1.5">
                <zen-badge variant="destructive" dot pulse></zen-badge>
                <span class="text-[11px] text-slate-400 font-mono">ERROR / قرمز</span>
              </div>
              <div class="flex items-center gap-1.5">
                <zen-badge variant="primary" dot pulse></zen-badge>
                <span class="text-[11px] text-slate-400 font-mono">SYNCING / بنفش</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">پارامترها و مستندات توسعه (API Reference)</h2>
        
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute / Tag</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد و جزییات پردازش</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">variant</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">'default'</td>
                <td class="py-3 px-4 font-sans text-right">رنگ تم پس‌زمینه و حاشیه؛ شامل: default، primary، success، warning، destructive، info.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">size</td>
                <td class="py-3 px-4 text-slate-300">'sm' | 'md' | 'lg'</td>
                <td class="py-3 px-4">'md'</td>
                <td class="py-3 px-4 font-sans text-right">اندازه کلی و پدینگ بیرونی بج.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">shape</td>
                <td class="py-3 px-4 text-slate-300">'pill' | 'rounded'</td>
                <td class="py-3 px-4">'pill'</td>
                <td class="py-3 px-4 font-sans text-right">شکال هندسی بج؛ کپسولی (pill) یا مستطیلی با لبه‌های ملایم (rounded).</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">dot</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">تبدیل به نقطه نشانگر اعلانات کوچک و رنگی بدون نوشته.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">pulse</td>
                <td class="py-3 px-4 text-slate-300">boolean (attribute)</td>
                <td class="py-3 px-4">false</td>
                <td class="py-3 px-4 font-sans text-right">افزودن انیمیشن پالس مواج و درخشان به نشانگرها جهت افزایش جلب توجه کاربر.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code Block Usage -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه اضافه کردن درون قالب HTML</h2>
        
        <zen-code-block language="html">
&lt;!-- بج ساده متنی --&gt;
&lt;zen-badge variant="primary"&gt;جدید&lt;/zen-badge&gt;

&lt;!-- بج مستطیلی دورگرد قرمز با نوشته عددی برای خط کش اعلانات --&gt;
&lt;zen-badge variant="destructive" shape="rounded" size="sm"&gt;۱۲&lt;/zen-badge&gt;

&lt;!-- نشانگر نقطه چشمک‌زن سبز برای حالت پخش زنده --&gt;
&lt;zen-badge variant="success" dot pulse&gt;&lt;/zen-badge&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenBadgeDoc {
  // Playground state signals
  readonly playVariant = signal<string>('primary');
  readonly playSize = signal<string>('md');
  readonly playShape = signal<string>('pill');
  readonly playPulse = signal<boolean>(true);
  readonly playDot = signal<boolean>(false);
  readonly playContent = signal<string>('بروزرسانی جدید');
  readonly showParentDemo = signal<boolean>(false);

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-badge`;
    code += `\n  variant="${this.playVariant()}"`;
    code += `\n  size="${this.playSize()}"`;
    
    if (!this.playDot()) {
      code += `\n  shape="${this.playShape()}"`;
    }
    if (this.playPulse()) {
      code += `\n  pulse`;
    }
    if (this.playDot()) {
      code += `\n  dot`;
    }
    
    if (this.playDot()) {
      code += `>\n</zen-badge>`;
    } else {
      code += `>\n  ${this.playContent()}\n</zen-badge>`;
    }
    return code;
  });

  // Playground handlers
  onContentInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.playContent.set(input.value);
  }

  onVariantChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playVariant.set(select.value);
  }

  onSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playSize.set(select.value);
  }

  onShapeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.playShape.set(select.value);
  }

  toggleDot() {
    this.playDot.update(v => !v);
  }

  togglePulse() {
    this.playPulse.update(v => !v);
  }

  toggleParentDemo() {
    this.showParentDemo.update(v => !v);
  }
}
