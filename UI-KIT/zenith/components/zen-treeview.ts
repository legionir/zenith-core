import { ZenBaseElement } from './base-element';
export class ZenTreeview extends ZenBaseElement {
  static get observedAttributes() {
    return ['selectable', 'checkable'];
  }

  connectedCallback() {
    this.className = 'block w-full border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#09090B] rounded-xl p-4 text-right';
    this.dir = 'rtl';
    this.style.userSelect = 'none';
  }
}

export class ZenTreeItem extends ZenBaseElement {
  static get observedAttributes() {
    return ['label', 'icon', 'count', 'expanded', 'selected', 'checked'];
  }

  private _initialized = false;
  private _toggleBtn!: HTMLElement;
  private _itemRow!: HTMLElement;
  private _childrenWrapper!: HTMLElement;

  get expanded(): boolean {
    return this.hasAttribute('expanded');
  }

  set expanded(val: boolean) {
    if (val) {
      this.setAttribute('expanded', '');
    } else {
      this.removeAttribute('expanded');
    }
  }

  get selected(): boolean {
    return this.hasAttribute('selected');
  }

  set selected(val: boolean) {
    if (val) {
      this.setAttribute('selected', '');
    } else {
      this.removeAttribute('selected');
    }
  }

  get checked(): boolean {
    return this.hasAttribute('checked');
  }

  set checked(val: boolean) {
    if (val) {
      this.setAttribute('checked', '');
    } else {
      this.removeAttribute('checked');
    }
  }

  connectedCallback() {
    this.dir = 'rtl';
    this._initialized = true;
    this.render();
  }

  attributeChangedCallback(name: string) {
    if (this._initialized) {
      if (name === 'expanded') {
        this.updateExpandedState();
      } else {
        this.render();
      }
    }
  }

  private render() {
    this.className = 'block relative w-full select-none';

    // Find children zen-tree-item to place in the sub-container
    const hasChildren = this.querySelectorAll(':scope > zen-tree-item').length > 0;
    
    // We clear current contents except the nested tree items, or we append elements properly
    const childTreeItems = Array.from(this.querySelectorAll(':scope > zen-tree-item')) as HTMLElement[];

    this.innerHTML = '';

    // Create item row
    this._itemRow = document.createElement('div');
    const isSelected = this.hasAttribute('selected');
    this._itemRow.className = `flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-[#18181B] transition-all cursor-pointer rounded-lg text-sm font-medium ${
      isSelected ? 'bg-indigo-50/70 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
    }`;

    // 1. Toggle arrow/plus-minus
    this._toggleBtn = document.createElement('button');
    this._toggleBtn.className = 'w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none shrink-0 pointer-events-auto';
    this._toggleBtn.style.visibility = hasChildren ? 'visible' : 'hidden';
    
    const isExpanded = this.hasAttribute('expanded');
    this._toggleBtn.setAttribute('type', 'button');
    this._toggleBtn.setAttribute('aria-label', isExpanded ? 'بستن شاخه' : 'باز کردن شاخه');
    const chevron = document.createElement('span');
    chevron.className = `material-icons text-sm transition-transform duration-200 ${isExpanded ? 'rotate-90' : 'rotate-180'}`;
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = 'chevron_left';
    this._toggleBtn.replaceChildren(chevron);
    this._itemRow.appendChild(this._toggleBtn);

    // 2. Optional Checkbox (if parent zen-treeview checkable)
    const treeview = this.closest('zen-treeview');
    const isCheckable = treeview && treeview.hasAttribute('checkable');
    if (isCheckable) {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = this.hasAttribute('checked');
      checkbox.className = 'tree-item-checkbox rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800';
      checkbox.addEventListener('change', (e) => {
        const isChecked = (e.target as HTMLInputElement).checked;
        this.checked = isChecked;
        
        // Cascade down to children
        this.querySelectorAll('zen-tree-item').forEach((child) => {
          (child as ZenTreeItem).checked = isChecked;
        });

        this.dispatchEvent(new CustomEvent('zen-tree-check-change', {
          detail: { checked: isChecked, label: this.getAttribute('label') },
          bubbles: true,
          composed: true
        }));
      });
      this._itemRow.appendChild(checkbox);
    }

    // 3. Icon
    const icon = this.getAttribute('icon');
    if (icon) {
      const iconEl = document.createElement('span');
      iconEl.className = 'material-icons text-slate-400 dark:text-slate-500 text-base shrink-0 select-none';
      iconEl.textContent = icon;
      this._itemRow.appendChild(iconEl);
    }

    // 4. Label / Title text
    const labelEl = document.createElement('span');
    labelEl.className = 'flex-1 truncate';
    labelEl.textContent = this.getAttribute('label') || '';
    this._itemRow.appendChild(labelEl);

    // 5. Count/Badge
    const count = this.getAttribute('count');
    if (count) {
      const badge = document.createElement('span');
      badge.className = 'px-1.5 py-0.5 text-[10px] bg-slate-100 dark:bg-[#18181B] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-[#27272A] rounded-full shrink-0 font-sans';
      badge.textContent = count;
      this._itemRow.appendChild(badge);
    }

    this.appendChild(this._itemRow);

    // 6. Sub-item list wrapper
    this._childrenWrapper = document.createElement('div');
    this._childrenWrapper.className = 'mr-4 pr-3 border-r border-slate-100 dark:border-[#27272A] space-y-1 transition-all overflow-hidden';
    this._childrenWrapper.style.display = isExpanded ? 'block' : 'none';

    childTreeItems.forEach((item) => {
      this._childrenWrapper.appendChild(item);
    });
    this.appendChild(this._childrenWrapper);

    // Click handler for entire row (or select trigger)
    this._itemRow.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('tree-item-checkbox') || target.closest('button')) {
        return; // Don't trigger select on check or arrow click
      }

      const isSelectable = !treeview || treeview.hasAttribute('selectable');
      if (isSelectable) {
        // Deselect others of treeview if desired, or let the user manage it
        const allItems = treeview ? treeview.querySelectorAll('zen-tree-item') : [];
        allItems.forEach((node) => {
          if (node !== this) {
            node.removeAttribute('selected');
          }
        });
        
        this.selected = true;
        this.dispatchEvent(new CustomEvent('zen-tree-select', {
          detail: { label: this.getAttribute('label'), node: this },
          bubbles: true,
          composed: true
        }));
      }
    });

    this._toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.expanded = !this.expanded;
    });
  }

  private updateExpandedState() {
    if (this._childrenWrapper && this._toggleBtn) {
      const isExpanded = this.hasAttribute('expanded');
      this._childrenWrapper.style.display = isExpanded ? 'block' : 'none';
      const icon = this._toggleBtn.querySelector('.material-icons');
      if (icon) {
        if (isExpanded) {
          icon.classList.remove('rotate-180');
          icon.classList.add('rotate-90');
        } else {
          icon.classList.remove('rotate-90');
          icon.classList.add('rotate-180');
        }
      }
    }
  }
}
