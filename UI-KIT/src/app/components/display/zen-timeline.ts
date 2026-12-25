import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZenCodeBlock } from '../shared/zen-code-block';

@Component({
  selector: 'app-zen-timeline-doc',
  standalone: true,
  imports: [CommonModule, ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <!-- Header Section -->
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-bold tracking-tight text-slate-100 mb-2">زمان‌بند و خط زمانی — Timeline Component</h1>
        <p class="text-slate-400">یک روش گرافیکی، زنجیره‌ای و بسیار شکیل برای تشریح لاگ کارکرد پروژه، وضعیت تحویل مرسولات پستی، تاریخچه‌ها و ترتیب مراحل اجرایی کارهای موازی.</p>
      </div>

      <!-- Live Interactive Demo & Playground -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        <!-- Live Preview Component -->
        <div class="lg:col-span-1 space-y-4">
          <h2 class="text-sm font-semibold text-slate-350">پیش‌نمایش زنده وب‌کامپوننت</h2>
          <div class="bg-[#121214]/40 border border-[#27272A] p-6 rounded-xl min-h-[300px] relative overflow-hidden">
            <!-- Web component under testing -->
            <zen-timeline 
              [attr.layout]="playLayout()"
              [attr.line-style]="playLineStyle()">
              
              <zen-timeline-item 
                title="طراحی و نیازمندی‌ها" 
                description="تحلیل سناریو، طراحی ماکت‌های اولیه و تایید معماری" 
                time="۱۴۰۲/۰۱/۱۵"
                status="completed"
                icon="fact_check">
              </zen-timeline-item>

              <zen-timeline-item 
                title="توسعه فاز اول هسته اصلی" 
                description="پیاده‌سازی سازوکار کامپوننت‌های ردیف اول و ثبت ساختار Zenith" 
                time="۱۴۰۲/۰۲/۱۰"
                status="active"
                icon="developer_mode">
              </zen-timeline-item>

              <zen-timeline-item 
                title="تست تضمین کیفیت (QA)" 
                description="اجرای بهینه یوزکیس‌ها، تست‌های یکپارچگی اتم با فریمورک" 
                time="۱۴۰۲/۰۳/۰۱"
                status="pending"
                icon="bug_report">
              </zen-timeline-item>

            </zen-timeline>
          </div>
          
          <div class="bg-[#18181B] border border-[#27272A]/50 rounded-lg p-4">
            <h3 class="text-xs font-semibold text-slate-400 mb-2">ساختار ساخت کدهای پدر</h3>
            <pre class="bg-[#09090B] p-3 rounded font-mono text-xs text-indigo-350 overflow-x-auto text-left" dir="ltr">{{ generatedCode() }}</pre>
          </div>
        </div>

        <!-- Playground Controls -->
        <div class="lg:col-span-2 bg-[#121214]/60 border border-[#27272A] rounded-xl p-6 space-y-4">
          <h2 class="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span class="material-icons text-indigo-400">tune</span>
            تنظیمات چیدمان و خطوط اتصالات
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Layout Orientation -->
            <div class="space-y-1.5">
              <label for="timeline-play-layout" class="text-xs font-bold text-slate-400">نحوه چیدمان (layout)</label>
              <select id="timeline-play-layout" [value]="playLayout()" (change)="onLayoutChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="left">نقطه و خط چپ — متون راست (left)</option>
                <option value="right">نقطه و خط راست — متون چپ (right)</option>
                <option value="alternate">یکی در میان (alternate — دسکتاپ قرینه)</option>
              </select>
              <span class="text-[10px] text-slate-500 block">حالت alternate در صفحه‌نمایش‌های کوچک برای رسپانسیو بهتر اتوماتیک به حالت چپ سوئیچ می‌کند.</span>
            </div>

            <!-- Line Border Style -->
            <div class="space-y-1.5">
              <label for="timeline-play-line" class="text-xs font-bold text-slate-400">نوع خط لوله رابط (line-style)</label>
              <select id="timeline-play-line" [value]="playLineStyle()" (change)="onLineStyleChange($event)" class="w-full px-3 py-2 text-xs rounded border border-[#27272A] bg-[#18181B] text-slate-100 outline-none focus:border-indigo-500 transition-colors">
                <option value="solid">خط پیوسته (solid — پیش‌فرض)</option>
                <option value="dashed">خط‌چین منقطع (dashed)</option>
                <option value="dotted">نقطه‌چین زنجیره‌ای (dotted)</option>
                <option value="none">پنهان کردن خط لوله (none)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Realworld Example: Delivery Tracking -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-6 flex items-center gap-2">
          <span class="material-icons text-emerald-400">local_shipping</span>
          پیاده‌سازی نمونه واقعی: مراحل گردش مرسوله پستی (Logistics Tracking Flow)
        </h2>
        
        <div class="p-6 bg-[#09090B] border border-[#27272A]/40 rounded-xl max-w-2xl mx-auto">
          <!-- Live Timeline block -->
          <zen-timeline layout="left" line-style="dashed">
            
            <zen-timeline-item 
              title="سفارش ثبت شد" 
              description="پرداخت کاربر با موفقیت در درگاه یکپارچه الکترونیکی بانک تایید شد." 
              time="دیروز — ۱۰:۱۵"
              status="completed"
              icon="shopping_bag">
            </zen-timeline-item>

            <zen-timeline-item 
              title="پردازش در انبار مرکزی" 
              description="کالاهای درخواستی بسته‌بندی، چسب‌گذاری امنیتی شده و به بخش بارکدزنی ارسال گردید." 
              time="دیروز — ۱۴:۴۰"
              status="completed"
              icon="inventory_2">
            </zen-timeline-item>

            <zen-timeline-item 
              title="تحویل به مأمور پست منطقه" 
              description="بسته تحویل موزیع‌کننده شد و کد رهگیری پستی صادر گردید." 
              time="امروز — ۰۸:۲۰"
              status="active"
              icon="local_post_office">
            </zen-timeline-item>

            <zen-timeline-item 
              title="تحویل نهایی به گیرنده" 
              description="مرسوله پستی درب منزل به مالک اصلی تحویل داده خواهد شد." 
              time="پیش‌بینی فردا"
              status="pending"
              icon="home">
            </zen-timeline-item>

          </zen-timeline>
        </div>
      </div>

      <!-- Custom slots demonstration -->
      <div class="bg-[#121214]/40 border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <span class="material-icons text-indigo-400">dashboard_customize</span>
          پشتیبانی از اجزای چندرسانه‌ای غنی در بدنه مراحل
        </h2>
        <p class="text-xs text-slate-400 leading-relaxed mb-6">شما می‌توانید به راحتی هرگونه تگ HTML معمولی، دکمه، عکس یا برچسب‌های دیگر مانند آواتار و بج را درون تگ خط زمانی پاس دهید تا خروجی بسیار جذاب‌تری داشته باشید.</p>

        <div class="p-4 bg-[#09090B] rounded-lg border border-[#27272A]">
          <zen-timeline layout="left">
            <zen-timeline-item title="افزودن عضو جدید به تیم پروژه" time="۱ ساعت پیش" status="completed" icon="person_add">
              <!-- Custom DOM within timeline item -->
              <div class="flex items-center gap-2 mt-2 bg-[#18181B] border border-[#27272A]/80 p-2.5 rounded-lg w-fit">
                <zen-avatar name="امید علوی" size="sm"></zen-avatar>
                <div>
                  <div class="text-[11px] font-bold text-slate-200">امید علوی به عنوان توسعه‌دهنده ارشد پیوست</div>
                  <div class="text-[10px] text-slate-500">دپارتمان پیاده‌سازی Zenith UI</div>
                </div>
                <zen-badge variant="primary" size="sm" class="mr-4">اصلی</zen-badge>
              </div>
            </zen-timeline-item>

            <zen-timeline-item title="انتشار نسخه پیش‌نمایش v1.2" time="۳ ساعت پیش" status="active" icon="publish">
              <div class="mt-2 flex flex-wrap gap-1.5">
                <zen-chip variant="success" icon="done" size="sm">تست‌های اتوماسیون موفق</zen-chip>
                <zen-chip variant="primary" icon="history" size="sm">کدهای هولدر پایدار شده</zen-chip>
              </div>
            </zen-timeline-item>
          </zen-timeline>
        </div>
      </div>

      <!-- API Reference -->
      <div class="bg-[#121214] border border-[#27272A] rounded-xl p-6 mb-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">جدول مرجع خط زمانی (zen-timeline & zen-timeline-item)</h2>
        
        <h3 class="text-xs font-bold text-indigo-400 mb-3 bg-[#18181B] p-2 rounded w-fit select-none font-sans">تگ والد: &lt;zen-timeline&gt;</h3>
        <div class="overflow-x-auto mb-6" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">layout</td>
                <td class="py-3 px-4 text-slate-300">'left' | 'right' | 'alternate'</td>
                <td class="py-3 px-4">'left'</td>
                <td class="py-3 px-4 font-sans text-right">جایگاه خط راهنما و نقاط دایره‌ای در ردیف؛ چپ پورتفولیو، راست پورتفولیور یا قرینه دوقلو.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">line-style</td>
                <td class="py-3 px-4 text-slate-300">'solid' | 'dashed' | 'dotted' | 'none'</td>
                <td class="py-3 px-4">'solid'</td>
                <td class="py-3 px-4 font-sans text-right">ظاهر و استایل خطوطی که نقاط زمانی را به بکدیگر متصل می‌کنند.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="text-xs font-bold text-indigo-400 mb-3 bg-[#18181B] p-2 rounded w-fit select-none font-sans">تگ فرزند: &lt;zen-timeline-item&gt;</h3>
        <div class="overflow-x-auto" dir="ltr">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-[#27272A] text-slate-400 text-left">
                <th class="py-3 px-4 font-bold text-right text-slate-100 font-sans">Attribute</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Default</th>
                <th class="py-3 px-4 font-sans text-right text-slate-100">کاربرد در توسعه</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#27272A]/50 text-slate-400 text-left">
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">title</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">عنوان مرحله زمانی.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">description</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">متن فرعی و توضیحات تکمیلی پیرامون مرحله رخ داده.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">time</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">برچسب زمان یا تاریخ وقوع رویداد.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">status</td>
                <td class="py-3 px-4 text-slate-300">'completed' | 'active' | 'pending' | 'default'</td>
                <td class="py-3 px-4">'default'</td>
                <td class="py-3 px-4 font-sans text-right">وضعیت مرحله که تعیین کننده رنگ حاشیه نقطه دایره، یا ایجاد پالس لرزان (در وضعیت active) است.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono font-mono">icon</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">نام آیکون متریال برای نمایش داخل گوی زمانی. در صورت خالی بودن، یک دایره توپر ساده رندر می‌شود.</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-semibold text-indigo-400 text-right font-mono">color</td>
                <td class="py-3 px-4 text-emerald-400">string</td>
                <td class="py-3 px-4">''</td>
                <td class="py-3 px-4 font-sans text-right">کلاس‌های Tailwind سفارشی برای تغییر بومی گوی‌های خط زمانی (مانند bg-indigo-700/20 text-indigo-400).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code blocks and use cases wrapper -->
      <div class="space-y-4 shadow-inner">
        <h2 class="text-lg font-semibold text-slate-100">نحوه به کارگیری در HTML</h2>
        
        <zen-code-block language="html">
&lt;!-- کدهای والد خط زمانی کلس --&gt;
&lt;zen-timeline layout="left" line-style="dashed"&gt;
  
  &lt;!-- ردیف اول تکمیل شده --&gt;
  &lt;zen-timeline-item 
    title="ثبت رزومه" 
    description="فرد متقاضی مدارک و رزومه خود را درون پورتال اداری تخصیص داد." 
    time="۱۴۰۲/۰۱/۱۰"
    status="completed"
    icon="description"&gt;
  &lt;/zen-timeline-item&gt;

  &lt;!-- ردیف دوم فعال جاری --&gt;
  &lt;zen-timeline-item 
    title="بررسی توسط کارشناس" 
    description="پرونده در نوبت دهی بررسی است" 
    time="امروز"
    status="active"
    icon="rate_review"&gt;
  &lt;/zen-timeline-item&gt;

&lt;/zen-timeline&gt;
        </zen-code-block>
      </div>
    </div>
  `
})
export class ZenTimelineDoc {
  // Playground state signals
  readonly playLayout = signal<string>('left');
  readonly playLineStyle = signal<string>('solid');

  readonly generatedCode = computed<string>(() => {
    let code = `<zen-timeline`;
    code += `\n  layout="${this.playLayout()}"`;
    code += `\n  line-style="${this.playLineStyle()}">`;
    code += `\n  <!-- ... <zen-timeline-item> items -->`;
    code += `\n</zen-timeline>`;
    return code;
  });

  // Playground handlers
  onLayoutChange(event: Event) {
    this.playLayout.set((event.target as HTMLSelectElement).value);
  }

  onLineStyleChange(event: Event) {
    this.playLineStyle.set((event.target as HTMLSelectElement).value);
  }
}
