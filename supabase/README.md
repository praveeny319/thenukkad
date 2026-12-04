# Supabase setup: Admin delete & restore

The admin panel now has **Delete** and **Restore** for stores and users. The code is already live on the website. It only starts working after the SQL below has been run once in Supabase. Until then the site works as before, and the Delete buttons just show an error.

Time needed: about 5 minutes.

---

## What it does

- **Delete a store:** it disappears from the market and for its owner. Nothing is erased. Products and orders are kept.
- **Delete a user:** they can no longer log in, and all their stores are deleted with them.
- **Restore:** deleted stores and users show up in a **"Deleted"** section at the bottom of the Stores / Users tabs, each with a **Restore** button.
  - Restoring a user also brings back the stores that were deleted *with* them.
  - A store you deleted on its own stays deleted until you restore it.
  - A store can't be restored while its owner is deleted. Restore the user first.
- Every delete and restore is recorded in a new `admin_actions` table (who, what, when).

---

## Step 1: Run the SQL

1. Open the Nukkad project at <https://supabase.com/dashboard>.
2. In the left menu, click **SQL Editor**, then **+ New query**.
3. Open the file [`admin-delete-restore.sql`](admin-delete-restore.sql) (in this same `supabase` folder on GitHub; click **Raw** to see plain text).
4. Copy everything **from the top down to the line that says `UNDO`**. Don't copy the UNDO block at the bottom.
5. Paste it into the SQL Editor and click **Run** (or press Ctrl/Cmd + Enter).
6. You should see **"Success. No rows returned."**

It's safe to run more than once. It only adds what's missing and doesn't change existing stores, products, orders or users.

**If you see a red error:**
- `permission denied for table users` or a notice mentioning `auth.users`: this is fine, carry on. It means Supabase didn't allow blocking the login at database level. The website still signs a deleted user out.
- `relation "seller_profiles" does not exist` or anything else: stop and send Rahul a screenshot of the error.

---

## Step 2: Check it worked

In the SQL Editor, open a **new query**, paste this and click **Run**:

```sql
select table_name, column_name
  from information_schema.columns
 where table_schema = 'public'
   and column_name in ('deleted_at', 'deleted_with_user')
 order by table_name;
```

You should get **3 rows**: `seller_profiles · deleted_at`, `stores · deleted_at` and `stores · deleted_with_user`.

Then run this:

```sql
select routine_name
  from information_schema.routines
 where routine_schema = 'public'
   and routine_name like 'admin_%'
 order by routine_name;
```

You should get **4 rows**: `admin_delete_store`, `admin_delete_user`, `admin_restore_store`, `admin_restore_user`.

---

## Step 3: Check that RLS is on

Hiding deleted stores from everyone (including someone with a direct link) needs **Row Level Security** turned on for the main tables. Run:

```sql
select relname as table_name, relrowsecurity as rls_on
  from pg_class
 where relname in ('stores', 'products', 'orders', 'seller_profiles');
```

All four rows should show `rls_on = true`.

If any of them shows `false`, **don't turn it on yourself.** Turning RLS on without the right rules can block the whole site. Tell Rahul instead. In the meantime the market still hides deleted stores, but a direct link to a deleted store would still open.

---

## Step 4: Try it on the website

1. Open <https://thenukkad.store> in a **private / incognito tab**, so you get the latest version of the site, and log in with the admin account.
2. Go to the **Admin** panel.
3. **Stores tab:** pick a test store and click **Delete**, then confirm.
   - The store moves to **"Deleted stores"** at the bottom.
   - Check the market: the store is gone.
   - Click **Restore**: it's back in the list and in the market.
4. **Users tab:** pick a test user and click **Delete**, then confirm.
   - The user moves to **"Deleted users"**, and their stores move to "Deleted stores".
   - That user can no longer log in. They see *"This account has been removed by the admin."*
   - Click **Restore** on the user: the user and their stores come back.

If anything doesn't behave like this, send Rahul a screenshot.

---

## Undo (only if something goes wrong)

This removes the database part again. **Deleted stores and users will become visible again**, because the "deleted" marks are removed too.

1. Open [`admin-delete-restore.sql`](admin-delete-restore.sql) and scroll to the **UNDO** block at the bottom.
2. Copy the lines below `UNDO` and paste them into a new query in the SQL Editor.
3. Remove the `-- ` at the start of each line. In the SQL Editor, select all the text and press **Ctrl + /** (Windows) or **Cmd + /** (Mac) to remove them all at once.
4. Click **Run**.
5. Tell Rahul, so the website code can be reverted too (`git revert 9e601af`).

---

## Good to know

- The admin email is written into the SQL (function `is_nukkad_admin`). If the admin account ever changes, it has to be changed there **and** in the website code. Ask Rahul.
- Nothing is ever erased permanently by these buttons. "Delete forever" is not part of this update.
