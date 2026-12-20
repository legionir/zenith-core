/** Established import path; one canonical factory and unchanged public identities. */
export type * from './types';

/**
 * Create a fully-featured reactive data table.
 *
 * Lazy-loaded: the heavy engine module (`./engine`) is only imported when
 * `createDataTable` is first called, not when `@zenith/data-table` is imported.
 */
export async function createDataTable<T extends object>(
  options: import('./types').DataTableOptions<T>
): Promise<import('./types').DataTableApi<T>> {
  const { createDataTable: create } = await import('./engine');
  return create(options);
}
