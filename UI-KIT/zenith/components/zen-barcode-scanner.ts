import { ZenBaseElement } from './base-element';

interface Html5QrcodeResult {
  result?: {
    format?: {
      formatName?: string;
    };
  };
}

interface Html5QrcodeInstance {
  start(
    cameraConfig: { facingMode: string },
    config: { fps: number; qrbox: { width: number; height: number }; aspectRatio: number },
    onSuccess: (decodedText: string, decodedResult: Html5QrcodeResult) => void,
    onError: (errorMessage: string) => void
  ): Promise<void>;
  stop(): Promise<void>;
  applyVideoConstraints?(constraints: MediaTrackConstraints & { advanced?: { torch?: boolean }[] }): Promise<void>;
}

type Html5QrcodeConstructor = new (elementId: string) => Html5QrcodeInstance;

interface ScannerWindow extends Window {
  Html5Qrcode?: Html5QrcodeConstructor;
  webkitAudioContext?: typeof AudioContext;
}

export class ZenBarcodeScanner extends ZenBaseElement {
  private _containerEl!: HTMLElement;
  private _initialized = false;
  private _html5QrCode: Html5QrcodeInstance | null = null;
  private _html5QrCodeLoaded = false;
  private _isScanning = false;
  private _flashOn = false;
  private _timers: ReturnType<typeof setTimeout>[] = [];

  private _formats = ['qr_code', 'ean_13', 'code_128'];
  private _camera = 'environment';
  private _beep = false;
  private _hasOverlay = false;

  connectedCallback() {
    if (this._initialized || typeof document === 'undefined') return;
    this.dir = 'rtl';
    this.className = 'block w-full max-w-sm mx-auto overflow-hidden rounded-3xl bg-black border-[4px] border-slate-900 shadow-2xl relative select-none';

    try {
      if (this.hasAttribute('formats')) {
        const parsed: unknown = JSON.parse(this.getAttribute('formats') || '[]');
        if (Array.isArray(parsed)) {
          this._formats = parsed.filter((f): f is string => typeof f === 'string');
        }
      }
    } catch {
      // Keep default formats on malformed JSON
    }

    const cameraAttr = this.getAttribute('camera');
    this._camera = cameraAttr === 'user' ? 'user' : 'environment';
    this._beep = this.hasAttribute('beep');
    this._hasOverlay = this.hasAttribute('overlay');

    this.style.aspectRatio = '3/4';
    this.style.height = this.getAttribute('height') || 'auto';
    this.style.minHeight = '300px';

    this.innerHTML = '';

    this._containerEl = document.createElement('div');
    this._containerEl.className = 'w-full h-full relative flex items-center justify-center';
    this._containerEl.id = 'zen-qr-reader-container-' + Math.random().toString(36).slice(2, 11);

    const overlayHTML = this._hasOverlay
      ? `
        <div class="absolute inset-0 pointer-events-none z-10 p-8 flex flex-col justify-between items-center">
          <div class="text-white/80 font-mono text-xs tracking-tight bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">لطفا بارکد را مقابل دوربین بگیرید</div>

          <div class="w-full aspect-square border-2 border-indigo-500/50 rounded-2xl relative">
            <div class="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-indigo-500 rounded-tl-xl transition-all duration-500 scanner-edge"></div>
            <div class="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-indigo-500 rounded-tr-xl transition-all duration-500 scanner-edge"></div>
            <div class="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-indigo-500 rounded-bl-xl transition-all duration-500 scanner-edge"></div>
            <div class="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-indigo-500 rounded-br-xl transition-all duration-500 scanner-edge"></div>
            <div class="absolute top-0 left-0 right-0 h-[2px] bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.8)] opacity-70 animate-[scanLaser_2.5s_ease-in-out_infinite_alternate]"></div>
          </div>

          <div class="flex items-center gap-3 mt-auto mb-2 text-white/50">
            <button type="button" class="zen-scan-stop-btn pointer-events-auto w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-colors focus:outline-none" aria-label="توقف اسکنر">
              <span class="material-icons text-xl">close</span>
            </button>
            <button type="button" class="zen-scan-flash-btn pointer-events-auto w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-colors focus:outline-none" aria-label="چراغ قوه">
              <span class="material-icons text-xl">flashlight_on</span>
            </button>
          </div>
        </div>
      `
      : '';

    this._containerEl.innerHTML =
      '<div class="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center z-0 placeholder-bg"><span class="material-icons text-white/20 text-4xl">qr_code_scanner</span></div>' +
      overlayHTML;

    if (this._hasOverlay) {
      const styleEl = document.createElement('style');
      styleEl.textContent = `
        @keyframes scanLaser {
          0% { transform: translateY(0); }
          100% { transform: translateY(calc(100cqh - 2px)); }
        }
        #${this._containerEl.id} video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `;
      this._containerEl.appendChild(styleEl);
    }

    this._containerEl.querySelector('.zen-scan-stop-btn')?.addEventListener('click', () => this.stopScan());
    this._containerEl.querySelector('.zen-scan-flash-btn')?.addEventListener('click', () => {
      void this.toggleFlash();
    });

    this.appendChild(this._containerEl);
    this._initialized = true;

    void this.loadScannerLib().then(() => {
      if (this.isConnected) {
        void this.startScan();
      }
    });
  }

