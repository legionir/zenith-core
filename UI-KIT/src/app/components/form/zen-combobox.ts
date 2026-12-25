import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-combobox-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-combobox&gt;</h1>
        <p class="text-slate-400">کامبوباکس پیشرفته (Autocomplete Combobox) مجهز به قابلیت فیلتر پویا و خودکار، ورودی متنی آزاد و هماهنگ، بهینه‌سازی شده برای تعامل با کیبورد و لمس</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">جستجو و تکمیل خودکار (مکان‌های هدف یا شهرهای اصلی)</span>
          <span class="text-xs text-slate-500 font-mono">Dynamic Autocomplete Dropdown</span>
        </div>
        <div class="p-6 bg-[#09090b] grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center">
          
          <!-- Playground Input Panel -->
          <div class="w-full max-w-sm border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">مقصد ارسال مرسولات هاب</h3>
            
            <zen-combobox 
              id="playground-combobox"
              label="شهر مقصد" 
              placeholder="شهر مورد نظر را جستجو کنید..." 
              required
              [attr.value]="selectedValue()"
              (change)="onChange($event)">
            </zen-combobox>

            <div class="flex items-center gap-2 pt-2 justify-end">
              <button
                type="button"
                (click)="resetPlayground()"
                class="px-3 py-1.5 border border-[#27272A] text-slate-500 hover:text-slate-200 rounded text-xs transition-colors cursor-pointer select-none">
                پاک کردن کامبوباکس
              </button>
            </div>
          </div>

          <!-- Output Log Panel -->
          <div class="w-full max-w-sm bg-[#121214]/60 border border-[#27272A] rounded-lg p-5 min-h-[170px] flex flex-col justify-between space-y-4">
            <div>
              <h4 class="text-xs font-semibold text-slate-400 flex items-center justify-between select-none mb-3">
                <span>رویداد تغییر مقدار (Combobox Value State)</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-400 font-mono">State View</span>
              </h4>

              <div class="bg-[#09090B] border border-[#27272A] rounded p-4 font-mono text-xs space-y-3">
                <p class="text-slate-400">Selected Value ID: <span class="text-indigo-400 font-bold">"{{ selectedValue() }}"</span></p>
                <p class="text-slate-400">Active Location: <span class="text-slate-200">"{{ getActiveLabel() }}"</span></p>
                <div class="border-t border-[#27272A] pt-2 mt-2">
                  <p class="text-[10px] text-slate-500 leading-relaxed">
                    با تایپ متن یا انتخاب گزینه دلخواه از منوی بازشو، رویداد صادر شده فیلد والد را به روزرسانی می‌کند.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های المان (zen-combobox Attributes)</h2>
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
                <td class="p-3">برچسب متنی بالای کامبوباکس</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">placeholder</td>
                <td class="p-3">string</td>
                <td class="p-3">'جستجو یا انتخاب...'</td>
                <td class="p-3">متن راهنمای خاکستری رنگ داخل اینپوت سفارشی</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">value</td>
                <td class="p-3">string</td>
                <td class="p-3">''</td>
                <td class="p-3">شناسه منحصر به فرد گزینه فعال فعلی فیلد</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Properties / Setup Info -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ساختار گزینه‌های پیشنهادی (ZenComboboxOption Interface)</h2>
        <div class="p-4 bg-[#121214] border border-[#27272A] rounded-lg">
          <p class="text-sm text-slate-300 mb-3 leading-relaxed">برای مقداردهی گزینه‌های پیشنهادی کامبوباکس، از ساختار زیر استفاده کنید:</p>
          <zen-code-block language="typescript" [code]="tsSnippet"></zen-code-block>
        </div>
      </div>

      <zen-doc-notes
        ssrNote="تزریق لیست options از طریق خاصه جاوااسکریپتی در مرورگر (ngAfterViewInit) انجام و لیست بازشو در disconnectedCallback تمیز می‌شود."
        a11yNote="انتخاب گزینه‌ها با کلیدهای جهت‌نما و Enter و بستن منو با Escape یا کلیک بیرون پشتیبانی می‌شود."
        edgeNote="عناوین و توضیحات گزینه‌ها برای جلوگیری از XSS با escapeHtml رندر می‌شوند."
      />
    </div>
  `
})
export class ZenComboboxDoc implements AfterViewInit {
  readonly tsSnippet = `interface ZenComboboxOption {
  value: string;         // شناسه منحصر‌به‌فرد یا آیدی مقدار
  label: string;         // متن اصلی جهت نمایش و جستجو
  description?: string;  // متن تبیینی ظریف پایین گزینه (اختیاری)
}`;
  selectedValue = signal('tehran');

  optionsData = [
    { value: 'tehran', label: 'تهران', description: 'هاب مرکزی پایتخت و منطقه ۱ شهرداری' },
    { value: 'isfahan', label: 'اصفهان', description: 'شعبه جنوب هاب اصفهان خیابان چهارباغ' },
    { value: 'shiraz', label: 'شیراز', description: 'مرکز توزیع استان فارس و حومه' },
    { value: 'tabriz', label: 'تبریز', description: 'شعبه غرب تبریز دروازه تهران' },
    { value: 'mashhad', label: 'مشهد', description: 'ایستگاه مبادله شمال‌شرق سناباد' }
  ];

  ngAfterViewInit() {
    this.initOptions();
  }

  private initOptions() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-combobox') as
      | (HTMLElement & { options?: { value: string; label: string; description?: string }[] })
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

  resetPlayground() {
    this.selectedValue.set('');
    if (typeof document === 'undefined') return;
    const el = document.getElementById('playground-combobox') as (HTMLElement & { reset?: () => void }) | null;
    el?.reset?.();
  }
}
