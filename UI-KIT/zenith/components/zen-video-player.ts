import { ZenOrientationManager } from '../mobile/zen-orientation-manager';
import { ZenBaseElement, sanitizeUrl } from './base-element';

export class ZenVideoPlayer extends ZenBaseElement {
  private _videoEl!: HTMLVideoElement;
  private _containerEl!: HTMLElement;
  private _playBtn!: HTMLButtonElement;
  private _progressBar!: HTMLInputElement;
  private _progressBarFill!: HTMLElement;
  private _timeDisplay!: HTMLElement;
  private _volumeBtn!: HTMLButtonElement;
  private _volumeBar!: HTMLInputElement;
  private _speedBtn!: HTMLButtonElement | null;
  private _speedMenu!: HTMLElement | null;
  private _pipBtn: HTMLButtonElement | null = null;
  private _fullscreenBtn: HTMLButtonElement | null = null;
  private _overlayPlayBtn!: HTMLElement;

  private _initialized = false;
  private _hasQualitySelector = false;
  private _hasSpeedSelector = false;
  private _hasPip = false;
  private _hasFullscreen = false;
  private _overlayTimer: ReturnType<typeof setTimeout> | null = null;

  private _boundDocumentClick = () => {
    this._speedMenu?.classList.add('hidden');
  };

