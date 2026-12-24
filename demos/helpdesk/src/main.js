// demos/helpdesk/src/main.js
// Helpdesk (ticketing) demo for Zenith. Demo-only: the backend is the
// in-browser mock API from ./mock-api.js (@zenith/mock); nothing here is
// imported by any product package. Exercises router, data-table,
// virtual-list, form, auth, permission, store, realtime, notifications,
// charts, i18n/jalali, suspense/error-boundary, theme and a11y.
import { createRoot, effect, onCleanup, signal, untrack } from '@zenith/state';
import { defineStore } from '@zenith/store';
import { createAuth } from '@zenith/auth';
import { createPermissionManager } from '@zenith/permission';
import { defineRoutes, findMatchingRoute, routeSignal } from '@zenith/router';
import { createDataTable } from '@zenith/data-table';
import { createVirtualList } from '@zenith/virtual-list';
import { FormStore } from '@zenith/form';
import { createSuspense } from '@zenith/suspense';
import { reportError, showFallback } from '@zenith/error-boundary';
import { createChart } from '@zenith/charts';
import { formatJalali } from '@zenith/jalali';
import { createRealtime } from '@zenith/realtime';
import {
  getNotificationsByPosition,
  notify,
  renderAccessibleToast,
} from '@zenith/notifications';
import { createLiveRegion } from '@zenith/a11y';
import { createTheme } from '@zenith/theme';
import { createI18n } from '@zenith/i18n';
import { CATEGORIES, PRIORITIES, STATUSES, createHelpdeskBackend } from './mock-api.js';

// ── mock backend (demo only) ─────────────────────────────────────────────────

const backend = createHelpdeskBackend({ latency: 120 });
backend.server.listen();

// ── tiny DOM helper (textContent only; no user data ever reaches innerHTML) ──

