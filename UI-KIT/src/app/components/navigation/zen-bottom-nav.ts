import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';
import { ZenDocNotes } from '../shared/zen-doc-helpers';

@Component({
  selector: 'app-zen-bottom-nav-doc',
  standalone: true,
  imports: [ZenCodeBlock, ZenDocNotes],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">&lt;zen-bottom-nav&gt;</h1>
        <p class="text-slate-400">نوار ناوبری پایین صفحه (Tab Bar موبایل) طراحی‌شده به‌صورت RTL همراه با آیکون‌های متحرک و نشان مطلع‌کننده (Muted or Red Badge)</p>
      </div>

      <!-- Live Interactive Demo -->
      <div class="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#27272A] bg-[#18181B] flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">پیش‌نمایش زنده</span>
          <span class="text-xs text-slate-500">موبایل‌محور RTL</span>
        </div>
        <div class="p-6 bg-[#09090b] flex flex-col gap-4 items-center justify-center">
          <div class="w-full max-w-md border border-[#27272A] bg-[#121214] rounded-lg overflow-hidden relative min-h-[160px] pb-16">
            <div class="p-4 text-center flex items-center justify-center text-slate-500 text-xs mt-6">
              برای جابجایی بین صفحات دمو روی دکمه‌های ناوبری زیر کلیک کنید.
            </div>

            <!-- Bottom Navigation Bar inside the container box for previewing -->
            <zen-bottom-nav style="position: absolute; bottom: 0; left: 0; right: 0; width: 100%;">
              <zen-bottom-nav-item icon="home" label="خانه" href="/demos/basic" active></zen-bottom-nav-item>
              <zen-bottom-nav-item icon="shopping_bag" label="فروشگاه" href="/layout/zen-app"></zen-bottom-nav-item>
              <zen-bottom-nav-item icon="favorite" label="علاقه‌مندی" href="/core/zen-core" badge="3"></zen-bottom-nav-item>
              <zen-bottom-nav-item icon="person" label="حساب کاربری" href="/state/zen-atom"></zen-bottom-nav-item>
            </zen-bottom-nav>
          </div>
        </div>
      </div>

      <!-- Item API Documentation Table -->
      <div class="my-8">
        <h2 class="text-lg font-semibold text-slate-100 mb-4">ویژگی‌های المان فرزند (zen-bottom-nav-item Attributes)</h2>
        <div class="overflow-x-auto rounded-lg border border-[#27272A] bg-[#121214]">
          <table class="w-full text-right text-sm">
            <thead class="bg-[#18181B] text-slate-300 border-b border-[#27272A]">
              <tr>
                <th class="p-3">ویژگی</th>
                <th class="p-3">نوع</th>
                <th class="p-3">توضیح</th>
              </tr>
            </thead>
            <tbody class="text-slate-400 divide-y divide-[#27272A]">
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">icon</td>
                <td class="p-3">string</td>
                <td class="p-3">نام آیکون دلخواه از فونت Material Icons برای نمایش در بالای عنوان</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">label</td>
                <td class="p-3">string</td>
                <td class="p-3">عنوان متنی هر دکمه منو</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">href</td>
                <td class="p-3">string</td>
                <td class="p-3">آدرس هدف تغییر مسیر ناوبری هنگام کلیک</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">badge</td>
                <td class="p-3">string | number</td>
                <td class="p-3">شمارشگر شناور قرمز رنگ (به‌عنوان مثال، تعداد پیام‌های جدید یا محصولات سبد خرید)</td>
              </tr>
              <tr>
                <td class="p-3 font-mono text-[#F43F5E] select-all">active</td>
                <td class="p-3">boolean</td>
                <td class="p-3">فعال کردن وضعیت انتخاب‌شده آیتم با کلاس‌های رنگ ویژه (این متد در صورت تطابق آدرس صفحه خودکار فعال می‌شود)</td>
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
        ssrNote="بررسی مطابقت window.location.pathname و ثبت شنونده‌های ناوبری در مرورگر انجام و در disconnectedCallback آزاد می‌شوند."
        a11yNote="هر آیتم دارای برچسب متنی خوانا در کنار آیکون است تا کاربران صفحه‌خوان بدون وابستگی به مفهوم آیکون مقصد را بشناسند."
        edgeNote="برای صفحات دارای ناچ پایینی موبایل (iOS)، فاصله safe-area-inset-bottom لحاظ شده و با حداکثر ۵ آیتم بهترین خوانایی را دارد."
      />
    </div>
  `
})
export class ZenBottomNavDoc {
  readonly htmlSnippet = `<zen-bottom-nav>
  <zen-bottom-nav-item icon="home" label="خانه" href="/" active></zen-bottom-nav-item>
  <zen-bottom-nav-item icon="shopping_bag" label="فروشگاه" href="/shop"></zen-bottom-nav-item>
  <zen-bottom-nav-item icon="favorite" label="علاقه‌مندی" href="/wishlist" badge="3"></zen-bottom-nav-item>
  <zen-bottom-nav-item icon="person" label="پروفایل" href="/profile"></zen-bottom-nav-item>
</zen-bottom-nav>`;
}
