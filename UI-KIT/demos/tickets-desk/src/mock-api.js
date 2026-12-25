// demos/tickets-desk/src/mock-api.js
// In-browser mock REST API for the support ticketing demo (@zenith/mock).
//
// Server-side business rules:
//   - an "in_progress" ticket must have an assignee
//   - closed tickets are read-only (no status/priority/assignee change, no reply)
//   - only closed tickets may be deleted
//   - an agent reply on an "open" or "resolved" ticket moves it to
//     "in_progress" and assigns that agent
import { createMockServer, rest, respond } from '@zenith/mock';

export const AGENTS = Object.freeze([
  Object.freeze({ id: 1, name: 'نگار کریمی' }),
  Object.freeze({ id: 2, name: 'رضا نوری' }),
  Object.freeze({ id: 3, name: 'مریم رضایی' }),
]);

export const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'technical', label: 'فنی و اشکال نرم‌افزار' }),
  Object.freeze({ id: 'billing', label: 'مالی و پرداخت' }),
  Object.freeze({ id: 'account', label: 'حساب کاربری' }),
  Object.freeze({ id: 'shipping', label: 'ارسال و تحویل' }),
]);

export const STATUSES = Object.freeze([
  Object.freeze({ id: 'open', label: 'باز', description: 'در انتظار بررسی' }),
  Object.freeze({ id: 'in_progress', label: 'در حال بررسی', description: 'کارشناس در حال پیگیری' }),
  Object.freeze({ id: 'resolved', label: 'حل‌شده', description: 'پاسخ داده شده' }),
  Object.freeze({ id: 'closed', label: 'بسته‌شده', description: 'پایان یافته و بدون امکان ویرایش' }),
]);

export const PRIORITIES = Object.freeze([
  Object.freeze({ id: 'low', label: 'کم' }),
  Object.freeze({ id: 'medium', label: 'متوسط' }),
  Object.freeze({ id: 'high', label: 'زیاد' }),
  Object.freeze({ id: 'urgent', label: 'فوری' }),
]);

const STATUS_IDS = new Set(STATUSES.map((s) => s.id));
const PRIORITY_IDS = new Set(PRIORITIES.map((p) => p.id));
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));
const AGENT_IDS = new Set(AGENTS.map((a) => a.id));

