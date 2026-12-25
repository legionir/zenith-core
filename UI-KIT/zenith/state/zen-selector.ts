export interface Subscribable<T> {
  get(): T;
  subscribe(cb: (val: T, prev?: T) => void): () => void;
}

/**
 * ZenSelector - Derived reactive state with async resolution support.
 * Computes derived values from one or more atoms/stores and notifies subscribers on change.
 */
export function selector<T, D extends unknown[]>(
  atoms: { [K in keyof D]: Subscribable<D[K]> },
  combiner: (values: D) => T | Promise<T>
) {
  let value!: T;
  let isLoading = false;
  let error: unknown = null;
  let evaluationId = 0;

  const subscribers = new Set<(newValue: T, oldValue: T) => void>();
  const dependencies = new Map<unknown, () => void>();

  function notify(next: T) {
    if (!Object.is(value, next)) {
      const oldValue = value;
      value = next;
      subscribers.forEach((sub) => sub(value, oldValue));
    }
  }

  function evaluate() {
    const currentId = ++evaluationId;
    const values = atoms.map((a) => a.get()) as D;

    try {
      const result = combiner(values);
      if (result instanceof Promise) {
        isLoading = true;
        error = null;
        result
          .then((resolved) => {
            if (currentId !== evaluationId) return;
            isLoading = false;
            notify(resolved);
          })
          .catch((err) => {
            if (currentId !== evaluationId) return;
            isLoading = false;
            error = err;
          });
      } else {
        isLoading = false;
        error = null;
        notify(result);
      }
    } catch (err) {
      isLoading = false;
      error = err;
    }
  }

  atoms.forEach((atomItem) => {
    if (!dependencies.has(atomItem)) {
      dependencies.set(
        atomItem,
        atomItem.subscribe(() => evaluate())
      );
    }
  });

  evaluate();

  return {
    get(): T {
      return value;
    },
    get isLoading(): boolean {
      return isLoading;
    },
    get error(): unknown {
      return error;
    },
    subscribe(callback: (newValue: T, oldValue: T) => void): () => void {
      subscribers.add(callback);
      return () => {
        subscribers.delete(callback);
      };
    },
    destroy(): void {
      evaluationId += 1;
      dependencies.forEach((unsub) => unsub());
      dependencies.clear();
      subscribers.clear();
    },
  };
}
