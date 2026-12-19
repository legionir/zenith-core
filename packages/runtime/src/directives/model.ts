// packages/runtime/src/directives/model.ts
//
// دایرکتیو zen-model: Two-way Binding بین Input و State.
//
// کاربرد:
//   <input type=\"text\" zen-model=\"$user.name\">
//   <input type=\"checkbox\" zen-model=\"$isAgreed\">
//   <select zen-model=\"$selectedOption\">
//
// دو جهت اتصال:
//   ۱. State → Input (وقتی Signal.set فراخوانی شود، Input آپدیت شود)
//   ۲. Input → State (وقتی کاربر تایپ کند، Signal آپدیت شود)
//
// چالش:
//   Expression Engine فقط می‌تواند مقدار را بخواند، نه بنویسد.
//   برای نوشتن، باید مسیر `$user.name` را به یک Signal Map کنیم.
//
// راه‌حل:
//   setSignalFromPath() مسیر را تجزیه می‌کند، Signal مربوطه را پیدا می‌کند،
//   و یک کپی جدید (با تغییرات اعمال‌شده) را در Signal می‌نویسد.

import { effect } from '@zenith/state';
// FEATURE (v1.0.0): compileExpression — compile-once برای Hot Path.
import { compileExpression } from '@zenith/expressions';
import { logger } from '@zenith/logger';
import { isSignal } from '../context';
import type { BindContext } from '@zenith/runtime-core';

/**
 * تنظیم مقدار جدید در یک Signal از روی مسیر مثل \"$user.name\".
 *
 * مراحل:
 *   1) مسیر را تجزیه می‌کنیم: [\"user\", \"name\"]
 *   2) ابتدا در context جستجو می‌کنیم (برای پشتیبانی از متغیرهای محلی zen-for).
 *   3) اگر در context نبود، در state جستجو می‌کنیم.
 *   4) Signal مربوط به root را پیدا می‌کنیم.
 *   5) اگر فقط یک بخش بود (مثل \"$count\")، مستقیم signal.set(value) می‌کنیم.
 *   6) اگر چند بخش بود (مثل \"$user.name\"):
 *      - مقدار فعلی Signal را می‌گیریم
 *      - یک کپی shallow از آن می‌سازیم (و از intermediate objects هم)
 *      - مقدار جدید را در آخرین بخش می‌نویسیم
 *      - Signal.set(newCopy) می‌کنیم (تا reference جداگانه ایجاد شود).
 *
 * @param state آبجکت State اصلی (برای setSignalFromPath).
 * @param path مسیر dot/bracket (مثل \"$user.name\").
 * @param value مقدار جدید.
 * @param context آبجکت Context (برای متغیرهای محلی).
 * @returns true اگر مقدار با موفقیت تنظیم شد.
 */
function setSignalFromPath(
  state: Record<string, unknown>,
  path: string,
  value: unknown,
  context?: Record<string, unknown>,
): boolean {
  // پارس مسیر با پشتیبانی از dot و bracket notation.
  const parts = parsePath(path);

  if (parts.length === 0) return false;

  // BUG FIX (BUG-04): resolve runtime variables like $index / $item در مسیرهای
  // bracket notation مثل `$items[$index].name`. parsePath فقط مسیر را tokenize
  // می‌کند و `$index` را به‌عنوان یک رشته برمی‌گرداند — اما ما به مقدار واقعی
  // آن در context نیاز داریم. این حلقه تمام بخش‌هایی که با `$` شروع می‌شوند
  // را در context جستجو می‌کند و با مقدار واقعی (به‌صورت رشته) جایگزین می‌کند.
  // اگر متغیر در context نبود یا null/undefined بود، بخش بدون تغییر باقی می‌ماند.
  const resolvedParts = parts.map((part) => {
    if (part.startsWith('$') && context) {
      try {
        const val = context[part];
        if (val !== undefined && val !== null) return String(val);
      } catch {}
    }
    return part;
  });

  const rootKey = resolvedParts[0]!;

  // ── ۱. ابتدا در context جستجو کنیم (برای پشتیبانی از متغیرهای محلی) ──
  // در zen-for، متغیرهای محلی (مثل `item`) به‌صورت getter در context تعریف می‌شوند
  // که از یک Signal محلی می‌خوانند. ما نیاز داریم به خود Signal دسترسی پیدا کنیم.
  //
  // نکته: در context، `$item` یک getter است که مقدار را برمی‌گرداند، نه خود Signal.
  // برای پشتیبانی از set کردن، باید Signal پشت getter را پیدا کنیم.
  // در نسخه فعلی، context محلی zen-for یک ویژگی اضافی `__zenith_signals__` دارد
  // که Map از نام متغیر به Signal است.
  if (context) {
    // بررسی اینکه آیا context دارای signals map است (برای متغیرها
    // محلی zen-for).
    const signalsMap = (context as Record<string, unknown> & {
      __zenith_signals__?: Map<string, { set: (v: unknown) => void; get?: () => unknown }>;
    }).__zenith_signals__;
    if (signalsMap) {
      const signal = signalsMap.get(rootKey.replace(/^\$/, ''));
      if (signal) {
        if (resolvedParts.length === 1) {
          signal.set(value);
          return true;
        }
        // برای مسیرهای تودرته، مقدار فعلی را بگیریم و تغییر دهیم.
        const current = (signal.get?.() as Record<string, unknown>) ?? {};
        const newValue = setNestedValue(current as Record<string, unknown>, resolvedParts.slice(1), value);
        signal.set(newValue);
        return true;
      }
    }
  }

  // ── ۲. در state جستجو کنیم ──
  const rootSignal = state[rootKey];
  if (!isSignal(rootSignal)) return false;

  if (resolvedParts.length === 1) {
    rootSignal.set(value);
    return true;
  }

  // مسیر تودرته: مقدار فعلی را بگیریم، تغییر دهیم، و Signal.set کنیم.
  const current = rootSignal.get?.() ?? {};
  const newValue = setNestedValue(current, resolvedParts.slice(1), value);
  rootSignal.set(newValue);
  return true;
}

