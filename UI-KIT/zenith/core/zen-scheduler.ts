export type ZenTask = () => void;
export type ZenTaskPriority = 'read' | 'write' | 'idle';

export interface ScheduledTaskHandle {
  cancel(): void;
}

/**
 * ZenScheduler - SSR-safe DOM update batching engine.
 * Prevents layout thrashing by separating Read -> Write -> Idle phases
 * and coalescing nested batch() calls into a single flush.
 */
export class ZenScheduler {
  private static instance: ZenScheduler;

  private readQueue: { fn: ZenTask; canceled: boolean }[] = [];
  private writeQueue: { fn: ZenTask; canceled: boolean }[] = [];
  private idleQueue: { fn: ZenTask; canceled: boolean }[] = [];
  private isScheduled = false;
  private batchDepth = 0;

  private constructor() { /* singleton */ }

  static getInstance(): ZenScheduler {
    if (!ZenScheduler.instance) {
      ZenScheduler.instance = new ZenScheduler();
    }
    return ZenScheduler.instance;
  }

  /**
   * Schedule a DOM read operation (runs before writes).
   */
  read(task: ZenTask): ScheduledTaskHandle {
    const entry = { fn: task, canceled: false };
    this.readQueue.push(entry);
    this.schedule();
    return { cancel: () => { entry.canceled = true; } };
  }

  /**
   * Schedule a DOM write operation (runs after reads).
   */
  write(task: ZenTask): ScheduledTaskHandle {
    const entry = { fn: task, canceled: false };
    this.writeQueue.push(entry);
    this.schedule();
    return { cancel: () => { entry.canceled = true; } };
  }

  /**
   * Schedule low-priority background work (runs when main queue completes).
   */
  idle(task: ZenTask): ScheduledTaskHandle {
    const entry = { fn: task, canceled: false };
    this.idleQueue.push(entry);
    this.schedule();
    return { cancel: () => { entry.canceled = true; } };
  }

  /**
   * Batch multiple synchronous reads/writes into a single scheduled flush.
   */
  batch<T>(task: () => T): T {
    this.batchDepth += 1;
    try {
      return task();
    } finally {
      this.batchDepth -= 1;
      if (this.batchDepth === 0 && (this.readQueue.length || this.writeQueue.length || this.idleQueue.length)) {
        this.schedule();
      }
    }
  }

  static read(task: ZenTask): ScheduledTaskHandle {
    return ZenScheduler.getInstance().read(task);
  }

  static write(task: ZenTask): ScheduledTaskHandle {
    return ZenScheduler.getInstance().write(task);
  }

  static idle(task: ZenTask): ScheduledTaskHandle {
    return ZenScheduler.getInstance().idle(task);
  }

  static batch<T>(task: () => T): T {
    return ZenScheduler.getInstance().batch(task);
  }

  /**
   * Flush pending queues immediately (useful in deterministic tests and SSR).
   */
  flushSync(): void {
    this.isScheduled = false;
    this.flush();
  }

  private schedule(): void {
    if (this.isScheduled || this.batchDepth > 0) return;
    this.isScheduled = true;

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => this.flush());
    } else {
      queueMicrotask(() => this.flush());
    }
  }

  private flush(): void {
    const reads = this.readQueue;
    this.readQueue = [];
    for (const entry of reads) {
      if (entry.canceled) continue;
      try {
        entry.fn();
      } catch (err) {
        console.error('ZenScheduler Read Error:', err);
      }
    }

    const writes = this.writeQueue;
    this.writeQueue = [];
    for (const entry of writes) {
      if (entry.canceled) continue;
      try {
        entry.fn();
      } catch (err) {
        console.error('ZenScheduler Write Error:', err);
      }
    }

    const idles = this.idleQueue;
    this.idleQueue = [];
    for (const entry of idles) {
      if (entry.canceled) continue;
      const run = () => {
        try {
          entry.fn();
        } catch (err) {
          console.error('ZenScheduler Idle Error:', err);
        }
      };
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run);
      } else {
        run();
      }
    }

    this.isScheduled = false;

    if (this.readQueue.length > 0 || this.writeQueue.length > 0 || this.idleQueue.length > 0) {
      this.schedule();
    }
  }
}

export const zenScheduler = ZenScheduler.getInstance();
