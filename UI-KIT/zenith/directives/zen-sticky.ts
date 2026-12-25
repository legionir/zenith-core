export class ZenSticky {
  /**
   * Enhances CSS sticky behavior by toggling a class when the element is "stuck".
   */
  static apply(root: HTMLElement): void {
    const stickyElements = root.querySelectorAll<HTMLElement>('[zen-sticky]');
    
    if (!('IntersectionObserver' in window)) return;
    
    stickyElements.forEach(el => {
      // Enforce CSS sticky properties
      el.style.position = 'sticky';
      const offsetTop = el.getAttribute('data-zen-top') || '0';
      el.style.top = `${offsetTop}px`;
      const activeClass = el.getAttribute('zen-stuck-class') || 'zen-is-stuck';
      
      // We use a sentinel element placed right above the sticky element
      const sentinel = document.createElement('div');
      sentinel.style.position = 'absolute';
      sentinel.style.visibility = 'hidden';
      sentinel.style.height = '1px';
      // Insert right before the element
      el.parentNode?.insertBefore(sentinel, el);
      
      const observer = new IntersectionObserver(([entry]) => {
        // If Sentinel is out of view, the sticky nav is "stuck"
        if (!entry.isIntersecting) {
          el.classList.add(...activeClass.split(' '));
        } else {
          el.classList.remove(...activeClass.split(' '));
        }
      }, {
        threshold: [1],
        rootMargin: `-${offsetTop}px 0px 0px 0px`
      });
      
      observer.observe(sentinel);
    });
  }
}
