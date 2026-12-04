export interface TransitionHandle {
  finished: Promise<void>;
  cancel(): void;
}

function getTransitionDurationMs(el: HTMLElement): number {
  if (typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
    return 0;
  }
  const style = window.getComputedStyle(el);
  const parseTimes = (str: string) =>
    str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.endsWith('ms') ? parseFloat(s) : s.endsWith('s') ? parseFloat(s) * 1000 : 0));

  const tDurs = parseTimes(style.transitionDuration || '0s');
  const tDelays = parseTimes(style.transitionDelay || '0s');
  const aDurs = parseTimes(style.animationDuration || '0s');
  const aDelays = parseTimes(style.animationDelay || '0s');

  const maxT = tDurs.reduce((max, d, i) => Math.max(max, d + (tDelays[i] || 0)), 0);
  const maxA = aDurs.reduce((max, d, i) => Math.max(max, d + (aDelays[i] || 0)), 0);
  return Math.max(maxT, maxA);
}

function nextFrame(cb: () => void): void {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => requestAnimationFrame(cb));
  } else {
    setTimeout(cb, 16);
  }
}

export function createTransition(name: string) {
  return {
    enter(el: HTMLElement): TransitionHandle {
      let cancelled = false;
      let finishFn: (() => void) | null = null;

      el.classList.add(name, 'zen-enter-from', 'zen-enter-active');
      void el.offsetWidth;

      const finished = new Promise<void>((resolve) => {
        nextFrame(() => {
          if (cancelled) {
            resolve();
            return;
          }
          el.classList.remove('zen-enter-from');
          el.classList.add('zen-enter-to');

          const duration = getTransitionDurationMs(el);
          if (duration <= 0) {
            el.classList.remove('zen-enter-active', 'zen-enter-to');
            resolve();
            return;
          }

          let done = false;
          let timer: ReturnType<typeof setTimeout>;
          const cleanup = () => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            el.removeEventListener('transitionend', onEnd);
            el.removeEventListener('animationend', onEnd);
            el.classList.remove('zen-enter-active', 'zen-enter-to');
            resolve();
          };
          const onEnd = (e: Event) => {
            if (e.target === el) cleanup();
          };
          finishFn = cleanup;
          el.addEventListener('transitionend', onEnd);
          el.addEventListener('animationend', onEnd);
          timer = setTimeout(cleanup, duration + 50);
        });
      });

      return {
        finished,
        cancel() {
          cancelled = true;
          el.classList.remove('zen-enter-from', 'zen-enter-active', 'zen-enter-to');
          finishFn?.();
        },
      };
    },

    leave(el: HTMLElement): TransitionHandle {
      let cancelled = false;
      let finishFn: (() => void) | null = null;

      el.classList.add(name, 'zen-leave-from', 'zen-leave-active');
      void el.offsetWidth;

      const finished = new Promise<void>((resolve) => {
        nextFrame(() => {
          if (cancelled) {
            resolve();
            return;
          }
          el.classList.remove('zen-leave-from');
          el.classList.add('zen-leave-to');

          const duration = getTransitionDurationMs(el);
          if (duration <= 0) {
            el.classList.remove('zen-leave-active', 'zen-leave-to', name);
            resolve();
            return;
          }

          let done = false;
          let timer: ReturnType<typeof setTimeout>;
          const cleanup = () => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            el.removeEventListener('transitionend', onEnd);
            el.removeEventListener('animationend', onEnd);
            el.classList.remove('zen-leave-active', 'zen-leave-to', name);
            resolve();
          };
          const onEnd = (e: Event) => {
            if (e.target === el) cleanup();
          };
          finishFn = cleanup;
          el.addEventListener('transitionend', onEnd);
          el.addEventListener('animationend', onEnd);
          timer = setTimeout(cleanup, duration + 50);
        });
      });

      return {
        finished,
        cancel() {
          cancelled = true;
          el.classList.remove('zen-leave-from', 'zen-leave-active', 'zen-leave-to', name);
          finishFn?.();
        },
      };
    },
  };
}

export default {
  createTransition,
};