function seedTickets(now) {
  const at = (hoursAgo) => new Date(now.getTime() - hoursAgo * 3600000).toISOString();
  const agentName = (id) => AGENTS.find((a) => a.id === id)?.name ?? null;
  const reply = (id, authorId, body, hoursAgo) => ({
    id,
    authorId,
    authorName: agentName(authorId),
    role: 'agent',
    body,
    createdAt: at(hoursAgo),
  });

  return [
    {
      id: 1001,
      code: 'TK-1001',
      title: 'خطای ۵۰۰ هنگام ثبت سفارش',
      description: 'در مرحلهٔ نهایی ثبت سفارش، صفحه خطای «Internal Server Error» نمایش داده می‌شود و سفارش ثبت نمی‌گردد.',
      customerName: 'سعید محمدی',
      customerPhone: '09121112233',
      category: 'technical',
      priority: 'high',
      status: 'open',
      assigneeId: null,
      createdAt: at(3),
      updatedAt: at(3),
      replies: [],
    },
    {
      id: 1002,
      code: 'TK-1002',
      title: 'مبلغ فاکتور اشتباه محاسبه شده',
      description: 'در فاکتور شمارهٔ ۴۸۲۱، مبلغ مالیات دو بار به جمع کل اضافه شده است.',
      customerName: 'الهام حسینی',
      customerPhone: '09352223344',
      category: 'billing',
      priority: 'urgent',
      status: 'in_progress',
      assigneeId: 1,
      createdAt: at(26),
      updatedAt: at(4),
      replies: [
        reply(1, 1, 'سلام، فاکتور را بررسی کردم؛ خطای محاسبهٔ مالیات تأیید شد و اصلاح آن در صف انتشار است.', 4),
      ],
    },
    {
      id: 1003,
      code: 'TK-1003',
      title: 'عدم دریافت ایمیل بازیابی رمز عبور',
      description: 'پس از زدن دکمهٔ «فراموشی رمز عبور»، ایمیلی دریافت نمی‌کنم و پوشهٔ اسپم را هم بررسی کرده‌ام.',
      customerName: 'امیر عباسی',
      customerPhone: '09903334455',
      category: 'account',
      priority: 'medium',
      status: 'open',
      assigneeId: null,
      createdAt: at(9),
      updatedAt: at(9),
      replies: [],
    },
    {
      id: 1004,
      code: 'TK-1004',
      title: 'سفارش تحویل نشده است',
      description: 'کد رهگیری سفارش ۹۸۷۶۵۴ وضعیت «تحویل به مشتری» را نشان می‌دهد اما بسته‌ای دریافت نکرده‌ام.',
      customerName: 'نازنین شریفی',
      customerPhone: '09114445566',
      category: 'shipping',
      priority: 'high',
      status: 'in_progress',
      assigneeId: 2,
      createdAt: at(31),
      updatedAt: at(7),
      replies: [
        reply(2, 2, 'با شرکت پست تماس گرفتم؛ بسته در شعبهٔ مقصد است و امروز مجدداً ارسال می‌شود.', 7),
      ],
    },
    {
      id: 1005,
      code: 'TK-1005',
      title: 'درخواست صدور فاکتور رسمی',
      description: 'برای خرید سازمانی این ماه نیاز به فاکتور رسمی با شناسهٔ ملی شرکت دارم.',
      customerName: 'کامران فرهادی',
      customerPhone: '09125556677',
      category: 'billing',
      priority: 'low',
      status: 'resolved',
      assigneeId: 3,
      createdAt: at(50),
      updatedAt: at(20),
      replies: [
        reply(3, 3, 'اطلاعات شرکت ثبت شد و فاکتور رسمی از طریق ایمیل برای شما ارسال گردید.', 20),
      ],
    },
    {
      id: 1006,
      code: 'TK-1006',
      title: 'کندی بارگذاری داشبورد',
      description: 'بارگذاری صفحهٔ داشبورد گزارش‌ها بیش از ۲۰ ثانیه طول می‌کشد و گاهی متوقف می‌شود.',
      customerName: 'شیرین قاسمی',
      customerPhone: '09366667788',
      category: 'technical',
      priority: 'medium',
      status: 'resolved',
      assigneeId: 1,
      createdAt: at(44),
      updatedAt: at(28),
      replies: [
        reply(4, 1, 'حجم گزارش‌های ذخیره‌شده کاهش یافت؛ لطفاً دوباره بررسی کنید و نتیجه را اعلام نمایید.', 28),
      ],
    },
    {
      id: 1007,
      code: 'TK-1007',
      title: 'تغییر شمارهٔ موبایل حساب کاربری',
      description: 'شمارهٔ موبایل قبلی را از دست داده‌ام و می‌خواهم شمارهٔ جدید جایگزین شود.',
      customerName: 'محمد صادقی',
      customerPhone: '09177778899',
      category: 'account',
      priority: 'low',
      status: 'closed',
      assigneeId: 2,
      createdAt: at(72),
      updatedAt: at(40),
      replies: [
        reply(5, 2, 'برای تغییر شماره نیاز به تأیید هویت است؛ لطفاً کد ملی را ارسال کنید.', 52),
        reply(6, 2, 'هویت تأیید و شمارهٔ جدید ثبت شد. تیکت بسته می‌شود.', 40),
      ],
    },
    {
      id: 1008,
      code: 'TK-1008',
      title: 'پرداخت دوبار کسر شده',
      description: 'مبلغ سفارش دو بار از حساب من کسر شده اما فقط یک سفارش در سامانه ثبت شده است.',
      customerName: 'آیدا رستمی',
      customerPhone: '09388889900',
      category: 'billing',
      priority: 'urgent',
      status: 'open',
      assigneeId: null,
      createdAt: at(1),
      updatedAt: at(1),
      replies: [],
    },
    {
      id: 1009,
      code: 'TK-1009',
      title: 'مشکل در نصب اپلیکیشن روی اندروید',
      description: 'هنگام نصب، پیام «Program not installed» نمایش داده می‌شود و نسخهٔ قبلی هم حذف شده است.',
      customerName: 'پویا کاظمی',
      customerPhone: '09399990011',
      category: 'technical',
      priority: 'medium',
      status: 'in_progress',
      assigneeId: 3,
      createdAt: at(22),
      updatedAt: at(6),
      replies: [
        reply(7, 3, 'لطفاً حافظهٔ آزاد دستگاه و نسخهٔ اندروید را اعلام کنید تا بستهٔ سازگار ارسال شود.', 6),
      ],
    },
  ];
}

