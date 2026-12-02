// Permanent delete ("Delete forever") of a store or a user.
//
// Only items that are already soft-deleted can be purged, so a permanent
// delete always takes two deliberate steps in the admin panel.
//
// Storage, the database and Supabase Auth can't share one transaction, so
// every step is idempotent: if anything fails midway, running the purge
// again finishes the job. The order is chosen so the record that lets a
// retry find the target is removed last.
import { BUCKET, isAvatarFile, isSafeHandle, isStoreFile } from './paths.ts';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

// deno-lint-ignore no-explicit-any
type Client = any; // supabase-js client created with the service-role key

// deno-lint-ignore no-explicit-any
function check(res: { data: any; error: { message: string } | null }, what: string): any {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data;
}

async function listAll(sb: Client, folder: string, search?: string): Promise<string[]> {
  const names: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const page = check(await sb.storage.from(BUCKET).list(folder, { limit: 1000, offset, search }), `list ${folder}`) || [];
    // Sub-folders come back with id === null; only files have an id
    for (const f of page) if (f.id) names.push(f.name);
    if (page.length < 1000) return names;
  }
}

async function removeFiles(sb: Client, paths: string[]) {
  for (let i = 0; i < paths.length; i += 100) {
    check(await sb.storage.from(BUCKET).remove(paths.slice(i, i + 100)), 'remove files');
  }
}

export async function storeFiles(sb: Client, handle: string, productIds: (string | number)[]): Promise<string[]> {
  const files = (await listAll(sb, handle)).map(n => `${handle}/${n}`);
  for (const folder of ['logos', 'covers', 'products'] as const) {
    const names = await listAll(sb, folder, handle);
    for (const n of names) if (isStoreFile(folder, n, handle, productIds)) files.push(`${folder}/${n}`);
  }
  return files;
}

export async function purgeStore(sb: Client, handle: string, opts: { requireDeleted?: boolean } = {}) {
  if (!handle || !isSafeHandle(handle)) throw new HttpError(400, 'Invalid store handle');
  const store = check(await sb.from('stores').select('handle, deleted_at').eq('handle', handle).maybeSingle(), 'load store');
  if (!store) throw new HttpError(404, `Store "${handle}" not found`);
  if (opts.requireDeleted !== false && !store.deleted_at) {
    throw new HttpError(409, 'Delete the store first. Only deleted stores can be deleted forever.');
  }

  const products = check(await sb.from('products').select('id').eq('store_handle', handle), 'load products') || [];
  const files = await storeFiles(sb, handle, products.map((p: { id: string | number }) => p.id));

  // 1. Photos  2. child rows  3. the store row itself (last, so a retry can find it)
  await removeFiles(sb, files);
  check(await sb.from('orders').delete().eq('store_handle', handle), 'delete orders');
  check(await sb.from('products').delete().eq('store_handle', handle), 'delete products');
  const msgs = await sb.from('store_messages').delete().eq('store_handle', handle);
  if (msgs.error && !/does not exist|schema cache/i.test(msgs.error.message)) throw new Error('delete chats: ' + msgs.error.message);
  check(await sb.from('stores').delete().eq('handle', handle), 'delete store');

  return { handle, files: files.length, products: products.length };
}

async function findAuthUser(sb: Client, email: string) {
  const want = email.toLowerCase();
  for (let page = 1; ; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error('list auth users: ' + error.message);
    const users = data?.users || [];
    const hit = users.find((u: { email?: string }) => (u.email || '').toLowerCase() === want);
    if (hit) return hit;
    if (users.length < 1000) return null;
  }
}

export async function purgeUser(sb: Client, email: string) {
  if (!email || !email.includes('@')) throw new HttpError(400, 'Invalid email');
  const profile = check(await sb.from('seller_profiles').select('id, email, deleted_at').eq('email', email).maybeSingle(), 'load user');
  if (!profile) throw new HttpError(404, `User "${email}" not found`);
  if (!profile.deleted_at) {
    throw new HttpError(409, 'Delete the user first. Only deleted users can be deleted forever.');
  }

  // 1. Every store they own, photos and all
  const stores = check(await sb.from('stores').select('handle').eq('owner_email', email), 'load stores') || [];
  const purged = [];
  for (const s of stores) purged.push(await purgeStore(sb, s.handle, { requireDeleted: false }));

  // 2. Profile photo + login account
  const authUser = await findAuthUser(sb, email);
  let avatars = 0;
  if (authUser) {
    const names = (await listAll(sb, 'avatars', authUser.id)).filter(n => isAvatarFile(n, authUser.id));
    await removeFiles(sb, names.map(n => `avatars/${n}`));
    avatars = names.length;
  }

  // 3. Orders they placed at other stores stay with those sellers, unlinked
  const buyerIds = [...new Set([profile.id, authUser?.id].filter(Boolean).map(String))];
  check(await sb.from('orders').update({ buyer_id: null }).in('buyer_id', buyerIds), 'unlink orders');

  // 4. Login account, then the profile (last, so a retry can find it)
  if (authUser) {
    const { error } = await sb.auth.admin.deleteUser(authUser.id);
    if (error) throw new Error('delete login account: ' + error.message);
  }
  check(await sb.from('seller_profiles').delete().eq('email', email), 'delete profile');

  return { email, stores: purged, avatars, loginDeleted: !!authUser };
}
