-- 017_marketplace_order_fee.sql — remember the fee chosen when a marketplace hold opens.
-- 2026-12-02. Additive: widens marketplace_order_terms.kind. No money function changes.
--
-- Plain orders and tips did not write this table, so settle always used 500 bps.
-- A hold now stores fee_bps here (ethixis may choose 300 or 500; every other product
-- is 500). Settle reads that row. The allow-list stays in lib/marketplace-fees.ts.
-- Seller rule is unchanged: only world_trade names a seller. order/tip keep seller_id null.
--
-- Until this is applied, a 500 bps order still opens (the route skips the store).
-- A non-500 fee cannot be held, because capture would have nothing stored to read.
--
-- Rollback (plain orders then fall back to the locked 500; a stored 300 cannot be inserted):
--   alter table public.marketplace_order_terms drop constraint marketplace_order_terms_kind_check;
--   alter table public.marketplace_order_terms add constraint marketplace_order_terms_kind_check
--     check (kind in ('world_trade', 'world_purchase'));

do $$
declare c name;
begin
  select con.conname into c
  from pg_constraint con
  where con.conrelid = 'public.marketplace_order_terms'::regclass
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%world_trade%'
    and pg_get_constraintdef(con.oid) ilike '%world_purchase%'
    and pg_get_constraintdef(con.oid) not ilike '%seller_id%';
  if c is not null then
    execute format('alter table public.marketplace_order_terms drop constraint %I', c);
  end if;
end $$;

alter table public.marketplace_order_terms
  add constraint marketplace_order_terms_kind_check
  check (kind in ('order', 'tip', 'world_trade', 'world_purchase'));
