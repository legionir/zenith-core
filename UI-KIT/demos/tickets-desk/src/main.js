// demos/tickets-desk/src/main.js — helpdesk / support tickets demo.
//
// Ticket CRUD, status & priority filters, agent assignment, reply timeline
// (zen-timeline) and a mock REST backend (`@zenith/mock`) that enforces the
// workflow rules: assignee required for "in_progress", closed tickets are
// read-only, only closed tickets can be deleted.
import {
  registerComponents,
  zenSignal,
  zenEffect,
  zenBatch,
  zenUntrack,
  ToastManager,
  UIManager,
  JalaliDate,
  ZenNumberFormat,
} from '../../shared/zenith-client';
import { api, esc, faNumber } from '../../shared/dom.js';
import { createTicketsBackend } from './mock-api.js';

const backend = createTicketsBackend({ latency: 140 });
backend.server.listen();

registerComponents();

const STATUS_META = {
  open: { label: 'باز', variant: 'info' },
  in_progress: { label: 'در حال بررسی', variant: 'warning' },
  resolved: { label: 'حل‌شده', variant: 'success' },
  closed: { label: 'بسته‌شده', variant: 'default' },
};

const PRIORITY_META = {
  low: { label: 'کم', variant: 'default' },
  medium: { label: 'متوسط', variant: 'info' },
  high: { label: 'زیاد', variant: 'warning' },
  urgent: { label: 'فوری', variant: 'destructive' },
};

function faDateTimeParts(isoDateTime) {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return { date: '', clock: '', full: '' };
  const jalali = JalaliDate.fromGregorian(date).format('jYYYY/jMM/jDD');
  const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return {
    date: ZenNumberFormat.toFarsiDigits(jalali),
    clock: ZenNumberFormat.toFarsiDigits(clock),
    full: ZenNumberFormat.toFarsiDigits(`${jalali} ${clock}`),
  };
}

function faDateTime(isoDateTime) {
  return faDateTimeParts(isoDateTime).full;
}

const oneLine = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

// DOM references.
const statsEl = document.getElementById('stats');
const statusFilters = document.getElementById('status-filters');
const priorityFilter = document.getElementById('priority-filter');
const countEl = document.getElementById('result-count');
const loadErrorEl = document.getElementById('load-error');
const table = document.getElementById('tickets-table');

const newTicketBtn = document.getElementById('new-ticket');
const newTicketDialog = document.getElementById('new-ticket-dialog');
const cancelNewTicketBtn = document.getElementById('cancel-new-ticket');
const submitNewTicketBtn = document.getElementById('submit-new-ticket');
const newTicketFormError = document.getElementById('new-ticket-error');
const nTitle = document.getElementById('n-title');
const nCustomer = document.getElementById('n-customer');
const nPhone = document.getElementById('n-phone');
const nCategory = document.getElementById('n-category');
const nPriority = document.getElementById('n-priority');
const nDesc = document.getElementById('n-desc');
const nDescError = document.getElementById('n-desc-error');
const newTicketFields = [nTitle, nCustomer, nPhone, nCategory, nPriority];

const ticketDialog = document.getElementById('ticket-dialog');
const ticketDetail = document.getElementById('ticket-detail');
const ticketError = document.getElementById('ticket-error');
const tStatus = document.getElementById('t-status');
const tPriority = document.getElementById('t-priority');
const tAssignee = document.getElementById('t-assignee');
const saveTicketBtn = document.getElementById('save-ticket');
const rAuthor = document.getElementById('r-author');
const rBody = document.getElementById('r-body');
const rError = document.getElementById('r-error');
const sendReplyBtn = document.getElementById('send-reply');

// Reactive state.
const state = {
  meta: zenSignal(null),
  tickets: zenSignal([]),
  stats: zenSignal(null),
  status: zenSignal('all'),
  priority: zenSignal(''),
  loading: zenSignal(true),
  loadError: zenSignal(''),
};

