// Unit tests for the purge logic, against an in-memory fake of supabase-js.
//   deno test supabase/functions/admin-purge/
import { assert, assertEquals, assertRejects } from 'jsr:@std/assert@1';
import { isAvatarFile, isStoreFile } from './paths.ts';
import { HttpError, purgeStore, purgeUser } from './purge.ts';

// ── fake supabase-js (just what purge.ts uses) ──────────────
// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;
function fakeClient(tables: Record<string, Row[]>, files: string[], authUsers: Row[]) {
  const ok = (data: unknown) => ({ data, error: null });
  const from = (table: string) => {
    let op = 'select'; let patch: Row = {};
    const filters: ((r: Row) => boolean)[] = [];
    const rows = () => (tables[table] ||= []).filter(r => filters.every(f => f(r)));
    const exec = () => {
      const hit = rows();
      if (op === 'delete') tables[table] = tables[table].filter(r => !hit.includes(r));
      if (op === 'update') hit.forEach(r => Object.assign(r, patch));
      if (op === 'insert') tables[table].push(patch);
      return ok(hit.map(r => ({ ...r })));
    };
    const b = {
      select: () => b,
      delete: () => { op = 'delete'; return b; },
      update: (p: Row) => { op = 'update'; patch = p; return b; },
      insert: (p: Row) => { op = 'insert'; patch = p; return b; },
      eq: (c: string, v: unknown) => { filters.push(r => r[c] === v); return b; },
      in: (c: string, v: unknown[]) => { filters.push(r => v.includes(String(r[c]))); return b; },
      maybeSingle: () => Promise.resolve(ok(rows()[0] ? { ...rows()[0] } : null)),
      then: (res: (v: unknown) => unknown) => Promise.resolve(exec()).then(res),
    };
    return b;
  };
  const storage = {
    from: () => ({
      list: (folder: string, o: { search?: string } = {}) => {
        const names = files.filter(f => f.startsWith(folder + '/')).map(f => f.slice(folder.length + 1))
          .filter(n => !n.includes('/') && (!o.search || n.startsWith(o.search)));
        return Promise.resolve(ok(names.map(name => ({ name, id: 'x' }))));
      },
      remove: (paths: string[]) => {
        paths.forEach(p => { const i = files.indexOf(p); if (i > -1) files.splice(i, 1); });
        return Promise.resolve(ok(paths));
      },
    }),
  };
  const auth = {
    admin: {
      listUsers: () => Promise.resolve(ok({ users: authUsers })),
      deleteUser: (id: string) => { authUsers.splice(authUsers.findIndex(u => u.id === id), 1); return Promise.resolve(ok({})); },
    },
  };
  return { from, storage, auth };
}

function world() {
  const tables: Record<string, Row[]> = {
    stores: [
      { handle: 'hotheadz', owner_email: 'ravi@x', deleted_at: '2026-12-01' },
      { handle: 'hotheadz_1234', owner_email: 'other@x', deleted_at: null },
      { handle: 'eatfit', owner_email: 'ravi@x', deleted_at: '2026-12-01' },
    ],
    products: [
      { id: 7, store_handle: 'hotheadz' }, { id: 8, store_handle: 'hotheadz_1234' }, { id: 9, store_handle: 'eatfit' },
    ],
    orders: [
      { id: 1, store_handle: 'hotheadz', buyer_id: 'p-meena' },
      { id: 2, store_handle: 'hotheadz_1234', buyer_id: 'p-ravi' },
    ],
    store_messages: [{ store_handle: 'hotheadz' }, { store_handle: 'hotheadz_1234' }],
    seller_profiles: [
      { id: 'p-ravi', email: 'ravi@x', deleted_at: '2026-12-01' },
      { id: 'p-live', email: 'live@x', deleted_at: null },
    ],
  };
  const files = [
    'hotheadz/1700_a.jpg', 'hotheadz/1701.png',
    'hotheadz_1234/1700_b.jpg',
    'logos/hotheadz_logo_1700.jpg', 'logos/hotheadz_1234_logo_1700.jpg',
    'covers/hotheadz_1700_0.jpg', 'covers/hotheadz_1234_1700_0.jpg',
    'products/hotheadz_7_1700.jpg', 'products/hotheadz_1234_8_1700.jpg',
    'eatfit/1.jpg', 'avatars/auth-ravi.jpg', 'avatars/auth-ravi2.jpg',
  ];
  const authUsers = [{ id: 'auth-ravi', email: 'Ravi@x' }, { id: 'auth-ravi2', email: 'r2@x' }];
  return { tables, files, authUsers, sb: fakeClient(tables, files, authUsers) };
}

