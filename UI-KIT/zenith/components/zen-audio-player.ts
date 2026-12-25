import { ZenBaseElement, escapeHtml, sanitizeUrl } from './base-element';
export class ZenAudioPlayer extends ZenBaseElement {
  private _audioEl!: HTMLAudioElement;
  private _containerEl!: HTMLElement;
  private _playBtn!: HTMLButtonElement;
  private _timeDisplay!: HTMLElement;
  private _volumeBtn!: HTMLButtonElement;
  private _volumeBar!: HTMLInputElement;
  private _speedBtn!: HTMLButtonElement;
  private _speedMenu!: HTMLElement;
  private _waveformContainer: HTMLElement | null = null;
  private _progressBar!: HTMLInputElement;
  private _progressBarFill!: HTMLElement;

  private _initialized = false;
  private _hasWaveform = false;
  private _hasSpeedSelector = false;
  private readonly _boundDocClick = () => {
    this._speedMenu?.classList.add('hidden');
  };

  connectedCallback() {
    if (this._initialized) {
      if (this._hasSpeedSelector && typeof document !== 'undefined') {
        document.addEventListener('click', this._boundDocClick);
      }
      return;
    }
    this.dir = 'rtl';
    this.className = 'block w-full max-w-xl mx-auto rounded-2xl overflow-hidden shadow-xl bg-slate-50 dark:bg-[#121214] border border-slate-200 dark:border-[#27272A]/70 select-none';

    const src = sanitizeUrl(this.getAttribute('src'), '');
    const title = this.getAttribute('title') || 'بدون عنوان';
    const artist = this.getAttribute('artist') || '';
    const cover = sanitizeUrl(this.getAttribute('cover'), '');
    
    this._hasWaveform = this.hasAttribute('waveform');
    this._hasSpeedSelector = this.hasAttribute('speed-selector');

    // Create Audio Element
    this._audioEl = document.createElement('audio');
    this._audioEl.src = src;
    this._audioEl.preload = 'metadata';

    // Outer layout structure
    this.innerHTML = '';

    this._containerEl = document.createElement('div');
    this._containerEl.className = 'p-5 flex flex-col gap-4';

    this._containerEl.innerHTML = `
      <!-- Upper Section: Metadata and Cover -->
      <div class="flex items-center gap-4">
        ${cover ? `
          <img src="${escapeHtml(cover)}" alt="${escapeHtml(title)}" referrerpolicy="no-referrer" class="w-16 h-16 rounded-xl object-cover shadow-md border border-slate-200 dark:border-white/10 shrink-0" />
        ` : `
          <div class="w-16 h-16 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20 shrink-0">
            <span class="material-icons text-2xl">music_note</span>
          </div>
        `}
        <div class="flex-1 min-w-0 text-right">
          <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(title)}</h4>
          ${artist ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">${escapeHtml(artist)}</p>` : ''}
        </div>
      </div>

      <!-- Middle Section: Waveform or Standard Slider -->
      ${this._hasWaveform ? `
        <div class="relative w-full py-2 flex flex-col gap-1">
          <!-- Interactive Waveform Seekbar -->
          <div class="audio-waveform-container h-12 flex items-end justify-between gap-[3px] px-1 cursor-pointer select-none">
            <!-- 32 vertical bars generated dynamically -->
          </div>
        </div>
      ` : `
        <!-- Custom Standard Progress Slider -->
        <div class="relative w-full h-1.5 group/slider cursor-pointer flex items-center">
          <div class="absolute inset-y-0 left-0 right-0 bg-slate-200 dark:bg-white/10 rounded-full"></div>
          <div class="audio-progress-fill absolute inset-y-0 right-0 bg-indigo-500 rounded-full w-0 transition-all duration-75"></div>
          <input type="range" min="0" max="100" value="0" step="0.1" class="audio-progress-bar absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        </div>
      `}