const categoryLabelOf = (meta, id) =>
  meta?.categories?.find((c) => c.id === id)?.label ?? id ?? '';

// Table columns.
const columns = [
  {
    key: 'title',
    label: 'تیکت',
    sortable: true,
    render: (_val, row) =>
      `<div class="demo-cell-title" style="white-space: normal; min-width: 180px;">${esc(row.title)}</div>` +
      `<div class="demo-cell-sub demo-mono">${esc(row.code)} · ${faNumber(row.repliesCount)} پاسخ</div>`,
  },
  {
    key: 'customerName',
    label: 'مشتری',
    sortable: true,
    render: (_val, row) => `<span class="text-xs">${esc(row.customerName)}</span>`,
  },
  {
    key: 'priority',
    label: 'اولویت',
    render: (_val, row) => {
      const meta = PRIORITY_META[row.priority] || { label: row.priority, variant: 'default' };
      return `<zen-badge variant="${meta.variant}" size="sm">${esc(meta.label)}</zen-badge>`;
    },
  },
  {
    key: 'status',
    label: 'وضعیت',
    render: (_val, row) => {
      const meta = STATUS_META[row.status] || { label: row.status, variant: 'default' };
      return `<zen-badge variant="${meta.variant}" size="sm">${esc(meta.label)}</zen-badge>`;
    },
  },
  {
    key: 'assigneeName',
    label: 'کارشناس',
    sortable: true,
    render: (_val, row) =>
      row.assigneeName
        ? `<span class="text-xs">${esc(row.assigneeName)}</span>`
        : `<span class="demo-muted text-xs">بدون کارشناس</span>`,
  },
  {
    key: 'updatedAt',
    label: 'آخرین به‌روزرسانی',
    sortable: true,
    render: (_val, row) => `<span class="demo-num text-xs">${esc(faDateTime(row.updatedAt))}</span>`,
  },
  {
    key: 'id',
    label: 'عملیات',
    render: (_val, row) =>
      `<div class="demo-actions">` +
      `<button type="button" class="demo-btn-xs demo-btn-xs--primary" data-action="view" data-id="${row.id}">مشاهده</button>` +
      (row.status === 'closed'
        ? `<button type="button" class="demo-btn-xs demo-btn-xs--danger" data-action="delete" data-id="${row.id}">حذف</button>`
        : '') +
      `</div>`,
  },
];

table.columns = columns;

const toRow = (ticket, meta) => ({
  id: ticket.id,
  code: ticket.code,
  title: ticket.title,
  description: ticket.description,
  customerName: ticket.customerName,
  category: ticket.category,
  categoryLabel: categoryLabelOf(meta, ticket.category),
  priority: ticket.priority,
  status: ticket.status,
  assigneeId: ticket.assigneeId,
  assigneeName: ticket.assigneeName,
  createdAt: ticket.createdAt,
  updatedAt: ticket.updatedAt,
  repliesCount: ticket.repliesCount ?? 0,
});

// Effects.
zenEffect(() => {
  const items = state.tickets();
  const meta = state.meta();
  const loading = state.loading();
  table.data = items.map((t) => toRow(t, meta));
  countEl.textContent = loading ? 'در حال بارگذاری…' : `${faNumber(items.length)} تیکت`;
});

zenEffect(() => {
  const error = state.loadError();
  loadErrorEl.hidden = !error;
  loadErrorEl.textContent = error;
});

zenEffect(() => {
  const stats = state.stats();
  if (!stats) {
    statsEl.innerHTML = '';
    return;
  }
  const cards = [
    { label: 'تیکت‌های باز', value: faNumber(stats.open), trend: 'در انتظار بررسی' },
    { label: 'در حال بررسی', value: faNumber(stats.inProgress), trend: 'کارشناس در حال پیگیری' },
    { label: 'حل‌شده', value: faNumber(stats.resolved), trend: `از مجموع ${faNumber(stats.total)} تیکت` },
    { label: 'بدون کارشناس', value: faNumber(stats.unassigned), trend: `${faNumber(stats.urgentOpen)} مورد فوری فعال` },
  ];
  statsEl.innerHTML = cards
    .map(
      (card) =>
        `<zen-stat-card label="${esc(card.label)}" value="${esc(card.value)}" trend-label="${esc(card.trend)}"></zen-stat-card>`,
    )
    .join('');
});

