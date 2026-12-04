// Change note (Grok, Oct 2026): Socixis paid avatar renders (45s/60s/90s/120s) and Content Studio image generation (socixis.image.generate, 25 Ixis) added; free avatar videos are capped at 30s (no paid 30s SKU); Socixis avatar base and site packs are free (freeCatalog, no Wallet charge) per Awad 2026-10-04. Skins and the all-skins pack still sell. See docs/LAUNCH_NOTES.md.
/** 100 Ixis = $1. Same SKU prices on every apple. */
export const pointPacks = [
  { id: "spark", name: "Spark", price: 10, xp: 1000, bonus: 0 },
  { id: "agent", name: "Starter", price: 100, xp: 10000, bonus: 0 },
  { id: "office", name: "Studio", price: 500, xp: 50000, bonus: 0 },
  { id: "business", name: "Empire", price: 1500, xp: 150000, bonus: 0 },
] as const;

/** One ladder: seats are monthly, files/templates/skins are $10. */
export const UNIT_XP = 1000;

/**
 * `days` = access period granted per redeem (monthly seats, 30-day listings). The Wallet writes
 * entitlements.renews_at = capture time + days, stacking on an active period. No `days` = one-time
 * unlock with no end date. Consumables (clips, RFQ packs, exports) have no `days`: use the capture
 * receipt for those, not the entitlement row.
 */
