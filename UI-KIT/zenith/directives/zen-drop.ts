export class ZenDrop {
  /**
   * Identifies drop targets and resolves drop events to context methods
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): void {
    const droppables = root.querySelectorAll<HTMLElement>('[zen-drop]');

    droppables.forEach((el) => {
      const methodName = el.getAttribute('zen-drop');

      el.addEventListener('dragover', (e) => {
        e.preventDefault(); // Necessary to allow dropping
        el.classList.add('zen-drag-over');
      });

      el.addEventListener('dragleave', () => {
        el.classList.remove('zen-drag-over');
      });

      el.addEventListener('drop', (e) => {
        e.preventDefault();
        el.classList.remove('zen-drag-over');

        const data = e.dataTransfer?.getData('text/plain');
        const fn = methodName ? context[methodName] : undefined;
        if (typeof fn === 'function') {
          (fn as (payload: { droppedData: string | undefined; originalEvent: DragEvent }) => void).call(context, {
            droppedData: data,
            originalEvent: e,
          });
        }
      });
    });
  }
}
