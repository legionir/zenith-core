/**
 * #80 / DEC-048 — کانال انتشار RC (`scripts/lib/release-lane.mjs`)
 *
 * چرا مشتق‌کردن dist-tag از خود نسخه؟ چون نسخه‌های npm تغییرناپذیرند: تنها راه
 * ایمن، منتشرکردن نسخهٔ پیش‌انتشار زیر یک dist-tag پیش‌انتشار است تا نصب‌کنندگانِ
 * `npm install` (که پیش‌فرض `latest` می‌گیرند) هرگز نسخهٔ نیمه‌آماده تحویل نگیرند.
 * بنابراین dist-tag هیچ‌وقت دستی وارد نمی‌شود: از نسخهٔ lockstep مشتق می‌شود
 * (`2.0.0-rc.1` ⇒ `rc`) و policy انتشار، ترکیب «پیش‌انتشار + latest» را fail‌
 * می‌کند (و همچنین «stable + dist-tag غیرِ latest» را).
 */
export const LATEST_DIST_TAG = 'latest';

const PRERELEASE_VERSION = /^\d+\.\d+\.\d+-([0-9A-Za-z][0-9A-Za-z.-]*)$/;
const STABLE_VERSION = /^\d+\.\d+\.\d+$/;

/** نسخهٔ پیش‌انتشار است؟ (`2.0.0-rc.1` بله، `2.0.0` خیر، ورودی نامعتبر ⇒ null). */
export function prereleaseOf(version) {
  const stable = STABLE_VERSION.test(String(version ?? '').trim());
  if (stable) return null;
  const m = PRERELEASE_VERSION.exec(String(version ?? '').trim());
  return m ? m[1].toLowerCase() : undefined;
}

/**
 * dist-tag متناظر نسخه: stable ⇒ `latest`؛ پیش‌انتشار ⇒ نخستین شناسهٔ پیش‌انتشار
 * (`2.0.0-rc.1` ⇒ `rc`، `2.0.0-beta.3` ⇒ `beta`). نامعتبر ⇒ `null` (policy رد می‌کند).
 */
export function deriveDistTag(version) {
  const pre = prereleaseOf(version);
  if (pre === undefined) return null;
  if (pre === null) return LATEST_DIST_TAG;
  return pre.split('.')[0].split('-')[0] || null;
}
