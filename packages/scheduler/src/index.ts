/* eslint-disable */
export enum Priority {
  urgent = 0,
  high = 1,
  normal = 2,
  low = 3,
  idle = 4,
}

export type PriorityInput = Priority | keyof typeof Priority | number;

interface Task {
  fn: () => void;
  priority: number;
  seq: number;
  disposed?: () => boolean;
}

const MAX_FLUSH_ITERATIONS = 100;
const queue: Task[] = [];
const nextTickQueue: Array<() => void> = [];
let seqCounter = 0;
let flushScheduled = false;
let isFlushing = false;
let batchDepth = 0;

function normalizePriority(priority?: PriorityInput): number {
  if (typeof priority === 'number') return priority;
  if (typeof priority === 'string' && priority in Priority) {
    return Priority[priority as keyof typeof Priority];
  }
  return Priority.normal;
}

function drainQueues(): void {
  if (isFlushing) return;
  isFlushing = true;
  flushScheduled = false;
  let iterations = 0;

  try {
    while (queue.length > 0) {
      iterations++;
      if (iterations > MAX_FLUSH_ITERATIONS) {
        console.warn('[Zenith] Maximum flush iterations reached — possible infinite loop');
        queue.length = 0;
        break;
      }

      // Sort by priority (lower number = higher priority), FIFO within tier
      queue.sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.seq - b.seq));
      const task = queue.shift()!;
      if (task.disposed && task.disposed()) continue;

      try {
        task.fn();
      } catch (err) {
        console.error('[Zenith Scheduler] Uncaught error in scheduled effect:', err);
      }
    }

    while (nextTickQueue.length > 0) {
      const cb = nextTickQueue.shift()!;
      try {
        cb();
      } catch (err) {
        console.error('[Zenith Scheduler] Uncaught error in nextTick:', err);
      }
    }
  } finally {
    isFlushing = false;
  }
}

function ensureFlushScheduled(): void {
  if (flushScheduled || isFlushing || batchDepth > 0) return;
  flushScheduled = true;
  queueMicrotask(() => {
    if (flushScheduled) {
      drainQueues();
    }
  });
}

export function scheduleEffect(
  fn: () => void,
  priority: PriorityInput = Priority.normal,
  disposed?: () => boolean,
): void {
  queue.push({
    fn,
    priority: normalizePriority(priority),
    seq: seqCounter++,
    disposed,
  });
  ensureFlushScheduled();
}

export function schedule(
  fn: () => void,
  priority: PriorityInput = Priority.normal,
  disposed?: () => boolean,
): void {
  scheduleEffect(fn, priority, disposed);
}

export function flushSync(): void {
  drainQueues();
}

export function nextTick(fn: () => void): void {
  nextTickQueue.push(fn);
  ensureFlushScheduled();
}

export function startBatch(): void {
  batchDepth++;
}

export function endBatch(): void {
  if (batchDepth > 0) batchDepth--;
  if (batchDepth === 0 && (queue.length > 0 || nextTickQueue.length > 0)) {
    ensureFlushScheduled();
  }
}

export default {
  Priority,
  scheduleEffect,
  schedule,
  flushSync,
  nextTick,
  startBatch,
  endBatch,
};
