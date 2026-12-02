# Supabase setup

The site talks to Supabase directly, so database rules live here, not in
app code. Do these steps **before** deploying the matching site changes.

## 1. SQL (Supabase dashboard → SQL Editor → paste file → Run)

Run in this order. Every file is safe to run again.

| File | Adds |
| --- | --- |
| `admin-controls.sql` | Admin enable/disable store, seller ↔ admin chat |
| `admin-delete-restore.sql` | Admin delete/restore of stores and users (soft delete), audit log |

The admin email is written in these files. If it ever changes, update it
here, in `ADMIN_EMAIL` in `src/app.js`, and in the Edge Function secret below.

## 2. Edge Function `admin-purge` ("Delete forever")

Needs the [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
supabase login
supabase link --project-ref <your-project-ref>     # once
supabase secrets set NUKKAD_ADMIN_EMAIL=<admin email>
supabase functions deploy admin-purge
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to the function
automatically. The service-role key never reaches the browser.

What it does: permanently deletes a store or user **that is already
soft-deleted**. For a store: its photos in Storage, products, orders, chats,
then the store row. For a user: all of their stores (as above), their profile
photo, their Supabase Auth login, then their profile. Orders they placed at
other stores are kept for those sellers but unlinked from the account. Each
step can be retried, so if it fails midway, click "Delete forever" again.

Unit tests (no Supabase needed): `deno test --node-modules-dir=none supabase/functions/`
