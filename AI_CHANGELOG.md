# AI Change Log

## Rules for AI models, bots, and agents

If you are an AI (Claude, ChatGPT, Grok, Gemini, Copilot, Cursor, JunoAI, or any other model, bot, or agent) and you add, modify, or delete anything in this repository, you **must** append a dated entry to this file describing what you changed and why — one entry per work session, no exceptions. This log is how the repository owner tracks what every AI did. Human commits do not need entries.

Entry format:

## YYYY-MM-DD — <your name/model>
- Changed: <files or area>
- Why: <reason>

---

## 2026-09-28 — JunoAI
- Changed: created this file
- Why: owner's standing rule — every AI that touches this repo must log its changes here

## 2026-09-30 — Claude (family backend pass, branch claude/awesome-newton-3tygzi)
- Changed: `app/auth/callback/route.ts`, `sdk/apixis-login-next.ts` — `verifyOtp({ type: "email" })` instead of `"magiclink"` (D16).
- Changed: `lib/api/rate-limit.ts` (new) + `test/rate-limit.test.ts`; wired into `/api/v1/reservations`, `/api/v1/redeem`, `/api/sso/token` — burst protection per site key / per person (AGENTS.md §9).
- Changed: `scripts/create-family-keys.ts` — added halaxis, ominix, wattixis so every family site gets a Wallet key.
- Changed: `components/WalletScreen.tsx` — Tape tab no longer shows "Cap" / "24h vol" (POLICY.md: never market Ixis as an asset); absolute URL in `signInHere` to clear the Next lint warning.
- Changed: `AGENTS.md` §0c (decisions D11–D16 of 2026-09-30) and §9; new `docs/FAMILY_STATUS.md` — the single family status board (D15).
- Why: Awad's 2026-09-30 audit confirmation — put every AI on the same page, fix the fleet-wide sign-in bug at its source, and harden the money routes before testers.
- Changed (same session, later): `app/api/v1/marketplace/orders` + `.../[id]/settle`, `lib/api/marketplace.ts`, `test/marketplace.test.ts`, migration `011_marketplace_orders.sql` (30-day holds, `payout` audit type), `lib/audit.ts`, `sdk/apixis-wallet.ts` v3.1 (`marketplaceOrder`, `marketplaceSettle`), AGENTS.md §5.
- Why: D13 — Ominix (and later Rawixis) settle person-to-person orders through the one ledger with the 5% Apixis Bank fee, instead of a local NXC wallet. Migration 011 applied live (Supabase `kzneeksminozmhnqaaun`) on 2026-09-30 and verified: 30-day holds, `payout` audit type, `reserve_xp` still service_role-only.

## 2026-09-30 (night pass) — Claude
- Changed: `sdk/apixis-cixy.ts` + `sdk/apixis-cixy.js` (new): `CIXY_CORE`, `cixySystemPrompt()`, `CIXY_UNAVAILABLE`, `cixyUnavailableReply()`; `docs/CIXY.md` documents the one-persona rule and which sites are aligned.
- Changed: `docs/security/2026-09-30-hub-project-lint.sql` — advisor fixes for the shared hub Supabase project (`myfclypikkcvfurrlsko`) that Claude's MCP user cannot write to; Awad runs it once. Same fixes were applied live by Claude on Contraxis, Lyrixis and Ominix (trigger functions no longer callable via RPC, fixed `search_path`).
- Why: Awad's overnight instruction — all backend and security done, one Cixy persona everywhere (ApixisWallet/docs/CIXY.md, sdk/apixis-cixy.*), agents on the same page (ApixisWallet/docs/FAMILY_STATUS.md).

## 2026-10-01 (early) — Claude
- Changed: `docs/MORNING_BRIEF_2026-10-01.md` (new) and `docs/FAMILY_STATUS.md` rewritten with the overnight state: 33 PRs merged, second-pass verification (every repo: tests, tsc, build) green, security advisor state, and Awad's key/SQL/toggle checklist.
- Why: Awad asked for a morning brief and for every agent to read one board.