  private _boundFullscreenChange = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      void ZenOrientationManager.unlock();
      if (this._fullscreenBtn) {
        this._fullscreenBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">fullscreen</span>';
        this._fullscreenBtn.setAttribute('aria-label', 'تمام‌صفحه');
      }
    } else {
      void ZenOrientationManager.lock('landscape');
      if (this._fullscreenBtn) {
        this._fullscreenBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">fullscreen_exit</span>';
        this._fullscreenBtn.setAttribute('aria-label', 'خروج از تمام‌صفحه');
      }
    }
  };

  connectedCallback(): void {
    if (this._initialized) {
      this.attachGlobalListeners();
      return;
    }
    this.dir = 'rtl';
    this.className =
      'block w-full max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl relative bg-black aspect-video select-none group/player border border-slate-200 dark:border-[#27272A]/80';

    const src = sanitizeUrl(this.getAttribute('src'), '');
    const poster = sanitizeUrl(this.getAttribute('poster'), '');
    const subtitlesSrc = sanitizeUrl(this.getAttribute('subtitles'), '');
    const qualityLabel = this.getAttribute('quality-label') || 'Auto';

    this._hasQualitySelector = this.hasAttribute('quality-selector');
    this._hasSpeedSelector = this.hasAttribute('speed-selector');
    this._hasPip = this.hasAttribute('pip');
    this._hasFullscreen = this.hasAttribute('fullscreen');

    this.innerHTML = '';

    this._containerEl = document.createElement('div');
    this._containerEl.className = 'w-full h-full relative flex items-center justify-center overflow-hidden';

    this._videoEl = document.createElement('video');
    this._videoEl.className = 'w-full h-full object-contain cursor-pointer';
    this._videoEl.src = src;
    this._videoEl.playsInline = true;
    if (poster) {
      this._videoEl.poster = poster;
    }

    if (subtitlesSrc) {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = 'فارسی';
      track.srclang = 'fa';
      track.src = subtitlesSrc;
      track.default = true;
      this._videoEl.appendChild(track);
    }

    this._overlayPlayBtn = document.createElement('div');
    this._overlayPlayBtn.className =
      'absolute w-16 h-16 rounded-full bg-white/10 dark:bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 transform scale-50 transition-all duration-300 pointer-events-none z-10';
    this._overlayPlayBtn.innerHTML = '<span class="material-icons text-3xl" aria-hidden="true">play_arrow</span>';

    const controllerPanel = document.createElement('div');
    controllerPanel.className =
      'absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 pb-4 pt-10 transform translate-y-3 opacity-0 group-hover/player:translate-y-0 group-hover/player:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-300 flex flex-col gap-3 z-20 pointer-events-auto';

    controllerPanel.innerHTML = `
      <div class="relative w-full h-1 group/slider cursor-pointer flex items-center">
        <div class="absolute inset-y-0 left-0 right-0 bg-white/20 rounded-full"></div>
        <div class="video-progress-fill absolute inset-y-0 right-0 bg-indigo-500 rounded-full w-0 transition-all duration-75"></div>
        <input type="range" aria-label="موقعیت پخش ویدیو" min="0" max="100" value="0" step="0.1" class="video-progress-bar absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
      </div>

      <div class="flex items-center justify-between text-white text-xs">
        <div class="flex items-center gap-3">
          <button type="button" aria-label="پخش یا توقف" class="video-play-btn leading-none p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none">
            <span class="material-icons text-xl" aria-hidden="true">play_arrow</span>
          </button>

          <span class="video-time-display font-mono tracking-tight text-slate-300" dir="ltr">00:00 / 00:00</span>

          <div class="flex items-center gap-1.5 group/volume">
            <button type="button" aria-label="قطع یا وصل صدا" class="video-volume-btn leading-none p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none">
              <span class="material-icons text-xl" aria-hidden="true">volume_up</span>
            </button>
            <input type="range" aria-label="میزان صدا" min="0" max="1" step="0.05" value="1" class="video-volume-bar w-0 scale-x-0 origin-right group-hover/volume:w-16 group-hover/volume:scale-x-100 transition-all duration-200 cursor-pointer h-1 rounded-full accent-white bg-white/25 appearance-none" />
          </div>
        </div>

        <div class="flex items-center gap-1.5">
          ${this._hasQualitySelector ? `<span class="video-quality-badge leading-none py-1 px-2 rounded-lg bg-white/10 border border-white/10 text-[10px] uppercase font-semibold"></span>` : ''}

          ${
            this._hasSpeedSelector
              ? `
            <div class="relative">
              <button type="button" aria-label="سرعت پخش" class="video-speed-btn leading-none p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none flex items-center gap-0.5">
                <span class="material-icons text-lg" aria-hidden="true">slow_motion_video</span>
                <span class="text-[10px] font-sans font-semibold" dir="ltr">1.0x</span>
              </button>
              <div class="video-speed-menu absolute bottom-full left-0 mb-1.5 hidden flex-col bg-[#09090b]/95 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden shadow-2xl w-24 py-1 z-30">
                <button type="button" data-speed="0.5" class="px-3 py-1.5 text-right text-[11px] hover:bg-white/10 w-full border-none pointer-events-auto">۰.۵x</button>
                <button type="button" data-speed="1.0" class="px-3 py-1.5 text-right text-[11px] hover:bg-white/10 w-full border-none pointer-events-auto bg-indigo-600/30 font-bold">۱.۰x (معمولی)</button>
                <button type="button" data-speed="1.5" class="px-3 py-1.5 text-right text-[11px] hover:bg-white/10 w-full border-none pointer-events-auto">۱.۵x</button>
                <button type="button" data-speed="2.0" class="px-3 py-1.5 text-right text-[11px] hover:bg-white/10 w-full border-none pointer-events-auto">۲.۰x</button>
              </div>
            </div>
          `
              : ''
          }

          ${
            this._hasPip
              ? `
            <button type="button" aria-label="تصویر در تصویر" class="video-pip-btn leading-none p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none">
              <span class="material-icons text-xl" aria-hidden="true">picture_in_picture_alt</span>
            </button>
          `
              : ''
          }

          ${
            this._hasFullscreen
              ? `
            <button type="button" aria-label="تمام‌صفحه" class="video-fullscreen-btn leading-none p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none">
              <span class="material-icons text-xl" aria-hidden="true">fullscreen</span>
            </button>
          `
              : ''
          }
        </div>
      </div>
    `;

    const qualityBadge = controllerPanel.querySelector('.video-quality-badge');
    if (qualityBadge) {
      qualityBadge.textContent = qualityLabel;
    }

    this._containerEl.appendChild(this._videoEl);
    this._containerEl.appendChild(this._overlayPlayBtn);
    this._containerEl.appendChild(controllerPanel);
    this.appendChild(this._containerEl);

    this._playBtn = controllerPanel.querySelector('.video-play-btn') as HTMLButtonElement;
    this._progressBar = controllerPanel.querySelector('.video-progress-bar') as HTMLInputElement;
    this._progressBarFill = controllerPanel.querySelector('.video-progress-fill') as HTMLElement;
    this._timeDisplay = controllerPanel.querySelector('.video-time-display') as HTMLElement;
    this._volumeBtn = controllerPanel.querySelector('.video-volume-btn') as HTMLButtonElement;
    this._volumeBar = controllerPanel.querySelector('.video-volume-bar') as HTMLInputElement;
    this._speedBtn = controllerPanel.querySelector('.video-speed-btn');
    this._speedMenu = controllerPanel.querySelector('.video-speed-menu');
    this._pipBtn = controllerPanel.querySelector('.video-pip-btn');
    this._fullscreenBtn = controllerPanel.querySelector('.video-fullscreen-btn');

    this.setupListeners();
    this.attachGlobalListeners();
    this._initialized = true;
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', this._boundDocumentClick);
      document.removeEventListener('fullscreenchange', this._boundFullscreenChange);
    }
    if (this._overlayTimer) {
      clearTimeout(this._overlayTimer);
      this._overlayTimer = null;
    }
    void ZenOrientationManager.unlock();
  }

  private attachGlobalListeners(): void {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', this._boundDocumentClick);
    document.addEventListener('fullscreenchange', this._boundFullscreenChange);
  }

  private setupListeners(): void {
    const togglePlay = () => {
      if (this._videoEl.paused) {
        void this._videoEl.play();
        this.animateOverlayIcon('play_arrow');
      } else {
        this._videoEl.pause();
        this.animateOverlayIcon('pause');
      }
    };

    this._videoEl.addEventListener('click', togglePlay);
    this._playBtn.addEventListener('click', togglePlay);

    this._videoEl.addEventListener('play', () => {
      this._playBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">pause</span>';
    });

    this._videoEl.addEventListener('pause', () => {
      this._playBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">play_arrow</span>';
    });

    this._videoEl.addEventListener('timeupdate', () => {
      const current = this._videoEl.currentTime;
      const duration = this._videoEl.duration || 0;

      if (duration > 0) {
        const percent = (current / duration) * 100;
        this._progressBar.value = percent.toString();
        this._progressBarFill.style.width = `${percent}%`;
      }

      this._timeDisplay.textContent = `${this.formatTime(current)} / ${this.formatTime(duration)}`;
    });

    this._videoEl.addEventListener('loadedmetadata', () => {
      this._timeDisplay.textContent = `00:00 / ${this.formatTime(this._videoEl.duration || 0)}`;
    });

    this._progressBar.addEventListener('input', () => {
      const percent = parseFloat(this._progressBar.value);
      const duration = this._videoEl.duration || 0;
      this._videoEl.currentTime = (percent / 100) * duration;
    });

    this._volumeBar.addEventListener('input', () => {
      const vol = parseFloat(this._volumeBar.value);
      this._videoEl.volume = vol;
      this._videoEl.muted = vol === 0;

      const icon = vol === 0 ? 'volume_off' : vol < 0.4 ? 'volume_down' : 'volume_up';
      const iconSpan = document.createElement('span');
      iconSpan.className = 'material-icons text-xl';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = icon;
      this._volumeBtn.replaceChildren(iconSpan);
    });

    this._volumeBtn.addEventListener('click', () => {
      if (this._videoEl.muted) {
        this._videoEl.muted = false;
        this._videoEl.volume = parseFloat(this._volumeBar.value) || 1;
        this._volumeBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">volume_up</span>';
      } else {
        this._videoEl.muted = true;
        this._volumeBtn.innerHTML = '<span class="material-icons text-xl" aria-hidden="true">volume_off</span>';
      }
    });

    if (this._hasSpeedSelector && this._speedBtn && this._speedMenu) {
      this._speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._speedMenu?.classList.toggle('hidden');
      });

      this._speedMenu.querySelectorAll('[data-speed]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const target = btn as HTMLElement;
          const speedVal = parseFloat(target.getAttribute('data-speed') || '1');
          this._videoEl.playbackRate = speedVal;

          const labelSpan = this._speedBtn?.querySelector('span:not(.material-icons)');
          if (labelSpan) {
            labelSpan.textContent = `${speedVal.toFixed(1)}x`;
          }

          this._speedMenu?.querySelectorAll('[data-speed]').forEach((b) => {
            b.classList.remove('bg-indigo-600/30', 'font-bold');
          });
          target.classList.add('bg-indigo-600/30', 'font-bold');
          this._speedMenu?.classList.add('hidden');
        });
      });
    }

    this._pipBtn?.addEventListener('click', async () => {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else if (this._videoEl !== document.pictureInPictureElement) {
          await this._videoEl.requestPictureInPicture();
        }
      } catch (err) {
        console.error('PiP implementation failure:', err);
      }
    });

    this._fullscreenBtn?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        void this._containerEl.requestFullscreen().catch((err) => {
          console.error('Fullscreen launch failure:', err);
        });
      } else {
        void document.exitFullscreen();
      }
    });
  }

  private animateOverlayIcon(icon: string): void {
    if (!this._overlayPlayBtn) return;
    const iconSpan = document.createElement('span');
    iconSpan.className = 'material-icons text-3xl';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = icon;
    this._overlayPlayBtn.replaceChildren(iconSpan);
    this._overlayPlayBtn.classList.remove('opacity-0', 'scale-50');
    this._overlayPlayBtn.classList.add('opacity-100', 'scale-110');

    if (this._overlayTimer) {
      clearTimeout(this._overlayTimer);
    }
    this._overlayTimer = setTimeout(() => {
      this._overlayPlayBtn.classList.remove('opacity-100', 'scale-110');
      this._overlayPlayBtn.classList.add('opacity-0', 'scale-50');
    }, 450);
  }

  private formatTime(timeInSec: number): string {
    if (isNaN(timeInSec) || timeInSec === Infinity) return '00:00';
    const minutes = Math.floor(timeInSec / 60);
    const seconds = Math.floor(timeInSec % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}
