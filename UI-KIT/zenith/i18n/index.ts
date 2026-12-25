import { signal } from '@angular/core';
import { jalaliToGregorian, monthDays, toJalaliParts } from '@zenith-core/jalali';

/**
 * --- ZenNumberFormat ---
 * Utility class for formatting numbers, currency, percentages,
 * and converting digits/Farsi words.
 */
export class ZenNumberFormat {
  private static farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  private static latinDigitsMap: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
  };

  /**
   * Formats a number according to the specified locale (defaults to fa-IR).
   */
  static format(value: number, locale = 'fa-IR'): string {
    const canonicalLocale = locale === 'fa' ? 'fa-IR' : locale;
    return new Intl.NumberFormat(canonicalLocale).format(value);
  }

  /**
   * Formats a value as currency. Handles IRR (Rials) and IRT (Tomans) specifically.
   */
  static currency(value: number, currencyCode = 'IRR', locale = 'fa'): string {
    const isFarsi = locale === 'fa' || locale.startsWith('fa');
    const formattedNum = isFarsi
      ? ZenNumberFormat.format(value, 'fa-IR')
      : new Intl.NumberFormat('en-US').format(value);

    if (isFarsi) {
      let unit = ' ریال';
      if (currencyCode === 'IRT' || currencyCode === 'تومان') {
        unit = ' تومان';
      } else if (currencyCode !== 'IRR') {
        unit = ` ${currencyCode}`;
      }
      return formattedNum + unit;
    } else {
      return `${formattedNum} ${currencyCode}`;
    }
  }

  /**
   * Formats a value as percentage.
   */
  static percent(value: number, locale = 'fa-IR'): string {
    const canonicalLocale = locale === 'fa' ? 'fa-IR' : locale;
    return new Intl.NumberFormat(canonicalLocale, {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 2
    }).format(value);
  }

  /**
   * Converts a helper number into Persian written words (e.g. 500 -> پانصد).
   */
  static toWords(num: number, locale = 'fa'): string {
    if (locale !== 'fa') {
      // Basic English conversion as backup
      return String(num);
    }
    
    if (num === 0) return 'صفر';

    const ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
    const teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
    const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
    const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];

    const parts: string[] = [];

    if (num < 0) {
      return 'منفی ' + ZenNumberFormat.toWords(Math.abs(num), 'fa');
    }

    if (num >= 1000000000) {
      const billionPart = Math.floor(num / 1000000000);
      const remainder = num % 1000000000;
      parts.push(ZenNumberFormat.toWords(billionPart, 'fa') + ' میلیارد');
      if (remainder > 0) parts.push(ZenNumberFormat.toWords(remainder, 'fa'));
      return parts.join(' و ');
    }

    if (num >= 1000000) {
      const millionPart = Math.floor(num / 1000000);
      const remainder = num % 1000000;
      parts.push(ZenNumberFormat.toWords(millionPart, 'fa') + ' میلیون');
      if (remainder > 0) parts.push(ZenNumberFormat.toWords(remainder, 'fa'));
      return parts.join(' و ');
    }

    if (num >= 1000) {
      const thousandPart = Math.floor(num / 1000);
      const remainder = num % 1000;
      parts.push(ZenNumberFormat.toWords(thousandPart, 'fa') + ' هزار');
      if (remainder > 0) parts.push(ZenNumberFormat.toWords(remainder, 'fa'));
      return parts.join(' و ');
    }

    if (num >= 100) {
      const hundredPart = Math.floor(num / 100);
      const remainder = num % 100;
      parts.push(hundreds[hundredPart]);
      if (remainder > 0) parts.push(ZenNumberFormat.toWords(remainder, 'fa'));
      return parts.join(' و ');
    }

    if (num >= 20) {
      const tenPart = Math.floor(num / 10);
      const remainder = num % 10;
      parts.push(tens[tenPart]);
      if (remainder > 0) parts.push(ZenNumberFormat.toWords(remainder, 'fa'));
      return parts.join(' و ');
    }

    if (num >= 10) {
      return teens[num - 10];
    }

    return ones[num];
  }

  /**
   * Replaces standard Latin digits with Farsi/Arabic equivalent.
   */
  static toFarsiDigits(str: string | number): string {
    return String(str).replace(/[0-9]/g, (w) => ZenNumberFormat.farsiDigits[parseInt(w, 10)]);
  }

  /**
   * Replaces Persian / Arabic digits with native Latin digits.
   */
  static toLatinDigits(str: string): string {
    return str.replace(/[۰-۹٠-٩]/g, (w) => ZenNumberFormat.latinDigitsMap[w] || w);
  }
}