const $ = (id) => document.getElementById(id);

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = String(value);
    else if (key === 'on') {
      for (const [eventName, handler] of Object.entries(value)) {
        el.addEventListener(eventName, handler);
      }
    } else if (key === 'disabled' || key === 'hidden' || key === 'required') {
      el[key] = Boolean(value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

// ── services ─────────────────────────────────────────────────────────────────

const auth = createAuth({
  loginUrl: '/api/auth/login',
  logoutUrl: '/api/auth/logout',
  meUrl: '/api/auth/me',
  tokenStorage: 'memory',
});
const permissionManager = createPermissionManager('helpdesk');
const theme = createTheme({ defaultMode: 'dark', storageKey: 'helpdesk.theme' });
const liveRegion = createLiveRegion({ politeness: 'polite' });

// ── i18n ─────────────────────────────────────────────────────────────────────

const messages = {
  fa: {
    app: { title: 'میز پشتیبانی Zenith' },
    nav: {
      label: 'ناوبری اصلی',
      tickets: 'تیکت‌ها',
      reports: 'گزارش‌ها',
      logout: 'خروج',
      lang: 'تغییر زبان',
    },
    theme: { toLight: 'فعال‌سازی تم روشن', toDark: 'فعال‌سازی تم تاریک' },
    realtime: {
      idle: 'بدون اتصال',
      connecting: 'در حال اتصال…',
      open: 'اتصال زنده',
      closing: 'در حال بستن…',
      closed: 'قطع‌شده',
      error: 'خطای اتصال',
    },
    role: { manager: 'مدیر', agent: 'کارشناس' },
    login: {
      title: 'ورود به میز پشتیبانی',
      email: 'ایمیل',
      password: 'رمز عبور',
      submit: 'ورود',
      invalid: 'ایمیل یا رمز عبور نادرست است.',
      hint:
        'حساب‌های نمایشی (API ماک، فقط همین دمو):\n' +
        'مدیر: manager@example.com / manager123\n' +
        'کارشناس: agent@example.com / agent123',
    },
    tickets: {
      title: 'تیکت‌ها',
      subtitle: 'فهرست تیکت‌های پشتیبانی؛ جستجو، فیلتر، مرتب‌سازی و صفحه‌بندی.',
      new: 'تیکت جدید',
      search: 'جستجو در تیکت‌ها',
      searchPlaceholder: 'جستجو…',
      filterStatus: 'فیلتر وضعیت',
      filterPriority: 'فیلتر اولویت',
      all: 'همه',
      clear: 'پاک کردن فیلترها',
      sortBy: 'مرتب‌سازی بر اساس',
      pageInfo: 'صفحهٔ {page} از {pages} — {total} تیکت',
      prev: 'قبلی',
      next: 'بعدی',
      empty: 'تیکتی با این فیلترها پیدا نشد.',
      loading: 'در حال بارگذاری تیکت‌ها…',
      retry: 'تلاش مجدد',
      col: {
        id: 'شناسه',
        subject: 'موضوع',
        priority: 'اولویت',
        status: 'وضعیت',
        category: 'دسته‌بندی',
        replyCount: 'پاسخ‌ها',
        updatedAt: 'آخرین به‌روزرسانی',
      },
    },
    status: { open: 'باز', pending: 'در انتظار', closed: 'بسته' },
    priority: { low: 'کم', normal: 'عادی', high: 'زیاد', urgent: 'فوری' },
    category: { technical: 'فنی', billing: 'مالی', account: 'حساب کاربری', other: 'سایر' },
    new: {
      title: 'ثبت تیکت جدید',
      subtitle: 'عنوان، شرح مشکل و اطلاعات درخواست‌کننده را وارد کنید.',
      subject: 'عنوان',
      subjectPlaceholder: 'مثلاً خطا در ورود به حساب',
      body: 'شرح مشکل',
      bodyPlaceholder: 'جزئیات مشکل را بنویسید…',
      priority: 'اولویت',
      category: 'دسته‌بندی',
      requesterName: 'نام درخواست‌کننده',
      requesterNamePlaceholder: 'مثلاً سارا محمدی',
      requesterEmail: 'ایمیل درخواست‌کننده',
      requesterEmailPlaceholder: 'name@example.com',
      submit: 'ثبت تیکت',
      submitting: 'در حال ثبت…',
      back: 'بازگشت به تیکت‌ها',
    },
    detail: {
      back: 'بازگشت به تیکت‌ها',
      loading: 'در حال بارگذاری تیکت…',
      requester: 'درخواست‌کننده',
      email: 'ایمیل',
      assignee: 'مسئول',
      createdAt: 'تاریخ ایجاد',
      updatedAt: 'آخرین به‌روزرسانی',
      closedAt: 'تاریخ بستن',
      repliesTitle: 'گفتگو',
      repliesTitleCount: 'گفتگو ({count} پاسخ)',
      noReplies: 'هنوز پاسخی ثبت نشده است.',
      staff: 'کارشناس',
      customer: 'مشتری',
      replyLabel: 'پاسخ شما',
      replyPlaceholder: 'پاسخ خود را بنویسید…',
      replySubmit: 'ارسال پاسخ',
      replySubmitting: 'در حال ارسال…',
      close: 'بستن تیکت',
      delete: 'حذف تیکت',
      closedNotice: 'این تیکت بسته شده است.',
    },
    reports: {
      title: 'گزارش‌ها',
      subtitle: 'خلاصهٔ آماری تیکت‌ها بر اساس وضعیت، اولویت و دسته‌بندی.',
      total: 'کل تیکت‌ها',
      open: 'باز',
      pending: 'در انتظار',
      closed: 'بسته',
      replies: 'مجموع پاسخ‌ها',
      byPriority: 'تیکت‌ها بر اساس اولویت',
      byCategory: 'تیکت‌ها بر اساس دسته‌بندی',
      loading: 'در حال بارگذاری گزارش‌ها…',
      retry: 'تلاش مجدد',
    },
    toast: {
      created: 'تیکت #{id} ثبت شد.',
      replied: 'پاسخ شما برای تیکت #{id} ثبت شد.',
      closed: 'تیکت #{id} بسته شد.',
      deleted: 'تیکت #{id} حذف شد.',
      remoteCreated: 'تیکت جدید #{id} توسط کاربر دیگری ثبت شد.',
      remoteReplied: 'پاسخ جدیدی روی تیکت #{id} ثبت شد.',
      remoteClosed: 'تیکت #{id} توسط کاربر دیگری بسته شد.',
      remoteDeleted: 'تیکت #{id} توسط کاربر دیگری حذف شد.',
      closedError: 'این تیکت بسته شده و امکان پاسخ یا تغییر آن نیست.',
      replyError: 'ارسال پاسخ ممکن نشد.',
      forbidden: 'اجازهٔ انجام این عملیات را ندارید.',
    },
    errors: {
      generic: 'خطایی رخ داد. دوباره تلاش کنید.',
      unauthorized: 'برای این عملیات باید وارد شوید.',
      forbidden: 'اجازهٔ دسترسی به این بخش را ندارید.',
      notFound: 'مورد درخواستی پیدا نشد.',
      validation: 'اطلاعات واردشده معتبر نیست.',
    },
  },
  en: {
    app: { title: 'Zenith Helpdesk' },
    nav: {
      label: 'Main navigation',
      tickets: 'Tickets',
      reports: 'Reports',
      logout: 'Log out',
      lang: 'Change language',
    },
    theme: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme' },
    realtime: {
      idle: 'Idle',
      connecting: 'Connecting…',
      open: 'Live',
      closing: 'Closing…',
      closed: 'Disconnected',
      error: 'Connection error',
    },
    role: { manager: 'Manager', agent: 'Agent' },
    login: {
      title: 'Sign in to Helpdesk',
      email: 'Email',
      password: 'Password',
      submit: 'Sign in',
      invalid: 'Invalid email or password.',
      hint:
        'Demo accounts (mock API, demo only):\n' +
        'Manager: manager@example.com / manager123\n' +
        'Agent: agent@example.com / agent123',
    },
    tickets: {
      title: 'Tickets',
      subtitle: 'Support tickets with search, filters, sorting and pagination.',
      new: 'New ticket',
      search: 'Search tickets',
      searchPlaceholder: 'Search…',
      filterStatus: 'Filter by status',
      filterPriority: 'Filter by priority',
      all: 'All',
      clear: 'Clear filters',
      sortBy: 'Sort by',
      pageInfo: 'Page {page} of {pages} — {total} tickets',
      prev: 'Previous',
      next: 'Next',
      empty: 'No tickets match these filters.',
      loading: 'Loading tickets…',
      retry: 'Retry',
      col: {
        id: 'ID',
        subject: 'Subject',
        priority: 'Priority',
        status: 'Status',
        category: 'Category',
        replyCount: 'Replies',
        updatedAt: 'Last update',
      },
    },
    status: { open: 'Open', pending: 'Pending', closed: 'Closed' },
    priority: { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' },
    category: { technical: 'Technical', billing: 'Billing', account: 'Account', other: 'Other' },
    new: {
      title: 'Create a ticket',
      subtitle: 'Enter the subject, problem description and requester details.',
      subject: 'Subject',
      subjectPlaceholder: 'e.g. Cannot sign in',
      body: 'Description',
      bodyPlaceholder: 'Describe the problem…',
      priority: 'Priority',
      category: 'Category',
      requesterName: 'Requester name',
      requesterNamePlaceholder: 'e.g. Sara Mohammadi',
      requesterEmail: 'Requester email',
      requesterEmailPlaceholder: 'name@example.com',
      submit: 'Submit ticket',
      submitting: 'Submitting…',
      back: 'Back to tickets',
    },
    detail: {
      back: 'Back to tickets',
      loading: 'Loading ticket…',
      requester: 'Requester',
      email: 'Email',
      assignee: 'Assignee',
      createdAt: 'Created',
      updatedAt: 'Last update',
      closedAt: 'Closed at',
      repliesTitle: 'Conversation',
      repliesTitleCount: 'Conversation ({count} replies)',
      noReplies: 'No replies yet.',
      staff: 'Agent',
      customer: 'Customer',
      replyLabel: 'Your reply',
      replyPlaceholder: 'Write your reply…',
      replySubmit: 'Send reply',
      replySubmitting: 'Sending…',
      close: 'Close ticket',
      delete: 'Delete ticket',
      closedNotice: 'This ticket is closed.',
    },
    reports: {
      title: 'Reports',
      subtitle: 'Ticket statistics by status, priority and category.',
      total: 'Total tickets',
      open: 'Open',
      pending: 'Pending',
      closed: 'Closed',
      replies: 'Total replies',
      byPriority: 'Tickets by priority',
      byCategory: 'Tickets by category',
      loading: 'Loading reports…',
      retry: 'Retry',
    },
    toast: {
      created: 'Ticket #{id} created.',
      replied: 'Your reply on ticket #{id} was posted.',
      closed: 'Ticket #{id} closed.',
      deleted: 'Ticket #{id} deleted.',
      remoteCreated: 'New ticket #{id} was created by another user.',
      remoteReplied: 'A new reply was posted on ticket #{id}.',
      remoteClosed: 'Ticket #{id} was closed by another user.',
      remoteDeleted: 'Ticket #{id} was deleted by another user.',
      closedError: 'This ticket is closed and can no longer be changed.',
      replyError: 'Could not send the reply.',
      forbidden: 'You are not allowed to do that.',
    },
    errors: {
      generic: 'Something went wrong. Please try again.',
      unauthorized: 'You need to sign in first.',
      forbidden: 'You do not have access to this resource.',
      notFound: 'The requested item was not found.',
      validation: 'The submitted data is not valid.',
    },
  },
};

const i18n = createI18n({
  locale: 'fa',
  fallbackLocale: 'en',
  messages,
  escapeParams: false,
  syncDocument: false,
  warnOnMissing: false,
  persist: false,
});

function t(key, params) {
  return i18n.t(key, params ? { params } : undefined);
}

function fmtDate(iso) {
  if (!iso) return '—';
  const digits = i18n.locale.get() === 'fa' ? 'persian' : 'latin';
  try {
    return formatJalali(iso, 'YYYY/MM/DD HH:mm', { digits });
  } catch {
    return String(iso);
  }
}

// ── HTTP helper (mock backend; relative /api paths only) ─────────────────────

async function api(path, token, init = {}) {
  try {
    const res = await fetch(path, {
      ...init,
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    const body = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, body };
  } catch {
    return { status: 0, ok: false, body: {} };
  }
}

function errorKeyForStatus(status, fallbackKey) {
  if (status === 401) return 'errors.unauthorized';
  if (status === 403) return 'errors.forbidden';
  if (status === 404) return 'errors.notFound';
  if (status === 400) return 'errors.validation';
  return fallbackKey;
}

// ── store (module-level loaders; actions only delegate) ──────────────────────

let ticketsRequestId = 0;
let statsRequestId = 0;
const ticketEventListeners = new Set();

function onTicketEvent(callback) {
  ticketEventListeners.add(callback);
  return () => ticketEventListeners.delete(callback);
}

function emitTicketEvent(event) {
  for (const callback of [...ticketEventListeners]) {
    try {
      callback(event);
    } catch {
      /* a failing view listener must never break store updates */
    }
  }
}

async function loadTickets(store) {
  const requestId = ++ticketsRequestId;
  if (!store.state.ticketsLoaded) store.state.ticketsLoading = true;
  store.state.ticketsError = null;
  const { status, body } = await api('/api/tickets', auth.token ?? '');
  if (requestId !== ticketsRequestId) return false;
  store.state.ticketsLoading = false;
  if (status === 200 && Array.isArray(body)) {
    store.state.tickets = body;
    store.state.ticketsLoaded = true;
    store.state.ticketsError = null;
    return true;
  }
  store.state.ticketsError = errorKeyForStatus(status, 'errors.generic');
  return false;
}

async function loadStats(store) {
  const requestId = ++statsRequestId;
  store.state.statsLoading = true;
  store.state.statsError = null;
  const { status, body } = await api('/api/stats', auth.token ?? '');
  if (requestId !== statsRequestId) return false;
  store.state.statsLoading = false;
  if (status === 200 && body && typeof body === 'object') {
    store.state.stats = body;
    store.state.statsError = null;
    return true;
  }
  store.state.statsError = errorKeyForStatus(status, 'errors.generic');
  return false;
}

function applyUpsertTo(store, ticket) {
  if (!ticket || typeof ticket !== 'object') return;
  const list = store.state.tickets;
  const index = list.findIndex((item) => item.id === ticket.id);
  if (index === -1) {
    store.state.tickets = [ticket, ...list];
  } else {
    const next = list.slice();
    next[index] = { ...next[index], ...ticket };
    store.state.tickets = next;
  }
  store.state.ticketsLoaded = true;
}

function applyRemoveFrom(store, id) {
  const list = store.state.tickets;
  const next = list.filter((item) => String(item.id) !== String(id));
  if (next.length !== list.length) store.state.tickets = next;
}

const useHelpdesk = defineStore('helpdesk', {
  state: () => ({
    tickets: [],
    ticketsLoaded: false,
    ticketsLoading: false,
    ticketsError: null,
    stats: null,
    statsLoading: false,
    statsError: null,
  }),
  actions: {
    loadTickets() {
      return loadTickets(this);
    },
    loadStats() {
      return loadStats(this);
    },
    applyUpsert(ticket) {
      applyUpsertTo(this, ticket);
    },
    applyRemove(id) {
      applyRemoveFrom(this, id);
    },
  },
});

const store = useHelpdesk();

/** Detail (full) ticket → list summary shape expected by the store/table. */
function summarizeFromDetail(ticket) {
  const { body: _body, replies, ...rest } = ticket;
  const list = Array.isArray(replies) ? replies : [];
  const last = list[list.length - 1] ?? null;
  return {
    ...rest,
    replyCount: list.length,
    lastReplyAt: last ? last.createdAt : null,
  };
}

// ── realtime (WS events fan out to the store and the open detail view) ──────

let realtime = null;
let realtimeSubscription = null;
let realtimeRootDispose = null;
let latestRealtimeStatus = 'closed';

function updateRealtimePill(status) {
  latestRealtimeStatus = status;
  const el = $('realtime-status');
  if (!el) return;
  el.dataset.status = status;
  el.textContent = t(`realtime.${status}`);
}

function handleRealtimeMessage(message) {
  if (!message || typeof message !== 'object') return;
  if (message.type === 'hello') return;
  const ticket = message.ticket;
  if (!ticket || typeof ticket !== 'object') return;
  const isRemote = message.actor !== currentUserId;
  if (message.type === 'ticket.created') {
    store.applyUpsert(ticket);
    if (isRemote) pushNotification('info', 'toast.remoteCreated', { id: ticket.id });
  } else if (message.type === 'ticket.replied') {
    store.applyUpsert(ticket);
    if (isRemote) pushNotification('info', 'toast.remoteReplied', { id: ticket.id });
  } else if (message.type === 'ticket.closed') {
    store.applyUpsert(ticket);
    if (isRemote) pushNotification('info', 'toast.remoteClosed', { id: ticket.id });
  } else if (message.type === 'ticket.deleted') {
    store.applyRemove(ticket.id);
    if (isRemote) pushNotification('info', 'toast.remoteDeleted', { id: ticket.id });
  } else {
    return;
  }
  emitTicketEvent({ type: message.type, ticket, actor: message.actor, remote: isRemote });
}

function startRealtime() {
  if (realtime) return;
  const client = createRealtime({
    url: () => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`,
    auth: () => auth.token ?? '',
    autoConnect: false,
    reconnect: { retries: 3, delay: 800 },
  });
  realtime = client;
  realtimeSubscription = client.subscribe('tickets', handleRealtimeMessage);
  realtimeRootDispose = createRoot((dispose) => {
    effect(() => {
      const status = client.status.get();
      untrack(() => updateRealtimePill(status));
    });
    return dispose;
  });
  client.open();
}

function disposeRealtime() {
  if (realtimeSubscription) {
    try {
      realtimeSubscription();
    } catch {
      /* ignore */
    }
    realtimeSubscription = null;
  }
  const client = realtime;
  realtime = null;
  if (client) {
    try {
      client.dispose();
    } catch {
      /* ignore */
    }
  }
  if (realtimeRootDispose) {
    try {
      realtimeRootDispose();
    } catch {
      /* ignore */
    }
    realtimeRootDispose = null;
  }
  updateRealtimePill('closed');
}

// ── notifications → accessible toasts ────────────────────────────────────────

function pushNotification(type, key, params) {
  const message = t(key, params);
  notify(message, { type, position: 'top-left', duration: 5000 });
  liveRegion.announce(message);
}

const toastElements = new Map();
effect(() => {
  const byPosition = getNotificationsByPosition().get();
  const list = byPosition['top-left'] ?? [];
  untrack(() => {
    const host = $('toasts');
    if (!host) return;
    const seen = new Set();
    for (const notification of list) {
      seen.add(notification.id);
      if (toastElements.has(notification.id)) continue;
      const el = renderAccessibleToast(notification);
      el.dataset.type = notification.type;
      toastElements.set(notification.id, el);
      host.appendChild(el);
    }
    for (const [id, el] of [...toastElements]) {
      if (seen.has(id)) continue;
      try {
        el.dispose?.();
      } catch {
        /* ignore */
      }
      el.remove();
      toastElements.delete(id);
    }
  });
});

// ── session state ────────────────────────────────────────────────────────────

let currentAccessKey = null;
let accessSet = false;
let currentUserId = null;
let latestUser = null;
let wasAuthenticated = false;

function roleKeyFor(user) {
  const role = Array.isArray(user?.roles) ? user.roles[0] : null;
  return role === 'manager' ? 'manager' : role === 'agent' ? 'agent' : 'agent';
}

function syncPermission(user) {
  const roles = Array.isArray(user.roles) ? user.roles : [];
  const permissions = Array.isArray(user.permissions) ? user.permissions : [];
  const key = JSON.stringify([roles, permissions]);
  if (key === currentAccessKey) return;
  if (roles.length > 0 || permissions.length > 0) {
    permissionManager.setUserAccess(roles, permissions);
    accessSet = true;
  } else if (accessSet) {
    permissionManager.clear();
    accessSet = false;
  }
  currentAccessKey = key;
}

function applyStaticLabels(resolvedTheme) {
  const locale = i18n.locale.get();
  const rtl = locale === 'fa';
  document.documentElement.lang = locale;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  document.title = t('app.title');
  setText('app-heading', t('app.title'));
  setText('nav-tickets', t('nav.tickets'));
  setText('nav-reports', t('nav.reports'));
  setText('logout-button', t('nav.logout'));
  setText('login-title', t('login.title'));
  setText('label-login-email', t('login.email'));
  setText('label-login-password', t('login.password'));
  setText('login-submit', t('login.submit'));
  setText('login-hint', t('login.hint'));
  const nav = $('main-nav');
  if (nav) nav.setAttribute('aria-label', t('nav.label'));
  const langBtn = $('lang-toggle');
  if (langBtn) {
    langBtn.textContent = rtl ? 'EN' : 'فا';
    langBtn.setAttribute('aria-label', t('nav.lang'));
  }
  const themeBtn = $('theme-toggle');
  if (themeBtn) {
    const dark = (resolvedTheme ?? theme.resolved.get()) === 'dark';
    themeBtn.textContent = dark ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', t(dark ? 'theme.toLight' : 'theme.toDark'));
  }
  const sessionUser = $('session-user');
  if (sessionUser) {
    sessionUser.textContent = latestUser
      ? `${latestUser.name} — ${t(`role.${roleKeyFor(latestUser)}`)}`
      : '';
  }
  updateRealtimePill(latestRealtimeStatus);
}

// ── hash routing ─────────────────────────────────────────────────────────────

const routes = defineRoutes([
  { path: '/tickets', meta: { name: 'tickets' } },
  { path: '/tickets/new', meta: { name: 'new' } },
  { path: '/tickets/:id', meta: { name: 'detail' } },
  { path: '/reports', meta: { name: 'reports' } },
]);

const currentRoute = signal({ name: 'tickets', params: {} });

function parseHashPath() {
  const raw = location.hash || '';
  if (!raw.startsWith('#/')) return null;
  const path = raw.slice(1).split('?')[0];
  return path || '/tickets';
}

function resolveRoute() {
  const path = parseHashPath() ?? '/tickets';
  const match = findMatchingRoute(routes, path);
  if (!match) {
    routeSignal.set({ path: '/tickets', params: {} });
    currentRoute.set({ name: 'tickets', params: {} });
    return;
  }
  routeSignal.set({ path, params: match.params });
  currentRoute.set({ name: String(match.route.meta?.name ?? 'tickets'), params: match.params });
}

window.addEventListener('hashchange', () => {
  if (!parseHashPath()) return;
  resolveRoute();
});

// ── view lifecycle ───────────────────────────────────────────────────────────

const viewRoot = $('view-root');
let currentView = { key: null, dispose: null };

function teardownView() {
  const dispose = currentView.dispose;
  currentView = { key: null, dispose: null };
  if (dispose) {
    try {
      dispose();
    } catch {
      /* a failing teardown must never break the next mount */
    }
  }
}

function mountView(route) {
  const routeKey =
    route.name === 'detail' ? `detail:${route.params.id}` : route.name === 'new' ? 'new' : route.name;
  // Locale is part of the key: view labels and dates are rendered at mount time.
  const key = `${routeKey}|${currentUserId ?? 'anonymous'}|${i18n.locale.get()}`;
  if (currentView.key === key) return;
  teardownView();
  viewRoot.replaceChildren();
  const container = h('div', { class: 'view' });
  viewRoot.appendChild(container);
  let disposeFn = null;
  try {
    createRoot((dispose) => {
      disposeFn = dispose;
      if (route.name === 'new') mountCreateView(container);
      else if (route.name === 'detail') mountDetailView(container, route);
      else if (route.name === 'reports') mountReportsView(container);
      else mountTicketsView(container);
    });
  } catch (error) {
    if (disposeFn) {
      try {
        disposeFn();
      } catch {
        /* ignore */
      }
    }
    reportError(error, 'helpdesk.view', { element: container });
    showFallback(container, '<p class="empty">خطایی در نمایش این بخش رخ داد.</p>');
    currentView = { key, dispose: null };
    return;
  }
  currentView = { key, dispose: disposeFn };
}

function showLoginView() {
  const loginView = $('login-view');
  const sessionBar = $('session-bar');
  if (loginView) loginView.hidden = false;
  if (sessionBar) sessionBar.hidden = true;
  viewRoot.hidden = true;
}

function showAppView() {
  const loginView = $('login-view');
  const sessionBar = $('session-bar');
  if (loginView) loginView.hidden = true;
  if (sessionBar) sessionBar.hidden = false;
  viewRoot.hidden = false;
}

function syncSession(authState) {
  const user = authState.user;
  if (!authState.isAuthenticated || !user) {
    if (wasAuthenticated) {
      if (accessSet) {
        permissionManager.clear();
        accessSet = false;
      }
      currentAccessKey = null;
      currentUserId = null;
      latestUser = null;
      disposeRealtime();
      store.$reset();
      ticketsRequestId++;
      statsRequestId++;
      wasAuthenticated = false;
    }
    return;
  }
  latestUser = user;
  currentUserId = user.id;
  syncPermission(user);
  wasAuthenticated = true;
  startRealtime();
  if (!store.state.ticketsLoaded && !store.state.ticketsLoading) {
    void store.loadTickets();
  }
}

// Views are remounted when auth, route or locale changes. Reading signals here
// tracks them; all imperative work (including nested effects inside views)
// runs untracked so mounts never feed back into this observer.
effect(() => {
  const authState = auth.signal.get();
  const route = currentRoute.get();
  i18n.locale.get();
  untrack(() => {
    syncSession(authState);
    applyStaticLabels();
    if (!authState.isAuthenticated || !authState.user) {
      teardownView();
      viewRoot.replaceChildren();
      showLoginView();
      return;
    }
    showAppView();
    mountView(route);
  });
});

// ── tickets (list) view ──────────────────────────────────────────────────────

function renderTicketRow(row) {
  const subjectLink = h('a', { href: `#/tickets/${row.id}`, text: row.subject });
  const priorityBadge = h('span', {
    class: `badge pr-${row.priority}`,
    text: t(`priority.${row.priority}`),
  });
  const statusBadge = h('span', {
    class: `badge st-${row.status}`,
    text: t(`status.${row.status}`),
  });
  return h(
    'tr',
    { 'data-ticket-id': String(row.id) },
    h('td', { text: `#${row.id}` }),
    h('td', {}, subjectLink),
    h('td', {}, priorityBadge),
    h('td', {}, statusBadge),
    h('td', {}, h('span', { class: 'cat', text: t(`category.${row.category}`) })),
    h('td', { text: String(row.replyCount ?? 0) }),
    h('td', { text: fmtDate(row.updatedAt) }),
  );
}

function mountTicketsView(container) {
  let disposed = false;
  onCleanup(() => {
    disposed = true;
  });

  const columns = [
    { key: 'id', dataIndex: 'id', sortable: true },
    { key: 'subject', dataIndex: 'subject', sortable: true },
    { key: 'priority', dataIndex: 'priority', sortable: true },
    { key: 'status', dataIndex: 'status', sortable: true },
    { key: 'category', dataIndex: 'category', sortable: true },
    { key: 'replyCount', dataIndex: 'replyCount', sortable: true },
    { key: 'updatedAt', dataIndex: 'updatedAt', sortable: true },
  ].map((col) => ({ ...col, title: t(`tickets.col.${col.key}`) }));

  const table = createDataTable({
    columns,
    rowKey: 'id',
    pagination: { enabled: true, pageSize: 5 },
    sorting: { enabled: true },
    filtering: { enabled: true, globalSearch: true },
  });

  const head = h(
    'div',
    { class: 'page-head' },
    h(
      'div',
      {},
      h('h2', { text: t('tickets.title') }),
      h('p', { class: 'muted', text: t('tickets.subtitle') }),
    ),
    h('a', {
      id: 'new-ticket-button',
      class: 'btn primary',
      href: '#/tickets/new',
      text: t('tickets.new'),
    }),
  );

  const searchInput = h('input', {
    id: 'ticket-search',
    type: 'search',
    placeholder: t('tickets.searchPlaceholder'),
    'aria-label': t('tickets.search'),
  });
  const statusSelect = h('select', {
    id: 'filter-status',
    'aria-label': t('tickets.filterStatus'),
  });
  statusSelect.appendChild(h('option', { value: '', text: t('tickets.all') }));
  for (const status of STATUSES) {
    statusSelect.appendChild(h('option', { value: status, text: t(`status.${status}`) }));
  }
  const prioritySelect = h('select', {
    id: 'filter-priority',
    'aria-label': t('tickets.filterPriority'),
  });
  prioritySelect.appendChild(h('option', { value: '', text: t('tickets.all') }));
  for (const priority of PRIORITIES) {
    prioritySelect.appendChild(h('option', { value: priority, text: t(`priority.${priority}`) }));
  }
  const clearFiltersBtn = h('button', {
    type: 'button',
    id: 'clear-filters',
    class: 'ghost',
    text: t('tickets.clear'),
  });

  searchInput.addEventListener('input', () => {
    table.globalSearch.set(searchInput.value);
    table.goToPage(1);
  });
  statusSelect.addEventListener('change', () => {
    table.setColumnFilter('status', { value: statusSelect.value, operator: 'equals' });
  });
  prioritySelect.addEventListener('change', () => {
    table.setColumnFilter('priority', { value: prioritySelect.value, operator: 'equals' });
  });
  clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    statusSelect.value = '';
    prioritySelect.value = '';
    table.clearFilters();
  });

  const toolbar = h(
    'div',
    { class: 'toolbar' },
    h('div', { class: 'field grow' }, searchInput),
    h('div', { class: 'field' }, statusSelect),
    h('div', { class: 'field' }, prioritySelect),
    h('div', { class: 'actions' }, clearFiltersBtn),
  );

  const headerCells = {};
  const headerRow = h('tr');
  for (const col of columns) {
    const sortBtn = h('button', { type: 'button', class: 'sort-btn', text: t(`tickets.col.${col.key}`) });
    sortBtn.addEventListener('click', () => {
      if (disposed) return;
      const current = table.sortState.get().find((item) => item.key === col.key);
      table.sort(col.key, current?.direction === 'asc' ? 'desc' : 'asc');
    });
    const th = h('th', { scope: 'col', 'aria-sort': 'none' }, sortBtn);
    headerCells[col.key] = { th, sortBtn };
    headerRow.appendChild(th);
  }
  const tbody = h('tbody', { id: 'tickets-tbody' });
  const tableWrap = h(
    'div',
    { class: 'table-wrap' },
    h('table', {}, h('thead', {}, headerRow), tbody),
  );

  const pageInfo = h('span', { id: 'tickets-page', class: 'muted' });
  const prevBtn = h('button', { type: 'button', id: 'tickets-prev', text: t('tickets.prev') });
  const nextBtn = h('button', { type: 'button', id: 'tickets-next', text: t('tickets.next') });
  prevBtn.addEventListener('click', () => table.previousPage());
  nextBtn.addEventListener('click', () => table.nextPage());
  const pager = h('div', { class: 'pager' }, pageInfo, h('div', { class: 'pages' }, prevBtn, nextBtn));

  const loadingEl = h('div', {
    id: 'tickets-loading',
    class: 'skeleton',
    text: t('tickets.loading'),
    hidden: true,
  });
  const errorText = h('p', { id: 'tickets-error-text' });
  const retryBtn = h('button', {
    type: 'button',
    id: 'tickets-retry',
    class: 'primary',
    text: t('tickets.retry'),
  });
  retryBtn.addEventListener('click', () => void store.loadTickets());
  const errorEl = h(
    'div',
    { id: 'tickets-error', class: 'card', hidden: true, role: 'alert' },
    errorText,
    retryBtn,
  );

  container.append(head, toolbar, loadingEl, errorEl, tableWrap, pager);

  // Store → table: only replace table data when the tickets reference changed.
  let lastTickets = null;
  effect(() => {
    const tickets = store.state.tickets;
    if (!Array.isArray(tickets) || tickets === lastTickets) return;
    lastTickets = tickets;
    untrack(() => {
      if (!disposed) table.setData(tickets);
    });
  });

  effect(() => {
    const loading = store.state.ticketsLoading;
    const loaded = store.state.ticketsLoaded;
    const error = store.state.ticketsError;
    untrack(() => {
      if (disposed) return;
      loadingEl.hidden = !(loading && !loaded);
      errorEl.hidden = !(!loaded && Boolean(error));
      errorText.textContent = error ? t(error) : '';
      tableWrap.hidden = !loaded;
      pager.hidden = !loaded;
    });
  });

  effect(() => {
    const rows = table.pageData.get();
    const sorts = table.sortState.get();
    const page = table.currentPage.get();
    const pages = table.totalPages.get();
    const total = table.totalRows.get();
    untrack(() => {
      if (disposed) return;
      for (const col of columns) {
        const cell = headerCells[col.key];
        if (!cell) continue;
        const sort = sorts.find((item) => item.key === col.key);
        const label = t(`tickets.col.${col.key}`);
        const arrow = sort?.direction === 'asc' ? ' ↑' : sort?.direction === 'desc' ? ' ↓' : '';
        cell.sortBtn.textContent = label + arrow;
        cell.sortBtn.setAttribute('aria-label', `${t('tickets.sortBy')} ${label}`);
        cell.th.setAttribute(
          'aria-sort',
          sort?.direction === 'asc' ? 'ascending' : sort?.direction === 'desc' ? 'descending' : 'none',
        );
      }
      tbody.replaceChildren();
      if (rows.length === 0) {
        tbody.appendChild(
          h(
            'tr',
            {},
            h('td', { colspan: String(columns.length), class: 'empty', text: t('tickets.empty') }),
          ),
        );
      } else {
        for (const row of rows) tbody.appendChild(renderTicketRow(row));
      }
      pageInfo.textContent = t('tickets.pageInfo', { page, pages, total });
      prevBtn.disabled = page <= 1;
      nextBtn.disabled = page >= pages;
    });
  });

  if (!store.state.ticketsLoaded && !store.state.ticketsLoading) void store.loadTickets();
}

// ── create ticket view ───────────────────────────────────────────────────────

function fieldBlock(labelText, control, errorId) {
  const label = h('label', { for: control.id, text: labelText });
  const error = h('p', { id: errorId, class: 'field-error' });
  return { block: h('div', { class: 'field' }, label, control, error), error };
}

function mountCreateView(container) {
  let disposed = false;
  onCleanup(() => {
    disposed = true;
  });

  const form = new FormStore({
    subject: { initial: '', rules: 'required,min:5' },
    body: { initial: '', rules: 'required,min:10' },
    priority: { initial: 'normal', rules: 'required' },
    category: { initial: 'technical', rules: 'required' },
    requesterName: { initial: '', rules: 'required,min:2' },
    requesterEmail: { initial: '', rules: 'required,email' },
  });

  const subjectInput = h('input', {
    id: 'ticket-subject',
    name: 'subject',
    type: 'text',
    placeholder: t('new.subjectPlaceholder'),
  });
  const bodyInput = h('textarea', {
    id: 'ticket-body',
    name: 'body',
    rows: 5,
    placeholder: t('new.bodyPlaceholder'),
  });
  const prioritySelect = h('select', { id: 'ticket-priority', name: 'priority' });
  for (const priority of PRIORITIES) {
    prioritySelect.appendChild(h('option', { value: priority, text: t(`priority.${priority}`) }));
  }
  prioritySelect.value = 'normal';
  const categorySelect = h('select', { id: 'ticket-category', name: 'category' });
  for (const category of CATEGORIES) {
    categorySelect.appendChild(h('option', { value: category, text: t(`category.${category}`) }));
  }
  categorySelect.value = 'technical';
  const requesterNameInput = h('input', {
    id: 'ticket-requester-name',
    name: 'requesterName',
    type: 'text',
    placeholder: t('new.requesterNamePlaceholder'),
  });
  const requesterEmailInput = h('input', {
    id: 'ticket-requester-email',
    name: 'requesterEmail',
    type: 'email',
    placeholder: t('new.requesterEmailPlaceholder'),
  });

  const controls = {
    subject: subjectInput,
    body: bodyInput,
    priority: prioritySelect,
    category: categorySelect,
    requesterName: requesterNameInput,
    requesterEmail: requesterEmailInput,
  };
  for (const [name, control] of Object.entries(controls)) {
    const eventName = control.tagName === 'SELECT' ? 'change' : 'input';
    control.addEventListener(eventName, () => form.setValueAndTouch(name, control.value));
  }

  const subjectField = fieldBlock(t('new.subject'), subjectInput, 'ticket-subject-error');
  const bodyField = fieldBlock(t('new.body'), bodyInput, 'ticket-body-error');
  const priorityField = fieldBlock(t('new.priority'), prioritySelect, 'ticket-priority-error');
  const categoryField = fieldBlock(t('new.category'), categorySelect, 'ticket-category-error');
  const nameField = fieldBlock(
    t('new.requesterName'),
    requesterNameInput,
    'ticket-requester-name-error',
  );
  const emailField = fieldBlock(
    t('new.requesterEmail'),
    requesterEmailInput,
    'ticket-requester-email-error',
  );
  const errorEls = {
    subject: subjectField.error,
    body: bodyField.error,
    priority: priorityField.error,
    category: categoryField.error,
    requesterName: nameField.error,
    requesterEmail: emailField.error,
  };

  const formErrorEl = h('p', {
    id: 'new-form-error',
    class: 'form-error',
    role: 'alert',
    hidden: true,
  });
  const submitBtn = h('button', {
    type: 'submit',
    id: 'new-ticket-submit',
    class: 'primary',
    text: t('new.submit'),
  });
  const formEl = h(
    'form',
    { id: 'new-ticket-form', novalidate: true },
    subjectField.block,
    bodyField.block,
    h('div', { class: 'meta' }, priorityField.block, categoryField.block),
    h('div', { class: 'meta' }, nameField.block, emailField.block),
    formErrorEl,
    submitBtn,
  );
  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    if (form.signal.peek().submitting) return;
    form.setFormError(null);
    void form.submit(async (values) => {
      const { status, body } = await api('/api/tickets', auth.token ?? '', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      if (status === 201 && body && typeof body === 'object') {
        store.applyUpsert(summarizeFromDetail(body));
        pushNotification('success', 'toast.created', { id: body.id });
        location.hash = `#/tickets/${body.id}`;
        return;
      }
      if (status === 400 && body?.fields && typeof body.fields === 'object') {
        const first = Object.values(body.fields)[0];
        throw new Error(typeof first === 'string' ? first : t('errors.validation'));
      }
      throw new Error(t(errorKeyForStatus(status, 'errors.generic')));
    });
  });

  const card = h(
    'section',
    { class: 'card' },
    h('h2', { text: t('new.title') }),
    h('p', { class: 'muted', text: t('new.subtitle') }),
    formEl,
  );
  container.append(
    h('a', { class: 'back-link', href: '#/tickets', text: `← ${t('new.back')}` }),
    card,
  );

  effect(() => {
    const state = form.signal.get();
    untrack(() => {
      if (disposed) return;
      for (const [name, errorEl] of Object.entries(errorEls)) {
        const field = state.fields[name];
        const showError = Boolean(field && field.touched && !field.validation.valid);
        errorEl.textContent = showError ? field.validation.error ?? '' : '';
      }
      formErrorEl.hidden = !state.formError;
      formErrorEl.textContent = state.formError ?? '';
      submitBtn.disabled = state.submitting;
      submitBtn.textContent = state.submitting ? t('new.submitting') : t('new.submit');
    });
  });
}

// ── ticket detail view ───────────────────────────────────────────────────────

const DETAIL_ERROR_FALLBACK_HTML =
  '<h3>خطا در بارگذاری تیکت</h3>' +
  '<p class="muted">بارگذاری اطلاعات تیکت ممکن نشد.</p>' +
  '<button type="button" id="detail-retry" class="primary">تلاش مجدد</button>';

function metaItem(label, value) {
  return h('div', {}, h('dt', { text: label }), h('dd', { text: value }));
}

function mountDetailView(container, route) {
  let disposed = false;
  onCleanup(() => {
    disposed = true;
  });
  const ticketId = String(route.params.id ?? '');

  const ticketSignal = signal(null);
  const repliesSignal = signal([]);
  const headerEl = h('div', { id: 'ticket-header', class: 'card ticket-head', hidden: true });
  const loadingEl = h('div', {
    id: 'detail-loading',
    class: 'skeleton',
    text: t('detail.loading'),
    hidden: true,
  });
  const errorEl = h('div', { id: 'detail-error', class: 'card', hidden: true });

  const repliesTitleEl = h('h3', { id: 'replies-title', text: t('detail.repliesTitle') });
  const noRepliesEl = h('p', {
    id: 'no-replies',
    class: 'muted',
    text: t('detail.noReplies'),
    hidden: true,
  });
  const messageListEl = h('div', { id: 'message-list', class: 'message-list' });
  const closedNoticeEl = h('p', {
    id: 'closed-notice',
    class: 'notice',
    text: t('detail.closedNotice'),
    hidden: true,
  });

  const replyFormStore = new FormStore({ body: { initial: '', rules: 'required,min:2' } });
  const replyBodyEl = h('textarea', {
    id: 'reply-body',
    name: 'body',
    rows: 3,
    placeholder: t('detail.replyPlaceholder'),
  });
  const replyErrorEl = h('p', { id: 'reply-error', class: 'field-error' });
  const replyFormErrorEl = h('p', {
    id: 'reply-form-error',
    class: 'form-error',
    role: 'alert',
    hidden: true,
  });
  const replySubmitBtn = h('button', {
    type: 'submit',
    id: 'reply-submit',
    class: 'primary',
    text: t('detail.replySubmit'),
  });
  const replyFormEl = h(
    'form',
    { id: 'reply-form', novalidate: true },
    h('label', { for: 'reply-body', text: t('detail.replyLabel') }),
    replyBodyEl,
    replyErrorEl,
    replyFormErrorEl,
    replySubmitBtn,
  );
  replyBodyEl.addEventListener('input', () =>
    replyFormStore.setValueAndTouch('body', replyBodyEl.value),
  );
  replyFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    if (replyFormStore.signal.peek().submitting) return;
    replyFormStore.setFormError(null);
    void replyFormStore.submit(async (values) => {
      const text = String(values.body ?? '').trim();
      const { status, body } = await api(
        `/api/tickets/${encodeURIComponent(ticketId)}/replies`,
        auth.token ?? '',
        { method: 'POST', body: JSON.stringify({ body: text }) },
      );
      if (status === 201 && body && typeof body === 'object') {
        if (disposed) return;
        ticketSignal.set(body);
        store.applyUpsert(summarizeFromDetail(body));
        replyFormStore.reset();
        replyBodyEl.value = '';
        pushNotification('success', 'toast.replied', { id: body.id });
        return;
      }
      if (status === 409) throw new Error(t('toast.closedError'));
      if (status === 400 && body?.fields?.body) throw new Error(String(body.fields.body));
      throw new Error(t(errorKeyForStatus(status, 'toast.replyError')));
    });
  });

  const replySection = h(
    'section',
    { id: 'reply-section', class: 'card', hidden: true },
    repliesTitleEl,
    noRepliesEl,
    messageListEl,
    closedNoticeEl,
    replyFormEl,
  );

  container.append(
    h('a', { class: 'back-link', href: '#/tickets', text: `← ${t('detail.back')}` }),
    loadingEl,
    errorEl,
    headerEl,
    replySection,
  );

  // Virtual list for replies (newest first). Items are keyed by reply id.
  let virtualList = null;
  try {
    virtualList = createVirtualList({
      items: repliesSignal,
      itemSize: 104,
      container: messageListEl,
      overscan: 4,
      getItemKey: (reply) => reply.id,
      renderItem: (reply) =>
        h(
          'div',
          { class: 'msg-item', style: 'width:100%;height:104px;box-sizing:border-box' },
          h(
            'div',
            { class: 'msg-card' },
            h(
              'div',
              { class: 'msg-meta' },
              h(
                'span',
                { class: 'msg-author' },
                reply.author?.name ?? '—',
                h('span', {
                  class: 'msg-role',
                  text: reply.author?.role === 'staff' ? t('detail.staff') : t('detail.customer'),
                }),
              ),
              h('span', { class: 'msg-date', text: fmtDate(reply.createdAt) }),
            ),
            h('p', { class: 'msg-body', text: reply.body }),
          ),
        ),
    });
  } catch (error) {
    reportError(error, 'helpdesk.replies', { element: messageListEl });
  }
  onCleanup(() => {
    if (!virtualList) return;
    try {
      virtualList.dispose();
    } catch {
      /* ignore */
    }
  });

  const suspense = createSuspense({
    timeout: 8000,
    minDelay: 120,
    onTimeout: () => showTicketError(new Error('Ticket load timed out')),
  });
  onCleanup(() => {
    try {
      suspense.dispose();
    } catch {
      /* ignore */
    }
  });

  let loadSeq = 0;

  function showTicketError(error) {
    if (disposed) return;
    loadingEl.hidden = true;
    headerEl.hidden = true;
    replySection.hidden = true;
    errorEl.hidden = false;
    reportError(error instanceof Error ? error : new Error(String(error)), 'helpdesk.ticket', {
      element: errorEl,
    });
    showFallback(errorEl, DETAIL_ERROR_FALLBACK_HTML);
    const retry = errorEl.querySelector('#detail-retry');
    retry?.addEventListener('click', () => {
      if (disposed) return;
      errorEl.replaceChildren();
      errorEl.hidden = true;
      void loadTicket();
    });
  }

  async function loadTicket() {
    const seq = ++loadSeq;
    headerEl.hidden = true;
    replySection.hidden = true;
    errorEl.hidden = true;
    errorEl.replaceChildren();
    loadingEl.hidden = false;
    suspense.reset();
    const request = api(`/api/tickets/${encodeURIComponent(ticketId)}`, auth.token ?? '');
    suspense.track(request);
    try {
      const res = await request;
      if (disposed || seq !== loadSeq) return;
      if (res.status !== 200 || !res.body || typeof res.body !== 'object') {
        const error = new Error(`ticket load failed (${res.status})`);
        if (res.status === 404) error.message = 'not-found';
        throw error;
      }
      loadingEl.hidden = true;
      errorEl.hidden = true;
      ticketSignal.set(res.body);
    } catch (error) {
      if (disposed || seq !== loadSeq) return;
      showTicketError(error);
    }
  }

  async function refreshTicketSilently() {
    const seq = loadSeq;
    const { status, body } = await api(
      `/api/tickets/${encodeURIComponent(ticketId)}`,
      auth.token ?? '',
    );
    if (disposed || seq !== loadSeq) return;
    if (status === 200 && body && typeof body === 'object') ticketSignal.set(body);
  }

  function renderHeader(ticket) {
    const titleRow = h(
      'div',
      { class: 'row spread' },
      h('h2', { id: 'ticket-title', text: `#${ticket.id} — ${ticket.subject}` }),
      h(
        'div',
        { class: 'badges' },
        h('span', {
          id: 'ticket-status-badge',
          class: `badge st-${ticket.status}`,
          text: t(`status.${ticket.status}`),
        }),
        h('span', {
          class: `badge pr-${ticket.priority}`,
          text: t(`priority.${ticket.priority}`),
        }),
        h('span', { class: 'cat', text: t(`category.${ticket.category}`) }),
      ),
    );

    const actions = h('div', { class: 'row' });
    if (ticket.status !== 'closed' && permissionManager.can('tickets:close')) {
      const closeBtn = h('button', {
        type: 'button',
        id: 'close-ticket',
        class: 'primary',
        text: t('detail.close'),
      });
      closeBtn.addEventListener('click', () => void closeTicket(closeBtn));
      actions.appendChild(closeBtn);
    }
    if (permissionManager.can('tickets:delete')) {
      const deleteBtn = h('button', {
        type: 'button',
        id: 'delete-ticket',
        class: 'danger',
        text: t('detail.delete'),
      });
      deleteBtn.addEventListener('click', () => void deleteTicket(deleteBtn));
      actions.appendChild(deleteBtn);
    }

    const meta = h(
      'dl',
      { class: 'meta' },
      metaItem(t('detail.requester'), ticket.requester?.name ?? '—'),
      metaItem(t('detail.email'), ticket.requester?.email ?? '—'),
      metaItem(t('detail.assignee'), ticket.assignee ?? '—'),
      metaItem(t('detail.createdAt'), fmtDate(ticket.createdAt)),
      metaItem(t('detail.updatedAt'), fmtDate(ticket.updatedAt)),
      ticket.closedAt ? metaItem(t('detail.closedAt'), fmtDate(ticket.closedAt)) : null,
    );

    headerEl.replaceChildren(
      titleRow,
      actions,
      h('p', { class: 'ticket-body-text', text: ticket.body }),
      meta,
    );
  }

  async function closeTicket(button) {
    if (button.disabled || disposed) return;
    button.disabled = true;
    const { status, body } = await api(
      `/api/tickets/${encodeURIComponent(ticketId)}/close`,
      auth.token ?? '',
      { method: 'POST' },
    );
    if (disposed) return;
    button.disabled = false;
    if (status === 200 && body && typeof body === 'object') {
      ticketSignal.set(body);
      store.applyUpsert(summarizeFromDetail(body));
      pushNotification('success', 'toast.closed', { id: body.id });
      return;
    }
    if (status === 409) {
      pushNotification('warning', 'toast.closedError');
      void refreshTicketSilently();
      return;
    }
    if (status === 403) {
      pushNotification('error', 'toast.forbidden');
      return;
    }
    pushNotification('error', 'errors.generic');
  }

  async function deleteTicket(button) {
    if (button.disabled || disposed) return;
    button.disabled = true;
    const { status } = await api(`/api/tickets/${encodeURIComponent(ticketId)}`, auth.token ?? '', {
      method: 'DELETE',
    });
    if (disposed) return;
    if (status === 200) {
      store.applyRemove(ticketId);
      pushNotification('success', 'toast.deleted', { id: ticketId });
      location.hash = '#/tickets';
      return;
    }
    button.disabled = false;
    if (status === 403) {
      pushNotification('error', 'toast.forbidden');
      return;
    }
    pushNotification('error', 'errors.generic');
  }

  // Suspense loading skeleton (minDelay avoids a flash on cached/fast loads).
  effect(() => {
    const loading = suspense.loading.get();
    untrack(() => {
      if (disposed) return;
      if (loading) {
        loadingEl.hidden = false;
        headerEl.hidden = true;
        replySection.hidden = true;
      }
    });
  });

  effect(() => {
    const ticket = ticketSignal.get();
    untrack(() => {
      if (disposed || !ticket) return;
      loadingEl.hidden = true;
      errorEl.hidden = true;
      renderHeader(ticket);
      headerEl.hidden = false;
      replySection.hidden = false;
      const closed = ticket.status === 'closed';
      closedNoticeEl.hidden = !closed;
      replyFormEl.hidden = closed;
      const replies = Array.isArray(ticket.replies) ? ticket.replies : [];
      repliesTitleEl.textContent = t('detail.repliesTitleCount', { count: replies.length });
      noRepliesEl.hidden = replies.length > 0;
      messageListEl.hidden = replies.length === 0;
      repliesSignal.set([...replies].reverse());
    });
  });

  effect(() => {
    const state = replyFormStore.signal.get();
    untrack(() => {
      if (disposed) return;
      const field = state.fields.body;
      const showError = Boolean(field && field.touched && !field.validation.valid);
      replyErrorEl.textContent = showError ? field.validation.error ?? '' : '';
      replyFormErrorEl.hidden = !state.formError;
      replyFormErrorEl.textContent = state.formError ?? '';
      replySubmitBtn.disabled = state.submitting;
      replySubmitBtn.textContent = state.submitting
        ? t('detail.replySubmitting')
        : t('detail.replySubmit');
    });
  });

  // Remote/local mutation events: refresh this ticket silently; leave if deleted.
  onCleanup(
    onTicketEvent((event) => {
      if (disposed || !event.ticket) return;
      if (String(event.ticket.id) !== ticketId) return;
      if (event.type === 'ticket.deleted') {
        if (!event.remote) return;
        pushNotification('warning', 'toast.remoteDeleted', { id: ticketId });
        location.hash = '#/tickets';
        return;
      }
      void refreshTicketSilently();
    }),
  );

  void loadTicket();
}

// ── reports view ─────────────────────────────────────────────────────────────

function chartRows(source, keys, prefix) {
  return keys.map((key) => ({ label: t(`${prefix}.${key}`), count: Number(source?.[key] ?? 0) }));
}

function mountReportsView(container) {
  let disposed = false;
  onCleanup(() => {
    disposed = true;
  });

  const head = h(
    'div',
    { class: 'page-head' },
    h(
      'div',
      {},
      h('h2', { text: t('reports.title') }),
      h('p', { class: 'muted', text: t('reports.subtitle') }),
    ),
  );
  const loadingEl = h('div', {
    id: 'reports-loading',
    class: 'skeleton',
    text: t('reports.loading'),
    hidden: true,
  });
  const errorText = h('p');
  const retryBtn = h('button', {
    type: 'button',
    id: 'reports-retry',
    class: 'primary',
    text: t('reports.retry'),
  });
  retryBtn.addEventListener('click', () => void store.loadStats());
  const errorEl = h('div', { id: 'reports-error', class: 'card', hidden: true, role: 'alert' }, errorText, retryBtn);

  const statsGrid = h('div', { id: 'stats-grid', class: 'stats-grid', hidden: true });
  const priorityChartEl = h('div', { id: 'chart-priority' });
  const categoryChartEl = h('div', { id: 'chart-category' });
  const chartsWrap = h(
    'div',
    { class: 'charts', hidden: true },
    h('div', { class: 'chart-card' }, h('h3', { text: t('reports.byPriority') }), priorityChartEl),
    h('div', { class: 'chart-card' }, h('h3', { text: t('reports.byCategory') }), categoryChartEl),
  );

  container.append(head, loadingEl, errorEl, statsGrid, chartsWrap);

  const chartLocale = i18n.locale.get() === 'fa' ? 'fa-IR' : 'en-US';
  let priorityChart = null;
  let categoryChart = null;
  try {
    priorityChart = createChart(priorityChartEl, {
      type: 'bar',
      data: [],
      x: 'label',
      y: 'count',
      title: t('reports.byPriority'),
      locale: chartLocale,
      a11yTable: true,
      height: 260,
      width: 420,
    });
    categoryChart = createChart(categoryChartEl, {
      type: 'pie',
      data: [],
      x: 'label',
      y: 'count',
      title: t('reports.byCategory'),
      locale: chartLocale,
      a11yTable: true,
      height: 260,
      width: 420,
    });
  } catch (error) {
    reportError(error, 'helpdesk.reports', { element: chartsWrap });
  }
  onCleanup(() => {
    for (const chart of [priorityChart, categoryChart]) {
      if (!chart) continue;
      try {
        chart.dispose();
      } catch {
        /* ignore */
      }
    }
  });

  function renderStats(stats) {
    statsGrid.replaceChildren(
      h(
        'div',
        { class: 'stat-card' },
        h('div', { class: 'label', text: t('reports.total') }),
        h('div', { class: 'value', text: String(stats.total) }),
      ),
      h(
        'div',
        { class: 'stat-card' },
        h('div', { class: 'label', text: t('reports.open') }),
        h('div', { class: 'value', text: String(stats.open) }),
      ),
      h(
        'div',
        { class: 'stat-card' },
        h('div', { class: 'label', text: t('reports.pending') }),
        h('div', { class: 'value', text: String(stats.pending) }),
      ),
      h(
        'div',
        { class: 'stat-card' },
        h('div', { class: 'label', text: t('reports.closed') }),
        h('div', { class: 'value', text: String(stats.closed) }),
      ),
      h(
        'div',
        { class: 'stat-card' },
        h('div', { class: 'label', text: t('reports.replies') }),
        h('div', { class: 'value', text: String(stats.replies) }),
      ),
    );
    if (priorityChart) priorityChart.update(chartRows(stats.byPriority, PRIORITIES, 'priority'));
    if (categoryChart) categoryChart.update(chartRows(stats.byCategory, CATEGORIES, 'category'));
  }

  effect(() => {
    const stats = store.state.stats;
    const loading = store.state.statsLoading;
    const error = store.state.statsError;
    untrack(() => {
      if (disposed) return;
      if (stats) {
        loadingEl.hidden = true;
        errorEl.hidden = true;
        statsGrid.hidden = false;
        chartsWrap.hidden = false;
        renderStats(stats);
        return;
      }
      statsGrid.hidden = true;
      chartsWrap.hidden = true;
      errorEl.hidden = !error;
      errorText.textContent = error ? t(error) : '';
      loadingEl.hidden = !(loading || !error);
    });
  });

  // Remote mutations change ticket totals: refresh stats when tickets change.
  let previousTickets = store.state.tickets;
  onCleanup(
    onTicketEvent(() => {
      if (disposed) return;
      const current = store.state.tickets;
      if (current === previousTickets) return;
      previousTickets = current;
      void store.loadStats();
    }),
  );

  void store.loadStats();
}

// ── shell wiring (login, nav, theme, language, logout) ──────────────────────

const loginForm = $('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorEl = $('auth-error');
    const submitBtn = $('login-submit');
    const emailInput = $('login-email');
    const passwordInput = $('login-password');
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    if (submitBtn) submitBtn.disabled = true;
    try {
      const email = (emailInput?.value ?? '').trim();
      const password = passwordInput?.value ?? '';
      const ok = await auth.login({ email, password });
      if (!ok) {
        const message = t('login.invalid');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.hidden = false;
        }
        liveRegion.announce(message);
      } else if (passwordInput) {
        passwordInput.value = '';
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

$('logout-button')?.addEventListener('click', () => {
  void auth.logout();
});

$('theme-toggle')?.addEventListener('click', () => {
  theme.toggle();
});

effect(() => {
  const resolved = theme.resolved.get();
  untrack(() => applyStaticLabels(resolved));
});

$('lang-toggle')?.addEventListener('click', () => {
  const next = i18n.locale.get() === 'fa' ? 'en' : 'fa';
  void i18n.setLocale(next).catch(() => {});
});

// ── boot ─────────────────────────────────────────────────────────────────────

document.documentElement.lang = i18n.locale.get();
document.documentElement.dir = i18n.locale.get() === 'fa' ? 'rtl' : 'ltr';
resolveRoute();
applyStaticLabels();
if (!auth.signal.peek().isAuthenticated) showLoginView();
queueMicrotask(() => {
  window.__ZENITH_HELPDESK_READY__ = true;
});
