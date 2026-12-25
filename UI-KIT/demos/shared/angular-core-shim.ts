/**
 * Minimal `@angular/core` shim used only when bundling plain-JS demo apps.
 *
 * The non-Angular part of the UI Kit (Zenith Web Components) imports
 * `signal` from `@angular/core` in exactly one place: `ZenI18n.localeSignal`
 * in `zenith/i18n`. Demos are framework-agnostic pages, so they bundle this
 * tiny drop-in instead of pulling the whole Angular runtime into the page.
 * Every other zenith module only imports UI Kit / zenith-core code.
 */
export interface MiniSignal<T> {
  (): T;
  set(next: T): void;
  update(updater: (prev: T) => T): void;
}

export function signal<T>(initial: T): MiniSignal<T> {
  let value = initial;
  const read = (() => value) as MiniSignal<T>;
  read.set = (next: T) => {
    value = next;
  };
  read.update = (updater: (prev: T) => T) => {
    value = updater(value);
  };
  return read;
}