function parsePath(path: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inBracket = false;
  let bracketDepth = 0;

  for (let i = 0; i < path.length; i++) {
    const ch = path[i];
    if (ch === '[' && !inBracket) {
      if (current) {
        parts.push(current);
        current = '';
      }
      inBracket = true;
      bracketDepth = 1;
    } else if (ch === ']' && inBracket) {
      bracketDepth--;
      if (bracketDepth === 0) {
        parts.push(current.slice(1)); // strip leading $ or quote
        current = '';
        inBracket = false;
      } else {
        current += ch;
      }
    } else if (ch === '.' && !inBracket) {
      if (current) {
        parts.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }

  if (current) {
    parts.push(current);
  }

  return parts;
}

function setNestedValue(
  obj: Record<string, unknown>,
  parts: string[],
  value: unknown,
): Record<string, unknown> {
  const result = { ...obj };
  let target = result;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const next = target[key];
    target[key] = next && typeof next === 'object' ? { ...next } : {};
    target = target[key] as Record<string, unknown>;
  }
  target[parts[parts.length - 1]!] = value;
  return result;
}

/**
 * تشخیص نوع Input برای انتخاب Event و رفتار مناسب.
 */
export function getInputConfig(el: HTMLElement): {
  eventName: string;
  readValue: () => unknown;
} {
  const tagName = el.tagName;
  const type = (el as HTMLInputElement).type;

  if (type === 'checkbox') {
    return {
      eventName: 'change',
      readValue: () => (el as HTMLInputElement).checked,
    };
  }

  if (tagName === 'SELECT') {
    return {
      eventName: 'change',
      readValue: () => (el as HTMLSelectElement).value,
    };
  }

  if (type === 'number' || type === 'range') {
    return {
      eventName: 'input',
      readValue: () => {
        const raw = (el as HTMLInputElement).value;
        return raw === '' ? null : Number(raw);
      },
    };
  }

  // پیش‌فرض: input متنی
  return {
    eventName: 'input',
    readValue: () => (el as HTMLInputElement).value,
  };
}

/**
 * پردازش دایرکتیو zen-model روی یک Input.
 *
 * @param el عنصر Input.
 * @param ctx BindContext (expr و context از ctx گرفته می‌شوند).
 * @returns تابع Dispose برای پاکسازی.
 *
 * @public
 */
export function processModel(
  el: HTMLElement,
  ctx: BindContext,
): () => void {
  // FEATURE (v1.0.0): compile-once
  const evalFn = compileExpression(ctx.expr);

  // ── ۱. مقدار اولیه را از state/context بخوانیم و در Input قرار دهیم ──
  let currentValue = evalFn(ctx.context);
  const configInput = getInputConfig(el);

  // اگر مقدار یک Signal است، مقدار فعلی آن را بگیریم.
  if (isSignal(currentValue)) {
    currentValue = currentValue.get();
  }

  // مقدار اولیه را در Input قرار دهیم.
  if (currentValue !== undefined && currentValue !== null) {
    (el as unknown as Record<string, unknown>)[configInput.eventName === 'change' ? 'checked' : 'value'] = currentValue;
  }

  // ── ۲. Effect برای State → Input ──
  const disposeEffect = effect(() => {
    try {
      const value = evalFn(ctx.context);
      const raw = isSignal(value) ? value.get() : value;
      if (raw !== currentValue) {
        currentValue = raw;
        (el as unknown as Record<string, unknown>)[configInput.eventName === 'change' ? 'checked' : 'value'] = raw == null ? '' : raw;
      }
    } catch (err) {
      logger.error(
        `[Zenith zen-model] Failed to read expression: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  });

  // ── ۳. Listener برای Input → State ──
  const onEvent = () => {
    const newValue = configInput.readValue();
    try {
      setSignalFromPath(ctx.state, ctx.expr, newValue, ctx.context);
    } catch (err) {
      logger.error(
        `[Zenith zen-model] Failed to write expression: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  };

  el.addEventListener(configInput.eventName, onEvent);

  return () => {
    disposeEffect();
    el.removeEventListener(configInput.eventName, onEvent);
  };
}
