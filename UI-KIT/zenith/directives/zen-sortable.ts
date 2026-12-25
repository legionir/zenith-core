export class ZenSortable {
  /**
   * Makes a list's children sortable with HTML5 Drag and Drop.
   */
  static apply(root: HTMLElement, context?: Record<string, unknown>): void {
    const listElements = root.querySelectorAll<HTMLElement>('[zen-sortable]');

    listElements.forEach((list) => {
      let draggedItem: HTMLElement | null = null;
      const items = Array.from(list.children) as HTMLElement[];

      items.forEach((item) => {
        item.setAttribute('draggable', 'true');

        item.addEventListener('dragstart', () => {
          draggedItem = item;
          // Defer making it invisible so the drag ghost still looks right
          setTimeout(() => {
            item.classList.add('zen-sortable-dragging');
            item.style.opacity = '0.4';
          }, 0);
        });
        
        item.addEventListener('dragend', () => {
          setTimeout(() => {
            draggedItem?.classList.remove('zen-sortable-dragging');
            if (draggedItem) draggedItem.style.opacity = '1';
            draggedItem = null;
          }, 0);
        });
        
        item.addEventListener('dragover', e => e.preventDefault());
        
        item.addEventListener('dragenter', function(e) {
          e.preventDefault();
          if (item !== draggedItem && draggedItem) {
            const allItems = Array.from(list.children);
            const draggedIdx = allItems.indexOf(draggedItem);
            const targetIdx = allItems.indexOf(item);
            
            if (draggedIdx < targetIdx) {
              list.insertBefore(draggedItem, item.nextSibling);
            } else {
              list.insertBefore(draggedItem, item);
            }
          }
        });
        
        item.addEventListener('drop', (e) => {
          e.preventDefault();
          const callbackName = list.getAttribute('zen-on-sort');
          const fn = callbackName && context ? context[callbackName] : undefined;
          if (typeof fn === 'function') {
            (fn as (payload: { list: HTMLElement; items: Element[] }) => void).call(context, {
              list,
              items: Array.from(list.children),
            });
          }
        });
      });
    });
  }
}