// ── tests ───────────────────────────────────────────────────
Deno.test('path matching never crosses into a store with a suffixed handle', () => {
  assert(isStoreFile('logos', 'hotheadz_logo_1700.jpg', 'hotheadz', []));
  assert(!isStoreFile('logos', 'hotheadz_1234_logo_1700.jpg', 'hotheadz', []));
  assert(isStoreFile('covers', 'hotheadz_1700_0.jpg', 'hotheadz', []));
  assert(!isStoreFile('covers', 'hotheadz_1234_1700_0.jpg', 'hotheadz', []));
  assert(isStoreFile('products', 'hotheadz_7_1700.jpg', 'hotheadz', [7]));
  assert(!isStoreFile('products', 'hotheadz_1234_8_1700.jpg', 'hotheadz', [7]));
  assert(!isStoreFile('products', 'hotheadz_7_1700.jpg', 'hotheadz', []));
  assert(isAvatarFile('auth-ravi.jpg', 'auth-ravi'));
  assert(!isAvatarFile('auth-ravi2.jpg', 'auth-ravi'));
});

Deno.test('purgeStore removes only that store: rows, orders, chats and photos', async () => {
  const w = world();
  const r = await purgeStore(w.sb, 'hotheadz');
  assertEquals(r.files, 5);
  assertEquals(w.tables.stores.map(s => s.handle), ['hotheadz_1234', 'eatfit']);
  assertEquals(w.tables.products.map(p => p.id), [8, 9]);
  assertEquals(w.tables.orders.map(o => o.id), [2]);
  assertEquals(w.tables.store_messages, [{ store_handle: 'hotheadz_1234' }]);
  assertEquals(w.files.filter(f => f.includes('hotheadz')), [
    'hotheadz_1234/1700_b.jpg', 'logos/hotheadz_1234_logo_1700.jpg',
    'covers/hotheadz_1234_1700_0.jpg', 'products/hotheadz_1234_8_1700.jpg',
  ]);
});

Deno.test('purgeStore refuses a live store, unknown store and bad handle', async () => {
  const w = world();
  const e1 = await assertRejects(() => purgeStore(w.sb, 'hotheadz_1234'), HttpError);
  assertEquals(e1.status, 409);
  const e2 = await assertRejects(() => purgeStore(w.sb, 'nope'), HttpError);
  assertEquals(e2.status, 404);
  const e3 = await assertRejects(() => purgeStore(w.sb, '../logos'), HttpError);
  assertEquals(e3.status, 400);
  assertEquals(w.tables.stores.length, 3);
});

Deno.test('purgeUser removes their stores, avatar, login and profile; unlinks their orders', async () => {
  const w = world();
  const r = await purgeUser(w.sb, 'ravi@x');
  assertEquals(r.stores.map(s => s.handle), ['hotheadz', 'eatfit']);
  assertEquals(r.loginDeleted, true);
  assertEquals(w.tables.stores.map(s => s.handle), ['hotheadz_1234']);
  assertEquals(w.tables.seller_profiles.map(p => p.email), ['live@x']);
  assertEquals(w.authUsers.map(u => u.id), ['auth-ravi2']);
  assertEquals(w.files.includes('avatars/auth-ravi.jpg'), false);
  assertEquals(w.files.includes('avatars/auth-ravi2.jpg'), true);
  // Order Ravi placed at another store is kept, just unlinked
  assertEquals(w.tables.orders, [{ id: 2, store_handle: 'hotheadz_1234', buyer_id: null }]);
});

Deno.test('purgeUser refuses a live user', async () => {
  const w = world();
  const e = await assertRejects(() => purgeUser(w.sb, 'live@x'), HttpError);
  assertEquals(e.status, 409);
});

Deno.test('purgeUser can be re-run after a failure midway', async () => {
  const w = world();
  // Simulate a crash after the login was deleted but before the profile was
  w.authUsers.splice(0, 1);
  const r = await purgeUser(w.sb, 'ravi@x');
  assertEquals(r.loginDeleted, false);
  assertEquals(w.tables.seller_profiles.map(p => p.email), ['live@x']);
});
