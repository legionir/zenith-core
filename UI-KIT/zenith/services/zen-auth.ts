export interface AuthenticateOptions {
  reason?: string;
  fallback?: 'pin' | 'password';
}

export interface AuthenticateResult {
  success: boolean;
  error?: 'user-cancel' | 'unsupported' | 'failed' | string;
}

export class ZenAuth {
  /**
   * Checks if biological authentication is supported/available.
   * Returns true if standard WebAuthn exists or if we can run the polished visual simulation in browser.
   */
  static async isAvailable(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    
    // Check if real platform authenticator is available
    if (window.PublicKeyCredential && typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      try {
        const hasRealBiometrics = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (hasRealBiometrics) return true;
      } catch {
        // Fallback to true since we offer a premium simulation overlay to test in local environments/iframes
      }
    }
    return true;
  }

  /**
   * Starts biological authentication flow.
   */
  static authenticate(options: AuthenticateOptions = {}): Promise<AuthenticateResult> {
    return new Promise((resolve) => {
      if (typeof document === 'undefined') {
        resolve({ success: false, error: 'unsupported' });
        return;
      }

      const reason = options.reason || 'تایید هویت برای ادامه عملیات';
      const fallbackType = options.fallback || 'pin';

      // Create overlay container
      const overlay = document.createElement('div');
      overlay.id = 'zen-auth-overlay';
      overlay.className = 'fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md transition-all duration-300 opacity-0 select-none';
      overlay.setAttribute('dir', 'rtl');

      // Styles
      const style = document.createElement('style');
      style.innerHTML = `
        @keyframes zen-pulse-glow {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.4)); opacity: 0.9; }
          50% { transform: scale(1.05); filter: drop-shadow(0 0 20px rgba(99, 102, 241, 0.8)); opacity: 1; }
        }
        @keyframes zen-scan-bar {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { top: 100%; opacity: 0; }
        }
        .zen-fingerprint-animate {
          animation: zen-pulse-glow 2s infinite ease-in-out;
        }
        .zen-scan-line {
          animation: zen-scan-bar 2.5s infinite linear;
        }
      `;
      document.head.appendChild(style);

      // Body layout
      overlay.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl transform scale-95 opacity-0 transition-all duration-300 relative overflow-hidden">
          
          <!-- Close button -->
          <button id="zen-auth-close" class="absolute top-4 left-4 text-slate-500 hover:text-slate-300 transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-800">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>

          <!-- Main biological screen -->
          <div id="zen-auth-bio-screen" class="space-y-6 pt-4">
            <div class="space-y-2">
              <h4 class="text-base font-bold text-slate-100 font-sans">تایید هویت بیومتریک</h4>
              <p class="text-xs text-slate-400 font-sans">${reason}</p>
            </div>

            <!-- Fingerprint trigger area -->
            <div class="relative w-28 h-28 mx-auto flex items-center justify-center bg-slate-950/60 border border-slate-800 rounded-2xl cursor-pointer hover:border-indigo-500/40 group transition-all duration-300">
              <div id="zen-auth-trigger-scan" class="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl">
                <!-- Glowing laser scanner line -->
                <div class="zen-scan-line absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_12px_#6366f1] pointer-events-none"></div>
              </div>

              <!-- Vector Fingerprint Icon -->
              <svg xmlns="http://www.w3.org/2000/svg" class="zen-fingerprint-animate text-indigo-500 group-hover:text-indigo-400 w-16 h-16 pointer-events-none transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 0 0-3.1 19.5" />
                <path d="M12 11h.01" />
                <path d="M12 7a5 5 0 0 0-4 8" />
                <path d="M12 3a9 9 0 0 0-7.3 14" />
                <path d="M16 11h.01" />
                <path d="M16 15a5 5 0 0 1-4 4" />
                <path d="M20 11h.01" />
                <path d="M20 15a9 9 0 0 1-7.3 8" />
              </svg>
            </div>

            <div class="space-y-3">
              <p class="text-xs text-slate-400 font-sans">برای تایید هویت، انگشت را روی حسگر قرار دهید (یا کلیک کنید)</p>
              
              <button id="zen-auth-fallback-btn" class="text-indigo-400 hover:text-indigo-300 text-xs font-sans font-medium transition-colors border border-indigo-500/20 px-3.5 py-1.5 rounded-full hover:bg-indigo-500/5 mt-2">
                ورود با استفاده از ${fallbackType === 'pin' ? 'کد PIN' : 'رمز عبور'}
              </button>
            </div>
          </div>

          <!-- Fallback Pin/Password screen (Hidden by default) -->
          <div id="zen-auth-fallback-screen" class="hidden space-y-6 pt-4">
            <div class="space-y-2">
              <h4 class="text-base font-bold text-slate-100 font-sans">ورود با کد تأیید</h4>
              <p class="text-xs text-slate-400 font-sans">لطفاً کد امنیتی چهار رقمی سیستم خود را وارد کنید</p>
            </div>

            <div class="flex justify-center gap-3" dir="ltr">
              <input type="password" maxlength="1" class="zen-pin-field w-12 h-12 text-center text-xl font-bold rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:border-indigo-500 focus:outline-none transition-all" />
              <input type="password" maxlength="1" class="zen-pin-field w-12 h-12 text-center text-xl font-bold rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:border-indigo-500 focus:outline-none transition-all" />
              <input type="password" maxlength="1" class="zen-pin-field w-12 h-12 text-center text-xl font-bold rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:border-indigo-500 focus:outline-none transition-all" />
              <input type="password" maxlength="1" class="zen-pin-field w-12 h-12 text-center text-xl font-bold rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:border-indigo-500 focus:outline-none transition-all" />
            </div>

            <div class="flex justify-center gap-3 pt-2">
              <button id="zen-auth-back-to-bio" class="text-slate-400 hover:text-slate-300 text-xs font-sans px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors">
                بازگشت به بیومتریک
              </button>
              <button id="zen-auth-pin-submit" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-5 py-2 rounded-lg transition-colors">
                بررسی و تأیید
              </button>
            </div>
          </div>

        </div>
      `;

      // Mount to body
      document.body.appendChild(overlay);

      const card = overlay.firstElementChild as HTMLDivElement;

      // Animate entry
      setTimeout(() => {
        overlay.classList.remove('opacity-0');
        overlay.classList.add('opacity-100');
        card.classList.remove('scale-95', 'opacity-0');
        card.classList.add('scale-100', 'opacity-100');
      }, 20);

      // DOM Handles
      const closeBtn = overlay.querySelector('#zen-auth-close') as HTMLButtonElement;
      const bioScreen = overlay.querySelector('#zen-auth-bio-screen') as HTMLDivElement;
      const fallbackScreen = overlay.querySelector('#zen-auth-fallback-screen') as HTMLDivElement;
      const scanTrigger = overlay.querySelector('#zen-auth-trigger-scan') as HTMLDivElement;
      const fallbackBtn = overlay.querySelector('#zen-auth-fallback-btn') as HTMLButtonElement;
      const backToBioBtn = overlay.querySelector('#zen-auth-back-to-bio') as HTMLButtonElement;
      const pinSubmitBtn = overlay.querySelector('#zen-auth-pin-submit') as HTMLButtonElement;
      const pinInputs = overlay.querySelectorAll('.zen-pin-field') as NodeListOf<HTMLInputElement>;

      // Terminate routine
      const cleanup = () => {
        overlay.classList.add('opacity-0');
        card.classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
          overlay.remove();
          style.remove();
        }, 300);
      };

      // Events
      closeBtn.onclick = () => {
        cleanup();
        resolve({ success: false, error: 'user-cancel' });
      };

      scanTrigger.onclick = () => {
        // Mocking successful biological scanner match
        cleanup();
        resolve({ success: true });
      };

      fallbackBtn.onclick = () => {
        bioScreen.classList.add('hidden');
        fallbackScreen.classList.remove('hidden');
        // Auto-focus first pin field
        if (pinInputs[0]) pinInputs[0].focus();
      };

      backToBioBtn.onclick = () => {
        fallbackScreen.classList.add('hidden');
        bioScreen.classList.remove('hidden');
      };

      // Helper loop for auto tab on pin
      pinInputs.forEach((input, index) => {
        input.onkeyup = (e: KeyboardEvent) => {
          if (input.value.length === 1 && pinInputs[index + 1]) {
            pinInputs[index + 1].focus();
          } else if (e.key === 'Backspace' && pinInputs[index - 1]) {
            pinInputs[index - 1].focus();
          }
        };
      });

      pinSubmitBtn.onclick = () => {
        let pin = '';
        pinInputs.forEach(inp => pin += inp.value);
        if (pin.length === 4) {
          cleanup();
          resolve({ success: true });
        } else {
          // Highlight fields as error
          pinInputs.forEach(inp => {
            inp.classList.add('border-red-500');
            setTimeout(() => inp.classList.remove('border-red-500'), 1500);
          });
        }
      };
    });
  }
}