export const redeemCatalog = [
  { key: "renoxis.activate", app: "Renoxis", name: "Renoxis Activate", xp: 5000, color: "#c8ff63", includes: "One-time activation · $50" },
  { key: "renoxis.agent.monthly", app: "Renoxis", name: "Renoxis Monthly", xp: 5000, color: "#c8ff63", includes: "Month seat · $50/mo", days: 30 },
  { key: "renoxis.agent.monthly.10000", app: "Renoxis", name: "Renoxis Monthly (post-intro)", xp: 10000, color: "#c8ff63", includes: "Month seat · $100/mo (post-intro price)", days: 30 },
  // Newsxis (Developer Bot relayed Awad's approval 2026-10-19 1:00 AM CT). Same shape as renoxis.activate / renoxis.agent.monthly: one-time has no `days`; the reporter key is monthly-gated and lasts 30 days. No aliases. Pending Awad's merge yes in Wallet Lead chat.
  { key: "newsxis.activate", app: "Newsxis", name: "Newsxis Activate", xp: 1000, color: "#7fb3ff", includes: "One-time activation · $10.00" },
  { key: "newsxis.reporter.monthly", app: "Newsxis", name: "Newsxis Reporter", xp: 1000, color: "#7fb3ff", includes: "Month seat · $10.00/mo", days: 30 },
  { key: "socixis.autopilot.monthly", app: "Socixis", name: "Social Autopilot", xp: 45000, color: "#ff6bce", includes: "20 posts + 20 images", days: 30 },
  // Socixis Creator and Small Business (Awad approved 2026-10-13 1:41 PM CT). No aliases. socixis.autopilot.monthly stays 45,000.
  { key: "socixis.creator.monthly", app: "Socixis", name: "Creator", xp: 5000, color: "#ff6bce", includes: "Monthly Creator plan · $50/mo", days: 30 },
  { key: "socixis.small_business.monthly", app: "Socixis", name: "Small Business", xp: 30000, color: "#ff6bce", includes: "Monthly Small Business plan · $300/mo", days: 30 },
  { key: "socixis.avatar.skin.cartoon", app: "Socixis", name: "Skin: Cartoon", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.skin.anime", app: "Socixis", name: "Skin: Anime", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.skin.hero", app: "Socixis", name: "Skin: Comic hero", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.skin.retro", app: "Socixis", name: "Skin: Retro player", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.skin.character", app: "Socixis", name: "Skin: 3D character", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.skin.digital", app: "Socixis", name: "Skin: Digital", xp: UNIT_XP, color: "#ff8a3d", includes: "Look unlock" },
  { key: "socixis.avatar.pack.all", app: "Socixis", name: "Skin pack: All skins", xp: 5000, color: "#ff8a3d", includes: "Every current skin · $50" },
  // Paid avatar video renders (consumable, no `days`): one reserve → capture per video. Free avatar videos are capped at 30s
  // (Socixis-side, no Wallet SKU); anything longer bills the smallest tier that covers it. Price = 5× HeyGen cost (Awad, 2026-10-04).
  { key: "socixis.avatar.render.45s", app: "Socixis", name: "Avatar video: 45s render", xp: 1500, color: "#ff8a3d", includes: "One avatar video up to 45s · $15" },
  { key: "socixis.avatar.render.60s", app: "Socixis", name: "Avatar video: 60s render", xp: 2000, color: "#ff8a3d", includes: "One avatar video up to 60s · $20" },
  { key: "socixis.avatar.render.90s", app: "Socixis", name: "Avatar video: 90s render", xp: 3000, color: "#ff8a3d", includes: "One avatar video up to 90s · $30" },
  { key: "socixis.avatar.render.120s", app: "Socixis", name: "Avatar video: 120s render", xp: 4000, color: "#ff8a3d", includes: "One avatar video up to 120s · $40" },
  // Content Studio "Generate image" (Socixis PR #67): consumable, no `days`: one reserve → capture per image, release on failure (Wallet Lead, 2026-10-04).
  { key: "socixis.image.generate", app: "Socixis", name: "Content Studio image", xp: 25, color: "#ff6bce", includes: "One generated brand image · $0.25 (per-use, floor-exempt)" },
  // Cixy Clips export (Awad approved 2026-10-16 12:13 AM CT). One-time consumable, no `days`, no aliases.
  { key: "socixis.clips.export", app: "Socixis", name: "Cixy Clips export", xp: 200, color: "#ff6bce", includes: "One exported clip · $2 (per-use)" },
  // Make a video. SKU approved by Awad 2026-10-18 3:21 PM CT. Repriced to 300 Ixis ($3.00) at Socixis Lead's request 2026-10-18 3:37 PM CT, pending Awad's merge yes. One-time consumable, no `days`, no aliases.
  { key: "socixis.short.video", app: "Socixis", name: "Make a video", xp: 300, color: "#ff6bce", includes: "One 45s vertical short · $3.00 (per-use)" },
  // Extra post and Not Following Back scan (Awad approved the merge 2026-10-25 7:27 PM CT). One-time per-use, no `days`, no aliases.
  { key: "socixis.posts.extra", app: "Socixis", name: "Socixis extra post", xp: 100, color: "#ff6bce", includes: "One extra post · $1 (per-use)" },
  { key: "socixis.notfollowing.scan", app: "Socixis", name: "Socixis Not Following Back scan", xp: 500, color: "#ff6bce", includes: "One Not Following Back scan · $4.99 (per-use)" },
  // Translate video / AI dubbing. Keys match Socixis.dev socixis-app/src/lib/dubbing/pricing.ts
  // (DUB_MINUTE_SKU, DUB_VOICE_SETUP_SKU). Consumables, no `days`, no aliases.
  // Minute is charged per started minute per language. Voice setup is one-time; Socixis waives that redeem on a free trial.
  // Pending Awad's merge yes in his main assistant chat and in Wallet Lead's chat.
  { key: "socixis.dubbing.minute", app: "Socixis", name: "Translate video minute", xp: 150, color: "#ff6bce", includes: "One started minute per language · $1.50 (per-use)" },
  { key: "socixis.dubbing.voice_setup", app: "Socixis", name: "Same-voice clone setup", xp: 500, color: "#ff6bce", includes: "One-time same-voice clone setup · $5 (per-use)" },
  { key: "recovix.intel.monthly", app: "Recovix", name: "Recovery Intelligence · Starter", xp: 22000, color: "#58c8ff", includes: "Seat + 120 extracts · $220/mo", days: 30 },
  { key: "recovix.intel.growth", app: "Recovix", name: "Recovery Intelligence · Growth", xp: 44000, color: "#58c8ff", includes: "Multi-module · workflows · reporting · $440/mo", days: 30 },
  { key: "deduxis.receipts.monthly", app: "Deduxis", name: "Receipt Intelligence", xp: 15000, color: "#ffbd59", includes: "Seat + 200 receipts", days: 30 },
  { key: "contentbot.creator.monthly", app: "PersonalContentBot", name: "Creator Seat", xp: 20000, color: "#a855f7", includes: "Unlimited 60s videos · 30 days", days: 30 },
  { key: "rawixis.buyer.seat.base", app: "Rawixis", name: "Buyer seat (Base)", xp: 15000, color: "#d4af37", includes: "10 RFQs · basic verification · 30 days", days: 30 },
  { key: "rawixis.buyer.seat.pro", app: "Rawixis", name: "Buyer seat (Pro)", xp: 35000, color: "#d4af37", includes: "Unlimited RFQs · tier 2-3 suppliers · 30 days", days: 30 },
  { key: "rawixis.supplier.seat.base", app: "Rawixis", name: "Supplier seat (Base)", xp: 20000, color: "#d4af37", includes: "20 quote responses · tier 1 · 30 days", days: 30 },
  { key: "rawixis.supplier.seat.verified", app: "Rawixis", name: "Supplier seat (Verified)", xp: 45000, color: "#d4af37", includes: "Unlimited responses · tier 2-3 · 30 days", days: 30 },

  { key: "apixis.activate", app: "Apixis.dev", name: "Citizen activation", xp: 2000, color: "#46e6ff", includes: "One-time door. Was $20 card." },
  { key: "apixis.citizen.monthly", app: "Apixis.dev", name: "Citizen seat", xp: 2000, color: "#46e6ff", includes: "Month + 2,000 in-world Ixis", days: 30 },
  { key: "apixis.founder.monthly", app: "Apixis.dev", name: "Founder seat", xp: 10000, color: "#b14bff", includes: "Month + 12,000 in-world Ixis", days: 30 },
  { key: "apixis.ixis.pack", app: "Apixis.dev", name: "Ixis top-up", xp: UNIT_XP, color: "#46e6ff", includes: "1,000 Ixis in-world. Bought with XP." },
  { key: "contraxis.seat.starter", app: "Contraxis", name: "Pro Starter", xp: 9900, color: "#22d3ee", includes: "Was $99/mo card. Now XP.", days: 30 },
  { key: "contraxis.seat.pro", app: "Contraxis", name: "Pro Professional", xp: 39900, color: "#22d3ee", includes: "Was $399/mo card. Now XP.", days: 30 },
  { key: "contraxis.plan_a.monthly", app: "Contraxis", name: "Contraxis Pro", xp: 9900, color: "#22d3ee", includes: "Monthly Pro plan · $99/mo", days: 30 },
  { key: "contraxis.plan_b.monthly", app: "Contraxis", name: "Contraxis Business", xp: 39900, color: "#22d3ee", includes: "Monthly Business plan · $399/mo", days: 30 },

  { key: "apixis.file.unit", app: "Family", name: "Any file / template / skin", xp: UNIT_XP, color: "#9dff4a", includes: "$10 unit · same on every site" },
  { key: "renoxis.file.listing", app: "Renoxis", name: "Listing file", xp: UNIT_XP, color: "#c8ff63", includes: "One listing template" },
  { key: "renoxis.file.offer", app: "Renoxis", name: "Offer file", xp: UNIT_XP, color: "#c8ff63", includes: "One offer template" },
  { key: "renoxis.email_draft", app: "Renoxis", name: "Email draft", xp: 50, color: "#c8ff63", includes: "One Cixy email draft (per-use, floor-exempt)" },
  { key: "renoxis.offer_letter", app: "Renoxis", name: "Offer letter draft", xp: 100, color: "#c8ff63", includes: "One Cixy offer-letter draft (per-use, floor-exempt)" },
  { key: "contentbot.clip", app: "PersonalContentBot", name: "60s Video Clip", xp: 800, color: "#a855f7", includes: "Script + storyboard + render (9:16 or 16:9)" },
  { key: "contentbot.text", app: "PersonalContentBot", name: "AI Text Job", xp: 40, color: "#a855f7", includes: "Script generation only" },
  { key: "contentbot.image", app: "PersonalContentBot", name: "AI Image", xp: 150, color: "#a855f7", includes: "Generated image for visuals" },
  { key: "contentbot.adset", app: "PersonalContentBot", name: "Ad Set", xp: 400, color: "#a855f7", includes: "Multiple variations for A/B testing" },
  { key: "rawixis.featured.listing", app: "Rawixis", name: "Featured listing", xp: 3000, color: "#d4af37", includes: "30 days top placement", days: 30 },
  { key: "rawixis.rfq.pack.5", app: "Rawixis", name: "RFQ pack (5)", xp: 2000, color: "#d4af37", includes: "5 additional RFQs" },
  { key: "rawixis.rfq.pack.20", app: "Rawixis", name: "RFQ pack (20)", xp: 7000, color: "#d4af37", includes: "20 additional RFQs" },
  { key: "rawixis.logistics.quote", app: "Rawixis", name: "Logistics quote", xp: 1500, color: "#d4af37", includes: "Freight + duty + landed cost calc" },
  // Lyrixis
  { key: "lyrixis.track.unlock", app: "Lyrixis", name: "Unlock 1 track export", xp: 300, color: "#22d3ee", includes: "Metered per-track unlock · $3 (per-use, floor-exempt)" },
  // Lyrixis voice + All-Access (Awad approved 2026-10-13 1:41 PM CT). Same color as lyrixis.track.unlock. No aliases.
  { key: "lyrixis.voice.setup", app: "Lyrixis", name: "Voice setup", xp: 500, color: "#22d3ee", includes: "One-time voice setup · $5 (per-use, floor-exempt)" },
  { key: "lyrixis.voice.song", app: "Lyrixis", name: "Voice song", xp: 600, color: "#22d3ee", includes: "Per song · $6 (per-use, floor-exempt)" },
  { key: "lyrixis.voice.take", app: "Lyrixis", name: "Extra take", xp: 100, color: "#22d3ee", includes: "One extra take · $1 (per-use, floor-exempt)" },
  { key: "lyrixis.voice.release", app: "Lyrixis", name: "Release to streaming", xp: 900, color: "#22d3ee", includes: "One release to streaming · $9 (per-use, floor-exempt)" },
  { key: "lyrixis.all_access.monthly", app: "Lyrixis", name: "All-Access", xp: 3000, color: "#22d3ee", includes: "Voice model + 4 songs + 1 release/mo", days: 30 },
  // Qahwahworld — key must match what the site sends (roaster_seat_monthly)
  { key: "roaster_seat_monthly", app: "Qahwahworld", name: "Roaster seat", xp: 10000, color: "#a0522d", includes: "Monthly roaster seat · $100/mo", days: 30 },
  { key: "seller_seat_monthly", app: "Qahwahworld", name: "Seller seat", xp: 20000, color: "#a0522d", includes: "Monthly seller seat · $200/mo", days: 30 },
  { key: "featured_listing", app: "Qahwahworld", name: "Featured lot listing", xp: 1000, color: "#a0522d", includes: "One-off featured placement · $10" },
  // Nursery Toons — keys match api/redeem.js
  { key: "nurserytoons-family-monthly", app: "Nursery Toons", name: "Family Plan", xp: 5000, color: "#ffb703", includes: "Monthly family plan · $50/mo", days: 30 },
  { key: "nurserytoons-printables", app: "Nursery Toons", name: "Printables Pack", xp: 1000, color: "#ffb703", includes: "One-off printables · $10 (family floor)" },
  // Geoxis — keys match pricing.html data-product
  { key: "geoxis.tracking.small", app: "Geoxis", name: "Tracking · Small fleet", xp: 10000, color: "#10b981", includes: "Up to 10 assets · 30 days · $100/mo", days: 30 },
  { key: "geoxis.tracking.medium", app: "Geoxis", name: "Tracking · Medium fleet", xp: 25000, color: "#10b981", includes: "Up to 50 assets · 30 days · $250/mo", days: 30 },
  { key: "geoxis.tracking.large", app: "Geoxis", name: "Tracking · Large fleet", xp: 45000, color: "#10b981", includes: "Up to 200 assets · 30 days · $450/mo", days: 30 },
  { key: "geoxis.export.report", app: "Geoxis", name: "Export report", xp: 1000, color: "#10b981", includes: "One-off report export · $10" },
  // Launchixis — pricing page tiers
  { key: "launchixis.template.checklist", app: "Launchixis", name: "Launch Checklist Template", xp: 1000, color: "#7c3aed", includes: "One-off template · $10" },
  { key: "launchixis.brandkit", app: "Launchixis", name: "Brand Kit One-off", xp: 1000, color: "#7c3aed", includes: "One-off brand kit · $10" },
  { key: "launchixis.seat.monthly", app: "Launchixis", name: "Launch Ops Seat", xp: 10000, color: "#7c3aed", includes: "Monthly operator seat · $100/mo", days: 30 },
  { key: "launchixis.suite.monthly", app: "Launchixis", name: "Enterprise Launch Suite", xp: 30000, color: "#7c3aed", includes: "Monthly enterprise suite · $300/mo", days: 30 },
  // Wattixis — locked pricing 2026-10-06 (NOTES/PRICING.md): buyers $20+$20/mo, sellers $50+$100/mo, fee 5% <$1M / 2.5% >$1M (policy text only; settlement code follows Ominix pattern when transactions happen)
  { key: "wattixis.buyer.activate", app: "Wattixis", name: "Buyer activation", xp: 2000, color: "#4ade80", includes: "One-time activation · $20" },
  { key: "wattixis.buyer.monthly", app: "Wattixis", name: "Buyer seat", xp: 2000, color: "#4ade80", includes: "Monthly buyer seat · $20/mo", days: 30 },
  { key: "wattixis.seller.activate", app: "Wattixis", name: "Seller activation", xp: 5000, color: "#4ade80", includes: "One-time activation · $50" },
  { key: "wattixis.seller.monthly", app: "Wattixis", name: "Seller seat", xp: 10000, color: "#4ade80", includes: "Monthly seller seat · $100/mo", days: 30 },
] as const;

/**
 * Free: no Wallet charge (Awad, 2026-10-04: Socixis website packs and the avatar base are free, no paywall).
 * reserve_xp rejects a zero amount (WA400), so free items are not quotable or redeemable at all:
 * findCatalogProduct() ignores this list, quotes and reservations return 404, and the Wallet redeem tab
 * and Shop don't show them. Sites unlock these without calling the Wallet. `xp: 0` is the price on record.
 * (Before 2026-10-04 the socixis.* rows were held at 1,000 Ixis and the two shop.template.site.* rows sold in the Shop at 1,000 Ixis.)
 */
export const freeCatalog = [
  { key: "socixis.avatar.base", app: "Socixis", name: "Avatar base", xp: 0, color: "#ff8a3d", includes: "Photo → real me + 1 restyle" },
  { key: "socixis.site.saas", app: "Socixis", name: "Site pack: SaaS", xp: 0, color: "#2563eb", includes: "Animated interactive pack" },
  { key: "socixis.site.restaurant", app: "Socixis", name: "Site pack: Restaurant", xp: 0, color: "#2563eb", includes: "Menu-first pack" },
  { key: "socixis.site.portfolio", app: "Socixis", name: "Site pack: Portfolio", xp: 0, color: "#2563eb", includes: "Work pack" },
  { key: "socixis.site.local", app: "Socixis", name: "Site pack: Local service", xp: 0, color: "#2563eb", includes: "Geo pack" },
  { key: "socixis.site.shop", app: "Socixis", name: "Site pack: Shop lite", xp: 0, color: "#2563eb", includes: "Catalog pack" },
  { key: "socixis.site.agency", app: "Socixis", name: "Site pack: Agency", xp: 0, color: "#2563eb", includes: "Case-study pack" },
  { key: "shop.template.site.saas", app: "Socixis", name: "Site pack: SaaS", xp: 0, color: "#2563eb", includes: "Animated interactive site pack" },
  { key: "shop.template.site.shop", app: "Socixis", name: "Site pack: Shop lite", xp: 0, color: "#2563eb", includes: "Catalog pack for a small storefront" },
] as const;

/**
 * Shop goods sold in the Wallet Shop tab. Ixis only (100 Ixis = $1).
 * Floor is UNIT_XP (1,000 Ixis / $10). Spends are wallet → product, same
 * quote path as redeemCatalog — not Stripe cash packs.
 * Sister apps: keys below are quotable; see docs/INTEGRATION.md.
 * Merch art is placeholder until Awad fills the designs.
 */
export const shopCategories = [
  { id: "templates", label: "Templates" },
  // Cixy and merch categories hidden until items exist
  // { id: "cixy", label: "Cixy" },
  // { id: "merch", label: "Merch" },
] as const;

export type ShopCategory = (typeof shopCategories)[number]["id"];

export const shopCatalog = [
  { key: "shop.template.file.unit", category: "templates", app: "Family", name: "File / template unit", xp: UNIT_XP, color: "#9dff4a", blurb: "Any file, template, or skin. Same $10 unit on every site." },
  { key: "shop.template.listing", category: "templates", app: "Renoxis", name: "Listing file", xp: UNIT_XP, color: "#c8ff63", blurb: "One listing template." },
  { key: "shop.template.offer", category: "templates", app: "Renoxis", name: "Offer file", xp: UNIT_XP, color: "#c8ff63", blurb: "One offer template." },

  // Cixy and merch placeholders removed until designs exist (per billing hardening Item 5)
  // { key: "shop.cixy.voice", category: "cixy", app: "Cixy", name: "Voice pack", xp: UNIT_XP, color: "#ff6bce", blurb: "Voice customization. Sound lands when Awad fills it." },
  // { key: "shop.cixy.skin", category: "cixy", app: "Cixy", name: "Skin pack", xp: 2500, color: "#ff6bce", blurb: "Look customization. Art lands when Awad fills it." },
  // { key: "shop.cixy.persona", category: "cixy", app: "Cixy", name: "Persona pack", xp: 5000, color: "#b14bff", blurb: "Tone, habits, and replies. Persona lands when Awad fills it." },
  // { key: "shop.merch.tee", category: "merch", app: "Apixis", name: "Tee", xp: 2500, color: "#ffbd59", blurb: "Design coming. We'll fulfill when designs land." },
  // { key: "shop.merch.hoodie", category: "merch", app: "Apixis", name: "Hoodie", xp: 5000, color: "#ffbd59", blurb: "Design coming. We'll fulfill when designs land." },
  // { key: "shop.merch.sticker", category: "merch", app: "Apixis", name: "Sticker pack", xp: UNIT_XP, color: "#ffbd59", blurb: "Design coming. We'll fulfill when designs land." },
  // { key: "shop.merch.mug", category: "merch", app: "Apixis", name: "Mug", xp: 1500, color: "#ffbd59", blurb: "Design coming. We'll fulfill when designs land." },
] as const;

/**
 * Aliases resolve to one catalog row. Renoxis monthly is only
 * `renoxis.agent.monthly` — do not add a second 5,000 Ixis month key.
 * `renoxis.agent.monthly.10000` is the separate 10,000 Ixis post-intro month seat (no aliases).
 */
const catalogAliases: Record<string, string> = {
  "renoxis-activate": "renoxis.activate",
  "renoxis-monthly": "renoxis.agent.monthly",
  "renoxis.monthly": "renoxis.agent.monthly",
};

/** Redeem seats and Shop goods. Cash packs stay in pointPacks. */
export function findCatalogProduct(productKey: string) {
  const requested = productKey.trim();
  const key = catalogAliases[requested] ?? requested;
  return (
    redeemCatalog.find((item) => item.key === key) ??
    shopCatalog.find((item) => item.key === key)
  );
}

/** Access period in days for a catalog product, or null for a one-time unlock. */
export function entitlementDays(product: { key: string }): number | null {
  const days = (product as { days?: number }).days;
  return typeof days === "number" && days > 0 ? days : null;
}

export const meterCatalog = [
  { key: "ai.text", name: "AI text job", xp: 40, costXp: 10 },
  { key: "ai.image", name: "Image", xp: 150, costXp: 40 },
  { key: "ai.video", name: "Video clip", xp: 800, costXp: 250 },
  { key: "ai.ads", name: "Ad set", xp: 400, costXp: 120 },
] as const;
