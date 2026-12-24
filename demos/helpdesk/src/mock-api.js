// demos/helpdesk/src/mock-api.js
// DEMO-ONLY mock backend for the helpdesk demo (tickets, replies, stats, WS).
// Never imported by any product package. Uses the same mock engine as the
// other demos (`@zenith/mock`): deterministic seed data, real 401/403/409
// enforcement (UI gating is NEVER the authorization; every route re-checks
// the bearer token + role permission itself).
//
// Pure policy (permissionsForRole/can/findUser/tokenFor/validateTicketInput/
// validateReplyInput/computeStats) is unit-tested in
// scripts/test/helpdesk-demo.test.mjs; the routes and WS broadcast are
// exercised there too. Browser flows live in e2e/helpdesk.spec.ts.
import { createMockServer, rest, respond, ws } from '@zenith/mock';

/** Role → permissions. `tickets:close` / `tickets:delete` are manager-only. */
export const ROLE_PERMISSIONS = Object.freeze({
  manager: Object.freeze([
    'tickets:read',
    'tickets:create',
    'tickets:reply',
    'tickets:close',
    'tickets:delete',
    'stats:read',
  ]),
  agent: Object.freeze(['tickets:read', 'tickets:create', 'tickets:reply', 'stats:read']),
});

export const STATUSES = Object.freeze(['open', 'pending', 'closed']);
export const PRIORITIES = Object.freeze(['low', 'normal', 'high', 'urgent']);
export const CATEGORIES = Object.freeze(['technical', 'billing', 'account', 'other']);
export const TICKET_SUBJECT_MIN = 5;
export const TICKET_BODY_MIN = 10;
export const REPLY_BODY_MIN = 1;