zenEffect(() => {
  const active = state.status();
  statusFilters.querySelectorAll('[data-ticket-status]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-ticket-status') === active));
  });
});

// Data access.
const requestSeq = { tickets: 0, stats: 0 };

async function loadTickets() {
  const seq = ++requestSeq.tickets;
  state.loading.set(true);
  const params = new URLSearchParams();
  if (state.status() !== 'all') params.set('status', state.status());
  if (state.priority()) params.set('priority', state.priority());
  const query = params.toString();
  try {
    const data = await api(`/api/tickets${query ? `?${query}` : ''}`);
    if (seq !== requestSeq.tickets) return;
    zenBatch(() => {
      state.tickets.set(data.items);
      state.loadError.set('');
      state.loading.set(false);
    });
  } catch (err) {
    if (seq !== requestSeq.tickets) return;
    zenBatch(() => {
      state.loading.set(false);
      state.loadError.set(err.message);
    });
    ToastManager.error(err.message);
  }
}

async function loadStats() {
  const seq = ++requestSeq.stats;
  try {
    const data = await api('/api/stats');
    if (seq !== requestSeq.stats) return;
    state.stats.set(data);
  } catch (err) {
    ToastManager.error(err.message);
  }
}

async function refreshAll() {
  await Promise.all([loadTickets(), loadStats()]);
}

// Toolbar filters.
statusFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ticket-status]');
  if (!btn) return;
  const next = btn.getAttribute('data-ticket-status');
  if (state.status() === next) return;
  state.status.set(next);
  loadTickets();
});

priorityFilter.addEventListener('change', () => {
  state.priority.set(priorityFilter.value);
  loadTickets();
});

// ---------------------------------------------------------------------------
// New ticket dialog
// ---------------------------------------------------------------------------
let submittingTicket = false;

function showNewTicketError(message) {
  newTicketFormError.textContent = message || '';
  newTicketFormError.hidden = !message;
}

function clearNewTicketErrors() {
  for (const field of newTicketFields) field.removeAttribute('error');
  nDescError.hidden = true;
  nDescError.textContent = '';
  nDesc.classList.remove('border-rose-500/80');
  showNewTicketError('');
}

function resetNewTicketForm() {
  nTitle.value = '';
  nCustomer.value = '';
  nPhone.value = '';
  nCategory.value = '';
  nPriority.value = '';
  nDesc.value = '';
  clearNewTicketErrors();
}

function openNewTicketDialog() {
  resetNewTicketForm();
  newTicketDialog.show();
  requestAnimationFrame(() => nTitle.querySelector('input')?.focus());
}

newTicketBtn.addEventListener('click', openNewTicketDialog);
cancelNewTicketBtn.addEventListener('click', () => newTicketDialog.close());

for (const field of newTicketFields) {
  field.addEventListener('input', () => field.removeAttribute('error'));
  field.addEventListener('change', () => field.removeAttribute('error'));
}

nDesc.addEventListener('input', () => {
  nDescError.hidden = true;
  nDescError.textContent = '';
  nDesc.classList.remove('border-rose-500/80');
});

nPhone.addEventListener('change', () => {
  const raw = ZenNumberFormat.toLatinDigits(nPhone.value).trim();
  if (!raw) return;
  const latin = raw.replace(/\D/g, '').slice(0, 11);
  if (latin !== nPhone.value) nPhone.value = latin;
});

