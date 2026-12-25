export class ZenAppear {
  /**
   * Applies intersection observers to animate elements as they enter the viewport.
   */
  static apply(root: HTMLElement): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-appear]');
    if (!('IntersectionObserver' in window)) return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const animationClass = el.getAttribute('zen-appear') || 'zen-fade-in';
          const delay = el.getAttribute('data-zen-delay');
          
          if (delay) {
             el.style.animationDelay = `${delay}ms`;
          }
          
          el.classList.add(animationClass);
          el.style.opacity = '1';
          observer.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -50px 0px' });
    
    elements.forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });
  }
}
