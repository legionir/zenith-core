import { ZenBaseElement, escapeHtml } from './base-element';

interface LeafletLatLng {
  lat: number;
  lng: number;
}

interface LeafletClickEvent {
  latlng: LeafletLatLng;
  originalEvent: Event;
}

interface LeafletMarker {
  addTo(map: LeafletMap): LeafletMarker;
  bindPopup(html: string): LeafletMarker;
}

interface LeafletMap {
  setView(center: [number, number], zoom: number): LeafletMap;
  on(event: string, handler: (e: LeafletClickEvent) => void): void;
  remove(): void;
}

interface LeafletLib {
  map(el: HTMLElement, options: Record<string, unknown>): LeafletMap;
  control: { zoom(options: { position: string }): { addTo(map: LeafletMap): void } };
  tileLayer(url: string, options: Record<string, unknown>): { addTo(map: LeafletMap): void };
  divIcon(options: Record<string, unknown>): unknown;
  icon(options: Record<string, unknown>): unknown;
  marker(latlng: [number, number], options: Record<string, unknown>): LeafletMarker;
}

interface LeafletWindow extends Window {
  L?: LeafletLib;
}

export class ZenMapView extends ZenBaseElement {
  private _containerEl!: HTMLElement;
  private _initialized = false;
  private _mapInstance: LeafletMap | null = null;
  private _leafletLoaded = false;
  private _timers: ReturnType<typeof setTimeout>[] = [];

  private _lat = 35.6892;
  private _lng = 51.3890;
  private _zoom = 14;
  private _provider = 'openstreetmap';
  private _height = '400px';

  connectedCallback() {
    if (this._initialized || typeof document === 'undefined') return;
    this.dir = this.hasAttribute('rtl') ? 'rtl' : 'ltr';
    this.className = 'block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-[#27272A]/70 relative z-0';

    this._lat = parseFloat(this.getAttribute('lat') || '35.6892');
    this._lng = parseFloat(this.getAttribute('lng') || '51.3890');
    this._zoom = parseInt(this.getAttribute('zoom') || '14', 10);
    this._provider = this.getAttribute('provider') || 'openstreetmap';
    this._height = this.getAttribute('height') || '400px';

    this.style.height = this._height;

    this.innerHTML = '';
    this._containerEl = document.createElement('div');
    this._containerEl.className = 'w-full h-full z-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative';

    this._containerEl.innerHTML = `
      <div class="flex flex-col items-center gap-3 text-slate-500 loading-indicator absolute inset-0 justify-center z-10 bg-inherit pointer-events-none transition-opacity duration-300">
        <span class="material-icons animate-spin">autorenew</span>
        <span class="text-xs font-mono font-medium tracking-tight">در حال دریافت نقشه...</span>
      </div>
    `;

    this.appendChild(this._containerEl);
    this._initialized = true;

    void this.loadLeaflet().then(() => {
      if (this.isConnected) {
        this.initMap();
      }
    });
  }

  disconnectedCallback() {
    this._timers.forEach((t) => clearTimeout(t));
    this._timers = [];
    if (this._mapInstance) {
      this._mapInstance.remove();
      this._mapInstance = null;
    }
  }

  private loadLeaflet(): Promise<void> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return Promise.resolve();
    }
    const win = window as LeafletWindow;
    return new Promise((resolve) => {
      if (win.L) {
        this._leafletLoaded = true;
        resolve();
        return;
      }

      if (!document.querySelector('link[data-zen-leaflet-css]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        link.setAttribute('data-zen-leaflet-css', 'true');
        document.head.appendChild(link);
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        this._leafletLoaded = Boolean(win.L);
        resolve();
      };
      script.onerror = () => {
        this._leafletLoaded = false;
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  private initMap() {
    if (!this._leafletLoaded || !this._containerEl || typeof window === 'undefined') return;
    const L = (window as LeafletWindow).L;
    if (!L) return;

    const loadingEl = this.querySelector('.loading-indicator');
    if (loadingEl) loadingEl.classList.add('opacity-0');

    const timer = setTimeout(() => {
      if (loadingEl) loadingEl.remove();
    }, 300);
    this._timers.push(timer);

    this._mapInstance = L.map(this._containerEl, {
      zoomControl: false,
      attributionControl: false
    }).setView([this._lat, this._lng], this._zoom);

    L.control.zoom({
      position: this.dir === 'rtl' ? 'bottomleft' : 'bottomright'
    }).addTo(this._mapInstance);

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const subdomains = ['a', 'b', 'c'];

    if (this._provider === 'google') {
      tileUrl = 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
    } else if (this._provider === 'cartodb-light') {
      tileUrl = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    }

    L.tileLayer(tileUrl, {
      maxZoom: 19,
      subdomains
    }).addTo(this._mapInstance);

    this._mapInstance.on('click', (e: LeafletClickEvent) => {
      this.dispatchEvent(new CustomEvent('zen-map-click', {
        detail: {
          lat: e.latlng.lat,
          lng: e.latlng.lng,
          originalEvent: e.originalEvent
        },
        bubbles: true,
        composed: true
      }));
    });
  }

  public addMarker(options: { lat: number; lng: number; title?: string; icon?: string; popup?: string }): LeafletMarker | undefined {
    if (typeof window === 'undefined') return undefined;
    if (!this._mapInstance) {
      const timer = setTimeout(() => this.addMarker(options), 500);
      this._timers.push(timer);
      return undefined;
    }

    const L = (window as LeafletWindow).L;
    if (!L) return undefined;

    const customIcon = options.icon
      ? L.divIcon({
          className: 'zen-map-marker bg-transparent translate-x-0 translate-y-0 text-indigo-600 drop-shadow-md',
          html: `<span class="material-icons text-3xl">${escapeHtml(options.icon)}</span>`,
          iconSize: [30, 30],
          iconAnchor: [15, 30],
          popupAnchor: [0, -30]
        })
      : L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41]
        });

    const marker = L.marker([options.lat, options.lng], {
      icon: customIcon,
      title: options.title || ''
    }).addTo(this._mapInstance);

    if (options.popup) {
      marker.bindPopup(`
        <div class="font-sans text-sm text-slate-800 dir-${this.dir === 'ltr' ? 'ltr' : 'rtl'} text-right space-y-1">
          ${escapeHtml(options.popup)}
        </div>
      `);
    }

    return marker;
  }
}