async function submitNewTicket() {
  if (submittingTicket) return;
  clearNewTicketErrors();
  const payload = {
    title: nTitle.value.trim(),
    customerName: nCustomer.value.trim(),
    customerPhone: ZenNumberFormat.toLatinDigits(nPhone.value).trim(),
    category: nCategory.value,
    priority: nPriority.value,
    description: nDesc.value.trim(),
  };

  let valid = true;
  const fail = (field, message) => {
    field.setAttribute('error', message);
    valid = false;
  };
  if (payload.title.length < 5) fail(nTitle, 'موضوع تیکت باید حداقل ۵ کاراکتر باشد.');
  if (payload.customerName.length < 3) fail(nCustomer, 'نام مشتری باید حداقل ۳ کاراکتر باشد.');
  if (payload.customerPhone && !/^09\d{9}$/.test(payload.customerPhone)) {
    fail(nPhone, 'شمارهٔ تماس باید ۱۱ رقم و با ۰۹ شروع شود.');
  }
  if (!payload.category) fail(nCategory, 'دسته‌بندی را انتخاب کنید.');
  if (!payload.priority) fail(nPriority, 'اولویت را انتخاب کنید.');
  if (payload.description.length < 10) {
    nDescError.textContent = 'شرح مشکل باید حداقل ۱۰ کاراکتر باشد.';
    nDescError.hidden = false;
    nDesc.classList.add('border-rose-500/80');
    valid = false;
  }
  if (!valid) {
    showNewTicketError('لطفاً خطاهای مشخص‌شده را برطرف کنید.');
    return;
  }

  submittingTicket = true;
  try {
    await api('/api/tickets', { method: 'POST', body: payload });
    newTicketDialog.close();
    ToastManager.success('تیکت جدید ثبت شد.');
    await refreshAll();
  } catch (err) {
    showNewTicketError(err.message);
    if (err.status === 422 && /شمارهٔ تماس/.test(err.message)) {
      nPhone.setAttribute('error', err.message);
    }
    ToastManager.error(err.message);
  } finally {
    submittingTicket = false;
  }
}

submitNewTicketBtn.addEventListener('click', submitNewTicket);
document.getElementById('new-ticket-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submitNewTicket();
});

// ---------------------------------------------------------------------------
// Ticket detail dialog (timeline + controls + reply form)
// ---------------------------------------------------------------------------
let activeTicket = null;
let activeTicketId = null;
let detailSeq = 0;
let savingTicket = false;
let submittingReply = false;

function showTicketError(message) {
  ticketError.textContent = message || '';
  ticketError.hidden = !message;
}

function showReplyError(message) {
  rError.textContent = message || '';
  rError.hidden = !message;
}

function renderTicketDetail(ticket) {
  const meta = zenUntrack(() => state.meta());
  const statusMeta = STATUS_META[ticket.status] || { label: ticket.status, variant: 'default' };
  const priorityMeta = PRIORITY_META[ticket.priority] || { label: ticket.priority, variant: 'default' };

  const createdStamp = faDateTimeParts(ticket.createdAt);
  const events = [
    `<zen-timeline-item title="${esc(`ثبت تیکت توسط ${ticket.customerName}`)}" description="${esc(`ساعت ${createdStamp.clock} — ${oneLine(ticket.description)}`)}" time="${esc(createdStamp.date)}" status="completed"></zen-timeline-item>`,
    ...ticket.replies.map((reply) => {
      const stamp = faDateTimeParts(reply.createdAt);
      return `<zen-timeline-item title="${esc(`${reply.authorName} پاسخ داد`)}" description="${esc(`ساعت ${stamp.clock} — ${oneLine(reply.body)}`)}" time="${esc(stamp.date)}" status="active"></zen-timeline-item>`;
    }),
  ];

  ticketDetail.innerHTML = `
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="text-sm font-bold text-slate-100">${esc(ticket.title)}</div>
        <div class="demo-mono mt-0.5">${esc(ticket.code)}</div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <zen-badge variant="${statusMeta.variant}" size="sm">${esc(statusMeta.label)}</zen-badge>
        <zen-badge variant="${priorityMeta.variant}" size="sm">اولویت: ${esc(priorityMeta.label)}</zen-badge>
      </div>
    </div>
    <div class="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-400">
      <div>مشتری: <span class="text-slate-200">${esc(ticket.customerName)}</span></div>
      <div>دسته: <span class="text-slate-200">${esc(categoryLabelOf(meta, ticket.category))}</span></div>
      <div>کارشناس: <span class="text-slate-200">${esc(ticket.assigneeName || 'بدون کارشناس')}</span></div>
      <div>ثبت: <span class="text-slate-200 demo-num">${esc(faDateTime(ticket.createdAt))}</span></div>
    </div>
    <div class="mt-3 rounded-lg border border-[#27272A] bg-[#18181B] p-3 text-xs text-slate-300 leading-7 whitespace-pre-line">${esc(ticket.description)}</div>
    ${ticket.status === 'closed' ? '<div class="demo-notice mt-3">این تیکت بسته شده است؛ تغییر وضعیت و ارسال پاسخ برای آن مجاز نیست.</div>' : ''}
    <div class="mt-4">
      <h4 class="text-xs font-bold text-slate-200 mb-3">تاریخچهٔ مکاتبات (${faNumber(ticket.replies.length)} پاسخ)</h4>
      <zen-timeline layout="right">${events.join('')}</zen-timeline>
    </div>
  `;
}

