import { ZenBaseElement, escapeHtml } from './base-element';
export interface ZenKanbanColumn {
  id: string;
  title: string;
  color: 'gray' | 'blue' | 'yellow' | 'green' | string;
}

export interface ZenKanbanCard {
  id: string;
  title: string;
  column: string;
  assignee?: string | null;
  priority?: 'high' | 'urgent' | 'medium' | 'low' | string | null;
}

export class ZenKanban extends ZenBaseElement {
  static get observedAttributes() {
    return ['drag-enabled'];
  }

  private _columns: ZenKanbanColumn[] = [];
  private _cards: ZenKanbanCard[] = [];
  private _initialized = false;

  get columns(): ZenKanbanColumn[] {
    return this._columns;
  }

  set columns(value: ZenKanbanColumn[]) {
    this._columns = value || [];
    if (this._initialized) {
      this.render();
    }
  }

  get cards(): ZenKanbanCard[] {
    return this._cards;
  }

  set cards(value: ZenKanbanCard[]) {
    this._cards = value || [];
    if (this._initialized) {
      this.render();
    }
  }

  connectedCallback() {
    this._initialized = true;
    this.dir = 'rtl';
    this.render();
  }

  attributeChangedCallback(): void {
    if (this._initialized) {
      this.render();
    }
  }

  private render() {
    this.className = 'block w-full overflow-x-auto select-none';

    if (this._columns.length === 0) {
      this.innerHTML = `
        <div class="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          بوردی تعریف نشده است
        </div>
      `;
      return;
    }

    // Creating columns grid
    const columnsWrapper = document.createElement('div');
    columnsWrapper.className = 'flex gap-4 p-2 min-w-max md:min-w-full';

    this._columns.forEach((col) => {
      const colEl = document.createElement('div');
      colEl.className = 'kanban-column flex-1 w-72 max-w-sm flex flex-col bg-slate-50/70 dark:bg-[#18181B]/40 border border-slate-200/60 dark:border-[#27272A]/70 rounded-xl p-3 min-h-[500px] transition-all duration-200';
      colEl.setAttribute('data-column-id', col.id);

      // Status Indicator Colors mapping
      const colorMap: Record<string, string> = {
        gray: 'bg-slate-400 dark:bg-slate-500',
        blue: 'bg-blue-500 dark:bg-sky-500',
        yellow: 'bg-amber-400 dark:bg-amber-500',
        green: 'bg-emerald-500',
      };
      const indicatorColor = colorMap[col.color] || 'bg-slate-400';

      const colCards = this._cards.filter((card) => card.column === col.id);

      // Create column header
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between mb-4 px-1';
      header.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full ${indicatorColor}"></span>
          <span class="text-sm font-semibold text-slate-900 dark:text-slate-100">${escapeHtml(col.title)}</span>
        </div>
        <span class="px-2 py-0.5 text-xs bg-slate-200/60 dark:bg-[#27272A] text-slate-600 dark:text-slate-400 rounded-full font-semibold">${colCards.length}</span>
      `;
      colEl.appendChild(header);

      // Create cards wrapper
      const cardsList = document.createElement('div');
      cardsList.className = 'flex-1 flex flex-col gap-3 overflow-y-auto';
      cardsList.style.maxHeight = '650px';

      colCards.forEach((card) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'kanban-card p-4 bg-white dark:bg-[#09090B] border border-slate-200 dark:border-[#27272A] rounded-xl shadow-sm hover:shadow transition-all duration-150 cursor-grab active:cursor-grabbing flex flex-col gap-2';
        cardEl.setAttribute('data-card-id', card.id);
        
        if (this.hasAttribute('drag-enabled')) {
          cardEl.draggable = true;
        }

        // Priority Color Map
        const priorityColors: Record<string, string> = {
          urgent: 'bg-rose-500/10 text-rose-500 border-rose-500/20 text-[10px] px-1.5 py-0.5 rounded border',
          high: 'bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] px-1.5 py-0.5 rounded border',
          medium: 'bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px] px-1.5 py-0.5 rounded border',
          low: 'bg-slate-500/10 text-slate-500 border-slate-500/20 text-[10px] px-1.5 py-0.5 rounded border',
        };

        const priorityLabel: Record<string, string> = {
          urgent: 'فوری',
          high: 'بالا',
          medium: 'متوسط',
          low: 'پایین',
        };

        const priorityClass = priorityColors[card.priority || ''] || '';
        const priorityText = priorityLabel[card.priority || ''] || card.priority || '';

        let badgeHtml = '';
        if (priorityText) {
          badgeHtml = `<span class="${priorityClass}">${escapeHtml(priorityText)}</span>`;
        }

        let assigneeHtml = '';
        if (card.assignee) {
          assigneeHtml = `
            <div class="flex items-center gap-1.5 hover:opacity-90">
              <span class="material-icons text-slate-400 dark:text-slate-500 text-sm" aria-hidden="true">account_circle</span>
              <span class="text-xs font-medium text-slate-600 dark:text-slate-400">${escapeHtml(card.assignee)}</span>
            </div>
          `;
        }

        cardEl.innerHTML = `
          <div class="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(card.title)}</div>
          <div class="flex items-center justify-between mt-2 pt-1 border-t border-slate-100/50 dark:border-[#27272A]/50 shrink-0">
            ${assigneeHtml || '<span></span>'}
            ${badgeHtml}
          </div>
        `;

        if (this.hasAttribute('drag-enabled')) {
          // Drag and drop listeners for card
          cardEl.addEventListener('dragstart', (e: DragEvent) => {
            if (e.dataTransfer) {
              e.dataTransfer.setData('text/plain', card.id);
              e.dataTransfer.effectAllowed = 'move';
              cardEl.classList.add('opacity-45', 'scale-95');
            }
          });

          cardEl.addEventListener('dragend', () => {
            cardEl.classList.remove('opacity-45', 'scale-95');
          });
        }

        cardsList.appendChild(cardEl);
      });

      colEl.appendChild(cardsList);

      if (this.hasAttribute('drag-enabled')) {
        // Drag listeners on Column
        colEl.addEventListener('dragover', (e: DragEvent) => {
          e.preventDefault();
          colEl.classList.add('bg-slate-100/80', 'dark:bg-[#18181B]/80', 'border-indigo-400/50', 'dark:border-indigo-400/30');
        });

        colEl.addEventListener('dragleave', () => {
          colEl.classList.remove('bg-slate-100/80', 'dark:bg-[#18181B]/80', 'border-indigo-400/50', 'dark:border-indigo-400/30');
        });

        colEl.addEventListener('drop', (e: DragEvent) => {
          e.preventDefault();
          colEl.classList.remove('bg-slate-100/80', 'dark:bg-[#18181B]/80', 'border-indigo-400/50', 'dark:border-indigo-400/30');
          if (e.dataTransfer) {
            const cardId = e.dataTransfer.getData('text/plain');
            const foundCard = this._cards.find((c) => c.id === cardId);
            if (foundCard && foundCard.column !== col.id) {
              const oldCol = foundCard.column;
              
              // Move card column
              foundCard.column = col.id;
              
              this.dispatchEvent(new CustomEvent('zen-card-move', {
                detail: {
                  cardId,
                  fromColumn: oldCol,
                  toColumn: col.id
                },
                bubbles: true,
                composed: true
              }));

              this.render();
            }
          }
        });
      }

      columnsWrapper.appendChild(colEl);
    });

    this.innerHTML = '';
    this.appendChild(columnsWrapper);
  }
}
