// Playwright E2E for demo routes under demos/ (#33).
// Navigates to each demo page, waits for the page to load and Zenith to boot,
// then exercises the interactive elements that each demo exposes.
import { test, expect } from '@playwright/test';
import { attachDiags } from './helpers';

// Demos worth covering with real interaction. Each entry: path, and an
// optional interact callback that runs after the page is ready.
const DEMOS: Array<{
  path: string;
  interact?: (page: import('@playwright/test').Page) => Promise<void>;
}> = [
  {
    path: '/demos/state/index.html',
    interact: async (page) => {
      // Increment counter via action button
      await page.click('button:has-text("+ ۱")');
      await page.waitForTimeout(200);
      const count = page.locator('strong[zen-text="$count"]');
      await expect(count).toHaveText('1');
    },
  },
  {
    path: '/demos/events/index.html',
    interact: async (page) => {
      // Click a basic click button and verify the counter/log updates
      await page.click('button:has-text("basic click")');
      await page.waitForTimeout(200);
      const log = page.locator('#eventLog');
      await expect(log).toContainText('basicClick');
    },
  },
  {
    path: '/demos/components/index.html',
    interact: async (page) => {
      // Type a name into the input and click "اعمال نام"
      await page.fill('input[zen-model="$userNameInput"]', 'زهرا');
      await page.click('button:has-text("اعمال نام")');
      await page.waitForTimeout(200);
      await expect(page.locator('strong[zen-text="$user.name"]')).toHaveText('زهرا');
    },
  },
  {
    path: '/demos/router/index.html',
    interact: async (page) => {
      // Navigate to /about via a nav link
      await page.click('a[href="/about"]');
      await page.waitForTimeout(300);
      await expect(page.locator('h2')).toContainText('درباره');
    },
  },
  {
    path: '/demos/form/index.html',
    interact: async (page) => {
      // Fill the name field and verify live dump updates
      await page.fill('input[name="name"]', 'تست');
      await page.waitForTimeout(300);
      const dump = page.locator('#formDump');
      await expect(dump).toContainText('تست');
    },
  },
  {
    path: '/demos/auth/index.html',
    interact: async (page) => {
      // Click login and verify the auth state changes
      await page.click('button:has-text("ورود")');
      await page.waitForTimeout(600);
      const dump = page.locator('#authDump');
      await expect(dump).toContainText('authenticated');
    },
  },
  {
    path: '/demos/security/index.html',
    interact: async (page) => {
      // Verify the sanitizer marker shows safe (no XSS alert)
      await page.waitForTimeout(300);
      const marker = page.locator('.safe-marker');
      await expect(marker).toBeVisible();
    },
  },
  {
    path: '/demos/store/index.html',
    interact: async (page) => {
      // Click rename action and verify store state updates
      await page.click('button:has-text("تغییر نام")');
      await page.waitForTimeout(300);
      await expect(page.locator('strong[zen-text="$userStore.name"]')).toContainText('محمد');
    },
  },
  {
    path: '/demos/i18n/index.html',
    interact: async (page) => {
      // Click increment and verify Persian number rendering
      await page.click('button:has-text("count + ۱")');
      await page.waitForTimeout(200);
      await expect(page.locator('.fa-num')).toHaveText('۲');
    },
  },
  {
    path: '/demos/runtime/index.html',
    interact: async (page) => {
      // Click toggle processing and verify disabled state
      await page.click('button:has-text("تغییر وضعیت")');
      await page.waitForTimeout(200);
      const btn = page.locator('button[zen-bind:disabled="$isProcessing"]');
      await expect(btn).toBeDisabled();
    },
  },
  {
    path: '/demos/scheduler/index.html',
    interact: async (page) => {
      // Click increment and verify counter updates
      await page.click('button:has-text("+ ۱")');
      await page.waitForTimeout(200);
      await expect(page.locator('span[zen-text="$count"]')).toHaveText('1');
    },
  },
  {
    path: '/demos/expressions/index.html',
    interact: async (page) => {
      // Verify expression rendering works
      await page.waitForTimeout(300);
      await expect(page.locator('span[zen-text="$toPersianNums(123)"]')).toHaveText('۱۲۳');
    },
  },
  {
    path: '/demos/suspense/index.html',
    interact: async (page) => {
      // Verify suspense content renders
      await page.waitForTimeout(500);
      await expect(page.locator('#app')).toContainText('محتوای بارگذاری شده');
    },
  },
  {
    path: '/demos/virtual-list/index.html',
    interact: async (page) => {
      // Verify list items render
      await page.waitForTimeout(300);
      await expect(page.locator('.virtual-item')).toHaveCountGreaterThan(0);
    },
  },
  {
    path: '/demos/error-boundary/index.html',
    interact: async (page) => {
      // Verify error boundary catches errors gracefully
      await page.waitForTimeout(300);
      await expect(page.locator('#app')).toBeVisible();
    },
  },
  {
    path: '/demos/permission/index.html',
    interact: async (page) => {
      // Verify permission UI renders
      await page.waitForTimeout(300);
      await expect(page.locator('#app')).toBeVisible();
    },
  },
];

for (const demo of DEMOS) {
  test(`demo route loads and interacts: ${demo.path} (#33)`, async ({ page }) => {
    const diags = attachDiags(page);

    await page.goto(demo.path);
    await page.waitForLoadState('networkidle');

    if (demo.interact) {
      await demo.interact(page);
    }

    // No uncaught page errors after interaction
    expect(diags.pageErrors).toEqual([]);
  });
}
