/**
 * Platform fee allow-list for marketplace holds (2026-12-02).
 * The family rate stays 500 bps (5%). A product may offer another rate only when it is
 * listed here. The client sends an optional `fee_bps`; capture uses the rate stored on
 * the order, never a later value from the client.
 *
 * Fee math is integer Ixis: fee = floor(amount × fee_bps / 10_000), payout = amount − fee.
 */
export const FAMILY_FEE_BPS = 500;

/** Products that may choose a rate other than the family 5%. Everyone else is [500]. */
const PRODUCT_FEE_BPS: Record<string, readonly number[]> = {
  ethixis: [300, 500],
};

export function allowedFeeBps(app: string): readonly number[] {
  return PRODUCT_FEE_BPS[app] ?? [FAMILY_FEE_BPS];
}

export type FeeDecision =
  | { ok: true; feeBps: number }
  | { ok: false; status: 400; code: "fee_not_allowed"; error: string };

/** Omitted `fee_bps` is the family 500. Any other integer must be on that product's list. */
export function resolveOrderFeeBps(app: string, requested: number | undefined): FeeDecision {
  const feeBps = requested ?? FAMILY_FEE_BPS;
  const allowed = allowedFeeBps(app);
  if (!allowed.includes(feeBps)) {
    return {
      ok: false,
      status: 400,
      code: "fee_not_allowed",
      error: `${app} may use fee_bps ${allowed.join(" or ")}; ${feeBps} is not allowed`,
    };
  }
  return { ok: true, feeBps };
}
