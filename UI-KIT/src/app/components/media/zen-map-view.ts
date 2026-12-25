import { Component, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
import { ZenCodeBlock } from '../shared/zen-code-block';

interface ZenMapElement extends HTMLElement {
  addMarker(options: { lat: number; lng: number; title?: string; icon?: string; popup?: string }): void;
}

@Component({
  selector: 'app-zen-map-view-doc',
  standalone: true,
  imports: [ZenCodeBlock],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="space-y-6 text-right" dir="rtl">
      <div class="border-b border-[#27272A] pb-4 mb-8">
        <h1 class="text-2xl font-semibold text-slate-100 mb-2">نمایشگر نقشه (Map View)</h1>
        <p class="text-slate-400">یک کامپوننت سبک، قدرتمند و زیبا برای نمایش توکار نقشه‌های تعاملی با استفاده از برگه‌های Leaflet. کاملاً مستقل و تنظیم شده برای زبان فارسی و پشتیبانی از نشانگرهای سازمانی.</p>
      </div>

      <!-- Live Demo Playground -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6">
        <h3 class="text-base font-semibold text-slate-200 mb-2 text-right">نقشه تعاملی با پوسته پیش‌فرض و نشانگر</h3>
        
        <div class="w-full h-[400px] mt-6">
          <zen-map-view 
            id="store-map-demo"
            lat="35.6892" 
            lng="51.3890" 
            zoom="14" 
            provider="openstreetmap" 
            height="100%" 
            rtl>
          </zen-map-view>
        </div>
        <p class="text-[11px] text-slate-500 text-center leading-relaxed mt-3">روی نقشه کلیک کنید و جا به جا شوید.</p>
      </div>

      <!-- Docs Code - HTML -->
      <div class="prose prose-invert prose-slate max-w-none mt-8 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">پیاده‌سازی نقشه و مختصات اولیه (HTML)</h3>
        <zen-code-block language="html" [code]="htmlExample"></zen-code-block>
      </div>

      <div class="prose prose-invert prose-slate max-w-none mt-6 text-left">
        <h3 class="text-lg font-semibold text-slate-200 text-right mb-2 font-sans">افزودن نشانگرها با جاوا اسکریپت (TS/JS)</h3>
        <zen-code-block language="typescript" [code]="tsExample"></zen-code-block>
      </div>

      <!-- Attributes Table -->
      <div class="bg-slate-50/50 dark:bg-[#18181b]/30 border border-slate-200/50 dark:border-[#27272A]/70 rounded-2xl p-6 mt-6">
        <h3 class="text-base font-semibold text-slate-250 mb-3 text-right">ویژگی‌ها و صفت‌ها (Attributes)</h3>
        
        <div class="overflow-x-auto text-sm" dir="rtl">
          <table class="w-full text-right border-collapse">
            <thead>
              <tr class="border-b border-slate-200 dark:border-[#27272A] text-slate-400 text-xs">
                <th class="pb-2 font-semibold">صفت</th>
                <th class="pb-2 font-semibold">توضیحات</th>
                <th class="pb-2 font-semibold">مقدار پیش‌فرض</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-[#27272A] text-slate-300">
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">lat</td>
                <td class="py-2.5">عرض جغرافیایی (Latitude) نقطه مرکزی پیش‌فرض.</td>
                <td class="py-2.5 text-xs">"35.6892"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">lng</td>
                <td class="py-2.5">طول جغرافیایی (Longitude) نقطه مرکزی پیش‌فرض.</td>
                <td class="py-2.5 text-xs">"51.3890"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">zoom</td>
                <td class="py-2.5">سطح بزرگ‌نمایی آغازین نقشه مقداری بین 1 تا 19.</td>
                <td class="py-2.5 text-xs">"14"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">provider</td>
                <td class="py-2.5">ارائه‌دهنده تایل‌های نقشه: "openstreetmap" | "cartodb-light" | ...</td>
                <td class="py-2.5 text-xs">"openstreetmap"</td>
              </tr>
              <tr>
                <td class="py-2.5 font-mono text-xs text-indigo-400">rtl</td>
                <td class="py-2.5">قرار دادن کنترل‌های زوم و ناوبری در سمت چپ برای محیط‌های راست‌چین.</td>
                <td class="py-2.5 text-xs">نبود اثر</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ZenMapViewDoc implements AfterViewInit {
  htmlExample = `
<zen-map-view
  id="store-map"
  lat="35.6892"
  lng="51.3890"
  zoom="14"
  provider="cartodb-light"
  height="400px"
  rtl>
</zen-map-view>
`;

  tsExample = `
interface ZenMapElement extends HTMLElement {
  addMarker(options: { lat: number; lng: number; title?: string; icon?: string; popup?: string }): void;
}

const map = document.getElementById('store-map') as ZenMapElement | null;

// افزودن نشانگر پس از لود
if (map) {
  setTimeout(() => {
    map.addMarker({
      lat: 35.6892,
      lng: 51.3890,
      title: 'فروشگاه مرکزی',
      icon: 'store',
      popup: '<strong>فروشگاه مرکزی</strong><br>خیابان ولیعصر'
    });
  }, 1000);

  // کنترل رویداد کلیک
  map.addEventListener('zen-map-click', (e: Event) => {
    const detail = (e as CustomEvent<{ lat: number; lng: number }>).detail;
    console.log('مختصات کلیک کاربر:', detail.lat, detail.lng);
  });
}
`;

  ngAfterViewInit() {
    if (typeof document === 'undefined') return;
    const map = document.getElementById('store-map-demo') as ZenMapElement | null;
    if (map && typeof map.addMarker === 'function') {
      setTimeout(() => {
        map.addMarker({
          lat: 35.6892, 
          lng: 51.3890,
          title: 'فروشگاه مرکزی زنیت',
          icon: 'home',
          popup: '<div class="text-right text-indigo-600 font-bold mb-1">دفتر مرکزی</div><div class="text-xs text-slate-600">خیابان ولیعصر</div>'
        });
      }, 1500);
    }
  }
}