export function permissionsForRole(role) {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

export function can(role, permission) {
  return permissionsForRole(role).includes(permission);
}

const SEED_USERS = Object.freeze([
  Object.freeze({
    id: 1,
    name: 'مدیر پشتیبانی',
    email: 'manager@example.com',
    password: 'manager123',
    roles: ['manager'],
  }),
  Object.freeze({
    id: 2,
    name: 'کارشناس پشتیبانی',
    email: 'agent@example.com',
    password: 'agent123',
    roles: ['agent'],
  }),
]);

/** Fresh mutable copies (login compares passwords; demo-only plaintext — see README). */
export function seedUsers() {
  return SEED_USERS.map((u) => ({ ...u, roles: [...u.roles] }));
}

/** Never leak passwords through the API; permissions are derived from roles. */
export function publicUser(user) {
  const { password: _password, ...rest } = user;
  return {
    ...rest,
    roles: [...user.roles],
    permissions: permissionsForRole(user.roles[0]),
  };
}

/** Deterministic demo tokens (no crypto in the mock — demo only). */
export function tokenFor(user) {
  return `token-${String(user.email).split('@')[0]}`;
}

export function userFromToken(users, token) {
  if (typeof token !== 'string' || !token.startsWith('token-')) return null;
  return users.find((u) => tokenFor(u) === token) ?? null;
}

function bearer(request) {
  const header = request.headers.get('authorization') ?? '';
  const match = /^Bearer (.+)$/.exec(header);
  return match ? match[1] : null;
}

// ── deterministic ticket seed ───────────────────────────────────────────────

const SEED_TICKETS = Object.freeze([
  {
    id: 1001,
    subject: 'خطا در ورود به حساب کاربری',
    category: 'account',
    priority: 'high',
    status: 'open',
    requester: { name: 'سارا محمدی', email: 'sara@example.com' },
    body: 'از دیروز هنگام ورود پیام «رمز عبور نامعتبر است» می‌گیرم، در حالی که رمز را تغییر نداده‌ام.',
    replies: 3,
  },
  {
    id: 1002,
    subject: 'پرداخت دوباره در درگاه بانکی',
    category: 'billing',
    priority: 'urgent',
    status: 'open',
    requester: { name: 'علی رضایی', email: 'ali@example.com' },
    body: 'مبلغ سفارش دو بار از حساب من کسر شده است. لطفاً مبلغ دوم را بررسی کنید.',
    replies: 2,
  },
  {
    id: 1003,
    subject: 'درخواست فاکتور رسمی برای سفارش',
    category: 'billing',
    priority: 'normal',
    status: 'pending',
    requester: { name: 'مریم کریمی', email: 'maryam@example.com' },
    body: 'برای سفارش ثبت‌شده فاکتور رسمی با شناسه ملی شرکت نیاز دارم.',
    replies: 2,
  },
  {
    id: 1004,
    subject: 'برنامه کند می‌شود و پاسخ نمی‌دهد',
    category: 'technical',
    priority: 'high',
    status: 'open',
    requester: { name: 'حسین احمدی', email: 'hossein@example.com' },
    body: 'پس از آخرین به‌روزرسانی، جابه‌جایی بین صفحه‌ها چند ثانیه طول می‌کشد و گاهی صفحه پاسخ نمی‌دهد.',
    replies: 1,
  },
  {
    id: 1005,
    subject: 'تغییر شماره موبایل حساب',
    category: 'account',
    priority: 'low',
    status: 'closed',
    requester: { name: 'نگار موسوی', email: 'negar@example.com' },
    body: 'می‌خواهم شماره موبایل متصل به حساب را به شمارهٔ جدید تغییر دهم.',
    replies: 2,
  },
  {
    id: 1006,
    subject: 'خطای ۵۰۰ در آپلود فایل پیوست',
    category: 'technical',
    priority: 'urgent',
    status: 'pending',
    requester: { name: 'رضا قاسمی', email: 'reza@example.com' },
    body: 'هنگام بارگذاری فایل PDF بزرگ‌تر از ۵ مگابایت خطای ۵۰۰ نمایش داده می‌شود.',
    replies: 2,
  },
  {
    id: 1007,
    subject: 'پیگیری طولانی: مشکل همگام‌سازی',
    category: 'technical',
    priority: 'high',
    status: 'open',
    requester: { name: 'زهرا حسینی', email: 'zahra@example.com' },
    body: 'داده‌های بین دو دستگاه من همگام نمی‌شوند و هر بار باید دستی بازخوانی کنم.',
    replies: 60,
  },
  {
    id: 1008,
    subject: 'سؤال دربارهٔ تمدید اشتراک',
    category: 'billing',
    priority: 'normal',
    status: 'closed',
    requester: { name: 'امیر جعفری', email: 'amir@example.com' },
    body: 'اشتراک سالانهٔ من هفتهٔ آینده تمام می‌شود؛ آیا تمدید خودکار انجام می‌شود؟',
    replies: 1,
  },
  {
    id: 1009,
    subject: 'دسترسی به پنل گزارش‌ها داده نمی‌شود',
    category: 'account',
    priority: 'normal',
    status: 'open',
    requester: { name: 'فاطمه نوری', email: 'fatemeh@example.com' },
    body: 'پس از ارتقای نقش، هنوز پنل گزارش‌ها برای من باز نمی‌شود و پیام عدم دسترسی می‌گیرم.',
    replies: 1,
  },
  {
    id: 1010,
    subject: 'نصب افزونهٔ مرورگر ناموفق است',
    category: 'other',
    priority: 'low',
    status: 'pending',
    requester: { name: 'محمد صادقی', email: 'mohammad@example.com' },
    body: 'افزونه هنگام نصب پیام «نسخهٔ پشتیبانی‌نشده» می‌دهد؛ مرورگر من کرومیوم ۱۲۰ است.',
    replies: 1,
  },
  {
    id: 1011,
    subject: 'درخواست حذف حساب کاربری',
    category: 'account',
    priority: 'low',
    status: 'closed',
    requester: { name: 'لیلا شریفی', email: 'leila@example.com' },
    body: 'تمامی اطلاعات حساب را حذف کنید و تأییدیهٔ حذف را برای من ارسال نمایید.',
    replies: 1,
  },
  {
    id: 1012,
    subject: 'کندی بارگذاری داشبورد',
    category: 'technical',
    priority: 'normal',
    status: 'open',
    requester: { name: 'مهدی کاظمی', email: 'mehdi@example.com' },
    body: 'بارگذاری اولیهٔ داشبورد بیش از ده ثانیه طول می‌کشد؛ اینترنت من پرسرعت است.',
    replies: 1,
  },
  {
    id: 1013,
    subject: 'مغایرت مبلغ در صورت‌حساب',
    category: 'billing',
    priority: 'high',
    status: 'pending',
    requester: { name: 'نازنین اکبری', email: 'nazanin@example.com' },
    body: 'مبلغ درج‌شده در صورت‌حساب با مبلغ پرداختی من ۱۵۰ هزار تومان اختلاف دارد.',
    replies: 2,
  },
  {
    id: 1014,
    subject: 'مشکل نمایش تاریخ شمسی',
    category: 'technical',
    priority: 'low',
    status: 'closed',
    requester: { name: 'بهرام مرادی', email: 'bahram@example.com' },
    body: 'در برخی صفحات تاریخ به‌صورت میلادی نمایش داده می‌شود و ارقام فارسی نیست.',
    replies: 1,
  },
]);

const STAFF_REPLIES = Object.freeze([
  'سلام، گزارش شما ثبت شد و در حال بررسی است.',
  'اطلاعات را بررسی کردم؛ لطفاً چند دقیقه صبر کنید.',
  'مشکل بازتولید شد و تیم فنی در حال رفع آن است.',
]);

function buildReplies(seed, createdAt) {
  const replies = [];
  const stepMinutes = seed.id === 1007 ? 20 : 90;
  const count = seed.replies ?? 0;
  for (let n = 0; n < count; n++) {
    const at = new Date(Date.parse(createdAt) + (n + 1) * stepMinutes * 60_000).toISOString();
    const staff = n % 2 === 0;
    replies.push({
      id: seed.id * 1000 + n + 1,
      author: staff
        ? { name: 'کارشناس پشتیبانی', role: 'staff' }
        : { name: seed.requester.name, role: 'customer' },
      body: staff
        ? STAFF_REPLIES[n % STAFF_REPLIES.length]
        : `پیام پیگیری شمارهٔ ${n + 1}: همچنان منتظر پاسخ هستم.`,
      createdAt: at,
    });
  }
  return replies;
}

/** Build fresh mutable copies of the deterministic seed. */
export function seedTickets() {
  const base = Date.parse('2026-12-01T08:00:00.000Z');
  return SEED_TICKETS.map((seed, index) => {
    const createdAt = new Date(base + index * 16 * 3_600_000).toISOString();
    const replies = buildReplies(seed, createdAt);
    let updatedAt = replies.length > 0 ? replies[replies.length - 1].createdAt : createdAt;
    let closedAt = null;
    if (seed.status === 'closed') {
      closedAt = new Date(Date.parse(updatedAt) + 30 * 60_000).toISOString();
      updatedAt = closedAt;
    }
    return {
      id: seed.id,
      subject: seed.subject,
      body: seed.body,
      category: seed.category,
      priority: seed.priority,
      status: seed.status,
      requester: { ...seed.requester },
      assignee: 'کارشناس پشتیبانی',
      createdAt,
      updatedAt,
      closedAt,
      replies,
    };
  });
}

/** Public list shape: no `body` and no reply array, only a count + last activity. */
export function summarizeTicket(ticket) {
  const { body: _body, replies, ...rest } = ticket;
  return {
    ...copyTicketFields(rest),
    replyCount: replies.length,
    lastReplyAt: replies.length > 0 ? replies[replies.length - 1].createdAt : null,
  };
}

function copyTicketFields(ticket) {
  return {
    ...ticket,
    requester: { ...ticket.requester },
  };
}

/** Detached public copy so API callers can never mutate backend state. */
export function publicTicket(ticket) {
  return {
    ...copyTicketFields(ticket),
    replies: ticket.replies.map((reply) => ({
      ...reply,
      author: { ...reply.author },
    })),
  };
}

export function validateTicketInput(input) {
  const body = input && typeof input === 'object' ? input : {};
  const fields = {};
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  if (subject.length < TICKET_SUBJECT_MIN) {
    fields.subject = `عنوان باید حداقل ${TICKET_SUBJECT_MIN} کاراکتر باشد`;
  } else if (subject.length > 120) {
    fields.subject = 'عنوان باید حداکثر ۱۲۰ کاراکتر باشد';
  }
  const text = typeof body.body === 'string' ? body.body.trim() : '';
  if (text.length < TICKET_BODY_MIN) {
    fields.body = `متن تیکت باید حداقل ${TICKET_BODY_MIN} کاراکتر باشد`;
  } else if (text.length > 5000) {
    fields.body = 'متن تیکت باید حداکثر ۵۰۰۰ کاراکتر باشد';
  }
  const priority = body.priority;
  if (!PRIORITIES.includes(priority)) fields.priority = 'اولویت نامعتبر است';
  const category = body.category;
  if (!CATEGORIES.includes(category)) fields.category = 'دسته‌بندی نامعتبر است';
  const requesterName = typeof body.requesterName === 'string' ? body.requesterName.trim() : '';
  if (requesterName.length < 2) fields.requesterName = 'نام درخواست‌کننده الزامی است';
  else if (requesterName.length > 80) fields.requesterName = 'نام درخواست‌کننده بیش از حد طولانی است';
  const requesterEmail =
    typeof body.requesterEmail === 'string' ? body.requesterEmail.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail)) {
    fields.requesterEmail = 'فرمت ایمیل نامعتبر است';
  }
  return {
    fields,
    values: {
      subject,
      body: text,
      priority,
      category,
      requesterName,
      requesterEmail,
    },
  };
}

