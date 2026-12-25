import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-breadcrumbs-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-breadcrumbs&gt;</h1>
        <p class="text-slate-400">راهنمای مسیر یا نشانی صفحات (Breadcrumbs) جهت نمایش سلسله مراتب مکان فعلی کاربر در وب‌سایت با ساختار RTL بومی</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-6 items-center justify-center">
          
          <!-- Breadcrumb default (RTL Chevron Left) -->
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-500">حالت پیش‌فرض (جداکننده فلش چپ)</h3>
            
            <zen-breadcrumbs>
              <zen-breadcrumb-item href="/demos/basic" icon="home">خانه</zen-breadcrumb-item>
              <zen-breadcrumb-item href="/layout/zen-app">پنل کاربری</zen-breadcrumb-item>
              <zen-breadcrumb-item active icon="settings">تنظیمات امنیت</zen-breadcrumb-item>
            </zen-breadcrumbs>
          </div>

          <!-- Breadcrumb with Custom Separator (e.g. '/' or 'arrow_back') -->
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg p-5 space-y-4">
            <h3 class="text-xs font-semibold text-slate-500">جداکننده سفارشی (separator="arrow_left")</h3>
            
            <zen-breadcrumbs separator="arrow_left">
              <zen-breadcrumb-item href="/demos/basic">محصولات دیجیتال</zen-breadcrumb-item>
              <zen-breadcrumb-item href="/layout/zen-app">سخت افزار</zen-breadcrumb-item>
              <zen-breadcrumb-item href="/layout/zen-grid">پردازنده‌ها</zen-breadcrumb-item>
              <zen-breadcrumb-item active>نسل جدید M4</zen-breadcrumb-item>
            </zen-breadcrumbs>
          </div>

        </div>
      </div>

      <!-- Item API Documentation Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های المان ریشه (zen-breadcrumbs Attributes)</h2>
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
                <td class="p-3 font-mono text-[#F43F5E] select-all">separator</td>
                <td class="p-3">string</td>
                <td class="p-3">'chevron_left'</td>
                <td class="p-3">نام جداکننده آیکونی از فونت Material Icons برای تفکیک بخش‌ها</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Item Attributes Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های هر آیتم (zen-breadcrumb-item Attributes)</h2>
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
                <td class="p-3 font-mono text-[#F43F5E] select-all">href</td>
                <td class="p-3">string</td>
                <td class="p-3">آدرس پیوند آدرس‌دهی منبع برای آیتم‌های غیرفعال</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">icon</td>
                <td class="p-3">string</td>
                <td class="p-3">آیکون کوچک هم‌تراز با متن آدرس</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">active</td>
                <td class="p-3">boolean</td>
                <td class="p-3">نشان‌دهنده صفحه فعلی و عدم قابلیت کلیک بر روی آن با استایل متمایز فعال</td>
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
        ssrNote="جداکننده‌ها با بررسی تعداد فرزندان در مرورگر تزریق شده و متون با sanitize ایمن رندر می‌شوند."
        a11yNote="مسیر ناوبری داخل <nav aria-label='Breadcrumb'> و آیتم فعال بدون لینک کلیک‌پذیر نمایش داده می‌شود."
        edgeNote="در مسیرهای بسیار طولانی موبایل (375px)، کانتینر به‌صورت خودکار پیچش خط (flex-wrap) انجام می‌دهد تا اسکرول افقی رخ ندهد."
      />
    </div>
  `
})
export class ZenBreadcrumbsDoc {
  readonly htmlSnippet = `<zen-breadcrumbs separator="chevron_left">
  <zen-breadcrumb-item href="/" icon="home">خانه</zen-breadcrumb-item>
  <zen-breadcrumb-item href="/shop">فروشگاه</zen-breadcrumb-item>
  <zen-breadcrumb-item active>سبد خرید</zen-breadcrumb-item>
</zen-breadcrumbs>`;
}