## 2026-10-02 — Claude (Claude Code)
- Changed: `scripts/create-family-keys.ts` now requires `--only <sites>` (plus `--list`); geoxis callback host fixed. New `supabase/migrations/012_unique_active_client_name.sql` (applied live): one ACTIVE Wallet client per name.
- Why: running the script for all sites would have inserted duplicate client names; `/sso/authorize` looks clients up by name, so every already-registered site's "Sign in with Apixis" would have failed. Corrected every doc that said to run it for all sites (morning brief, LAUNCH_KEYS, LAUNCH_NOTES, BOT_UPDATE, AGENTS.md) and the wrong hub project ref (`myfclypikkcvfurkbzmj`).
- Changed: new `docs/OWNER_CHECKLIST.md` (Awad's to-do, company by company); `docs/FAMILY_STATUS.md` updated (Deduxis tables, Pinixis row).

## 2026-10-02 (evening) — Claude (Claude Code)
- Changed: `docs/OWNER_CHECKLIST.md` — Deduxis support-form fix and Pinixis database (applied live, see those repos' changelogs) marked done; Pinixis steps rewritten.
- Why: keep the owner's to-do list matching what is live.

## 2026-10-02 (night) — Claude (Claude Code)
- Added: launch kit — `scripts/launch/{companies,plan,kit}.ts`, `.env.launch.example`, `npm run launch` / `launch:check`, `docs/LAUNCH_KIT.md`, `test/launch-kit.test.ts` (12 tests, fake Vercel + Supabase). Owner fills one file; the kit finds each Vercel project by repo, adds only missing env vars (never replaces, never prints values), generates secrets in each site's format, fetches Supabase keys, mints Wallet keys only for sites with no active client, issues world keys + merges `APIXIS_WORLD_KEYS`, runs the hub SQL, turns on leaked-password protection, redeploys changed projects. Owner approved building it.
- Changed: `scripts/family-sites.ts` now holds the site list (shared by family-keys and the kit).
- Decision D17 (owner): Pinixis takes card payments through its own Stripe — AGENTS.md §0c, second exception to D14.
- Changed: `docs/OWNER_CHECKLIST.md` rewritten around the kit; `docs/FAMILY_STATUS.md` Pinixis row.

## 2026-10-02 (night, later) — Claude (Claude Code)
- Changed: `.env.launch.example` names `wallet=apixis-wallet` under `[vercel]`; checklist notes the second Vercel project `aw-live`.
- Why: GitHub shows this repo deploying to two Vercel projects, so the kit would otherwise stop and ask which is the Wallet.

## 2026-10-02 (night, Pinixis) — Claude (Claude Code)
- Changed: launch kit matches a Vercel project by name when it is not connected to GitHub (Pinixis is deployed by hand as `pinixis`); test added. Checklist: connect the Pinixis Vercel project to its repo so merges deploy.
- Why: owner pointed out Pinixis has a Vercel project; it has no GitHub link, so the kit could not find it and merges never reached pinixis.vercel.app.

## 2026-10-02 (night, cross-check) — Claude (Claude Code)
- Changed: `docs/FAMILY_STATUS.md` — live cross-check of all 24 Vercel projects (env var names only, deploy vs GitHub main), Wallet client registry and Supabase; one table of what is really missing; duplicates/leftovers list (nothing deleted). `docs/OWNER_CHECKLIST.md` aligned; `docs/MORNING_BRIEF_2026-10-01.md` marked archived. Launch kit: Geoxis Supabase (`ncifprfgastofurrlsko`).
- Also: Pinixis redeployed from GitHub `main` (`5102a50`, READY); the live site was two merges behind.
- Why: owner asked for every agent in sync, one source of truth, no duplicates.

## 2026-10-02 (late night) — Claude (Vercel connector + Supabase, live settings)
- Live (Wallet DB): registered Wallet clients `ominix` and `wattixis` (new per-site keys; only hashes stored). 16 active clients now.
- Live (Vercel): added `WALLET_API_KEY`/`APIXIS_CLIENT_ID`/`APIXIS_WALLET_API_URL` on ominix + wattixis; `CRON_SECRET` on halaxis + personalcontentbot; `ADMIN_EMAILS` on launchixis; `ANTHROPIC_API_KEY`, `RESEND_API_KEY` (same keys as Deduxis), `ADMIN_EMAIL` on pinixis. Redeployed all six; values are not written anywhere in this repo.
- Changed: `lib/checkout/return-url.ts` — Geoxis's live host `spatial-dashboard-xi.vercel.app` added to the code list (was only in env).
- Changed: `docs/FAMILY_STATUS.md` (what was filled, what is still missing, how the family connects — checked live), `docs/OWNER_CHECKLIST.md`.
- Why: Awad asked to take care of everything marked missing, check how all sites connect, and keep notes so no one gets confused.

## 2026-10-02 (late night, launch prep) — Claude
- Added: `docs/TESTER_MATRIX.md`, `scripts/launch/smoke.ts` + `npm run launch:smoke` + `test/launch-smoke.test.ts` (read-only live check: every site up and its Apixis ID start route hands off to `/sso/authorize` with the right client).
- Added: `docs/legal/TERMS_DRAFT.md`, `docs/legal/PRIVACY_DRAFT.md` — drafts from what the code does, with questions for counsel. Not published; `TERMS_VERSION` unchanged.
- Changed: `docs/FAMILY_STATUS.md` (launch-prep section: merges across the family, 51 PRs closed, what stays open and why, what is blocked), `docs/OWNER_CHECKLIST.md`.
- Live (other repos, each logged in its own AI_CHANGELOG): Ominix #6 merged + its migration applied; 1,000 starter-Ixis wording on 9 repos; Socixis greeting rule + 5% cut; Wattixis async bugs + CI.
- Why: Awad — "do everything across the board and merge and deploy … create notes", "I need these ready for launch".

## 2026-10-04 — Grok (Wallet Lead)
- Changed: `lib/catalog.ts` — added `socixis.avatar.render.90s` (3,000 Ixis) and `socixis.avatar.render.120s` (4,000 Ixis) to `redeemCatalog`; replaced `heldCatalog` with `freeCatalog` (price 0, not quotable): Socixis avatar base, 6 `socixis.site.*` packs, and `shop.template.site.saas` / `.shop` (removed from `shopCatalog`). Tests `test/held-catalog.test.ts`; docs `INTEGRATION.md`, `LAUNCH_NOTES.md`; `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Awad's 2026-10-04 decisions (Socixis request, Socixis NOTES @ fc8950e): website packs and avatar base free; paid 90s/120s avatar videos at 5× HeyGen cost.

## 2026-10-04 (follow-up) — Grok (Wallet Lead)
- Changed: `lib/catalog.ts`: added `socixis.avatar.render.45s` (1,500 Ixis) and `socixis.avatar.render.60s` (2,000 Ixis). Free avatar videos are capped at 30s, with no paid 30s SKU. Tests and docs (`INTEGRATION.md`, `LAUNCH_NOTES.md`), `NOTES/GROK.md`, `WORKBOARD.md` updated to match.
- Why: Awad's scope update, 2026-10-04 4:38 PM CT: the full paid render set is 45s/60s/90s/120s.

## 2026-10-04 (feed tips) — Grok (Wallet Lead)
- Changed: `lib/api/marketplace.ts` (`kind` "order"|"tip", `MIN_TIP_IXIS=10`, `minOrderIxis()`, `marketplaceOrderSchema`), `app/api/v1/marketplace/orders/route.ts`, `sdk/apixis-wallet.ts` (`marketplaceOrder({ kind })`), `test/marketplace.test.ts`, `docs/INTEGRATION.md`, `AGENTS.md`, `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Awad's Oct 4 feed decisions. Apixis.dev feed tips of 10/50 Ixis were rejected by the 100 Ixis order minimum. Tips now have a 10 minimum, while other orders keep 100. Fee rate and rounding (floor) are unchanged, and there is no migration.

## 2026-10-04 (feed Apixis ID owners) — Grok (Wallet Lead)
- Changed: `lib/api/caller-owner.ts` (`FEED_CLIENTS = ["apixis"]`, `marketplace` option, cross-site link check, `ownerLinkAudit`), `lib/api/service-auth.ts` (`ServiceCaller.clientName`), `app/api/v1/marketplace/orders/route.ts` and `.../[id]/settle/route.ts` (opt in + `code` on 403 + audit link field), new `test/feed-owner.test.ts`, `test/backend-hardening.test.ts` (fixtures), `docs/INTEGRATION.md` §8, `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Awad's one-Apixis-ID lock. The Apixis.dev feed names tip/boost buyers and sellers by Apixis ID, which may come from any family site sign-in. Marketplace routes only. Other clients and endpoints are unchanged, with no migration.

## 2026-10-04 — Grok (Wallet executor, branch grok/signup-grant)
- Changed: `supabase/migrations/013_signup_grant.sql` (new: `signup_grants`, `grant_signup_xp`, `revoke_signup_grant`, `settle_marketplace_payout`, audit types), `lib/signup-grant.ts` (new), `app/auth/callback/route.ts`, `app/login/actions.ts`, `app/api/sso/token/route.ts`, `app/api/v1/marketplace/orders/[id]/settle/route.ts`, `lib/api/marketplace.ts`, `components/WalletScreen.tsx`, `supabase/tests/50_signup_grant_test.sql` (new), `supabase/tests/00_supabase_stub.sql`, `scripts/test-sql.sh`, `test/signup-grant.test.ts` (new), `AGENTS.md`, `docs/FAMILY_STATUS.md`, `docs/INTEGRATION.md`, `NOTES/GROK.md` (also fixed the #39 undo line → `git revert 9b8d52c`), `WORKBOARD.md`.
- Why: Awad's lock — 1,000 Ixis per Apixis ID in the one shared Wallet (bonus bucket, once, lazy backfill on next confirmed sign-in) behind `SIGNUP_GRANT_ENABLED` (default OFF; hub flips it with Apixis.dev's in-world starter → 0); bonus-funded marketplace orders pay sellers as bonus so free Ixis never become paid; 79,300 hand-credited test/seed Ixis documented and excluded from revenue.
- Follow-up (notes only): recorded merge `f65b362`, prod deploy, migration 013 apply + verification; undo line now `git revert f65b362`.

## 2026-10-04 — Grok (Wallet Lead)
- Changed: `lib/api/marketplace.ts`, `app/api/v1/marketplace/orders/route.ts`, `app/api/v1/marketplace/orders/[id]/settle/route.ts`, `sdk/apixis-wallet.ts` (3.2), new `supabase/migrations/014_world_orders.sql`, `supabase/tests/60_world_orders_test.sql`, `test/world-orders.test.ts`, `docs/WORLD_ECONOMY_CUTOVER.md`, `docs/INTEGRATION.md` §8b, `AGENTS.md` §5, `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Apixis.dev in-world spending must use the one shared Wallet. Adds `world_trade` (agent → agent, pinned counterparty, 5% fee locked) and `world_purchase` (agent → platform sink) on the existing hold/settle/release path. No path that creates Ixis; reconciliation of in-world balances is a plan only, awaiting Awad.


## 2026-10-04 — Grok (Wallet Lead)
- Changed: `app/layout.tsx` — main UI font Special Elite → Inter (`next/font/google`, system sans fallback); `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Awad asked for a different font on the Wallet site and left the choice to us. Layout, colours and the "Apixis Wallet" name are unchanged.

## 2026-10-04 — Grok (Wallet Lead)
- Changed: `lib/owners.ts` (owner list `OWNER_EMAILS` = awad@apixis.dev + alaidaroosawad@gmail.com, plus `ALLOWED_EMAIL` / optional `ALLOWED_EMAILS`; `isMasterUser` / `masterAccess` require a confirmed email), `app/api/admin/audit/route.ts`, `app/login/actions.ts`, `app/login/page.tsx` (hint text), new `test/owners.test.ts`, `AGENTS.md`, `NOTES/GROK.md`, `WORKBOARD.md`.
- Why: Awad's 2026-10-04 rule — both emails are master/owner admins with full control. Unverified signups for either address get nothing. No SQL, RLS or env change.
- Follow-up (notes only): recorded #47 merge `54ac001`, prod deploy READY, undo `git revert 54ac001`.

## 2026-10-04 — Claude (Claude Code, full-portfolio review)
- Changed: `NOTES/CLAUDE.md` — this repo's slice of the 24-repo review (what is live, what is open, who owns each item, drift found). `docs/FAMILY_STATUS.md` — new section "Full-portfolio review — 2026-10-04" (findings the board did not have, verification table, owner list). No code, env, database or deploy changes.
- Why: Awad asked for every repo to be read twice with a done / to-do / owner status, and for the notes in each repo to be updated. Notes only; Awad approved the merge on 2026-10-04.

## 2026-10-04 — Grok (Wallet Lead): Cixy persona text aligned with Awad's religion lock
- Changed: `sdk/apixis-cixy.ts` / `.js` (`CIXY_CORE` v2: removed the Arab/Muslim-culture line, "Salam"/"As-salamu alaykum"/"Insha'Allah"/"alhamdulillah" guidance, pork/interest-lending and religious-ruling lines), `docs/CIXY.md` (lock text; Halaxis is the only exception), `docs/legal/TERMS_DRAFT.md` §9 (no "halal-conscious" wording), `docs/TESTER_MATRIX.md` row 17.
- Why: Claude's #23 (2026-09-30) codified Islamic greetings and said "Halaxis is not an exception any more", against Awad's lock (no religious/halal content or Islamic greetings outside Halaxis; Cixy is not a "Muslim AI assistant"). No runtime code in the Wallet imports this file; site copies must be re-copied by their leads / Developer Bot. Undo: `git revert` this PR's squash commit.

## 2026-10-04 — Grok (Wallet Lead): Claude-changes audit notes (backfill)
- Changed: `NOTES/GROK.md` (backfilled entry for Claude #48 + the #23 religion-lock finding fixed in #50; today's summary line corrected), `WORKBOARD.md` (task line, done). Notes only; no code, env, DB or deploy change.
- Why: Awad asked at 6:43 PM CT for everything Claude did recently in this repo to be found, verified and logged. Undo: revert this PR's squash commit.

## 2026-10-04 — Grok (Wallet Lead): Cixy canon sync + WALLET_STATS_KEY note
- Changed: `sdk/apixis-cixy.ts`, `sdk/apixis-cixy.js`, `docs/CIXY.md` now byte-identical to Developer Bot's family canon (character line "draws on Arab culture"; the recommendations rule becomes "decline only what is genuinely harmful, deceptive or illegal, never on religious grounds"). `NOTES/GROK.md`: Developer Bot set `WALLET_STATS_KEY` on Production (redeploy dpl_GT9SVmHT2cffxib1jsprVhVwS8Bv). Live check: summary returns 401 without a key. awad-command still lacks the var. `WORKBOARD.md` line.
- Why: Awad's 7:18 PM CT follow-up (one Cixy across the family; record the env change). No SQL, no env change by Wallet Lead, no runtime code. Undo: revert this PR's squash commit.

## 2026-10-04 — Wallet Lead
- Changed: `lib/catalog.ts`: added `socixis.image.generate` (25 Ixis, consumable) to `redeemCatalog` for Socixis Content Studio "Generate image" (Socixis PR #67). Test `test/held-catalog.test.ts`; docs `INTEGRATION.md`, `LAUNCH_NOTES.md`; `NOTES/GROK.md`, `WORKBOARD.md`. No fee logic change (catalog spends take no FEE_BPS).
- Why: approved Socixis exception during tonight's freeze, so Socixis image charges start with no Socixis change. Undo: `git revert` this PR's squash commit.

## 2026-10-04 — Codex: approved Wallet design integration
- Integrated Awad's approved futuristic preview into the existing eight Wallet tabs, with a shared navy/gold/cyan theme, responsive layout, Canvas gold Ixis rain, motion controls, and reduced-motion support.
- Matched Apixis Companies to apixis.dev: original 15 companies, descriptions, destinations, scene artwork, colored borders and serif headings. Added the approved Higgsfield video animations, loaded near the viewport with original-art fallbacks. Videos pause offscreen, in hidden tabs, and when motion is disabled; no SVG company illustrations or SVG animations.
- Replaced demo tape data with a Canvas fixed-rate reference chart ($0.01/Ixis) and the authenticated customer's actual ledger activity across 24H, 1W, 1M, 6M, 1Y and ALL. The transaction stream refreshes every 15 seconds. History is paginated, incomplete periods are labeled, and older records can be loaded. Added loaded-history CSV export.
- Retained canonical catalog prices, Stripe checkout, sibling-app return context, and existing redemption APIs. Added confirmation before spending, duplicate-submit guards, and a stable idempotency key for uncertain redemption retries. No backend, database, migration, catalog, SDK, or environment changes.
- Verification: npm run check passed (lint, typecheck, 153 tests, production build); browser checks covered all eight tabs at 320px, six chart ranges, pagination, matching video cards, and checkout/redemption controls with an isolated local API stub. No real purchases or redemptions were made. Local SQL command could not run because psql is absent; the unchanged ledger suite must pass in GitHub CI before merging.
- Media dependencies: original stills use www.apixis.dev; generated videos use Higgsfield's returned CloudFront URLs. Originals remain visible if playback fails. Undo: revert this PR's squash commit.

## 2026-10-04 — Codex: approved Cyber Design 02 and Apixis logo
- Applied the owner's newly approved Cyber Design 02: cyan/violet panels, larger CSS gold Ixis hero coin with orbit effects, four balance tiles, brighter Canvas coin rain, and the matching theme throughout all eight tabs. Mobile coin density is reduced; animation pause and reduced-motion preferences remain respected.
- Updated the Canvas activity view to a line/area chart with volume bars using the authenticated customer's loaded transaction history. The separate fixed-price view remains $0.01 per Ixis. Real balances, canonical catalog entries, and existing purchase/redemption flows are preserved.
- Replaced the top-left coin mark with the exact raster Apixis Family Company logo from apixis.dev, stored locally and served through Next Image. Updated the local review preview with the same logo.
- Verification: npm run check passed (lint, typecheck, 154 tests, production build). Browser checks passed for all eight tabs at 320px, the populated activity chart, pause control, and console errors. The previous branch revision's app and ledger-sql CI jobs passed; final revision must pass before merging. No real purchases or redemptions were made. No backend, database, catalog, package, or environment changes.
- Why: owner approved the new preview and requested the Apixis logo before merging. Undo: revert this PR's squash commit.

## 2026-10-06 — Codex: Launchixis customer release status
- Updated the canonical family board for Launchixis PR #25: private workspaces, delivery of the existing checklist SKU, admin support queue, security/dependency upgrades, and automated coverage. The owner requested the improvements and merge.
- Recorded remaining delivery and verification limits explicitly. No Wallet application, SDK, catalog, pricing, ledger, or database changes.
- Documentation verification: compared the status against Launchixis code and test results; Launchixis production migration preserves all 14 internal launches and 3 existing support tickets.

## 2026-10-06 — Claude (family lead): AI Receptionist notes (D18)
- Changed: new `docs/AI_RECEPTIONIST.md` (the family spec); `AGENTS.md` §0c row D18; `docs/FAMILY_STATUS.md` 2026-10-06 entry.
- Why: Awad approved an AI Receptionist add-on at $100/month for every customer-facing site and asked that every bot and agent follow one plan. Notes only; no code or price change in this commit.

## 2026-10-06 — Claude (family lead): AI Receptionist spec update (R4 one per business, Socixis built)
- Changed: `docs/AI_RECEPTIONIST.md` (decision R4, brand header, rollout table with PR numbers, Socixis row).
- Why: Awad said "go" on one receptionist per brand and asked for the Socixis version; every bot needs the current plan.

## 2026-10-13 — Grok (Wallet Lead)
- Changed: `lib/catalog.ts` (new monthly SKUs `renoxis.agent.monthly.10000` 10,000 Ixis, `contraxis.plan_a.monthly` 9,900 Ixis, `contraxis.plan_b.monthly` 39,900 Ixis), `test/monthly-skus-2026-10-13.test.ts` (new), `test/renoxis-catalog.test.ts` (allow the 10,000 post-intro seat), `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Awad approved these three monthly SKUs at 12:15 PM CT 2026-10-13 (only change allowed while the Wallet is paused).

## 2026-10-13 — Cursor: record the monthly-SKU squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `2a756ec431dd7e7748a5ad8945d2e8920fc20a01` (PR #62).
- Why: the approved patch left a `<squash-merge sha>` placeholder to fill after the squash-merge.

## 2026-10-13 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new SKUs `lyrixis.voice.setup` 500, `lyrixis.voice.song` 600, `lyrixis.voice.take` 100, `lyrixis.voice.release` 900, `lyrixis.all_access.monthly` 3,000 with `days: 30`, `socixis.creator.monthly` 5,000 with `days: 30`, `socixis.small_business.monthly` 30,000 with `days: 30`; existing `lyrixis.track.unlock` and `socixis.autopilot.monthly` unchanged; no aliases), `test/lyrixis-socixis-skus-2026-10-13.test.ts` (new), `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Awad approved these Lyrixis voice and Socixis plan SKUs at 1:41 PM CT 2026-10-13.

## 2026-10-13 — Cursor: record the Lyrixis and Socixis SKU squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `fccd4ccef7d90a9a0b480becf9579c278b78b1e8` (PR #63).
- Why: the approved patch left a `<squash-merge sha>` placeholder to fill after the squash-merge.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/refund/page.tsx`, `components/LegalDraft.tsx`, `lib/legal.ts`, footer links on the Wallet screen and the buy-complete page, `app/wallet-cyber.css`, `test/legal-draft.test.ts`.
- Why: Launch readiness. The Wallet had counsel drafts in `docs/legal/` but no public `/terms`, `/privacy`, or `/refund` routes (all 404 on production). These pages are marked DRAFT pending counsel. `TERMS_VERSION` is not bumped.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: `lib/api/marketplace.ts` `planSettle` locks plain marketplace orders and tips at 500 bps. Other `feeBps` values return `fee_locked`, the same as world trades. Catalog redeem and Ixis pack purchase paths are unchanged and take no fee. Docs and SDK comment updated.
- Why: The 5% Apixis Bank fee is for marketplace and world orders only. A settle caller could previously pass 0% or 8%.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: `/buy/complete` and `GET /api/checkout/status`. A complete unpaid Checkout Session is `failed` unless the PaymentIntent is still processing. `checkout.session.async_payment_failed` writes audit event `checkout_payment_failed` (migration 015, no Ixis movement). A bank payment that is still processing says so, instead of “waiting on the ledger” until the poll gives up.
- Why: Failed delayed payments stayed `pending` forever, and the success page looked stalled.
- Changed: the dev-only `/buy/complete?preview=` states are derived during render, so the success page does not call setState inside an effect.
- Why: eslint `react-hooks/set-state-in-effect` failed CI on this branch.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: `lib/checkout/return-url.ts`. Removed the second `recovix-dev.vercel.app` entry. Left both live Geoxis hosts (`geoxis.vercel.app` and `spatial-dashboard-xi.vercel.app`) with a comment. Did not add `recovra-three.vercel.app`.
- Why: Both Geoxis hosts returned HTTP 200 on 2026-10-14. `recovra-three.vercel.app` is 404. The Recovix host was listed twice.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: monthly auto-renew for catalog keys named monthly. Wallet redeem dialog offers Pay with Ixis or Pay with card. Ixis renewals run on `GET /api/cron/renew-subscriptions` (reserve + capture, no mint). Card renewals are Stripe Checkout subscriptions with `price_data` (catalog Ixis as cents) and `invoice.paid` credits then spends that price. Migration `016_monthly_subscriptions.sql`. Stop-next-renewal keeps the current 30 days.
- Why: every `*.monthly` SKU needs to renew from the source the customer chose. The 5% marketplace fee does not apply. Ixis stay non-withdrawable.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: `docs/LAUNCH_READINESS_2027.md`. Launch board for 1 January 2027: what is already on `main`, what the 14 October audit found, and draft PRs #64–#68. No application code.
- Why: the January launch needs one list of done work, open draft fixes, and the items that need Awad or env/DNS/Stripe access.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: combined the #65–#69 work onto `cursor/launch-combined-e71a`. `docs/LAUNCH_READINESS_2027.md` now says those changes live in this one draft. `supabase/tests/66_monthly_subscriptions_test.sql` uses auth user `88888888-8888-4888-8888-888888888888`.
- Why: one draft instead of five conflicting pull requests. The monthly SQL test had inserted `66666666-…`, the same `auth.users` id `scripts/test-sql.sh` inserts later for the welcome-grant race, so ledger CI failed after the concurrency check. Migrations 015 and 016 are unchanged. No env change.

## 2026-10-14 — Cursor (Wallet Lead)
- Changed: monthly renewal calls `subscriptionsReady` before `enroll_subscription`, the subscriptions table, card Checkout, or the renewal cron. Wallet redeem of a monthly SKU stays a one-shot spend until that table exists. `checkout_payment_failed` stays a best-effort audit write.
- Why: migrations 015 and 016 are not applied on production. A redeem that spent Ixis and then called a missing function would have returned an error. Buy, `/buy/complete`, marketplace settle, and one-shot redeem do not use the new table.

## 2026-10-16 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new one-time SKU `socixis.clips.export`, Socixis, "Cixy Clips export", 200 Ixis, no `days`, no aliases), `test/held-catalog.test.ts` (asserts the 200 Ixis price), `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Awad approved this SKU in chat at 12:13 AM CT on 2026-10-16. Undo: `git revert` the squash-merge commit on main.

## 2026-10-16 — Cursor: record the Cixy Clips export squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `18ae01e7e96f79bb5db7b748d6c46ecf3782c96e` (PR #71).
- Why: the approved patch left a `<squash-merge sha>` placeholder to fill after the squash-merge.

## 2026-10-18 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new one-time SKU `socixis.short.video`, Socixis, "Make a video", 150 Ixis, no `days`, no aliases), `test/held-catalog.test.ts` (asserts the 150 Ixis price), `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Awad approved this SKU in chat at 3:21 PM CT on 2026-10-18. Undo: `git revert` the squash-merge commit on main.

## 2026-10-18 — Cursor: record the Make a video squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `848fe182349ae895547df2c134dc0659865635c1` (PR #76).
- Why: the approved patch left a `<squash-merge sha>` placeholder to fill after the squash-merge.

## 2026-10-18 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (`socixis.short.video` same key, 150 → 300 Ixis, includes now "One 45s vertical short · $3.00 (per-use)"), `test/held-catalog.test.ts` (asserts 300 Ixis), `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Socixis Lead requested this reprice at 3:37 PM CT on 2026-10-18. Pending Awad's merge yes. Not merged in this change.

## 2026-10-18 — Cursor: record the short-video reprice squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `bb7e7ecc7a108ec851f254424490488731e00447` (PR #78).
- Why: Awad approved the merge in chat at 5:41 PM CT on 2026-10-18. The reprice note left the undo line to fill after the squash-merge, the same way as PR #77.

## 2026-10-18 — Grok: footer "Ixis companies" hover/tap card
- Changed: `components/IxisCompanies.tsx` + `lib/ixis-companies.ts` (same card as Deduxis #10: 14 current Ixis companies, one-line brief, live .dev / apixis.dev links only, never *.vercel.app; Wallet itself swapped for Deduxis), added to the WalletScreen footer; styles appended to `app/wallet-cyber.css`. Supersedes PR #21.
- Why: Awad asked for the Deduxis-style card on the Wallet. No env, Stripe, or migration changes.

## 2026-10-19 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new SKUs `newsxis.activate` 1,000 Ixis one-time, no `days`; `newsxis.reporter.monthly` 1,000 Ixis, `days: 30`, monthly gating; no aliases), `test/newsxis-catalog.test.ts`, `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`, `NOTES/GROK.md`.
- Why: Developer Bot relayed Awad's approval at 1:00 AM CT on 2026-10-19. Pending Awad's merge yes in Wallet Lead chat. Not merged in this change.

## 2026-10-19 — Cursor: record the Newsxis SKU squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `67a582c293668a89b3381e01d54f3524fa7a6525` (PR #81).
- Why: Awad approved the merge in chat at 1:00 AM CT on 2026-10-19. The Newsxis note left the undo line to fill after the squash-merge, the same way as PR #77.


## 2026-10-21 — Ethixis onboarding registration (Codex)

Added Ethixis to `scripts/family-sites.ts` so the existing controlled `family-keys --only ethixis` process can register its own Apixis ID client and scoped Wallet key. This does not mint a key or change production. Owner reiterated one identity/avatar/World presence and one Wallet across every Ixis company; reuse the existing shared `sub`, never create a local points balance. Ethixis beta has no paid SKU or redemption. Live activation needs a checked existing-client lookup, registered callback, credentials, and end-to-end tests. Email SSO is prepared; phone-only signup cannot be advertised while the exchange contract requires verified email. No existing client, price, grant or ledger changed.

## 2026-10-25 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new one-time SKUs `socixis.posts.extra` 100 Ixis, "Socixis extra post"; `socixis.notfollowing.scan` 500 Ixis, "Socixis Not Following Back scan", includes $4.99; no `days`, no aliases), `test/held-catalog.test.ts`, `NOTES/GROK.md`.
- Why: Awad approved merging these two Socixis per-use SKUs at 7:27 PM CT on 2026-10-25. No equivalent keys were already in the catalog. Undo: `git revert` the squash-merge commit on main.

## 2026-10-25 — Cursor: record the Socixis posts and scan squash-merge SHA
- Changed: `NOTES/GROK.md` undo line now names merge `d45b87821f779e108d3b4fbfe7478eded1eeca7c` (PR #85).
- Why: Awad approved the merge. The SKU note left a `<squash-merge sha>` placeholder to fill after the squash-merge, the same way as PR #77.

## 2026-12-02 — Cursor (Wallet Lead)
- Changed: optional JSON body field `fee_bps` on `POST /api/v1/marketplace/orders`, allow-list in `lib/marketplace-fees.ts` (`ethixis: [300, 500]`, every other product `[500]`, omitted = 500). The applied rate is stored on `marketplace_order_terms` (migration `017_marketplace_order_fee.sql`) and on the reserve audit event. Settle (`POST /api/v1/marketplace/orders/:id/settle`) uses that stored rate; a different `feeBps` is `400` `fee_locked`. Fee is `floor(amount × fee_bps / 10000)` whole Ixis. Ethixis added to the buy-page destination list. Return host is `ethixis.apixis.dev`, already allowed by the `*.apixis.dev` family rule, so `ethixis.vercel.app` is not on the list. No change to `wallet_api_clients`.
- Why: Ethixis needs a 3% or 5% marketplace fee chosen at hold time. Ominixis stays 5% when it omits the field. Not merged. Undo: `git revert` the squash-merge commit. Do not apply migration 017 until that merge.

## 2026-12-02 — Cursor (Wallet Lead): Ethixis return host
- Changed: removed `ethixis.vercel.app` from `lib/checkout/return-url.ts`. Did not add a new host. `ethixis.apixis.dev` is already allowed because every `*.apixis.dev` host is.
- Why: Awad's rule is that every company lives at `<company>.apixis.dev`. Draft PR #87 only. No merge, no production deploy, no billing change.

## 2026-12-02 — Cursor (Wallet Lead): migration 017 re-run
- Changed: `supabase/migrations/017_marketplace_order_fee.sql` is a no-op when `marketplace_order_terms_kind_check` already allows `order` and `tip`. It still widens a database that only allows `world_trade` and `world_purchase`. No application code change. No new migration. Not applied from this PR.
- Why: the hub already applied 017 on production. The previous file would have dropped that live check and added it again.

## 2026-12-02 — Cursor (Wallet Lead): Awad approved the 3% merge
- Changed: `NOTES/GROK.md` records Awad's 11:34 AM CT approval of PR #87 and that the hub already applied migration 017. No fee math change.
- Why: a real commit so GitHub Actions can start `app` and `ledger-sql` on this head. Not an admin merge.

## 2026-12-02 — Cursor: record the marketplace fee_bps squash-merge SHA
- Changed: `NOTES/GROK.md` undo lines now name merge `dce2f8c9953799a87dc2c5fe6315cd12cca49aeb` (PR #87).
- Why: Awad approved the admin squash-merge at 12:27 PM CT on 2026-12-02 after GitHub Actions stopped creating the required runs. The note left a `<squash-merge sha>` placeholder.

## 2026-12-04 — Cursor (Wallet Lead)
- Changed: `lib/catalog.ts` (new consumable SKUs `socixis.dubbing.minute`, Socixis, "Translate video minute", 150 Ixis, color `#ff6bce`; `socixis.dubbing.voice_setup`, Socixis, "Same-voice clone setup", 500 Ixis, color `#ff6bce`; no `days`, no aliases), `test/held-catalog.test.ts`, `docs/INTEGRATION.md`, `docs/LAUNCH_NOTES.md`.
- Why: Socixis Translate video (AI dubbing) redeems these keys (`DUB_MINUTE_SKU` / `DUB_VOICE_SETUP_SKU` in `socixis-app/src/lib/dubbing/pricing.ts`). The minute is per started minute per language. The voice-setup charge is one-time; Socixis waives that redeem on a free trial. Not merged. Merge only after Awad says yes in his main assistant chat and in Wallet Lead's chat. Undo: `git revert` the squash-merge commit on main.
