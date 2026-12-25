export class ZenTypewriter {
  /**
   * Applies a typewriter animation revealing text character by character.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-typewriter]');
    if (!('IntersectionObserver' in window)) return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const text = el.getAttribute('zen-typewriter') || '';
          const speed = parseInt(el.getAttribute('data-zen-speed') || '50', 10);
          
          el.innerText = '';
          el.removeAttribute('zen-typewriter'); // Prevent re-triggering
          
          let i = 0;
          const type = () => {
            if (i < text.length) {
              el.innerText += text.charAt(i);
              i++;
              setTimeout(type, speed);
            }
          };
          type();
          observer.unobserve(el);
        }
      });
    });
    
    elements.forEach(el => observer.observe(el));
  }
}