export function validateTicketInput(body, { categoryIds = CATEGORY_IDS, priorityIds = PRIORITY_IDS } = {}) {
  if (!body || typeof body !== 'object') return 'بدنهٔ درخواست نامعتبر است.';
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const customerName = String(body.customerName ?? '').trim();
  const customerPhone = String(body.customerPhone ?? '').trim();
  const category = String(body.category ?? '').trim();
  const priority = String(body.priority ?? '').trim();

  if (title.length < 5) return 'موضوع تیکت باید حداقل ۵ کاراکتر باشد.';
  if (title.length > 120) return 'موضوع تیکت نباید بیشتر از ۱۲۰ کاراکتر باشد.';
  if (description.length < 10) return 'شرح مشکل باید حداقل ۱۰ کاراکتر باشد.';
  if (description.length > 2000) return 'شرح مشکل نباید بیشتر از ۲۰۰۰ کاراکتر باشد.';
  if (customerName.length < 3) return 'نام مشتری باید حداقل ۳ کاراکتر باشد.';
  if (customerPhone && !/^09\d{9}$/.test(customerPhone)) {
    return 'شمارهٔ تماس باید ۱۱ رقم و با ۰۹ شروع شود.';
  }
  if (!categoryIds.has(category)) return 'دسته‌بندی انتخاب‌شده معتبر نیست.';
  if (!priorityIds.has(priority)) return 'اولویت انتخاب‌شده معتبر نیست.';
  return null;
}

