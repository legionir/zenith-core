import { ZenBaseElement, escapeHtml } from './base-element';

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<SpeechRecognitionResultItem>>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export class ZenVoiceInput extends ZenBaseElement {
  private buttonEl: HTMLButtonElement | null = null;
  private statusEl: HTMLSpanElement | null = null;
  private textInputEl: HTMLTextAreaElement | null = null;
  private waveContainerEl: HTMLDivElement | null = null;
  private errorEl: HTMLDivElement | null = null;

  private isRecording = false;
  private recognition: SpeechRecognitionLike | null = null;
  private textValue = '';
  private waveInterval: ReturnType<typeof setInterval> | null = null;

  static get observedAttributes() {
    return ['value', 'disabled', 'error', 'label', 'placeholder', 'lang'];
  }

  connectedCallback() {
    this.render();
    this.initSpeechRecognition();
  }

  disconnectedCallback() {
    this.stopWaveAnimation();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop errors when already inactive
      }
    }
  }

  get value(): string {
    return this.textValue;
  }

  set value(val: string) {
    this.textValue = val || '';
    this.setAttribute('value', this.textValue);
    if (this.textInputEl) {
      this.textInputEl.value = this.textValue;
    }
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (name === 'value') {
      if (newValue !== this.textValue) {
        this.textValue = newValue || '';
        if (this.textInputEl) {
          this.textInputEl.value = this.textValue;
        }
      }
    }
    if (name === 'error') {
      this.updateErrorState(newValue);
    }
    if (name === 'lang' && this.recognition) {
      this.recognition.lang = newValue || 'fa-IR';
    }
  }

  private initSpeechRecognition() {
    if (typeof window === 'undefined') return;
    const win = window as SpeechWindow;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (this.statusEl) {
        this.statusEl.textContent = 'Speech Recognition API در مرورگر شما پشتیبانی نمی‌شود.';
      }
      return;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = this.getAttribute('lang') || 'fa-IR';

      this.recognition.onstart = () => {
        this.isRecording = true;
        this.updateUIState();
        this.startWaveAnimation();
      };

      this.recognition.onend = () => {
        this.isRecording = false;
        this.updateUIState();
        this.stopWaveAnimation();
      };

      this.recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        this.appendTranscription(transcript);
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        this.isRecording = false;
        this.updateUIState();
        this.stopWaveAnimation();
        this.setAttribute('error', `خطا در دریافت صدا: ${event.error || 'دسترسی محدود'}`);
      };
    } catch (e) {
      console.warn('Speech Recognition initialisation failed: ', e);
    }
  }

  private toggleRecording() {
    if (this.hasAttribute('disabled')) return;

    if (this.isRecording) {
      this.recognition?.stop();
    } else {
      this.removeAttribute('error');
      if (this.recognition) {
        try {
          this.recognition.start();
        } catch {
          this.setAttribute('error', 'ابتدا دسترسی میکروفون را مجاز کنید.');
        }
      } else {
        this.setAttribute('error', 'مرورگر شما از قابلیت تشخیص گفتار (SpeechRecognition) پشتیبانی نمی‌کند.');
      }
    }
  }

  private appendTranscription(text: string) {
    if (!text) return;
    const current = this.textValue ? `${this.textValue} ${text}` : text;
    this.value = current;

    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: this.textValue }
      })
    );
  }

  private updateUIState() {
    if (!this.buttonEl || !this.statusEl || !this.waveContainerEl) return;

    if (this.isRecording) {
      this.buttonEl.classList.remove('bg-indigo-600', 'hover:bg-indigo-500');
      this.buttonEl.classList.add('bg-rose-600', 'hover:bg-rose-500', 'animate-pulse');
      this.statusEl.textContent = 'درحال گوش دادن... صحبت کنید (توقف خودکار)';
      this.waveContainerEl.classList.remove('hidden');
    } else {
      this.buttonEl.classList.remove('bg-rose-600', 'hover:bg-rose-500', 'animate-pulse');
      this.buttonEl.classList.add('bg-indigo-600', 'hover:bg-indigo-500');
      this.statusEl.textContent = 'برای شروع ضبط صدا دکمه را فشار دهید';
      this.waveContainerEl.classList.add('hidden');
    }
  }

  private startWaveAnimation() {
    if (!this.waveContainerEl) return;
    this.stopWaveAnimation();

    const bars = this.waveContainerEl.querySelectorAll('.zen-wave-bar');
    this.waveInterval = setInterval(() => {
      bars.forEach((bar) => {
        const height = Math.floor(Math.random() * 28) + 4;
        (bar as HTMLElement).style.height = `${height}px`;
      });
    }, 120);
  }

  private stopWaveAnimation() {
    if (this.waveInterval) {
      clearInterval(this.waveInterval);
      this.waveInterval = null;
    }
    if (this.waveContainerEl) {
      const bars = this.waveContainerEl.querySelectorAll('.zen-wave-bar');
      bars.forEach((bar) => {
        (bar as HTMLElement).style.height = '4px';
      });
    }
  }

  private render() {
    const label = this.getAttribute('label') || 'ورودی صوتی (Voice Input)';
    const placeholder = this.getAttribute('placeholder') || 'صدای ضبط شده پس از پردازش به صورت متن در این کادر ظاهر می‌گردد...';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');
    const errorMsg = this.getAttribute('error') || '';

    this.innerHTML = `
      <div class="flex flex-col gap-2 w-full text-right font-sans" dir="rtl">
        ${label ? `
          <label class="text-xs font-semibold text-slate-400 select-none flex items-center gap-1">
            <span>${escapeHtml(label)}</span>
            ${required ? '<span class="text-rose-500 font-bold">*</span>' : ''}
          </label>
        ` : ''}

        <div class="flex flex-col gap-3 p-4 border border-[#27272A] bg-[#09090B] rounded-lg">
          <div class="flex items-center gap-3 justify-between">
            <div class="flex items-center gap-3">
              <button 
                type="button" 
                class="zen-voice-rec-btn w-10 h-10 flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow transition-all cursor-pointer select-none outline-none"
                aria-label="شروع یا توقف ضبط صدا"
                ${disabled ? 'disabled' : ''}
              >
                <span class="material-icons text-lg">mic</span>
              </button>
              <span class="zen-voice-status text-xs text-slate-400 select-none">برای شروع ضبط صدا دکمه را فشار دهید</span>
            </div>

            <div class="zen-voice-wave-container hidden flex items-end gap-0.5 h-8 w-16 px-1">
              <div class="zen-wave-bar w-0.5 h-1 bg-indigo-500 rounded-full transition-all duration-100"></div>
              <div class="zen-wave-bar w-0.5 h-1 bg-indigo-400 rounded-full transition-all duration-100"></div>
              <div class="zen-wave-bar w-0.5 h-1 bg-indigo-500 rounded-full transition-all duration-100"></div>
              <div class="zen-wave-bar w-0.5 h-1 bg-violet-400 rounded-full transition-all duration-100"></div>
              <div class="zen-wave-bar w-0.5 h-1 bg-indigo-400 rounded-full transition-all duration-100"></div>
              <div class="zen-wave-bar w-0.5 h-1 bg-indigo-500 rounded-full transition-all duration-100"></div>
            </div>
          </div>

          <textarea 
            readonly
            class="zen-voice-output-texarea w-full min-h-[90px] border border-[#27272A] hover:border-slate-800 bg-[#0c0c0e] rounded p-3 text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all text-xs leading-relaxed resize-none cursor-not-allowed"
            placeholder="${escapeHtml(placeholder)}"
          ></textarea>

          <div class="flex items-center gap-2 justify-end">
            <button type="button" class="zen-voice-clear-btn text-[10px] text-slate-500 hover:text-rose-400 hover:underline select-none cursor-pointer">
              پاک کردن متن ضبط شده
            </button>
          </div>
        </div>

        <div class="zen-voice-error-msg text-[10px] text-rose-500 font-medium min-h-[0px] transition-all overflow-hidden opacity-0 pointer-events-none mt-0.5">
          ${escapeHtml(errorMsg)}
        </div>
      </div>
    `;

    this.buttonEl = this.querySelector('.zen-voice-rec-btn');
    this.statusEl = this.querySelector('.zen-voice-status');
    this.waveContainerEl = this.querySelector('.zen-voice-wave-container');
    this.textInputEl = this.querySelector('.zen-voice-output-texarea');
    this.errorEl = this.querySelector('.zen-voice-error-msg');
    if (this.textInputEl) {
      this.textInputEl.value = this.textValue;
    }

    this.buttonEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleRecording();
    });

    const clearBtn = this.querySelector('.zen-voice-clear-btn');
    clearBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.reset();
    });

    if (errorMsg) {
      this.updateErrorState(errorMsg);
    }
  }

  public validate(): boolean {
    const required = this.hasAttribute('required');
    if (required && !this.textValue) {
      this.setAttribute('error', 'ورود پیام با گفتار صوتی الزامی است.');
      return false;
    }

    this.removeAttribute('error');
    return true;
  }

  public reset() {
    this.textValue = '';
    this.removeAttribute('value');
    this.removeAttribute('error');
    if (this.textInputEl) {
      this.textInputEl.value = '';
    }

    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: '' }
      })
    );
  }

  private updateErrorState(errorMessage: string) {
    if (!this.errorEl) return;
    if (errorMessage) {
      this.errorEl.textContent = errorMessage;
      this.errorEl.classList.remove('opacity-0', 'pointer-events-none');
      this.errorEl.classList.add('opacity-100');
    } else {
      this.errorEl.textContent = '';
      this.errorEl.classList.remove('opacity-100');
      this.errorEl.classList.add('opacity-0', 'pointer-events-none');
    }
  }
}
