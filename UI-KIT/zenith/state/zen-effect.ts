import { ZenScheduler } from '../core/zen-scheduler';
import type { Subscribable } from './zen-selector';

export interface EffectOptions {
  batched?: boolean;
}

/**
 * ZenEffect - Manage reactive side effects with automatic cleanup before re-run and on dispose.
 */
export function effect<D extends unknown[]>(
  atoms: { [K in keyof D]: Subscribable<D[K]> },
  callback: (values: D) => void | (() => void),
  options: EffectOptions = {}
): () => void {
  const dependencies = new Map<unknown, () => void>();
  let cleanupCallback: void | (() => void);
  let disposed = false;
  let scheduled = false;

  const execute = () => {
    scheduled = false;
    if (disposed) return;

    if (typeof cleanupCallback === 'function') {
      try {
        cleanupCallback();
      } catch (e) {
        console.error('ZenEffect cleanup error:', e);
      }
      cleanupCallback = undefined;
    }

    const values = atoms.map((a) => a.get()) as D;
    cleanupCallback = callback(values);
  };

  const trigger = () => {
    if (options.batched) {
      if (scheduled) return;
      scheduled = true;
      ZenScheduler.write(execute);
    } else {
      execute();
    }
  };

  atoms.forEach((atomItem) => {
    if (!dependencies.has(atomItem)) {
      dependencies.set(atomItem, atomItem.subscribe(trigger));
    }
  });

  execute();

  return () => {
    disposed = true;
    if (typeof cleanupCallback === 'function') {
      try {
        cleanupCallback();
      } catch (e) {
        console.error('ZenEffect cleanup error:', e);
      }
      cleanupCallback = undefined;
    }
    dependencies.forEach((unsub) => unsub());
    dependencies.clear();
  };
}
