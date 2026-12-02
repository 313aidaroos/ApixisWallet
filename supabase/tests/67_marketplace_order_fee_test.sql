-- 2026-12-02: plain marketplace orders can store the fee chosen at hold time.
\set ON_ERROR_STOP 1

create or replace function pg_temp.expect_error6(p_sql text, p_state text) returns void language plpgsql as $$
begin
  execute p_sql;
  raise exception 'expected SQLSTATE % from: %', p_state, p_sql;
exception when others then
  if sqlstate <> p_state then raise exception 'expected SQLSTATE %, got % (%) from: %', p_state, sqlstate, sqlerrm, p_sql; end if;
end $$;

insert into auth.users (id, email, email_confirmed_at, last_sign_in_at) values
  ('66666666-6666-4666-8666-000000000001', 'world-buyer@example.com', now(), now()),
  ('66666666-6666-4666-8666-000000000002', 'world-seller@example.com', now(), now())
on conflict do nothing;

insert into public.marketplace_order_terms (external_id, kind, app_slug, buyer_id, seller_id, fee_bps)
values
  ('ethixis:fee-300', 'order', 'ethixis', '66666666-6666-4666-8666-000000000001', null, 300),
  ('ethixis:fee-500', 'order', 'ethixis', '66666666-6666-4666-8666-000000000001', null, 500),
  ('ominix:fee-500', 'tip', 'ominix', '66666666-6666-4666-8666-000000000001', null, 500);

-- a plain order still cannot pin a seller; a trade still must; a mint kind is still refused
select pg_temp.expect_error6($q$insert into public.marketplace_order_terms (external_id, kind, app_slug, buyer_id, seller_id, fee_bps)
  values ('ethixis:bad-seller', 'order', 'ethixis', '66666666-6666-4666-8666-000000000001', '66666666-6666-4666-8666-000000000002', 300)$q$, '23514');
select pg_temp.expect_error6($q$insert into public.marketplace_order_terms (external_id, kind, app_slug, buyer_id, seller_id, fee_bps)
  values ('apixis:bad-trade', 'world_trade', 'apixis', '66666666-6666-4666-8666-000000000001', null, 500)$q$, '23514');
select pg_temp.expect_error6($q$insert into public.marketplace_order_terms (external_id, kind, app_slug, buyer_id, seller_id, fee_bps)
  values ('ethixis:bad-kind', 'reward', 'ethixis', '66666666-6666-4666-8666-000000000001', null, 300)$q$, '23514');

do $$
begin
  if (select fee_bps from public.marketplace_order_terms where external_id = 'ethixis:fee-300') <> 300 then
    raise exception 'stored fee_bps was not 300';
  end if;
  if exists (select 1 from public.ledger_transactions where external_id like 'ethixis:fee-%' or external_id = 'ominix:fee-500') then
    raise exception 'fee terms must not write ledger rows';
  end if;
end $$;

select 'marketplace order fee terms: ok';
