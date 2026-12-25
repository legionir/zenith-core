import { describe, expect, it } from 'vitest';
import {
  effect as coreEffect,
  signal as coreSignal,
  getErrorHistory,
  clearErrorHistory,
} from '@zenith-core/state';
import { flushSync } from '@zenith-core/scheduler';
import { gregorianToJalali } from '@zenith-core/jalali';
import { zenBatch, zenComputed, zenEffect, zenSignal } from '@zenith/core/zen-signals';
import { ZenErrorBoundary } from '@zenith/core/zen-error-boundary';
import { JalaliDate } from '@zenith/i18n';

describe('Zenith UI Kit ↔ zenith-core bridge', () => {
  it('zenSignal drives zenith-core effects synchronously', () => {
    const count = zenSignal(1);
    const seen: number[] = [];
    const stop = coreEffect(() => {
      seen.push(count.get());
    });

    count.set(2);
    count.update((n) => n + 3);

    expect(seen).toEqual([1, 2, 5]);
    stop();
    count.set(99);
    expect(seen).toEqual([1, 2, 5]);
  });

  it('zenComputed is consumable by zenith-core signals and effects', () => {
    const base = coreSignal(2);
    const doubled = zenComputed(() => base.get() * 2);
    expect(doubled.get()).toBe(4);

    const seen: number[] = [];
    const stop = coreEffect(() => {
      seen.push(doubled.get());
    });

    base.set(5);
    flushSync();
    expect(seen).toEqual([4, 10]);
    stop();
  });

  it('zenEffect reacts to both zenSignal and zenith-core signal sources', () => {
    const local = zenSignal(1);
    const core = coreSignal(10);
    const seen: string[] = [];
    const stop = zenEffect(() => {
      seen.push(`${local.get()}:${core.get()}`);
    });

    local.set(2);
    core.set(20);
    flushSync();
    stop();

    expect(seen).toEqual(['1:10', '2:10', '2:20']);
  });

  it('zenEffect runs cleanups before re-run and on dispose', () => {
    const s = zenSignal(0);
    const cleanups: number[] = [];
    const stop = zenEffect(() => {
      const current = s.get();
      return () => cleanups.push(current);
    });

    s.set(1);
    stop();

    expect(cleanups).toEqual([0, 1]);
  });

  it('zenBatch coalesces dependent effect runs into one flush', () => {
    const a = zenSignal(0);
    const b = zenSignal(0);
    const seen: number[] = [];
    const stop = zenEffect(() => {
      seen.push(a.get() + b.get());
    });

    zenBatch(() => {
      a.set(1);
      b.set(2);
    });
    stop();

    expect(seen).toEqual([0, 3]);
  });

  it('JalaliDate delegates calendar math to @zenith/jalali', () => {
    const g = new Date(2025, 2, 21);
    const j = JalaliDate.fromGregorian(g);
    const core = gregorianToJalali(2025, 3, 21);
    expect([j.year, j.month, j.day]).toEqual([core.y, core.m, core.d]);
    expect([j.year, j.month, j.day]).toEqual([1404, 1, 1]);

    const roundTrip = j.toGregorian();
    expect([roundTrip.getFullYear(), roundTrip.getMonth(), roundTrip.getDate()]).toEqual([2025, 2, 21]);

    const nextMonth = new JalaliDate(1403, 6, 31).add(1, 'month');
    expect(nextMonth.month).toBe(7);
    expect(nextMonth.day).toBe(30);
  });

  it('ZenErrorBoundary forwards captured errors to the zenith-core hub', () => {
    clearErrorHistory();
    const boundary = ZenErrorBoundary.getInstance();
    const off = boundary.catch(() => undefined);
    try {
      const result = boundary.executeSafely(() => {
        throw new Error('bridge-fault');
      }, 'fallback');
      expect(result).toBe('fallback');
      expect(boundary.getHistory().some((e) => e.message.includes('bridge-fault'))).toBe(true);
      expect(getErrorHistory().length).toBeGreaterThan(0);
    } finally {
      off();
      clearErrorHistory();
    }
  });
});