/**
 * --- JalaliDate ---
 * Immutable, robust Iranian calendar class.
 */
export class JalaliDate {
  private _jy: number;
  private _jm: number;
  private _jd: number;

  constructor(jy: number, jm: number, jd: number) {
    this._jy = jy;
    this._jm = jm;
    this._jd = jd;
  }

  get year(): number { return this._jy; }
  get month(): number { return this._jm; }
  get day(): number { return this._jd; }

  /**
   * Constructs a JalaliDate from a standard Gregorian Date object.
   */
  static fromGregorian(date: Date): JalaliDate {
    const res = toJalaliParts(date, { timeZone: 'local', range: { min: -61, max: 3177 } });
    return new JalaliDate(res.y, res.m, res.d);
  }

  /**
   * Parses a Jalaali Date string (e.g. '1403/03/15' or '1403-03-15').
   */
  static parse(dateStr: string): JalaliDate {
    const latinStr = ZenNumberFormat.toLatinDigits(dateStr);
    const regex = /(\d+)[/-](\d+)[/-](\d+)/;
    const match = regex.exec(latinStr);
    if (!match) {
      throw new Error(`Invalid Jalali date string: ${dateStr}`);
    }
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const d = parseInt(match[3], 10);
    return new JalaliDate(y, m, d);
  }

  /**
   * Returns current date representation in Persian Calendar.
   */
  static now(): JalaliDate {
    return JalaliDate.fromGregorian(new Date());
  }

  /**
   * Converts the instance to standard Gregorian Date.
   */
  toGregorian(): Date {
    const res = jalaliToGregorian(this._jy, this._jm, this._jd);
    return new Date(res.gy, res.gm - 1, res.gd);
  }

  /**
   * Standard Jalali formatted output.
   * e.g. .format('jYYYY/jMM/jDD')
   */
  format(fmt: string): string {
    let formatted = fmt;
    const pad = (n: number) => String(n).padStart(2, '0');

    formatted = formatted.replace(/jYYYY/g, String(this._jy));
    formatted = formatted.replace(/jYY/g, String(this._jy).slice(-2));
    formatted = formatted.replace(/jMM/g, pad(this._jm));
    formatted = formatted.replace(/jM/g, String(this._jm));
    formatted = formatted.replace(/jDD/g, pad(this._jd));
    formatted = formatted.replace(/jD/g, String(this._jd));

    return ZenNumberFormat.toFarsiDigits(formatted);
  }

  /**
   * Adds specified amount of units and returns a new JalaliDate.
   */
  add(value: number, unit: 'day' | 'month' | 'year'): JalaliDate {
    if (unit === 'year') {
      return new JalaliDate(this._jy + value, this._jm, this._jd);
    } else if (unit === 'month') {
      let newM = this._jm + value;
      let newY = this._jy;
      while (newM > 12) {
        newM -= 12;
        newY += 1;
      }
      while (newM < 1) {
        newM += 12;
        newY -= 1;
      }
      const maxD = monthDays(newY, newM);
      const newD = Math.min(this._jd, maxD);
      return new JalaliDate(newY, newM, newD);
    } else {
      const date = this.toGregorian();
      date.setDate(date.getDate() + value);
      return JalaliDate.fromGregorian(date);
    }
  }

  /**
   * Subtracts specified amount of units and returns a new JalaliDate.
   */
  subtract(value: number, unit: 'day' | 'month' | 'year'): JalaliDate {
    return this.add(-value, unit);
  }

  /**
   * Compares if this JalaliDate is before another.
   */
  isBefore(other: JalaliDate): boolean {
    if (this._jy !== other._jy) return this._jy < other._jy;
    if (this._jm !== other._jm) return this._jm < other._jm;
    return this._jd < other._jd;
  }

  /**
   * Determines if this day is an official Iranian holiday or Friday.
   */
  isHoliday(): boolean {
    const gDate = this.toGregorian();
    if (gDate.getDay() === 5) { // 5 is Friday
      return true;
    }
    const holidays = [
      { m: 1, d: 1 }, { m: 1, d: 2 }, { m: 1, d: 3 }, { m: 1, d: 4 }, // Nowruz
      { m: 1, d: 12 }, { m: 1, d: 13 }, // Nature day
      { m: 3, d: 14 }, { m: 3, d: 15 }, // Khordad Revolt & Khomeini death
      { m: 11, d: 22 }, // Revolution Day
      { m: 12, d: 29 } // Oil Nationalization
    ];
    return holidays.some((h) => h.m === this._jm && h.d === this._jd);
  }
}


