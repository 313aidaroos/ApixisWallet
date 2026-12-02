-- 017_marketplace_order_fee.sql — remember the fee chosen when a marketplace hold opens.
-- 2026-12-02. Additive: widens marketplace_order_terms.kind. No money function changes.
-- fee_bps already exists (0..10000, not null, no default). This file does not add that column.
--
-- Idempotent against production after the hub applied the widened check
-- (kind IN order, tip, world_trade, world_purchase, constraint name
-- marketplace_order_terms_kind_check). A second run sees order and tip already
-- allowed and does not drop the constraint. A database that still has only
-- world_trade / world_purchase is widened once.
--
-- Seller rule is unchanged: only world_trade names a seller. order/tip keep seller_id null.

do $$
declare
  c name;
  def text;
begin
  select con.conname, pg_get_constraintdef(con.oid)
    into c, def
  from pg_constraint con
  where con.conrelid = 'public.marketplace_order_terms'::regclass
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%world_trade%'
    and pg_get_constraintdef(con.oid) ilike '%world_purchase%'
    and pg_get_constraintdef(con.oid) not ilike '%seller_id%';

  if c is null then
    alter table public.marketplace_order_terms
      add constraint marketplace_order_terms_kind_check
      check (kind in ('order', 'tip', 'world_trade', 'world_purchase'));
  elsif def ilike '%order%' and def ilike '%tip%' then
    -- already widened. Leave marketplace_order_terms_kind_check in place.
    null;
  else
    execute format('alter table public.marketplace_order_terms drop constraint %I', c);
    alter table public.marketplace_order_terms
      add constraint marketplace_order_terms_kind_check
      check (kind in ('order', 'tip', 'world_trade', 'world_purchase'));
  end if;
end $$;