  disconnectedCallback() {
    this._timers.forEach((t) => clearTimeout(t));
    this._timers = [];
    this.stopScan();
  }

  private showErrorBanner(message: string) {
    const existing = this._containerEl.querySelector('.zen-scan-error-banner');
    if (existing) existing.remove();

    const wrapper = document.createElement('div');
    wrapper.className = 'zen-scan-error-banner absolute inset-x-0 bottom-10 flex justify-center z-20';
    const badge = document.createElement('div');
    badge.className = 'bg-red-500/80 text-white font-mono text-xs px-4 py-2 rounded-xl text-center shadow-lg backdrop-blur mx-4';
    badge.textContent = message;
    wrapper.appendChild(badge);
    this._containerEl.appendChild(wrapper);
  }

  private loadScannerLib(): Promise<void> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return Promise.resolve();
    }
    const win = window as ScannerWindow;
    return new Promise((resolve) => {
      if (win.Html5Qrcode) {
        this._html5QrCodeLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/html5-qrcode';
      script.onload = () => {
        this._html5QrCodeLoaded = Boolean(win.Html5Qrcode);
        resolve();
      };
      script.onerror = () => {
        this._html5QrCodeLoaded = false;
        this.showErrorBanner('بارگذاری ماژول اسکنر بارکد ناموفق بود.');
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  public async startScan() {
    if (!this._html5QrCodeLoaded || this._isScanning || typeof window === 'undefined') return;

    try {
      const Html5Qrcode = (window as ScannerWindow).Html5Qrcode;
      if (!Html5Qrcode) {
        this.showErrorBanner('کتابخانه اسکنر بارکد در دسترس نیست.');
        return;
      }
      this._html5QrCode = new Html5Qrcode(this._containerEl.id);

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 0.75
      };

      await this._html5QrCode.start(
        { facingMode: this._camera },
        config,
        (decodedText: string, decodedResult: Html5QrcodeResult) => {
          this.onScanSuccess(decodedText, decodedResult);
        },
        () => {
          // Ignore parse errors while scanning frames without a valid code
        }
      );
      this._isScanning = true;

      const placeholder = this._containerEl.querySelector('.placeholder-bg');
      if (placeholder) placeholder.remove();

      const timer = setTimeout(() => {
        const video = this.querySelector('video');
        if (video) {
          video.style.objectFit = 'cover';
        }
      }, 500);
      this._timers.push(timer);
    } catch (err) {
      console.warn('ZenBarcodeScanner Initialization Failed', err);
      this.showErrorBanner('دسترسی به دوربین رد شد یا دوربینی یافت نشد.');
    }
  }

  public stopScan() {
    if (this._html5QrCode && this._isScanning) {
      this._html5QrCode
        .stop()
        .then(() => {
          this._isScanning = false;
          const edges = this.querySelectorAll('.scanner-edge');
          edges.forEach((e) => ((e as HTMLElement).style.borderColor = 'transparent'));
        })
        .catch((err: unknown) => {
          console.error('Failed to stop scanner', err);
        });
    }
  }

  public async toggleFlash() {
    if (!this._html5QrCode || !this._isScanning || !this._html5QrCode.applyVideoConstraints) return;
    try {
      this._flashOn = !this._flashOn;
      await this._html5QrCode.applyVideoConstraints({
        advanced: [{ torch: this._flashOn }]
      });
    } catch {
      this._flashOn = false;
    }
  }

  private onScanSuccess(decodedText: string, decodedResult: Html5QrcodeResult) {
    if (this._beep) {
      this.playBeep();
    }

    const edges = this.querySelectorAll('.scanner-edge');
    edges.forEach((e) => {
      (e as HTMLElement).style.borderColor = '#10B981';
      (e as HTMLElement).style.transform = 'scale(1.1)';
    });

    const timer = setTimeout(() => {
      edges.forEach((e) => {
        (e as HTMLElement).style.borderColor = '';
        (e as HTMLElement).style.transform = '';
      });
    }, 500);
    this._timers.push(timer);

    let format = 'unknown';
    if (decodedResult?.result?.format?.formatName) {
      format = decodedResult.result.format.formatName;
    }

    this.dispatchEvent(
      new CustomEvent('zen-scan', {
        detail: {
          value: decodedText,
          format,
          raw: decodedResult,
          formats: this._formats
        },
        bubbles: true,
        composed: true
      })
    );
  }

  private playBeep() {
    if (typeof window === 'undefined') return;
    try {
      const win = window as ScannerWindow;
      const AudioCtx = window.AudioContext || win.webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = 880;

      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch {
      // Audio playback blocked or unavailable
    }
  }
}