/**
 * --- ZenI18n ---
 * Central, reactive Translation Service.
 */
export class ZenI18n {
  private static _locale = 'fa';
  private static _fallback = 'en';
  private static _lazy = false;
  private static _translations: Record<string, Record<string, string>> = {};

  // Holds active locale to enable Angular components to react instantly.
  static localeSignal = signal('fa');

  static async init(config: { locale: string; fallback?: string; lazy?: boolean }): Promise<void> {
    this._locale = config.locale;
    this.localeSignal.set(config.locale);
    if (config.fallback) this._fallback = config.fallback;
    this._lazy = !!config.lazy;
    return Promise.resolve();
  }

  static load(locale: string, translations: Record<string, string>): void {
    if (!this._translations[locale]) {
      this._translations[locale] = {};
    }
    this._translations[locale] = { ...this._translations[locale], ...translations };
  }

  private static _loaders = new Map<string, () => Promise<Record<string, string>>>();

  static registerLoader(locale: string, loader: () => Promise<Record<string, string>>): void {
    this._loaders.set(locale, loader);
  }

  static async setLocale(locale: string): Promise<void> {
    if (!this._translations[locale] && this._loaders.has(locale)) {
      const loaded = await this._loaders.get(locale)!();
      this.load(locale, loaded);
    }
    this._locale = locale;
    this.localeSignal.set(locale);
    ZenRTLAdapter.apply(locale);
  }

  static get currentLocale(): string {
    return this._locale;
  }

  /**
   * Translates a key with interpolation and plural support.
   */
  static t(key: string, params?: Record<string, string | number>): string {
    let template = this._translations[this._locale]?.[key];

    if (params && typeof params['count'] === 'number') {
      const count = params['count'];
      const category = ZenPluralRules.select(count, this._locale);
      const pluralKey = `${key}_${category}`;
      if (this._translations[this._locale]?.[pluralKey]) {
        template = this._translations[this._locale][pluralKey];
      } else if (count !== 1 && this._translations[this._locale]?.[`${key}_plural`]) {
        template = this._translations[this._locale][`${key}_plural`];
      }
    }

    if (!template) {
      template = this._translations[this._fallback]?.[key];
    }

    if (!template) {
      return key;
    }

    if (params) {
      for (const [k, v] of Object.entries(params)) {
        const regex = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
        template = template.replace(regex, String(v));
      }
    }

    return template;
  }
}

export class ZenRTLAdapter {
  private static readonly rtlLocales = new Set(['fa', 'ar', 'he', 'ur', 'ps', 'ckb']);

  static isRTL(locale: string): boolean {
    const base = locale.split('-')[0].toLowerCase();
    return this.rtlLocales.has(base);
  }

  static getDirection(locale: string): 'rtl' | 'ltr' {
    return this.isRTL(locale) ? 'rtl' : 'ltr';
  }

  static apply(locale: string): 'rtl' | 'ltr' {
    const dir = this.getDirection(locale);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('dir', dir);
      document.documentElement.setAttribute('lang', locale);
    }
    return dir;
  }
}

export class ZenCurrencyFormat {
  static format(value: number, currency: 'IRR' | 'IRT' | 'USD' | 'EUR' | string = 'IRT', locale = 'fa'): string {
    return ZenNumberFormat.currency(value, currency, locale);
  }

  static rialsToTomans(rials: number): number {
    return Math.round(rials / 10);
  }

  static tomansToRials(tomans: number): number {
    return Math.round(tomans * 10);
  }
}

export class ZenPluralRules {
  static select(count: number, locale = 'fa'): Intl.LDMLPluralRule {
    try {
      const canonical = locale === 'fa' ? 'fa-IR' : locale;
      return new Intl.PluralRules(canonical).select(count);
    } catch {
      return count === 1 ? 'one' : 'other';
    }
  }

  static format(count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>>, locale = 'fa'): string {
    const rule = this.select(count, locale);
    return forms[rule] ?? forms.other ?? forms.one ?? String(count);
  }
}
