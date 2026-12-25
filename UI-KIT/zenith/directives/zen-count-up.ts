export class ZenCountUp {
  /**
   * Animates a number counting up from 0 to target when scrolled into view.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-count-up]');
    if (!('IntersectionObserver' in window)) return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const target = parseInt(el.getAttribute('zen-count-up') || '0', 10);
          const duration = parseInt(el.getAttribute('data-zen-duration') || '2000', 10);
          
          let startTimestamp: number | null = null;
          const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // easeOutQuart
            const ease = 1 - Math.pow(1 - progress, 4);
            el.innerText = Math.floor(ease * target).toString();
            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              el.innerText = target.toString();
            }
          };
          window.requestAnimationFrame(step);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    
    elements.forEach(el => observer.observe(el));
  }
}
