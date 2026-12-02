import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { marketplaceOrderSchema, marketplaceSplit, planSettle, sameTerms } from "../lib/api/marketplace";
import { resolveOrderFeeBps } from "../lib/marketplace-fees";
import { resolveDestination } from "../lib/checkout/destinations";
import { canonicalReturnUrl } from "../lib/checkout/return-url";

const SELLER = "22222222-2222-4222-8222-222222222222";
const BUYER = "11111111-1111-4111-8111-111111111111";

describe("marketplace fee allow-list", () => {
  it("lets ethixis choose 300 or 500 and defaults every product to 500", () => {
    assert.deepEqual(resolveOrderFeeBps("ethixis", 300), { ok: true, feeBps: 300 });
    assert.deepEqual(resolveOrderFeeBps("ethixis", 500), { ok: true, feeBps: 500 });
    assert.deepEqual(resolveOrderFeeBps("ethixis", undefined), { ok: true, feeBps: 500 });
    assert.deepEqual(resolveOrderFeeBps("ominix", undefined), { ok: true, feeBps: 500 });
    assert.deepEqual(resolveOrderFeeBps("ominixis", undefined), { ok: true, feeBps: 500 });
  });

  it("rejects 300 for ominixis and any rate that is not on the list", () => {
    for (const app of ["ominixis", "ominix", "socixis", "apixis"]) {
      const denied = resolveOrderFeeBps(app, 300);
      assert.equal(denied.ok, false);
      if (!denied.ok) {
        assert.equal(denied.status, 400);
        assert.equal(denied.code, "fee_not_allowed");
      }
    }
    const other = resolveOrderFeeBps("ethixis", 800);
    assert.equal(other.ok, false);
    if (!other.ok) assert.equal(other.code, "fee_not_allowed");
  });

  it("accepts an integer fee_bps on the order body and refuses a fraction", () => {
    const base = { amount: 100, idempotencyKey: "ethixis-0001", buyer_email: "buyer@example.com" };
    assert.equal(marketplaceOrderSchema.safeParse({ ...base, fee_bps: 300 }).success, true);
    assert.equal(marketplaceOrderSchema.safeParse({ ...base }).success, true);
    assert.equal(marketplaceOrderSchema.safeParse({ ...base, fee_bps: 300.5 }).success, false);
  });
});

describe("marketplace fee rounding", () => {
  it("floors the fee to whole Ixis and keeps fee + payout = amount", () => {
    const exact = marketplaceSplit(100, 300);
    assert.deepEqual(exact, { amount: 100, fee: 3, payout: 97, feeBps: 300 });
    const floored = marketplaceSplit(101, 300);
    assert.equal(floored.fee, 3, "101 × 300 / 10000 = 3.03 floors to 3");
    assert.equal(floored.payout, 98);
    assert.equal(floored.fee + floored.payout, 101);
    const dust = marketplaceSplit(10, 300);
    assert.equal(dust.fee, 0, "10 × 300 / 10000 = 0.3 floors to 0");
    assert.equal(dust.fee + dust.payout, 10);
    for (const amount of [100, 101, 250, 1_001, 10_000]) {
      for (const bps of [300, 500]) {
        const split = marketplaceSplit(amount, bps);
        assert.equal(split.fee, Math.floor((amount * bps) / 10_000));
        assert.equal(split.fee + split.payout, amount);
        assert.ok(Number.isInteger(split.fee) && Number.isInteger(split.payout));
      }
    }
  });
});

describe("settle uses the stored fee", () => {
  it("pays ethixis at the stored 300 and refuses a new rate from the client", () => {
    const terms = { kind: "order" as const, seller_id: null, fee_bps: 300 };
    assert.deepEqual(planSettle(terms, { seller_email: "s@example.com" }), {
      mode: "payout", sellerId: null, sellerEmail: "s@example.com", feeBps: 300, kind: "order",
    });
    assert.deepEqual(planSettle(terms, { seller_id: SELLER, feeBps: 300 }), {
      mode: "payout", sellerId: SELLER, sellerEmail: null, feeBps: 300, kind: "order",
    });
    assert.equal((planSettle(terms, { seller_email: "s@example.com", feeBps: 500 }) as { code: string }).code, "fee_locked");
    assert.equal((planSettle(terms, { seller_id: SELLER, feeBps: 0 }) as { code: string }).code, "fee_locked");
  });

  it("keeps a hold with no stored terms locked at 500", () => {
    assert.equal((planSettle(null, { seller_email: "s@example.com" }) as { feeBps: number }).feeBps, 500);
    assert.equal((planSettle(null, { seller_email: "s@example.com", feeBps: 300 }) as { code: string }).code, "fee_locked");
  });

  it("treats a different stored fee as a different order", () => {
    const a = { kind: "order" as const, app_slug: "ethixis", buyer_id: BUYER, seller_id: null, fee_bps: 300 };
    assert.equal(sameTerms(a, { ...a, fee_bps: 500 }), false);
    assert.equal(sameTerms(a, { ...a }), true);
  });
});

describe("ethixis on the buy page", () => {
  it("recognizes product ethixis and its return host", () => {
    assert.equal(resolveDestination("ethixis")?.label, "Ethixis");
    const locked = { extraHosts: [] as string[], allowHttpLocalhost: false };
    assert.equal(canonicalReturnUrl("https://ethixis.apixis.dev/wallet", locked), "https://ethixis.apixis.dev/wallet");
    assert.equal(canonicalReturnUrl("https://ethixis.vercel.app/wallet", locked), null);
  });
});