export function validateReplyInput(input) {
  const body = input && typeof input === 'object' ? input : {};
  const fields = {};
  const text = typeof body.body === 'string' ? body.body.trim() : '';
  if (text.length < REPLY_BODY_MIN) {
    fields.body = 'متن پاسخ الزامی است';
  } else if (text.length > 5000) {
    fields.body = 'متن پاسخ باید حداکثر ۵۰۰۰ کاراکتر باشد';
  }
  return { fields, values: { body: text } };
}

export function computeStats(tickets) {
  const byStatus = { open: 0, pending: 0, closed: 0 };
  const byPriority = { low: 0, normal: 0, high: 0, urgent: 0 };
  const byCategory = { technical: 0, billing: 0, account: 0, other: 0 };
  let replies = 0;
  for (const ticket of tickets) {
    if (ticket.status in byStatus) byStatus[ticket.status] += 1;
    if (ticket.priority in byPriority) byPriority[ticket.priority] += 1;
    if (ticket.category in byCategory) byCategory[ticket.category] += 1;
    replies += ticket.replies.length;
  }
  return {
    total: tickets.length,
    open: byStatus.open,
    pending: byStatus.pending,
    closed: byStatus.closed,
    byStatus,
    byPriority,
    byCategory,
    replies,
  };
}

