export class ZenScrollSpy {
  /**
   * Tracks scroll position and associates navigation elements with sections.
   */
  static apply(root: HTMLElement): void {
    const spyElements = root.querySelectorAll<HTMLElement>('[zen-scroll-spy]');
    
    if (!('IntersectionObserver' in window)) return;
    
    spyElements.forEach(el => {
      const targetId = el.getAttribute('zen-scroll-spy');
      const activeClass = el.getAttribute('zen-spy-class') || 'zen-spy-active';
      
      if (targetId) {
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                el.classList.add(...activeClass.split(' '));
              } else {
                el.classList.remove(...activeClass.split(' '));
              }
            });
          }, { 
            // Trigger when section is halfway up the screen
            rootMargin: '-50% 0px -50% 0px' 
          });
          
          observer.observe(targetSection);
        }
      }
    });
  }
}
