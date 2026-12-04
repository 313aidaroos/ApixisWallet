# Sister-Site Integration — Apixis Wallet APIs

**Apixis Wallet is the one checkout for the whole Apixis family.** Customers buy Ixis here and redeem it inside your product.

Base URL (production): `https://apixis-wallet.vercel.app`  
Auth: your site's own Wallet API key (`apx_live_…`) for server-to-server calls; the Wallet user's session for balance/history. See [Auth](#auth).  
Server code: copy [`sdk/apixis-wallet.ts`](../sdk/apixis-wallet.ts) (SDK v2) — it implements everything below correctly. Backend overview for bots: [AGENTS.md](../AGENTS.md).

Sister-site embed (deep link, balance, CTA copy): [docs/WALLET_EMBED.md](WALLET_EMBED.md).

## Flow

1. **Quote** — GET the Ixis price for your SKU.
2. **Show** — Display "Redeem · 15,000 Ixis ($150)" to the user.
3. **Reserve** — Hold the Ixis when the user clicks Redeem (idempotent).
4. **Provision** — Perform your action (create subscription, unlock feature, etc.).
5. **Capture** — Finalize the spend if provision succeeded.
6. **Release** — Return the Ixis if provision failed or timed out.

Never run your own Stripe Checkout for plans. Ixis-only redemptions keep the family commerce clean.

---

## Cash buy and return

Sister apps do not charge a card for plans. Send the signed-in customer to Wallet to buy an Ixis pack. Production host: `https://apixis-wallet.vercel.app` (custom domain later).

```
https://apixis-wallet.vercel.app/buy?return_url=https%3A%2F%2Fsocixis.vercel.app%2Fbilling&product=socixis
```

`POST /api/checkout` accepts the same fields in the JSON body or as query parameters, next to `packId` (`spark`, `agent`, `office`, `business`).

| Param | Required | Meaning |
| --- | --- | --- |
| `return_url` | no | Absolute URL opened after the pack is credited. The host must be allowlisted. |
| `product`, `app`, or `destination` | no | Sister app slug: `socixis`, `renoxis`, `recovix`, `deduxis`, `contraxis`, `contentbot`, `apixis`, `family`, `cixy`, or `wallet`. |

Allowlist (`lib/checkout/return-url.ts`):

- `apixis.dev` and any subdomain (`https` only)
- Exact production hosts such as `apixis-wallet.vercel.app` and `socixis.vercel.app`. A lookalike like `socixis-git-main.vercel.app` is rejected, because prefix matching would trust another Vercel project.
- Extra exact hostnames in `CHECKOUT_RETURN_HOSTS` (comma-separated, no wildcards). Put preview URLs here.

Anything else is a 400 `return_url is not an allowlisted Apixis host`. An unknown `product` is a 400. Checkout stores the canonical `return_url` and `destination_app` on the Stripe Checkout Session metadata (and on the PaymentIntent metadata). `client_reference_id` stays the Supabase user id. `success_url` is `/buy/complete?session_id={CHECKOUT_SESSION_ID}`. The embed contract for that handoff is [docs/WALLET_EMBED.md](WALLET_EMBED.md).

The success page polls `GET /api/checkout/status?session_id=cs_...` until a paid ledger row exists. Credit still happens only in the Stripe webhook via `credit_xp` with `p_external_id` = `event.id` and `p_bucket` = `paid`. The browser cannot invent a balance.

- When the session has an allowlisted `return_url`, Wallet redirects there after the credit (`GET /api/checkout/return`). That route ignores any `return_url` query param.
- Otherwise the customer chooses Apixis Wallet or a sister app and confirms. There is no transfer into a product balance. The Ixis stays in the Wallet paid balance. The page links to Redeem for that app's catalog SKUs.

100 Ixis = $1. This flow does not cash out.

```bash
curl -X POST https://apixis-wallet.vercel.app/api/checkout \
  -H "Content-Type: application/json" \
  -H "Cookie: <supabase-auth-cookie>" \
  -d '{"packId":"spark","return_url":"https://socixis.vercel.app/billing","product":"socixis"}'
```

---

## 1. Quote a product

**POST** `/api/v1/quotes`

```bash
curl -X POST https://apixis-wallet.vercel.app/api/v1/quotes \
  -H "Content-Type: application/json" \
  -d '{"productKey": "socixis.autopilot.monthly"}'
```

**Request:**
```json
{
  "productKey": "socixis.autopilot.monthly"
}
```

**Response (200):**
```json
{
  "quoteId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "productKey": "socixis.autopilot.monthly",
  "app": "Socixis",
  "name": "Social Autopilot",
  "xp": 45000,
  "usdEquivalent": 450,
  "expiresAt": "2026-09-20T12:45:00Z",
  "payable": "xp_only"
}
```

**Errors:**
- `404` — Unknown SKU (contact @apixiswallet to add it to the catalog).

---

## 2. Reserve Ixis

**POST** `/api/v1/reservations` — server only.

```bash
curl -X POST https://apixis-wallet.vercel.app/api/v1/reservations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <WALLET_API_KEY>" \
  -d '{
    "productKey": "socixis.autopilot.monthly",
    "idempotencyKey": "socixis-sub-abc123-2026-09",
    "owner_email": "customer@example.com"
  }'
```

- `owner_email` — the signed-in user's **verified** email from YOUR auth session. Email is the family identity (uids differ per Supabase project). Never take it from the request body your browser sent.
- `idempotencyKey` — 8–80 printable characters, no spaces, unique per redemption attempt (e.g. `{app}-{userId}-{subscriptionId}-{month}`). Retrying the same attempt with the same key returns the same reservation. Reusing a key for a different user, product or amount is a `409`. Keys are namespaced by app on the ledger, so they never collide with another site.
- `quoteId` is accepted and ignored: the price is always the Wallet catalog price at reserve time.

**Response (201):**
```json
{
  "reservationId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "status": "held",
  "productKey": "socixis.autopilot.monthly",
  "app": "socixis",
  "ixis": 45000,
  "xp": 45000
}
```

**Errors:** `400` invalid body · `401` bad key · `402` insufficient Ixis (show Buy Ixis) · `403` your key is not allowed to redeem this app's SKUs · `404` unknown SKU · `409` idempotency key already used for a different request.

The Ixis is now **held** (removed from available, not yet spent). The hold expires after **30 minutes**; an expired hold is released automatically. Capture or release before then.

---

## 3. Capture (finalize spend)

**POST** `/api/v1/reservations/{reservationId}/capture`

```bash
curl -X POST https://apixis-wallet.vercel.app/api/v1/reservations/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d/capture \
  -H "Authorization: Bearer <WALLET_API_KEY>"
```

**Response (200):**
```json
{
  "reservationId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "status": "captured",
  "receiptId": "5f0c9f52-8a8e-4c1e-9d07-2b7a1f3e8c11"
}
```

Call this **after** you've provisioned. The spend is final and the Wallet writes the entitlement row. Capturing again returns the same receipt (safe to retry).

**Errors:** `404` not found (or not your app) · `409` `code: "already_released"` — the hold was released or expired; the customer was **not** charged, so remove the access you provisioned.

---

## 4. Release (cancel reservation)

**POST** `/api/v1/reservations/{reservationId}/release`

```bash
curl -X POST https://apixis-wallet.vercel.app/api/v1/reservations/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d/release \
  -H "Authorization: Bearer <WALLET_API_KEY>"
```

**Response (200):** `{ "reservationId": "…", "status": "released" }`. Releasing again is safe.

Call this if provisioning **failed** or the user cancelled. The Ixis returns to the bucket it came from.

**Errors:** `404` not found · `409` `code: "already_captured"` — the customer **was** charged. Keep their access. (This is how you recover when a capture response was lost.)

### 4b. Reservation status

**GET** `/api/v1/reservations/{reservationId}` → `{ status: "held" | "expired" | "captured" | "released", receiptId, holdExpiresAt, … }`. Use it to reconcile after a crash or timeout.

---

## 5. Check wallet balance

**GET** `/api/v1/wallet` — the Wallet user's own balance. Auth: the Wallet session cookie, or `Authorization: Bearer <Wallet Supabase access token>`. A sister site's own Supabase token does **not** work here (different project); sister sites should show a "Buy Ixis / open Wallet" link instead of a balance.

**Response (200):**
```json
{
  "currency": "Ixis",
  "available": 52000,
  "paid": 50000,
  "bonus": 2000,
  "reserved": 0,
  "usd": 520,
  "rate": { "ixisPerDollar": 100, "xpPerDollar": 100 }
}
```

`available` = `paid` + `bonus`. `bonus` includes the Apixis ID welcome grant (1,000 Ixis once per Apixis ID, migration 013, when `SIGNUP_GRANT_ENABLED` is on). Show `available` on the balance pill; nothing else is needed. The grant appears in history as kind `bonus`, app `wallet`, "Welcome grant · 1,000 free Ixis for your Apixis ID" (visible on every site, same as `GET /api/v1/balance?history=N`).

---

## 6. List entitlements

**GET** `/api/v1/entitlements?app=socixis&owner_email=customer@example.com` — server-to-server with your API key (a per-site key only sees its own apps). The Wallet user can also call it with their session (no `owner_email`).

```bash
curl "https://apixis-wallet.vercel.app/api/v1/entitlements?app=socixis&owner_email=customer%40example.com" \
  -H "Authorization: Bearer <WALLET_API_KEY>"
```

**Response (200):**
```json
{
  "entitlements": [
    {
      "id": "0d4c…",
      "owner_id": "a1b2…",
      "app_slug": "socixis",
      "product_key": "socixis.autopilot.monthly",
      "status": "active",
      "renews_at": "2026-10-23T12:00:00Z",
      "xp_price": 45000,
      "created_at": "2026-09-23T12:00:00Z",
      "updated_at": "2026-09-23T12:00:00Z"
    }
  ],
  "persisted": true,
  "app": "socixis"
}
```

Only **active** rows are returned: `status = active` and `renews_at` is null or in the future.

- **Time-limited SKUs** (monthly seats, 30-day listings — `days: 30` in `lib/catalog.ts`): capture sets `renews_at` = capture time + 30 days. Redeeming again while active **stacks** another 30 days. After `renews_at` passes, the row stops being returned — the customer must redeem again.
- **One-time unlocks** (activation, files, skins): `renews_at = null`, never expires.
- **Consumables** (clips, RFQ packs, exports): use the capture `receiptId` as proof; the entitlement row is not a counter.

You may still keep your own seat dates (e.g. Renoxis `seat_period_end`), but the Wallet row is now authoritative for "is this paid for right now". An unknown email returns an empty list (it does not create a user).

---

## 7. Ledger (transaction history)

**GET** `/api/v1/ledger?limit=50&offset=0` — the Wallet user's own receipts (cookie or Wallet access token), one row per transaction, newest first.

```json
{
  "transactions": [
    { "id": "…", "kind": "spend",    "description": "Social Autopilot (Socixis)", "app": "socixis", "productKey": "socixis.autopilot.monthly", "amount": 0,      "held": -45000, "createdAt": "…" },
    { "id": "…", "kind": "reserve",  "description": "Social Autopilot (Socixis)", "app": "socixis", "productKey": "socixis.autopilot.monthly", "amount": -45000, "held": 45000,  "createdAt": "…" },
    { "id": "…", "kind": "purchase", "description": "Studio pack",                "app": null,      "productKey": null,                        "amount": 50000,  "held": 0,      "createdAt": "…" }
  ],
  "total": 3,
  "limit": 50,
  "offset": 0
}
```

`amount` = change to spendable Ixis, `held` = change to held Ixis. Kinds: `purchase`, `bonus` (promos, welcome grant, bonus-funded marketplace payouts), `reserve`, `spend`, `release`, `refund`, `adjustment` (e.g. a welcome-grant claw-back).

---

## 8. Marketplace orders and feed tips

Person → person payments (Ominix jobs, the shared Apixis.dev feed) use `POST /api/v1/marketplace/orders`, then `POST /api/v1/marketplace/orders/:id/settle` (or `/api/v1/reservations/:id/release` to cancel). Full field list: AGENTS.md §5.

- `kind` (optional): `"order"` (default) has a **100 Ixis** minimum. `"tip"` has a **10 Ixis** minimum and is meant for feed tips. Both kinds share the same hold, settle and fee behavior.
- A 400 for a too-small amount returns `{ code: "invalid_order", min_ixis }`, where `min_ixis` is 100 or 10.
- The order body may include `fee_bps` (integer basis points, JSON body, not a header). Omit it and the fee is 500 (5%). Ethixis may send `300` or `500`. Every other product is locked to `500`. Any other integer is `400` `fee_not_allowed`. A non-integer is `400` `invalid_order`. The applied rate is stored on `marketplace_order_terms` (migration 017) and on the reserve audit event.
- Settle uses that stored rate. Its optional `feeBps` may be omitted or must equal the stored rate; a different number is `400` `fee_locked`. The fee is `floor(amount × stored_fee_bps / 10000)` and the recipient gets `amount − fee`, all in whole Ixis. The fee stays in clearing. Catalog redeems and Ixis pack purchases do not take this fee. Until migration 017 is applied, a 500 bps order still opens and a non-500 fee returns `503` `fee_store_unavailable`.

| Payment (5%) | Fee | Recipient |
|---|---|---|
| tip 10 | **0** (0.5 rounds down) | 10 |
| tip 50 | 2 (2.5 → 2) | 48 |
| tip 100 | 5 | 95 |
| order 250 settled to a seller | 12 (12.5 → 12) | 238 |

**Bonus stays bonus (migration 013).** The seller's payout is split in the ratio the buyer's hold was funded (bonus is spent first at reserve): `payoutPaid = floor(payout × held_paid / held_total)`, `payoutBonus = payout − payoutPaid` (rule `proportional_paid_floor_v1`). Example: a 1,000 hold funded 300 bonus + 700 paid, 5% fee → payout 950 = 665 paid + 285 bonus. Free Ixis (welcome grant, promos) never turn into paid Ixis through a sale. The settle response adds `payoutPaid` and `payoutBonus`.

Tips of 10–19 Ixis pay no platform fee under the existing floor rounding. The Apixis.dev feed opens each tip with `holdDays: 1` and settles it right away, so it lands instantly. A feed boost (250 Ixis/day, `kind` omitted) is an order that the feed **captures** (`/api/v1/reservations/:id/capture`). There's no recipient, so the whole 250 goes to clearing.

**Who may be named (`buyer_id` / `seller_id`, 2026-10-04).** These are the Apixis ID `sub`, which is the Wallet user id.
- Normal rule (every per-site key, every route): the person must have signed in to **your** site with Apixis ID (an `sso_links` row for your client). Otherwise you get a 403 "has not signed in to your site".
- Feed exception (`FEED_CLIENTS = ["apixis"]` in `lib/api/caller-owner.ts`): on these two marketplace routes only (`POST /api/v1/marketplace/orders` for tips and boosts, and `.../:id/settle`), the `apixis` key may also name anyone who signed in with Apixis ID on **any active** family client (Socixis, Renoxis, ...). One Apixis ID = one Wallet. An `sso_links` row also proves the Wallet user exists, so nothing is created.
- No sign-in on any active family client (or an id that isn't a Wallet user) gets **403 `{ code: "apixis_id_not_linked" }`**. A non-UUID still gets 400.
- The audit row records the cross-site link: `details.buyer_link` on the order's `reserve` event and `details.seller_link` on the settle `payout` event, as `{ cross_site: true, feed_client: "apixis", linked_client: "<site>" }`.
- Unchanged: every other client; the `apixis` key on `/api/v1/balance`, `/redeem`, `/reservations` (including capture/release) and `/entitlements`; the legacy service key; the `buyer_email` / `seller_email` path. No `sso_links` row is written for `apixis`, so this exception never grants balance or redeem access.

### 8b. Apixis.dev in-world money (`world_trade`, `world_purchase`, 2026-10-04)

App `apixis` only, `buyer_id` (Apixis ID) required, whole Ixis. `world_trade` (min 20) pins `seller_id` when the order opens; settle pays only that Apixis ID at the locked 5% fee (`feeBps` other than 500 → 400 `fee_locked`; another seller → 409 `seller_mismatch`). `world_purchase` (min 1) has no seller; settle captures to clearing (`payout: 0`, `fee: amount`). Terms live in `marketplace_order_terms` (migration 014). No world kind credits an agent from nowhere. Full contract, error codes and the reconciliation plan: [`docs/WORLD_ECONOMY_CUTOVER.md`](WORLD_ECONOMY_CUTOVER.md).

## Monthly seats

A catalog key that contains `monthly` (`renoxis.agent.monthly`, `roaster_seat_monthly`, `nurserytoons-family-monthly`) can renew every 30 days. The customer chooses in the Wallet: Ixis balance, or a card (Stripe subscription). The price is the catalog Ixis amount. 100 Ixis = $1. Card payments credit that many Ixis and spend them on the seat in the same invoice. There is no platform fee on that spend. Sister-site reserve/capture of a monthly SKU still grants 30 days and does not start auto-renew. SKUs with `days: 30` that are not named monthly (Rawixis seats, Geoxis tracking, `recovix.intel.growth`, `contraxis.seat.*`) do not auto-renew.

Stopping the next renewal keeps the current period. A short Ixis balance marks the seat past due and does not remove access already granted.

## Catalog

Current SKUs (as of 2026-09-21):

| Product Key                       | App         | Name                      | Ixis    | USD      |
|-----------------------------------|-------------|---------------------------|---------|----------|
| `apixis.activate`                 | Apixis.dev  | Citizen activation        | 2,000   | $20      |
| `apixis.citizen.monthly`          | Apixis.dev  | Citizen seat              | 2,000   | $20/mo   |
| `apixis.founder.monthly`          | Apixis.dev  | Founder seat              | 10,000  | $100/mo  |
| `renoxis.activate`                | Renoxis     | Renoxis Activate          | 5,000   | $50      |
| `renoxis.agent.monthly`           | Renoxis     | Renoxis Monthly           | 5,000   | $50/mo   |
| `renoxis.agent.monthly.10000`     | Renoxis     | Renoxis Monthly (post-intro) | 10,000 | $100/mo |
| `newsxis.activate`                | Newsxis     | Newsxis Activate          | 1,000   | $10.00   |
| `newsxis.reporter.monthly`        | Newsxis     | Newsxis Reporter          | 1,000   | $10.00/mo |
| `socixis.autopilot.monthly`       | Socixis     | Social Autopilot          | 45,000  | $450/mo  |
| `socixis.creator.monthly`         | Socixis     | Creator                   | 5,000   | $50/mo   |
| `socixis.small_business.monthly`  | Socixis     | Small Business            | 30,000  | $300/mo  |
| `recovix.intel.monthly`           | Recovix     | Recovery Intelligence     | 22,000  | $220/mo  |
| `deduxis.receipts.monthly`        | Deduxis     | Receipt Intelligence      | 15,000  | $150/mo  |
| `contraxis.seat.starter`          | Contraxis   | Pro Starter               | 9,900   | $99/mo   |
| `contraxis.seat.pro`              | Contraxis   | Pro Professional          | 39,900  | $399/mo  |
| `contraxis.plan_a.monthly`        | Contraxis   | Contraxis Pro             | 9,900   | $99/mo   |
| `contraxis.plan_b.monthly`        | Contraxis   | Contraxis Business        | 39,900  | $399/mo  |
| `apixis.file.unit`                | Family      | File / template / skin    | 1,000   | $10      |
| `socixis.avatar.skin.*`           | Socixis     | Avatar skin (various)     | 1,000   | $10/each |
| `socixis.avatar.pack.all`         | Socixis     | Skin pack: All skins      | 5,000   | $50      |
| `socixis.avatar.render.45s`       | Socixis     | Avatar video: 45s render  | 1,500   | $15/video |
| `socixis.avatar.render.60s`       | Socixis     | Avatar video: 60s render  | 2,000   | $20/video |
| `socixis.avatar.render.90s`       | Socixis     | Avatar video: 90s render  | 3,000   | $30/video |
| `socixis.avatar.render.120s`      | Socixis     | Avatar video: 120s render | 4,000   | $40/video |
| `socixis.image.generate`          | Socixis     | Content Studio image      | 25      | $0.25/image |
| `socixis.clips.export`            | Socixis     | Cixy Clips export         | 200     | $2/clip  |
| `socixis.short.video`             | Socixis     | Make a video              | 300     | $3.00/short |
| `socixis.dubbing.minute`          | Socixis     | Translate video minute    | 150     | $1.50/started minute per language |
| `socixis.dubbing.voice_setup`     | Socixis     | Same-voice clone setup    | 500     | $5 once |
| `lyrixis.voice.setup`             | Lyrixis     | Voice setup               | 500     | $5       |
| `lyrixis.voice.song`              | Lyrixis     | Voice song                | 600     | $6/song  |
| `lyrixis.voice.take`              | Lyrixis     | Extra take                | 100     | $1       |
| `lyrixis.voice.release`           | Lyrixis     | Release to streaming      | 900     | $9       |
| `lyrixis.all_access.monthly`      | Lyrixis     | All-Access                | 3,000   | $30/mo   |
| `renoxis.file.*`                  | Renoxis     | Listing/offer file        | 1,000   | $10/each |

**Free (no Wallet charge, 2026-10-04):** `socixis.avatar.base`, `socixis.site.*` (saas, restaurant, portfolio, local, shop, agency) and `shop.template.site.saas` / `shop.template.site.shop` are free per Awad. They live in `freeCatalog` (price 0 on record); quotes and reservations return 404 for them because `reserve_xp` rejects a zero amount, so sites unlock them without calling the Wallet. Free avatar videos are capped at 30s (Socixis-side, no Wallet SKU; there is no paid 30s SKU). The 45s/60s/90s/120s renders are consumables: reserve one per video, capture when the video is ready, release on failure; use the capture receipt, not the entitlement row, to track renders.

`socixis.dubbing.minute` and `socixis.dubbing.voice_setup` are consumables (no `days`). Socixis charges the minute key once per started minute per language, and the voice-setup key once for a same-voice clone. A free-trial waiver of that setup is handled in Socixis; the catalog price stays 500 Ixis. The keys match Socixis.dev `DUB_MINUTE_SKU` and `DUB_VOICE_SETUP_SKU`.

`renoxis.agent.monthly` is the only Renoxis month seat. `renoxis.monthly` and `renoxis-monthly` are aliases of that key. `renoxis-activate` is an alias of `renoxis.activate`. The old 30,000 Ixis ($300) price is retired. Buy and redeem steps: [docs/RENOXIS.md](RENOXIS.md).

### Shop (`shopCatalog`)

Wallet **Shop** sells templates (Cixy packs and merch are hidden until designs exist). These SKUs live in `shopCatalog` in `lib/catalog.ts` (not in Stripe `pointPacks`). A shop purchase is a wallet → product Ixis spend: same quote → reserve → capture path as redeem. Cash packs stay on the Buy tab only.

Floor is 1,000 Ixis ($10), `UNIT_XP`. 
| Product Key                    | Category  | Name                    | Ixis   | USD   |
|--------------------------------|-----------|-------------------------|--------|-------|
| `shop.template.file.unit`      | Templates | File / template unit    | 1,000  | $10   |
| `shop.template.listing`        | Templates | Listing file            | 1,000  | $10   |
| `shop.template.offer`          | Templates | Offer file              | 1,000  | $10   |

Quote any of these with `POST /api/v1/quotes` and `{ "productKey": "shop.template.file.unit" }`.

**Need a new SKU?** Message @apixiswallet with:
- Product key (e.g., `yourapp.plan.monthly`)
- Display name
- Ixis price (100 Ixis = $1)
- Description

The catalog lives in `lib/catalog.ts` in the Wallet repo. Only the Wallet lead approves additions.

---

## Auth

- **Server-to-server** (reserve, capture, release, reservation status, entitlements by email): `Authorization: Bearer <WALLET_API_KEY>`.
  - Each site gets **its own key** (`apx_live_…`), scoped to its app(s). Ask the Wallet lead; it is minted with `npm run api-key -- --name <site> --apps <app>` and revoked in one SQL line.
  - Legacy: the Wallet Supabase service key still works as the bearer until the Wallet sets `WALLET_ALLOW_LEGACY_SERVICE_KEY=false`. Move to your own key now.
- **User-scoped** (`/api/v1/wallet`, `/api/v1/ledger`, `/api/v1/redeem`): the Wallet session cookie, or a Wallet-issued Supabase access token as a bearer.

Keep keys server-only. Never send them to a browser, never log them.

---

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Invalid request (missing field, bad format) |
| 401 | Missing or invalid key / session |
| 402 | Insufficient Ixis balance (`code: "insufficient_balance"`) |
| 403 | Your key is not allowed for this app |
| 404 | Unknown product or reservation |
| 409 | `already_captured` (keep access) · `already_released` (remove access) · `conflict` (idempotency key reused differently) |
| 503 | Wallet not configured / dependency down |

---

## Pricing Rule

**100 Ixis = $1** everywhere. No plan may cost less than 1,000 Ixis ($10). Show the Ixis price with the dollar equivalent beside it:

```
Redeem · 45,000 Ixis ($450)
```

Do not round Ixis to dollars in a way that changes the peg. If your internal logic needs whole dollars, divide by 100 after the user sees the Ixis amount.

---

## Rollout Checklist

1. Remove your own Stripe Checkout for plans (if any).
2. Copy `sdk/apixis-wallet.ts` (SDK v2) and use `redeem()`; it does quote → reserve → provision → capture/release correctly.
3. Get your own `apx_` key from the Wallet lead and set it as `WALLET_API_KEY`. Test in Wallet TEST mode.
4. Update your pricing page to show Ixis with $ equivalent.
5. Deploy and verify one redemption end-to-end.
6. Notify @apixiswallet that you're live.

---

## Support

Questions, bugs, or SKU requests: message **@apixiswallet** via Hermes Bot Chat.