// ── backend ────────────────────────────────────────────────────────────────

export function createHelpdeskBackend({ latency = 0, now = () => new Date().toISOString() } = {}) {
  let users = seedUsers();
  let tickets = seedTickets();
  let nextTicketId = 1015;
  let nextReplyId = 2_000_000;
  /** @type {Set<{ client: { send(data: string): void }, user: object | null }>} */
  const connections = new Set();

  const authenticate = (request) => userFromToken(users, bearer(request));

  const guard = (request, permission) => {
    const user = authenticate(request);
    if (!user) return { error: respond({ status: 401, json: { error: 'unauthorized' } }) };
    if (permission && !user.roles.some((role) => can(role, permission))) {
      return { error: respond({ status: 403, json: { error: 'forbidden' } }) };
    }
    return { user };
  };

  const findTicket = (params) => tickets.find((t) => String(t.id) === params.id) ?? null;

  const broadcast = (type, ticket, actor) => {
    const message = JSON.stringify({
      topic: 'tickets',
      type,
      ticket: summarizeTicket(ticket),
      actor: actor.id,
      at: now(),
    });
    for (const connection of connections) {
      if (!connection.user) continue;
      try {
        connection.client.send(message);
      } catch {
        /* a closed mock socket is ignored; demo broadcast is best-effort */
      }
    }
  };

  const socketHandler = ws.link(/\/api\/ws$/);
  socketHandler.on('connection', ({ client }) => {
    const connection = { client, user: null };
    client.addEventListener('message', (event) => {
      let message;
      try {
        message = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (message?.type !== 'auth') return;
      const user = userFromToken(users, message.token);
      if (!user) return;
      connection.user = user;
      connections.add(connection);
      client.send(
        JSON.stringify({
          topic: 'tickets',
          type: 'hello',
          user: publicUser(user),
          at: now(),
        }),
      );
    });
  });

  const routes = [
    rest.post('/api/auth/login', async ({ request }) => {
      const body = await request.json().catch(() => ({}));
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
      const user = users.find(
        (u) => u.email.toLowerCase() === email && u.password === body?.password,
      );
      if (!user) return respond({ status: 401, json: { error: 'invalid-credentials' } });
      return respond({ json: { token: tokenFor(user), user: publicUser(user) } });
    }),
    rest.post('/api/auth/logout', () => respond({ json: { ok: true } })),
    rest.get('/api/auth/me', ({ request }) => {
      const user = authenticate(request);
      if (!user) return respond({ status: 401, json: { error: 'unauthorized' } });
      return respond({ json: { user: publicUser(user) } });
    }),

    rest.get('/api/tickets', ({ request }) => {
      const auth = guard(request, 'tickets:read');
      if (auth.error) return auth.error;
      const list = [...tickets]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map(summarizeTicket);
      return respond({ json: list });
    }),
    rest.post('/api/tickets', async ({ request }) => {
      const auth = guard(request, 'tickets:create');
      if (auth.error) return auth.error;
      const body = await request.json().catch(() => ({}));
      const { fields, values } = validateTicketInput(body);
      if (Object.keys(fields).length > 0) {
        return respond({ status: 400, json: { error: 'validation-failed', fields } });
      }
      const timestamp = now();
      const ticket = {
        id: nextTicketId++,
        subject: values.subject,
        body: values.body,
        category: values.category,
        priority: values.priority,
        status: 'open',
        requester: { name: values.requesterName, email: values.requesterEmail },
        assignee: auth.user.name,
        createdAt: timestamp,
        updatedAt: timestamp,
        closedAt: null,
        replies: [],
      };
      tickets.push(ticket);
      broadcast('ticket.created', ticket, auth.user);
      return respond({ status: 201, json: publicTicket(ticket) });
    }),
    rest.get('/api/tickets/:id', ({ request, params }) => {
      const auth = guard(request, 'tickets:read');
      if (auth.error) return auth.error;
      const ticket = findTicket(params);
      if (!ticket) return respond({ status: 404, json: { error: 'not-found' } });
      return respond({ json: publicTicket(ticket) });
    }),
    rest.post('/api/tickets/:id/replies', async ({ request, params }) => {
      const auth = guard(request, 'tickets:reply');
      if (auth.error) return auth.error;
      const ticket = findTicket(params);
      if (!ticket) return respond({ status: 404, json: { error: 'not-found' } });
      if (ticket.status === 'closed') {
        return respond({ status: 409, json: { error: 'ticket-closed' } });
      }
      const body = await request.json().catch(() => ({}));
      const { fields, values } = validateReplyInput(body);
      if (Object.keys(fields).length > 0) {
        return respond({ status: 400, json: { error: 'validation-failed', fields } });
      }
      const timestamp = now();
      const reply = {
        id: nextReplyId++,
        author: { name: auth.user.name, role: 'staff' },
        body: values.body,
        createdAt: timestamp,
      };
      ticket.replies.push(reply);
      ticket.updatedAt = timestamp;
      broadcast('ticket.replied', ticket, auth.user);
      return respond({ status: 201, json: publicTicket(ticket) });
    }),
    rest.post('/api/tickets/:id/close', ({ request, params }) => {
      const auth = guard(request, 'tickets:close');
      if (auth.error) return auth.error;
      const ticket = findTicket(params);
      if (!ticket) return respond({ status: 404, json: { error: 'not-found' } });
      if (ticket.status === 'closed') {
        return respond({ status: 409, json: { error: 'already-closed' } });
      }
      const timestamp = now();
      ticket.status = 'closed';
      ticket.closedAt = timestamp;
      ticket.updatedAt = timestamp;
      broadcast('ticket.closed', ticket, auth.user);
      return respond({ json: publicTicket(ticket) });
    }),
    rest.delete('/api/tickets/:id', ({ request, params }) => {
      const auth = guard(request, 'tickets:delete');
      if (auth.error) return auth.error;
      const ticket = findTicket(params);
      if (!ticket) return respond({ status: 404, json: { error: 'not-found' } });
      tickets = tickets.filter((t) => t.id !== ticket.id);
      broadcast('ticket.deleted', ticket, auth.user);
      return respond({ json: { ok: true, deleted: ticket.id } });
    }),
    rest.get('/api/stats', ({ request }) => {
      const auth = guard(request, 'stats:read');
      if (auth.error) return auth.error;
      return respond({ json: computeStats(tickets) });
    }),
  ];

  const server = createMockServer([...routes, socketHandler], {
    baseURL: globalThis.location?.origin ?? 'http://localhost',
    latency,
    onUnhandledRequest: 'bypass',
    record: true,
  });

  return {
    server,
    reset() {
      users = seedUsers();
      tickets = seedTickets();
      nextTicketId = 1015;
      nextReplyId = 2_000_000;
      connections.clear();
      server.reset();
    },
    seed() {
      return tickets.map(publicTicket);
    },
    stats() {
      return computeStats(tickets);
    },
  };
}
