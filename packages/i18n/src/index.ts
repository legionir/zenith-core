const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianNums(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];

  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

export function toJalali(date: Date | string | number = new Date(), separator = '/'): string {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';

  const isUtcMidnight =
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0;

  const gy = isUtcMidnight ? d.getUTCFullYear() : d.getFullYear();
  const gm = (isUtcMidnight ? d.getUTCMonth() : d.getMonth()) + 1;
  const gd = isUtcMidnight ? d.getUTCDate() : d.getDate();

  const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
  const formatted = `${jy}${separator}${String(jm).padStart(2, '0')}${separator}${String(jd).padStart(2, '0')}`;
  return toPersianNums(formatted);
}

export function formatNumber(n: unknown, separator = '٬'): string {
  const num = typeof n === 'number' ? n : Number(n);
  if (Number.isNaN(num)) return toPersianNums(String(n ?? ''));
  const negative = num < 0;
  const absStr = Math.abs(num).toString();
  const [intPart, decPart] = absStr.split('.');
  const withSep = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  const joined = decPart !== undefined ? `${withSep}.${decPart}` : withSep;
  return (negative ? '−' : '') + toPersianNums(joined);
}

export function formatPrice(n: unknown, currency = 'تومان'): string {
  return `${formatNumber(n)} ${currency}`;
}

export function t(key: string, params?: Record<string, unknown>): string {
  let result = String(key);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      result = result.replace(new RegExp(`\\{\\{\\s*${k}\\s*\\}\\}`, 'g'), String(v));
    }
  }
  return result;
}

export default {
  toPersianNums,
  toJalali,
  gregorianToJalali,
  formatNumber,
  formatPrice,
  t,
};