function applyTicket(ticket) {
  activeTicket = ticket;
  activeTicketId = ticket.id;
  renderTicketDetail(ticket);

  tStatus.value = ticket.status;
  tPriority.value = ticket.priority;
  tAssignee.value = ticket.assigneeId ? String(ticket.assigneeId) : '';
  for (const field of [tStatus, tPriority, tAssignee]) field.removeAttribute('error');
  showTicketError('');

  const agents = zenUntrack(() => state.meta())?.agents ?? [];
  rAuthor.value = ticket.assigneeId
    ? String(ticket.assigneeId)
    : agents[0]
      ? String(agents[0].id)
      : '';
  rAuthor.removeAttribute('error');
  showReplyError('');
}

async function loadTicketDetail(id) {
  const seq = ++detailSeq;
  try {
    const data = await api(`/api/tickets/${id}`);
    if (seq !== detailSeq) return;
    applyTicket(data.ticket);
  } catch (err) {
    if (seq !== detailSeq) return;
    ticketDetail.innerHTML = `<div class="demo-error">${esc(err.message)}</div>`;
    ToastManager.error(err.message);
  }
}

function openTicket(id) {
  activeTicket = null;
  activeTicketId = id;
  ticketDetail.innerHTML = '<div class="demo-empty">در حال بارگذاری تیکت…</div>';
  showTicketError('');
  showReplyError('');
  rBody.value = '';
  ticketDialog.show();
  loadTicketDetail(id);
}

ticketDialog.addEventListener('zen-dialog-close', () => {
  activeTicket = null;
  activeTicketId = null;
  detailSeq += 1;
});

tStatus.options = [
  { value: 'open', label: 'باز', description: 'در انتظار بررسی' },
  { value: 'in_progress', label: 'در حال بررسی', description: 'نیازمند کارشناس مسئول' },
  { value: 'resolved', label: 'حل‌شده', description: 'پاسخ داده شده' },
  { value: 'closed', label: 'بسته‌شده', description: 'پایان‌یافته و بدون امکان ویرایش' },
];

tPriority.options = [
  { value: 'low', label: 'کم' },
  { value: 'medium', label: 'متوسط' },
  { value: 'high', label: 'زیاد' },
  { value: 'urgent', label: 'فوری' },
];

for (const field of [tStatus, tPriority, tAssignee, rAuthor]) {
  field.addEventListener('change', () => {
    field.removeAttribute('error');
    showTicketError('');
  });
}

rBody.addEventListener('input', () => {
  showReplyError('');
});