      <!-- Bottom System: Action buttons and volume -->
      <div class="flex items-center justify-between mt-1 text-slate-600 dark:text-slate-300 text-xs">
        <div class="flex items-center gap-3">
          <!-- Play / Pause Action Button -->
          <button class="audio-play-btn leading-none p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 transition-all focus:outline-none">
            <span class="material-icons text-xl">play_arrow</span>
          </button>

          <!-- Current / Total duration Time -->
          <span class="audio-time-display font-mono text-slate-500 dark:text-slate-400 tracking-tight">00:00 / 00:00</span>
        </div>

        <div class="flex items-center gap-3">
          <!-- Volume control slider -->
          <div class="flex items-center gap-1.5 group/volume">
            <button class="audio-volume-btn leading-none p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-colors focus:outline-none">
              <span class="material-icons text-lg">volume_up</span>
            </button>
            <input type="range" min="0" max="1" step="0.05" value="1" class="audio-volume-bar w-0 scale-x-0 origin-right group-hover/volume:w-16 group-hover/volume:scale-x-100 transition-all duration-250 cursor-pointer h-1 rounded-full accent-indigo-500 bg-slate-300 dark:bg-white/20 appearance-none" />
          </div>

          <!-- Playback Speed controls -->
          ${this._hasSpeedSelector ? `
            <div class="relative">
              <button class="audio-speed-btn leading-none p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-colors focus:outline-none flex items-center gap-0.5">
                <span class="material-icons text-base">slow_motion_video</span>
                <span class="text-[10px] font-sans font-semibold">1.0x</span>
              </button>
              <div class="audio-speed-menu absolute bottom-full left-0 mb-1.5 hidden flex-col bg-white dark:bg-[#18181b] rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-2xl w-24 py-1 z-30">
                <button data-speed="0.5" class="px-3 py-1.5 text-right text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 w-full border-none pointer-events-auto">۰.۵x</button>
                <button data-speed="1.0" class="px-3 py-1.5 text-right text-[11px] text-indigo-600 dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-white/10 w-full border-none pointer-events-auto bg-indigo-500/5 dark:bg-indigo-600/20 font-bold">۱.۰x (آماد)</button>
                <button data-speed="1.5" class="px-3 py-1.5 text-right text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 w-full border-none pointer-events-auto">۱.۵x</button>
                <button data-speed="2.0" class="px-3 py-1.5 text-right text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 w-full border-none pointer-events-auto">۲.۰x</button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    this.appendChild(this._audioEl);
    this.appendChild(this._containerEl);

    // Grab elements
    this._playBtn = this._containerEl.querySelector('.audio-play-btn') as HTMLButtonElement;
    this._timeDisplay = this._containerEl.querySelector('.audio-time-display') as HTMLElement;
    this._volumeBtn = this._containerEl.querySelector('.audio-volume-btn') as HTMLButtonElement;
    this._volumeBar = this._containerEl.querySelector('.audio-volume-bar') as HTMLInputElement;

    if (this._hasWaveform) {
      this._waveformContainer = this._containerEl.querySelector('.audio-waveform-container') as HTMLElement;
      this.generateWaveformHTML();
    } else {
      this._progressBar = this._containerEl.querySelector('.audio-progress-bar') as HTMLInputElement;
      this._progressBarFill = this._containerEl.querySelector('.audio-progress-fill') as HTMLElement;
    }

    if (this._hasSpeedSelector) {
      this._speedBtn = this._containerEl.querySelector('.audio-speed-btn') as HTMLButtonElement;
      this._speedMenu = this._containerEl.querySelector('.audio-speed-menu') as HTMLElement;
    }

    this.setupListeners();
    this._initialized = true;
  }

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', this._boundDocClick);
    }
    if (this._audioEl && !this._audioEl.paused) {
      this._audioEl.pause();
    }
  }

  private generateWaveformHTML() {
    if (!this._waveformContainer) return;
    this._waveformContainer.innerHTML = '';

    // Generate 36 beautiful balanced pseudo-random vertical bars
    const barHeights = [
      25, 40, 60, 30, 45, 75, 85, 55, 40, 65, 80, 95, 
      70, 50, 35, 60, 75, 90, 80, 65, 40, 55, 85, 70, 
      50, 30, 45, 60, 40, 75, 55, 35, 45, 50, 30, 20
    ];

    barHeights.forEach((height, i) => {
      const bar = document.createElement('div');
      bar.className = 'w-full rounded-t-sm transition-all duration-300 origin-bottom bg-slate-300 dark:bg-slate-700';
      bar.style.height = `${height}%`;
      bar.setAttribute('data-index', i.toString());
      this._waveformContainer!.appendChild(bar);
    });
  }

  private setupListeners() {
    const togglePlay = () => {
      if (this._audioEl.paused) {
        this._audioEl.play();
      } else {
        this._audioEl.pause();
      }
    };

    this._playBtn.addEventListener('click', togglePlay);

    this._audioEl.addEventListener('play', () => {
      this._playBtn.innerHTML = '<span class="material-icons text-xl">pause</span>';
      this._playBtn.classList.remove('bg-indigo-600', 'hover:bg-indigo-500');
      this._playBtn.classList.add('bg-slate-800', 'hover:bg-slate-700', 'dark:bg-slate-200', 'dark:hover:bg-slate-100', 'dark:text-slate-900');
      if (this._hasWaveform) {
        this.toggleVisualizerActive(true);
      }
    });

    this._audioEl.addEventListener('pause', () => {
      this._playBtn.innerHTML = '<span class="material-icons text-xl">play_arrow</span>';
      this._playBtn.classList.add('bg-indigo-600', 'hover:bg-indigo-500');
      this._playBtn.classList.remove('bg-slate-800', 'hover:bg-slate-700', 'dark:bg-slate-200', 'dark:hover:bg-slate-100', 'dark:text-slate-900');
      if (this._hasWaveform) {
        this.toggleVisualizerActive(false);
      }
    });

    // Time Tracking Updates
    this._audioEl.addEventListener('timeupdate', () => {
      const current = this._audioEl.currentTime;
      const duration = this._audioEl.duration || 0;
      
      this._timeDisplay.textContent = `${this.formatTime(current)} / ${this.formatTime(duration)}`;

      if (this._hasWaveform) {
        this.updateWaveformPlayback(current, duration);
      } else if (this._progressBar && this._progressBarFill) {
        if (duration > 0) {
          const pct = (current / duration) * 100;
          this._progressBar.value = pct.toString();
          this._progressBarFill.style.width = `${pct}%`;
        }
      }
    });

    this._audioEl.addEventListener('loadedmetadata', () => {
      const duration = this._audioEl.duration || 0;
      this._timeDisplay.textContent = `00:00 / ${this.formatTime(duration)}`;
    });

    // Slider Drag for Seek
    if (!this._hasWaveform && this._progressBar) {
      this._progressBar.addEventListener('input', () => {
        const pct = parseFloat(this._progressBar.value);
        const duration = this._audioEl.duration || 0;
        this._audioEl.currentTime = (pct / 100) * duration;
      });
    }

    // Waveform click to Seek
    if (this._hasWaveform && this._waveformContainer) {
      this._waveformContainer.addEventListener('click', (e) => {
        const rect = this._waveformContainer!.getBoundingClientRect();
        // Since dir is RTL: left is maximum percentage, right is 0%
        const clickX = e.clientX - rect.left;
        let pct = clickX / rect.width;
        // Invert for RTL
        pct = 1 - pct;
        
        const duration = this._audioEl.duration || 0;
        if (duration > 0) {
          this._audioEl.currentTime = pct * duration;
        }
      });
    }

    // Volume Slider Adjustments
    this._volumeBar.addEventListener('input', () => {
      const vol = parseFloat(this._volumeBar.value);
      this._audioEl.volume = vol;
      this._audioEl.muted = vol === 0;

      let icon = 'volume_up';
      if (vol === 0) icon = 'volume_off';
      else if (vol < 0.4) icon = 'volume_down';
      
      const iconSpan = document.createElement('span');
      iconSpan.className = 'material-icons text-lg';
      iconSpan.textContent = icon;
      this._volumeBtn.replaceChildren(iconSpan);
    });

    this._volumeBtn.addEventListener('click', () => {
      if (this._audioEl.muted) {
        this._audioEl.muted = false;
        this._audioEl.volume = parseFloat(this._volumeBar.value) || 1;
        this._volumeBtn.innerHTML = '<span class="material-icons text-lg">volume_up</span>';
      } else {
        this._audioEl.muted = true;
        this._volumeBtn.innerHTML = '<span class="material-icons text-lg">volume_off</span>';
      }
    });

    // Audio Speed Actions
    if (this._hasSpeedSelector && this._speedBtn && this._speedMenu) {
      this._speedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._speedMenu.classList.toggle('hidden');
      });

      document.addEventListener('click', this._boundDocClick);

      this._speedMenu.querySelectorAll('[data-speed]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const target = btn as HTMLElement;
          const speedVal = parseFloat(target.getAttribute('data-speed') || '1');
          this._audioEl.playbackRate = speedVal;
          
          this._speedBtn.querySelector('span:not(.material-icons)')!.textContent = `${speedVal.toFixed(1)}x`;

          // Clear previous highlights
          this._speedMenu.querySelectorAll('[data-speed]').forEach((b) => {
            b.classList.remove('bg-indigo-500/5', 'dark:bg-indigo-600/20', 'text-indigo-600', 'dark:text-indigo-400', 'font-bold');
            b.classList.add('text-slate-700', 'dark:text-slate-300');
          });

          target.classList.add('bg-indigo-500/5', 'dark:bg-indigo-600/20', 'text-indigo-600', 'dark:text-indigo-400', 'font-bold');
          target.classList.remove('text-slate-700', 'dark:text-slate-300');
          this._speedMenu.classList.add('hidden');
        });
      });
    }
  }

  private updateWaveformPlayback(current: number, duration: number) {
    if (!this._waveformContainer || duration <= 0) return;
    const progressPct = current / duration;
    
    const bars = this._waveformContainer.querySelectorAll('[data-index]');
    const totalBars = bars.length;
    const activeIndex = Math.floor(progressPct * totalBars);

    bars.forEach((bar) => {
      const idx = parseInt(bar.getAttribute('data-index') || '0', 10);
      if (idx <= activeIndex) {
        // Colored active state
        bar.classList.add('bg-indigo-500', 'dark:bg-indigo-400');
        bar.classList.remove('bg-slate-300', 'dark:bg-slate-700');
      } else {
        // Normal state
        bar.classList.remove('bg-indigo-500', 'dark:bg-indigo-400');
        bar.classList.add('bg-slate-300', 'dark:bg-slate-700');
      }
    });
  }

  private toggleVisualizerActive(isActive: boolean) {
    if (!this._waveformContainer) return;
    const bars = this._waveformContainer.querySelectorAll('[data-index]');
    bars.forEach((bar) => {
      if (isActive) {
        // Bouncing motion simulation using random anim delays
        const duration = 0.5 + Math.random() * 0.5;
        const delay = Math.random() * 0.4;
        (bar as HTMLElement).style.animation = `bounceWaveform ${duration}s ease-in-out infinite alternate`;
        (bar as HTMLElement).style.animationDelay = `${delay}s`;
      } else {
        (bar as HTMLElement).style.animation = '';
        (bar as HTMLElement).style.animationDelay = '';
      }
    });
  }

  private formatTime(secs: number): string {
    if (isNaN(secs) || secs === Infinity) return '00:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  }
}

// Inject styling once globally for custom keyframe bounces
if (typeof document !== 'undefined' && !document.getElementById('waveform-bounce-style')) {
  const style = document.createElement('style');
  style.id = 'waveform-bounce-style';
  style.innerHTML = `
    @keyframes bounceWaveform {
      0% { transform: scaleY(1); }
      100% { transform: scaleY(0.4); }
    }
  `;
  document.head.appendChild(style);
}
