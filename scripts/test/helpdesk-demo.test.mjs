// Helpdesk demo mock API (\`@zenith/mock\`): pure RBAC/validation/stats policy
// plus every route IN-PROCESS via server.handle() (no browser, no fetch
// patching), and the WS topic broadcast via a fake socket target. The browser
// flows (login → create → reply → close, agent gating, 403s) live in
// e2e/helpdesk.spec.ts and need dist builds + the e2e server.
import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  PRIORITIES,
  REPLY_BODY_MIN,
  ROLE_PERMISSIONS,
  STATUSES,
  TICKET_BODY_MIN,
  TICKET_SUBJECT_MIN,
  can,
  computeStats,
  createHelpdeskBackend,
  permissionsForRole,
  publicTicket,
  publicUser,
  seedTickets,
  seedUsers,
  summarizeTicket,
  tokenFor,
  userFromToken,
  validateReplyInput,
  validateTicketInput,
} from '../../demos/helpdesk/src/mock-api.js';

function backend() {
  return createHelpdeskBackend();
}

async function call(api, method, path, { token = null, body = undefined } = {}) {
  const init = { method, headers: {} };
  if (token) init.headers.authorization = `Bearer ${token}`;
  if (body !== undefined) {
    init.headers['content-type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await api.server.handle(new Request(`http://localhost${path}`, init));
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function loginAs(api, email, password) {
  return call(api, 'POST', '/api/auth/login', { body: { email, password } });
}

const MANAGER = ['manager@example.com', 'manager123'];
const AGENT = ['agent@example.com', 'agent123'];

const VALID_TICKET = {
  subject: 'مشکل در گزارش‌گیری',
  body: 'گزارش ماهانه بارگذاری نمی‌شود و خطا می‌دهد.',
  priority: 'high',
  category: 'technical',
  requesterName: 'سارا محمدی',
  requesterEmail: 'sara@example.com',
};

describe('helpdesk — policy (pure)', () => {
  it('fixes the role → permission matrix (close/delete are manager-only)', () => {
    expect(permissionsForRole('manager')).toEqual([
      'tickets:read',
      'tickets:create',
      'tickets:reply',
      'tickets:close',
      'tickets:delete',
      'stats:read',
    ]);
    expect(permissionsForRole('agent')).toEqual([
      'tickets:read',
      'tickets:create',
      'tickets:reply',
      'stats:read',
    ]);
    expect(permissionsForRole('ghost')).toEqual([]);
    expect(can('manager', 'tickets:close')).toBe(true);
    expect(can('manager', 'tickets:delete')).toBe(true);
    expect(can('agent', 'tickets:close')).toBe(false);
    expect(can('agent', 'tickets:delete')).toBe(false);
    expect(can('agent', 'tickets:reply')).toBe(true);
    expect(ROLE_PERMISSIONS.agent).not.toContain('tickets:delete');
  });

  it('issues deterministic tokens and never leaks passwords', () => {
    const users = seedUsers();
    expect(tokenFor(users[0])).toBe('token-manager');
    expect(tokenFor(users[1])).toBe('token-agent');
    expect(userFromToken(users, 'token-agent')?.email).toBe('agent@example.com');
    expect(userFromToken(users, 'nope')).toBeNull();
    expect(userFromToken(users, null)).toBeNull();
    const manager = publicUser(users[0]);
    expect(manager).not.toHaveProperty('password');
    expect(manager).toMatchObject({ id: 1, roles: ['manager'] });
    expect(manager.permissions).toEqual([...ROLE_PERMISSIONS.manager]);
  });

  it('seeds 14 deterministic tickets with stable counts', () => {
    const tickets = seedTickets();
    expect(tickets).toHaveLength(14);
    expect(tickets.map((t) => t.id)).toEqual([
      1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014,
    ]);
    expect(tickets.find((t) => t.id === 1007).replies).toHaveLength(60);
    const stats = computeStats(tickets);
    expect(stats).toMatchObject({
      total: 14,
      open: 6,
      pending: 4,
      closed: 4,
      replies: 80,
      byPriority: { low: 4, normal: 4, high: 4, urgent: 2 },
      byCategory: { technical: 5, billing: 4, account: 4, other: 1 },
    });
    expect([...STATUSES, ...PRIORITIES, ...CATEGORIES].every((v) => typeof v === 'string')).toBe(
      true,
    );
  });

  it('summaries omit body/replies and public copies are detached', () => {
    const [ticket] = seedTickets();
    const summary = summarizeTicket(ticket);
    expect(summary).not.toHaveProperty('body');
    expect(summary).not.toHaveProperty('replies');
    expect(summary).toMatchObject({ id: 1001, replyCount: 3 });
    expect(summary.lastReplyAt).toBe(ticket.replies[2].createdAt);
    const pub = publicTicket(ticket);
    pub.requester.name = 'mutated';
    pub.replies[0].body = 'mutated';
    expect(ticket.requester.name).not.toBe('mutated');
    expect(ticket.replies[0].body).not.toBe('mutated');
  });

  it('validates ticket and reply input', () => {
    const ok = validateTicketInput(VALID_TICKET);
    expect(ok.fields).toEqual({});
    expect(ok.values.subject).toBe(VALID_TICKET.subject);
    const bad = validateTicketInput({
      subject: 'کم',
      body: 'کوتاه',
      priority: 'nope',
      category: 'nope',
      requesterName: 'ا',
      requesterEmail: 'not-an-email',
    });
    expect(Object.keys(bad.fields).sort()).toEqual([
      'body',
      'category',
      'priority',
      'requesterEmail',
      'requesterName',
      'subject',
    ]);
    expect(TICKET_SUBJECT_MIN).toBe(5);
    expect(TICKET_BODY_MIN).toBe(10);
    expect(validateTicketInput({ ...VALID_TICKET, subject: '   ' }).fields.subject).toBeTruthy();
    expect(validateReplyInput({ body: '  ' }).fields.body).toBeTruthy();
    expect(validateReplyInput({ body: 'x' }).fields).toEqual({});
    expect(REPLY_BODY_MIN).toBe(1);
  });
});

describe('helpdesk — auth routes', () => {
  it('logs in with seed credentials and rejects bad ones', async () => {
    const api = backend();
    const ok = await loginAs(api, ...MANAGER);
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBe('token-manager');
    expect(ok.body.user).toMatchObject({ id: 1, roles: ['manager'] });
    expect(ok.body.user.permissions).toContain('tickets:delete');
    expect(ok.body.user).not.toHaveProperty('password');
    const agent = await loginAs(api, 'AGENT@example.com', 'agent123');
    expect(agent.status).toBe(200);
    expect(agent.body.token).toBe('token-agent');
    expect(agent.body.user.permissions).not.toContain('tickets:close');
    expect((await loginAs(api, MANAGER[0], 'wrong')).status).toBe(401);
    expect((await loginAs(api, 'ghost@example.com', 'x')).status).toBe(401);
  });

  it('guards me/logout by token', async () => {
    const api = backend();
    expect((await call(api, 'GET', '/api/auth/me')).status).toBe(401);
    const { body } = await loginAs(api, ...AGENT);
    const me = await call(api, 'GET', '/api/auth/me', { token: body.token });
    expect(me.status).toBe(200);
    expect(me.body.user).toMatchObject({ email: 'agent@example.com' });
    expect(me.body.user).not.toHaveProperty('password');
    expect((await call(api, 'POST', '/api/auth/logout', { token: body.token })).status).toBe(200);
  });
});

describe('helpdesk — ticket routes enforce RBAC server-side', () => {
  it('requires auth for list/detail/stats', async () => {
    const api = backend();
    expect((await call(api, 'GET', '/api/tickets')).status).toBe(401);
    expect((await call(api, 'GET', '/api/tickets/1001')).status).toBe(401);
    expect((await call(api, 'GET', '/api/stats')).status).toBe(401);
  });

  it('lists summaries newest-updated first and returns full detail', async () => {
    const api = backend();
    const token = (await loginAs(api, ...AGENT)).body.token;
    const list = await call(api, 'GET', '/api/tickets', { token });
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(14);
    for (const item of list.body) {
      expect(item).not.toHaveProperty('body');
      expect(item).not.toHaveProperty('replies');
      expect(typeof item.replyCount).toBe('number');
    }
    const updated = list.body.map((t) => t.updatedAt);
    expect(updated).toEqual([...updated].sort().reverse());
    const detail = await call(api, 'GET', '/api/tickets/1007', { token });
    expect(detail.status).toBe(200);
    expect(detail.body.replies).toHaveLength(60);
    expect(await call(api, 'GET', '/api/tickets/9999', { token })).toMatchObject({
      status: 404,
      body: { error: 'not-found' },
    });
  });

  it('creates a ticket (201) and validates input (400 with fields)', async () => {
    const api = backend();
    const token = (await loginAs(api, ...MANAGER)).body.token;
    expect((await call(api, 'POST', '/api/tickets', { body: VALID_TICKET })).status).toBe(401);
    const invalid = await call(api, 'POST', '/api/tickets', {
      token,
      body: { ...VALID_TICKET, subject: 'کم', requesterEmail: 'bad' },
    });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toBe('validation-failed');
    expect(Object.keys(invalid.body.fields).sort()).toEqual(['requesterEmail', 'subject']);
    const created = await call(api, 'POST', '/api/tickets', { token, body: VALID_TICKET });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1015,
      status: 'open',
      priority: 'high',
      category: 'technical',
      closedAt: null,
      replies: [],
      assignee: 'مدیر پشتیبانی',
    });
    expect(created.body.requester).toEqual({ name: 'سارا محمدی', email: 'sara@example.com' });
    const list = await call(api, 'GET', '/api/tickets', { token });
    expect(list.body).toHaveLength(15);
    expect(list.body[0].id).toBe(1015);
  });

  it('replies only to open tickets and rejects closed ones with 409', async () => {
    const api = backend();
    const token = (await loginAs(api, ...AGENT)).body.token;
    expect((await call(api, 'POST', '/api/tickets/1001/replies', { token, body: {} })).status).toBe(
      400,
    );
    const replied = await call(api, 'POST', '/api/tickets/1001/replies', {
      token,
      body: { body: 'پاسخ آزمایشی' },
    });
    expect(replied.status).toBe(201);
    const last = replied.body.replies.at(-1);
    expect(last).toMatchObject({
      body: 'پاسخ آزمایشی',
      author: { name: 'کارشناس پشتیبانی', role: 'staff' },
    });
    expect(replied.body.replies).toHaveLength(4);
    expect(
      await call(api, 'POST', '/api/tickets/1005/replies', {
        token,
        body: { body: 'روی تیکت بسته' },
      }),
    ).toMatchObject({ status: 409, body: { error: 'ticket-closed' } });
    expect(
      (await call(api, 'POST', '/api/tickets/9999/replies', { token, body: { body: 'x' } })).status,
    ).toBe(404);
  });

  it('closes by manager only, 409 on a second close', async () => {
    const api = backend();
    const manager = (await loginAs(api, ...MANAGER)).body.token;
    const agent = (await loginAs(api, ...AGENT)).body.token;
    expect((await call(api, 'POST', '/api/tickets/1001/close')).status).toBe(401);
    expect(await call(api, 'POST', '/api/tickets/1001/close', { token: agent })).toMatchObject({
      status: 403,
      body: { error: 'forbidden' },
    });
    const closed = await call(api, 'POST', '/api/tickets/1001/close', { token: manager });
    expect(closed.status).toBe(200);
    expect(closed.body.status).toBe('closed');
    expect(typeof closed.body.closedAt).toBe('string');
    expect(await call(api, 'POST', '/api/tickets/1001/close', { token: manager })).toMatchObject({
      status: 409,
      body: { error: 'already-closed' },
    });
    expect(await call(api, 'POST', '/api/tickets/9999/close', { token: manager })).toMatchObject({
      status: 404,
      body: { error: 'not-found' },
    });
  });

  it('deletes by manager only', async () => {
    const api = backend();
    const manager = (await loginAs(api, ...MANAGER)).body.token;
    const agent = (await loginAs(api, ...AGENT)).body.token;
    expect((await call(api, 'DELETE', '/api/tickets/1001')).status).toBe(401);
    expect(await call(api, 'DELETE', '/api/tickets/1001', { token: agent })).toMatchObject({
      status: 403,
      body: { error: 'forbidden' },
    });
    expect(await call(api, 'DELETE', '/api/tickets/1001', { token: manager })).toMatchObject({
      status: 200,
      body: { ok: true, deleted: 1001 },
    });
    expect((await call(api, 'GET', '/api/tickets/1001', { token: manager })).status).toBe(404);
    expect(await call(api, 'DELETE', '/api/tickets/1001', { token: manager })).toMatchObject({
      status: 404,
      body: { error: 'not-found' },
    });
  });

  it('serves stats and reflects mutations', async () => {
    const api = backend();
    const manager = (await loginAs(api, ...MANAGER)).body.token;
    const before = await call(api, 'GET', '/api/stats', { token: manager });
    expect(before.status).toBe(200);
    expect(before.body).toMatchObject({
      total: 14,
      open: 6,
      pending: 4,
      closed: 4,
      replies: 80,
      byPriority: { low: 4, normal: 4, high: 4, urgent: 2 },
      byCategory: { technical: 5, billing: 4, account: 4, other: 1 },
    });
    await call(api, 'POST', '/api/tickets/1001/close', { token: manager });
    await call(api, 'POST', '/api/tickets/1002/replies', {
      token: manager,
      body: { body: 'بررسی شد' },
    });
    await call(api, 'DELETE', '/api/tickets/1003', { token: manager });
    const after = await call(api, 'GET', '/api/stats', { token: manager });
    // Ticket 1003 (pending, 2 replies) was deleted; 80 - 2 + 1 = 79.
    expect(after.body).toMatchObject({ total: 13, open: 5, pending: 3, closed: 5, replies: 79 });
  });

  it('resets to the deterministic seed', async () => {
    const api = backend();
    const manager = (await loginAs(api, ...MANAGER)).body.token;
    await call(api, 'DELETE', '/api/tickets/1001', { token: manager });
    await call(api, 'POST', '/api/tickets', { token: manager, body: VALID_TICKET });
    api.reset();
    const list = await call(api, 'GET', '/api/tickets', { token: manager });
    expect(list.body).toHaveLength(14);
    expect(list.body.some((t) => t.id === 1001)).toBe(true);
    expect(list.body.some((t) => t.id === 1015)).toBe(false);
    expect(api.stats()).toMatchObject({ total: 14, replies: 80 });
  });
});

describe('helpdesk — WS topic broadcast', () => {
  it('authenticates sockets and broadcasts ticket mutations with summaries', async () => {
    const api = backend();
    const target = { location: { href: 'http://localhost/' } };
    const release = api.server.installSockets(target);
    const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const managerToken = (await loginAs(api, ...MANAGER)).body.token;
      const socket = new target.WebSocket('ws://localhost/api/ws');
      const received = [];
      socket.addEventListener('message', (event) => {
        received.push(JSON.parse(String(event.data)));
      });
      await flush();
      expect(socket.readyState).toBe(1);
      socket.send(JSON.stringify({ type: 'auth', token: managerToken }));
      await flush();
      expect(received[0]).toMatchObject({ topic: 'tickets', type: 'hello' });
      expect(received[0].user).toMatchObject({ email: 'manager@example.com' });
      expect(received[0].user).not.toHaveProperty('password');

      const created = await call(api, 'POST', '/api/tickets', {
        token: managerToken,
        body: VALID_TICKET,
      });
      expect(created.status).toBe(201);
      await flush();
      expect(received.at(-1)).toMatchObject({
        topic: 'tickets',
        type: 'ticket.created',
        actor: 1,
        ticket: { id: 1015, subject: VALID_TICKET.subject, replyCount: 0 },
      });
      expect(received.at(-1).ticket).not.toHaveProperty('body');
      expect(received.at(-1).ticket).not.toHaveProperty('replies');

      await call(api, 'POST', '/api/tickets/1015/close', { token: managerToken });
      await flush();
      expect(received.at(-1)).toMatchObject({
        type: 'ticket.closed',
        ticket: { id: 1015, status: 'closed' },
      });

      await call(api, 'DELETE', '/api/tickets/1015', { token: managerToken });
      await flush();
      expect(received.at(-1)).toMatchObject({ type: 'ticket.deleted', ticket: { id: 1015 } });

      // Unauthenticated sockets never receive broadcasts.
      const anon = new target.WebSocket('ws://localhost/api/ws');
      const anonMessages = [];
      anon.addEventListener('message', (event) => anonMessages.push(event.data));
      await flush();
      await call(api, 'POST', '/api/tickets/1002/replies', {
        token: managerToken,
        body: { body: 'بررسی شد' },
      });
      await flush();
      expect(anonMessages).toEqual([]);
      expect(received.at(-1)).toMatchObject({
        type: 'ticket.replied',
        ticket: { id: 1002, replyCount: 3 },
      });
    } finally {
      release();
    }
  });
});
