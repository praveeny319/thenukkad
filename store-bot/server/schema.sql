-- StoreBot: remember which of the 8 looks a store uses.
-- Run once in the Supabase SQL editor. Safe to re-run.
-- Until this runs, the Supabase adapter still publishes stores but leaves the
-- look out (and logs a warning).

alter table public.stores
  add column if not exists template text not null default 'classic';

alter table public.stores
  drop constraint if exists stores_template_check;
alter table public.stores
  add constraint stores_template_check
  check (template in ('classic','menu','boutique','catalogue','lookbook','minimal','festive','spotlight'));

-- Sellers changing their look later need UPDATE on their own row. If your RLS
-- already lets owners update their store, nothing more is needed.
