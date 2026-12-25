export interface ZenListSwipeAction<T> {
  label: string;
  color: 'success' | 'danger' | 'primary';
  event: string;
  onAction?: (item: T) => void;
}

export interface ZenListFactoryConfig<T extends Record<string, unknown>> {
  id: string;
  items?: T[];
  source?: string;
  searchable?: boolean;
  sortable?: boolean;
  infinite?: boolean;
  pageSize?: number;
  pullToRefresh?: boolean;
  swipeActions?: ZenListSwipeAction<T>[];
  emptyTitle?: string;
  emptySubtitle?: string;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string;
  onRefresh?: () => Promise<T[]> | T[];
  transform?: (item: T) => T;
}

/**
 * ZenListFactory - Declarative searchable, sortable, infinite-scrolling list builder
 * with pull-to-refresh and row swipe/action controls.
 */
export class ZenListFactory {
  static create<T extends Record<string, unknown>>(config: ZenListFactoryConfig<T>) {
    let rawItems: T[] = (config.items || []).map((item) =>
      config.transform ? config.transform(item) : item
    );
    let sortMode: 'default' | 'asc' | 'desc' = 'default';
    const pageSize = config.pageSize ?? 20;
    let visibleCount = config.infinite ? pageSize : Infinity;

    const filterItems = (query: string): T[] => {
      const q = query.trim().toLowerCase();
      const list = !q
        ? [...rawItems]
        : rawItems.filter((item) => {
            const title = config.getTitle(item).toLowerCase();
            const sub = config.getSubtitle ? config.getSubtitle(item).toLowerCase() : '';
            return title.includes(q) || sub.includes(q);
          });

      if (sortMode === 'asc') {
        list.sort((a, b) => config.getTitle(a).localeCompare(config.getTitle(b), 'fa'));
      } else if (sortMode === 'desc') {
        list.sort((a, b) => config.getTitle(b).localeCompare(config.getTitle(a), 'fa'));
      }
      return list;
    };

    const mount = (container: HTMLElement): (() => void) => {
      const cleanups: (() => void)[] = [];
      const wrapper = document.createElement('div');
      wrapper.id = config.id;
      wrapper.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';

      const controls = document.createElement('div');
      controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';

      let inputEl: HTMLInputElement | null = null;
      if (config.searchable) {
        inputEl = document.createElement('input');
        inputEl.type = 'search';
        inputEl.placeholder = 'جستجو...';
        inputEl.style.cssText =
          'flex:1;min-width:160px;padding:10px 12px;border-radius:10px;border:1px solid var(--zen-border);background:var(--zen-surface);color:var(--zen-text);font-size:14px;box-sizing:border-box;';
        const onInput = () => {
          visibleCount = config.infinite ? pageSize : Infinity;
          render(inputEl?.value || '');
        };
        inputEl.addEventListener('input', onInput);
        cleanups.push(() => inputEl?.removeEventListener('input', onInput));
        controls.appendChild(inputEl);
      }

      if (config.sortable) {
        const sortBtn = document.createElement('button');
        sortBtn.type = 'button';
        const syncLabel = () => {
          sortBtn.textContent =
            sortMode === 'default' ? 'مرتب‌سازی: پیش‌فرض' : sortMode === 'asc' ? 'مرتب‌سازی: صعودی' : 'مرتب‌سازی: نزولی';
        };
        syncLabel();
        sortBtn.style.cssText =
          'padding:9px 12px;border-radius:10px;border:1px solid var(--zen-border);background:var(--zen-surface-2);color:var(--zen-text);font-size:12px;cursor:pointer;';
        const onSort = () => {
          sortMode = sortMode === 'default' ? 'asc' : sortMode === 'asc' ? 'desc' : 'default';
          syncLabel();
          render(inputEl?.value || '');
        };
        sortBtn.addEventListener('click', onSort);
        cleanups.push(() => sortBtn.removeEventListener('click', onSort));
        controls.appendChild(sortBtn);
      }

      if (config.pullToRefresh) {
        const refreshBtn = document.createElement('button');
        refreshBtn.type = 'button';
        refreshBtn.textContent = 'تازه‌سازی';
        refreshBtn.style.cssText =
          'padding:9px 12px;border-radius:10px;border:1px solid var(--zen-border);background:var(--zen-surface-2);color:var(--zen-text);font-size:12px;cursor:pointer;';
        const onRefreshClick = async () => {
          refreshBtn.disabled = true;
          try {
            if (config.onRefresh) {
              const next = await config.onRefresh();
              rawItems = next.map((i) => (config.transform ? config.transform(i) : i));
            } else if (config.source && typeof fetch === 'function') {
              const res = await fetch(config.source);
              const data = (await res.json()) as T[];
              if (Array.isArray(data)) {
                rawItems = data.map((i) => (config.transform ? config.transform(i) : i));
              }
            }
          } finally {
            refreshBtn.disabled = false;
            render(inputEl?.value || '');
          }
        };
        refreshBtn.addEventListener('click', onRefreshClick);
        cleanups.push(() => refreshBtn.removeEventListener('click', onRefreshClick));
        controls.appendChild(refreshBtn);
      }

      if (controls.childNodes.length > 0) {
        wrapper.appendChild(controls);
      }

      const listEl = document.createElement('div');
      listEl.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
      wrapper.appendChild(listEl);

      const sentinel = document.createElement('div');
      sentinel.style.height = '1px';
      if (config.infinite) {
        wrapper.appendChild(sentinel);
      }

      const render = (query = '') => {
        const filtered = filterItems(query);
        const visible = filtered.slice(0, visibleCount);
        listEl.replaceChildren();

        if (visible.length === 0) {
          const empty = document.createElement('div');
          empty.style.cssText =
            'padding:24px;text-align:center;border-radius:12px;border:1px dashed var(--zen-border);color:var(--zen-text-muted);';
          const title = document.createElement('div');
          title.textContent = config.emptyTitle || 'موردی یافت نشد';
          title.style.cssText = 'font-weight:600;color:var(--zen-text);margin-bottom:4px;';
          empty.appendChild(title);
          if (config.emptySubtitle) {
            const sub = document.createElement('div');
            sub.textContent = config.emptySubtitle;
            sub.style.cssText = 'font-size:12px;';
            empty.appendChild(sub);
          }
          listEl.appendChild(empty);
          return;
        }

        visible.forEach((item) => {
          const row = document.createElement('div');
          row.style.cssText =
            'padding:12px 14px;border-radius:12px;border:1px solid var(--zen-border);background:var(--zen-surface-2);display:flex;align-items:center;justify-content:space-between;gap:12px;';

          const textWrap = document.createElement('div');
          textWrap.style.cssText = 'display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;';
          const title = document.createElement('div');
          title.textContent = config.getTitle(item);
          title.style.cssText = 'font-weight:600;font-size:14px;color:var(--zen-text);';
          textWrap.appendChild(title);

          if (config.getSubtitle) {
            const sub = document.createElement('div');
            sub.textContent = config.getSubtitle(item);
            sub.style.cssText = 'font-size:12px;color:var(--zen-text-muted);';
            textWrap.appendChild(sub);
          }
          row.appendChild(textWrap);

          if (config.swipeActions?.length) {
            const actWrap = document.createElement('div');
            actWrap.style.cssText = 'display:flex;gap:6px;shrink:0;';
            config.swipeActions.forEach((act) => {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.textContent = act.label;
              const colorMap = {
                success: '#16a34a',
                danger: '#dc2626',
                primary: '#4f46e5',
              };
              btn.style.cssText = `padding:6px 10px;border-radius:8px;border:none;color:#fff;font-size:11px;font-weight:600;cursor:pointer;background:${colorMap[act.color]};`;
              btn.addEventListener('click', () => {
                act.onAction?.(item);
                row.dispatchEvent(
                  new CustomEvent(act.event, { bubbles: true, composed: true, detail: item })
                );
              });
              actWrap.appendChild(btn);
            });
            row.appendChild(actWrap);
          }

          listEl.appendChild(row);
        });
      };

      if (config.infinite && typeof IntersectionObserver !== 'undefined') {
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting) && visibleCount < rawItems.length) {
            visibleCount += pageSize;
            render(inputEl?.value || '');
          }
        });
        observer.observe(sentinel);
        cleanups.push(() => observer.disconnect());
      }

      container.replaceChildren(wrapper);
      render();

      if (config.source && typeof fetch === 'function') {
        fetch(config.source)
          .then((res) => res.json())
          .then((data: T[]) => {
            if (Array.isArray(data)) {
              rawItems = data.map((item) => (config.transform ? config.transform(item) : item));
              render(inputEl?.value || '');
            }
          })
          .catch(() => render(inputEl?.value || ''));
      }

      return () => {
        cleanups.forEach((fn) => fn());
        wrapper.remove();
      };
    };

    return { filterItems, mount };
  }
}
