import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-smart-select-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-smart-select&gt;</h1>
        <p class="text-slate-400">فیلد انتخاب هوشمند و سفارشی (Smart Custom Selection Dropdown) مجهز به فیلتر جستجوی آنی، پشتیبانی از آیکون‌های متریال و توصیحات زیرعنوان برای هر گزینه، انیمیشن‌های روان و هدایت بهینه</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">انتخابگر روش‌های پرداخت و هاب ارزی</span>
          <span class="text-xs text-slate-500 font-mono">Animated Dropdown with Search</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">تسویه با درگاه واسط بانکی</h3>
            
            <zen-smart-select 
              id="playground-select"
              label="انتخاب درگاه اصلی" 
              placeholder="درگاه مورد نظر را انتخاب کنید..." 
              required
              searchable
              [attr.value]="selectedValue()"
              (change)="onChange($event)">
            </zen-smart-select>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button 
                (click)="toggleSearchable()" 
                [class]="'px-3 py-1.5 rounded text-xs transition-colors cursor-pointer select-none ' + (isSearchable() ? 'bg-indigo-600 text-white' : 'border border-[#27272A] text-slate-400')">
                حالت جستجو: {{ isSearchable() ? 'فعال' : 'غیرفعال' }}
              </button>
              <button 
                (click)="resetPlayground()" 
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاک کردن انتخاب
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>رویداد تغییر حالت (Reacting to Changes)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">State View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-3">
                <p class="text-slate-400">Selected Value: <span class="text-indigo-400 font-bold">"{{ selectedValue() }}"</span></p>
                <p class="text-slate-400">Active Option: <span class="text-slate-200">"{{ getActiveLabel() }}"</span></p>
                <div class="border-t border-[#27272A] pt-2 mt-2">
                  <p class="text-[10px] text-slate-500 leading-relaxed">
                    با کلیک روی گزینه‌های کشاب، رویدادی به اسم <code class="bg-[#18181B] px-1 py-0.5 rounded text-[#10B981]">change</code> صادر شده و مقدار آیدی انتخاب شده را به کنترلر یا فرم والد ارسال می‌نماید.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های کانتینر گزینشی (zen-smart-select Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع کاراکتر</th>
                <th class="p-3">پیش‌فرض</th>
                <th class="p-3 max-w-[300px]">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">برچسب متنی زیبای بالای کشاب گزینه‌ها</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'انتخاب کنید...'</td>
                <td class="p-3">پوشش متنی خاکستری در زمان خالی بودن فیلد گزینش</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">searchable</td>
                <td class="p-3">boolean</td>
                <td class="p-3">false</td>
                <td class="p-3">فعال کردن جعبه فیلترکننده پویای گزینه‌های داخل دراپ داون</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">شناسه انحصاری گزینه فعال شده فعلی فیلد</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Properties / Setup Info -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">پروپرتی‌های آرایه گزینه‌ها (ZenSelectOption Interface)</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <p class="text-sm text-slate-300 mb-3 leading-relaxed">برای معرفی گزینه‌ها، یک آرایه تحت اینترفیس زیر تهیه کرده و به پراپرتی <code class="text-indigo-400 font-mono">.options</code> المان شلیک کنید:</p>
          <zen-code-block language="typescript">
interface ZenSelectOption {{ '{' }}
  value: string;         // شناسه منحصر‌به‌فرد مقدار
  label: string;         // متن نمایشی اصلی گزینه
  description?: string;  // زیرعنوان توضیحی کوچک (اختیاری)
  icon?: string;         // نام آیکون متریال مانند payment/wallet (اختیاری)
{{ '}' }}
          </zen-code-block>
        </div>
      </div>

    </div>
  `
})
export class ZenSmartSelectDoc implements AfterViewInit {
  selectedValue = signal('zarinpal');
  isSearchable = signal(true);

  optionsData = [
    { value: 'zarinpal', label: 'زرین‌پال', description: 'انتقال سریع پایا با کمترین کارمزد تراکنش', icon: 'payments' },
    { value: 'saman', label: 'کیف‌پول سامان', description: 'متصل به حساب‌های منتخب ملی و ملت', icon: 'account_balance_wallet' },
    { value: 'shaparak', label: 'شاپرک الکترونیکی', description: 'تسویه رسمی سیستم فدرال شتاب تحت شاپ کانتینر', icon: 'security' },
    { value: 'nextpay', label: 'نکست‌پای آسان', description: 'دارای سوییچینگ خودکار میان بانک‌های عضو شتاب', icon: 'bolt' }
  ];

  ngAfterViewInit() {
    this.initOptions();
  }

  private initOptions() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-select') as
      | (HTMLElement & { options?: { value: string; label: string; description?: string; icon?: string }[] })
      | null;
    if (el) {
      el.options = this.optionsData;
    }
  }

  onChange(e: Event) {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    this.selectedValue.set(detail?.value || '');
  }

  getActiveLabel(): string {
    const active = this.optionsData.find(opt => opt.value === this.selectedValue());
    return active ? active.label : 'هیچ کدام';
  }

  toggleSearchable() {
    const nextVal = !this.isSearchable();
    this.isSearchable.set(nextVal);
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-select') as HTMLElement | null;
    if (el) {
      if (nextVal) {
        el.setAttribute('searchable', '');
      } else {
        el.removeAttribute('searchable');
      }
      setTimeout(() => this.initOptions(), 50);
    }
  }

  resetPlayground() {
    this.selectedValue.set('');
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-select') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
