// Supabase Edge Function: admin-purge
// Permanently deletes an already soft-deleted store or user, including
// photos in Storage and (for users) the Supabase Auth login account.
//
// Called from the admin panel:
//   sb.functions.invoke('admin-purge', { body: { type: 'store' | 'user', target } })
//
// Deploy:   supabase functions deploy admin-purge
// Secret:   supabase secrets set NUKKAD_ADMIN_EMAIL=<admin email>
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'npm:@supabase/supabase-js@2.49.4';
import { HttpError, purgeStore, purgeUser } from './purge.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const adminEmail = (Deno.env.get('NUKKAD_ADMIN_EMAIL') || '').toLowerCase();
    if (!adminEmail) throw new Error('NUKKAD_ADMIN_EMAIL secret is not set');

    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Who is calling? Must be the admin's own logged-in session.
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: { user }, error: authErr } = await sb.auth.getUser(jwt);
    if (authErr || !user) return json({ error: 'Not logged in' }, 401);
    if ((user.email || '').toLowerCase() !== adminEmail) return json({ error: 'Not authorized' }, 403);

    const { type, target } = await req.json().catch(() => ({}));
    let result;
    if (type === 'store') {
      result = await purgeStore(sb, String(target || ''));
    } else if (type === 'user') {
      if (String(target || '').toLowerCase() === adminEmail) throw new HttpError(400, 'You cannot delete your own admin account');
      result = await purgeUser(sb, String(target || ''));
    } else {
      throw new HttpError(400, 'type must be "store" or "user"');
    }

    const audit = await sb.from('admin_actions').insert({
      action: 'purge', target_type: type, target: String(target), detail: result, admin_email: user.email,
    });
    if (audit.error) console.error('audit log failed:', audit.error.message);

    return json({ ok: true, result });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    return json({ error: (e as Error).message }, status);
  }
});
