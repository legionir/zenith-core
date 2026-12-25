const SAFE_COLOR_REGEX = /^(#[0-9a-fA-F]{3,8}|rgb\([\d\s,.%]+\)|hsl\([\d\s,.%deg]+\)|[a-zA-Z]+)$/;

export class ZenHighlight {
  /**
   * Safely highlights keywords inside text nodes using DOM APIs (no innerHTML XSS risk).
   */
  static apply(root: HTMLElement): void {
    if (typeof document === 'undefined') return;
    const elements = root.querySelectorAll<HTMLElement>('[zen-highlight]');

    elements.forEach((el) => {
      const keyword = el.getAttribute('zen-highlight');
      if (!keyword) return;

      const rawColor = el.getAttribute('data-zen-color') || '#fbbf24';
      const safeColor = SAFE_COLOR_REGEX.test(rawColor) ? rawColor : '#fbbf24';
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedKeyword})`, 'gi');

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];
      let current = walker.nextNode();
      while (current) {
        if (current.parentElement?.tagName !== 'MARK' && current.nodeValue && regex.test(current.nodeValue)) {
          regex.lastIndex = 0;
          textNodes.push(current as Text);
        }
        current = walker.nextNode();
      }

      textNodes.forEach((textNode) => {
        const value = textNode.nodeValue || '';
        const parts = value.split(regex);
        if (parts.length <= 1) return;

        const fragment = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (part.toLowerCase() === keyword.toLowerCase()) {
            const mark = document.createElement('mark');
            mark.textContent = part;
            mark.style.backgroundColor = safeColor;
            mark.style.color = '#09090b';
            mark.style.borderRadius = '2px';
            mark.style.padding = '0 2px';
            fragment.appendChild(mark);
          } else {
            fragment.appendChild(document.createTextNode(part));
          }
        });

        textNode.replaceWith(fragment);
      });
    });
  }
}
