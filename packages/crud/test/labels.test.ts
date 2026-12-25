// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { Zen } from '@zenith/runtime';
import { createResource, resetResourceRegistry } from '@zenith/resource';
import { CrudEngine } from '../src';

const owners: CrudEngine[] = [];
afterEach(() => {
  for (const owner of owners.splice(0)) owner.dispose();
  resetResourceRegistry();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

function render(labels?: ConstructorParameters<typeof CrudEngine>[0]['labels']): HTMLElement {
  const resource = createResource('labels', { url: '/items' });
  resource.setData(() => [{ id: 1, name: 'A' }]);
  vi.spyOn(Zen, 'start').mockImplementation(() => {});
  const host = document.createElement('div');
  document.body.append(host);
  const engine = new CrudEngine(
    {
      resource: 'labels',
      columns: [{ field: 'name' }],
      filters: [{ field: 'name', options: [{ value: 'a', label: 'A' }] }],
      rowActions: [{ name: 'open', label: 'Open', action: 'labels-user' }],
      labels,
    },
    host,
  );
  owners.push(engine);
  engine.render();
  return host;
}

it('renders localized labels for all built-in chrome including reactive patterns', () => {
  const host = render({
    searchPlaceholder: 'Search…',
    searchLabel: 'Search records',
    allOption: 'All',
    actionsColumn: 'Actions',
    empty: 'No records',
    previous: 'Prev',
    next: 'Next',
    pageLabel: 'Page {page} / {totalPages}',
    countLabel: 'Showing {start}-{end} of {total}',
  });
  const search = host.querySelector('input.zen-crud-search')!;
  expect(search.getAttribute('placeholder')).toBe('Search…');
  expect(search.getAttribute('aria-label')).toBe('Search records');
  expect(host.querySelector('select option')!.textContent).toBe('All');
  expect(host.innerHTML).toContain('<th>Actions</th>');
  expect(host.innerHTML).toContain('No records');
  const buttons = [...host.querySelectorAll('button.zen-crud-btn')];
  expect(buttons.some((b) => b.textContent === 'Prev')).toBe(true);
  expect(buttons.some((b) => b.textContent === 'Next')).toBe(true);
  expect(host.innerHTML).toContain(
    'Page <span zen-text="$currentPage"></span> / <span zen-text="$totalPages"></span>',
  );
  expect(host.innerHTML).toContain(
    'Showing <span zen-text="$startIdx"></span>-<span zen-text="$endIdx"></span> of <span zen-text="$totalItems"></span>',
  );
});

it('keeps the Persian defaults and escapes user-provided labels', () => {
  const host = render({ empty: '<b>خالی</b>' });
  expect(host.querySelector('input.zen-crud-search')!.getAttribute('placeholder')).toBe('جستجو...');
  expect(host.querySelector('input.zen-crud-search')!.getAttribute('aria-label')).toBe('جستجو');
  expect(host.querySelector('select option')!.textContent).toBe('همه');
  expect(host.innerHTML).toContain('<th>عملیات</th>');
  expect(host.innerHTML).toContain('&lt;b&gt;خالی&lt;/b&gt;');
  expect(host.innerHTML).not.toContain('<b>خالی</b>');
  expect(host.innerHTML).toContain(
    'صفحه‌ی <span zen-text="$currentPage"></span> از <span zen-text="$totalPages"></span>',
  );
  expect(host.innerHTML).toContain(
    'نمایش <span zen-text="$startIdx"></span>-<span zen-text="$endIdx"></span> از <span zen-text="$totalItems"></span>',
  );
});