export function createTicketsBackend({ latency = 140, now = () => new Date() } = {}) {
  let tickets = seedTickets(now());
  let nextTicketId = 1010;
  let nextReplyId = 100;

  const agentName = (id) => AGENTS.find((a) => a.id === id)?.name ?? null;

  const detailTicket = (ticket) => ({
    ...ticket,
    assigneeName: ticket.assigneeId ? agentName(ticket.assigneeId) : null,
    replies: [...ticket.replies].sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id,
    ),
  });

  const listTicket = (ticket) => ({
    id: ticket.id,
    code: ticket.code,
    title: ticket.title,
    description: ticket.description,
    customerName: ticket.customerName,
    category: ticket.category,
    priority: ticket.priority,
    status: ticket.status,
    assigneeId: ticket.assigneeId,
    assigneeName: ticket.assigneeId ? agentName(ticket.assigneeId) : null,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    repliesCount: ticket.replies.length,
  });

  const computeStats = () => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    inProgress: tickets.filter((t) => t.status === 'in_progress').length,
    resolved: tickets.filter((t) => t.status === 'resolved').length,
    closed: tickets.filter((t) => t.status === 'closed').length,
    unassigned: tickets.filter((t) => !t.assigneeId && (t.status === 'open' || t.status === 'in_progress')).length,
    urgentOpen: tickets.filter((t) => t.priority === 'urgent' && (t.status === 'open' || t.status === 'in_progress')).length,
  });

  const routes = [
    rest.get('/api/meta', () =>
      respond({
        json: {
          agents: AGENTS,
          categories: CATEGORIES,
          statuses: STATUSES,
          priorities: PRIORITIES,
        },
      }),
    ),

    rest.get('/api/tickets', ({ url }) => {
      const status = url.searchParams.get('status') ?? '';
      const priority = url.searchParams.get('priority') ?? '';
      let items = tickets.map(listTicket);
      if (STATUS_IDS.has(status)) items = items.filter((t) => t.status === status);
      if (PRIORITY_IDS.has(priority)) items = items.filter((t) => t.priority === priority);
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id);
      return respond({ json: { items, total: items.length } });
    }),

    rest.post('/api/tickets', async ({ request }) => {
      const body = await request.json().catch(() => null);
      const error = validateTicketInput(body);
      if (error) return respond({ status: 422, json: { error } });
      const id = nextTicketId++;
      const timestamp = now().toISOString();
      const ticket = {
        id,
        code: `TK-${id}`,
        title: String(body.title).trim(),
        description: String(body.description).trim(),
        customerName: String(body.customerName).trim(),
        customerPhone: String(body.customerPhone ?? '').trim(),
        category: String(body.category),
        priority: String(body.priority),
        status: 'open',
        assigneeId: null,
        createdAt: timestamp,
        updatedAt: timestamp,
        replies: [],
      };
      tickets = [...tickets, ticket];
      return respond({ status: 201, json: { ticket: detailTicket(ticket) } });
    }),

    rest.get('/api/tickets/:id', ({ params }) => {
      const id = Number(params.id);
      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) return respond({ status: 404, json: { error: 'تیکت موردنظر پیدا نشد.' } });
      return respond({ json: { ticket: detailTicket(ticket) } });
    }),

    rest.patch('/api/tickets/:id', async ({ params, request }) => {
      const id = Number(params.id);
      const existing = tickets.find((t) => t.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'تیکت موردنظر پیدا نشد.' } });
      if (existing.status === 'closed') {
        return respond({
          status: 409,
          json: { error: 'تیکت بسته‌شده قابل ویرایش نیست.' },
        });
      }
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object') {
        return respond({ status: 422, json: { error: 'بدنهٔ درخواست نامعتبر است.' } });
      }

      const nextStatus = body.status ?? existing.status;
      const nextPriority = body.priority ?? existing.priority;
      if (!STATUS_IDS.has(nextStatus)) {
        return respond({ status: 422, json: { error: 'وضعیت انتخاب‌شده معتبر نیست.' } });
      }
      if (!PRIORITY_IDS.has(nextPriority)) {
        return respond({ status: 422, json: { error: 'اولویت انتخاب‌شده معتبر نیست.' } });
      }

      let nextAssignee = existing.assigneeId;
      if (body.assigneeId !== undefined) {
        if (body.assigneeId === null || body.assigneeId === '' || body.assigneeId === 0) {
          nextAssignee = null;
        } else {
          const parsed = Number(body.assigneeId);
          if (!AGENT_IDS.has(parsed)) {
            return respond({ status: 422, json: { error: 'کارشناس انتخاب‌شده معتبر نیست.' } });
          }
          nextAssignee = parsed;
        }
      }

      if (nextStatus === 'in_progress' && !nextAssignee) {
        return respond({
          status: 422,
          json: { error: 'برای شروع بررسی، کارشناس مسئول را انتخاب کنید.' },
        });
      }

      const updated = {
        ...existing,
        status: nextStatus,
        priority: nextPriority,
        assigneeId: nextAssignee,
        updatedAt: now().toISOString(),
      };
      tickets = tickets.map((t) => (t.id === id ? updated : t));
      return respond({ json: { ticket: detailTicket(updated) } });
    }),

    rest.post('/api/tickets/:id/replies', async ({ params, request }) => {
      const id = Number(params.id);
      const existing = tickets.find((t) => t.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'تیکت موردنظر پیدا نشد.' } });
      if (existing.status === 'closed') {
        return respond({ status: 409, json: { error: 'تیکت بسته‌شده قابل پاسخ‌دهی نیست.' } });
      }
      const body = await request.json().catch(() => null);
      const authorId = Number(body?.authorId ?? 0);
      const replyBody = String(body?.body ?? '').trim();
      if (!AGENT_IDS.has(authorId)) {
        return respond({ status: 422, json: { error: 'کارشناس پاسخ‌دهنده را انتخاب کنید.' } });
      }
      if (replyBody.length < 2) {
        return respond({ status: 422, json: { error: 'متن پاسخ باید حداقل ۲ کاراکتر باشد.' } });
      }
      if (replyBody.length > 2000) {
        return respond({ status: 422, json: { error: 'متن پاسخ نباید بیشتر از ۲۰۰۰ کاراکتر باشد.' } });
      }
      const timestamp = now().toISOString();
      const reply = {
        id: nextReplyId++,
        authorId,
        authorName: agentName(authorId),
        role: 'agent',
        body: replyBody,
        createdAt: timestamp,
      };
      // Replying to an open or resolved ticket starts/restarts work and assigns the author.
      const reopen = existing.status === 'open' || existing.status === 'resolved';
      const updated = {
        ...existing,
        status: reopen ? 'in_progress' : existing.status,
        assigneeId: reopen ? authorId : existing.assigneeId ?? authorId,
        updatedAt: timestamp,
        replies: [...existing.replies, reply],
      };
      tickets = tickets.map((t) => (t.id === id ? updated : t));
      return respond({ status: 201, json: { ticket: detailTicket(updated) } });
    }),

    rest.delete('/api/tickets/:id', ({ params }) => {
      const id = Number(params.id);
      const existing = tickets.find((t) => t.id === id);
      if (!existing) return respond({ status: 404, json: { error: 'تیکت موردنظر پیدا نشد.' } });
      if (existing.status !== 'closed') {
        return respond({
          status: 409,
          json: { error: 'فقط تیکت‌های بسته‌شده قابل حذف هستند. ابتدا تیکت را حل و سپس ببندید.' },
        });
      }
      tickets = tickets.filter((t) => t.id !== id);
      return respond({ json: { ok: true, deleted: id } });
    }),

    rest.get('/api/stats', () => respond({ json: computeStats() })),
  ];

  const server = createMockServer(routes, {
    baseURL: globalThis.location?.origin ?? 'http://localhost',
    latency,
    onUnhandledRequest: 'bypass',
    record: true,
  });

  return {
    server,
    reset() {
      tickets = seedTickets(now());
      nextTicketId = 1010;
      nextReplyId = 100;
      server.reset();
    },
    stats: computeStats,
  };
}
