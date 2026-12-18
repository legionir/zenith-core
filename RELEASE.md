# انتشار پکیج‌های Zenith Framework

## رزرو Scope @zenith

انتشار عمومی پکیج‌های `@zenith/*` مستلزم مالکیت scope `@zenith` در npm است.

### بررسی در دسترس بودن scope
```bash
npm org ls @zenith
npm view @zenith/*
```

اگر scope رزرو نشده است، از طریق [npmjs.com/org](https://npmjs.com/org) درخواست دهید.

## پیکربندی انتشار

فایل `.npmrc` در ریشه مخزن شامل:
- `registry=https://registry.npmjs.org/`
- `//registry.npmjs.org/:_authToken=${NPM_TOKEN}` (توکن از متغیر محیطی)

## مراحل Publish

### 1. تنظیم متغیرهای محیطی
```bash
export NPM_TOKEN=your_npm_token
```

### 2. تایپ‌چک و بیلد
```bash
npm run typecheck
npm run build
```

### 3. انتشار با Provenance و OIDC
```bash
npm publish --provenance --access public
```

### 4. GitHub Actions (CI/CD)
Workflow انتشار با `permissions: id-token: write` برای OIDC و `npm publish --provenance` برای اثبات منشأ بسته.

## پکیج‌ها

همه پکیج‌ها تحت scope `@zenith/*` در workspace `packages/*` قرار دارند.

## نگه‌دارندگان

حداقل دو نگه‌دارندهٔ فعال با دسترسی کامل به مخزن و کلیدهای انتشار OIDC (بخش GOVERNANCE.md).