async function saveTicket() {
  if (savingTicket || !activeTicket) return;
  showTicketError('');
  for (const field of [tStatus, tPriority, tAssignee]) field.removeAttribute('error');

  const payload = {
    status: tStatus.value || activeTicket.status,
    priority: tPriority.value || activeTicket.priority,
    assigneeId: tAssignee.value ? Number(tAssignee.value) : null,
  };

  savingTicket = true;
  try {
    const data = await api(`/api/tickets/${activeTicket.id}`, { method: 'PATCH', body: payload });
    applyTicket(data.ticket);
    ToastManager.success('تیکت به‌روزرسانی شد.');
    await refreshAll();
  } catch (err) {
    showTicketError(err.message);
    if (err.status === 422 && /کارشناس/.test(err.message)) {
      tAssignee.setAttribute('error', err.message);
    }
    ToastManager.error(err.message);
  } finally {
    savingTicket = false;
  }
}

saveTicketBtn.addEventListener('click', saveTicket);

async function sendReply() {
  if (submittingReply || !activeTicket) return;
  showReplyError('');
  rAuthor.removeAttribute('error');

  const authorId = rAuthor.value ? Number(rAuthor.value) : 0;
  const body = rBody.value.trim();
  let valid = true;
  if (!authorId) {
    rAuthor.setAttribute('error', 'کارشناس پاسخ‌دهنده را انتخاب کنید.');
    valid = false;
  }
  if (body.length < 2) {
    showReplyError('متن پاسخ باید حداقل ۲ کاراکتر باشد.');
    valid = false;
  }
  if (!valid) return;

  submittingReply = true;
  try {
    const data = await api(`/api/tickets/${activeTicket.id}/replies`, {
      method: 'POST',
      body: { authorId, body },
    });
    applyTicket(data.ticket);
    rBody.value = '';
    ToastManager.success('پاسخ ارسال شد.');
    await refreshAll();
  } catch (err) {
    showReplyError(err.message);
    ToastManager.error(err.message);
  } finally {
    submittingReply = false;
  }
}

sendReplyBtn.addEventListener('click', sendReply);

// ---------------------------------------------------------------------------
// Row actions
// ---------------------------------------------------------------------------
table.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = Number(btn.getAttribute('data-id'));
  const ticket = zenUntrack(() => state.tickets()).find((t) => t.id === id);
  if (!ticket) return;

  if (action === 'view') {
    openTicket(id);
    return;
  }

  if (action === 'delete') {
    const ok = await UIManager.confirm({
      title: 'حذف تیکت',
      message: `تیکت «${ticket.title}» (${ticket.code}) برای همیشه حذف شود؟`,
      confirmText: 'حذف تیکت',
      cancelText: 'انصراف',
      type: 'danger',
    });
    if (!ok) return;
    try {
      await api(`/api/tickets/${id}`, { method: 'DELETE' });
      if (activeTicketId === id) ticketDialog.close();
      ToastManager.success('تیکت حذف شد.');
      await refreshAll();
    } catch (err) {
      ToastManager.error(err.message);
    }
  }
});

// ---------------------------------------------------------------------------
// Initial load
// ---------------------------------------------------------------------------
async function init() {
  try {
    const meta = await api('/api/meta');
    state.meta.set(meta);

    nCategory.options = meta.categories.map((c) => ({ value: c.id, label: c.label }));
    nPriority.options = meta.priorities.map((p) => ({ value: p.id, label: p.label }));
    tAssignee.options = meta.agents.map((a) => ({ value: String(a.id), label: a.name }));
    rAuthor.options = meta.agents.map((a) => ({ value: String(a.id), label: a.name }));
    priorityFilter.innerHTML =
      '<option value="">همهٔ اولویت‌ها</option>' +
      meta.priorities.map((p) => `<option value="${esc(p.id)}">${esc(p.label)}</option>`).join('');
  } catch (err) {
    state.loadError.set(err.message);
    ToastManager.error(err.message);
  }
  await refreshAll();
}

init();
