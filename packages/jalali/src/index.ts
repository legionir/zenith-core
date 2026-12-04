export {
  toPersianNums,
  toJalali,
  gregorianToJalali,
  formatNumber,
  formatPrice,
} from '@zenith/i18n';

import {
  toPersianNums,
  toJalali,
  gregorianToJalali,
  formatNumber,
  formatPrice,
} from '@zenith/i18n';

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const;

export function formatJalaliLong(date: Date | string | number = new Date()): string {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return toPersianNums(`${jd} ${JALALI_MONTHS[jm - 1] ?? ''} ${jy}`);
}

export default {
  toPersianNums,
  toJalali,
  gregorianToJalali,
  formatNumber,
  formatPrice,
  formatJalaliLong,
  JALALI_MONTHS,
};
