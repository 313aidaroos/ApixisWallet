import { redeemCatalog, shopCatalog } from "@/lib/catalog";

/**
 * Where a new Ixis pack can be aimed after checkout.
 * Slugs are the `product` / `app` query values sister sites send.
 * There is no per-app balance. Redeem spends the Wallet ledger.
 */

const LABELS: Record<string, string> = {
  wallet: "Apixis Wallet",
  renoxis: "Renoxis",
  socixis: "Socixis",
  recovix: "Recovix",
  deduxis: "Deduxis",
  contentbot: "PersonalContentBot",
  apixis: "Apixis.dev",
  contraxis: "Contraxis",
  family: "Family",
  cixy: "Cixy",
  ethixis: "Ethixis",
};

const CATALOG_APP_SLUG: Record<string, string> = {
  Renoxis: "renoxis",
  Socixis: "socixis",
  Recovix: "recovix",
  Deduxis: "deduxis",
  PersonalContentBot: "contentbot",
  "Apixis.dev": "apixis",
  Apixis: "apixis",
  Contraxis: "contraxis",
  Family: "family",
  Cixy: "cixy",
};

const ALIASES: Record<string, string> = {
  wallet: "wallet",
  "apixis-wallet": "wallet",
  apixiswallet: "wallet",
  socixis: "socixis",
  renoxis: "renoxis",
  recovix: "recovix",
  deduxis: "deduxis",
  contraxis: "contraxis",
  contentbot: "contentbot",
  personalcontentbot: "contentbot",
  "personal-content-bot": "contentbot",
  apixis: "apixis",
  "apixis.dev": "apixis",
  apixisdev: "apixis",
  family: "family",
  cixy: "cixy",
  ethixis: "ethixis",
};

export type Destination = { slug: string; label: string };

export function appSlug(app: string) {
  return CATALOG_APP_SLUG[app] ?? app.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/**
 * The one app slug the ledger and entitlements use. Accepts catalog names ("PersonalContentBot"),
 * aliases ("personal-content-bot", "apixis.dev") and plain slugs ("qahwahworld").
 */
export function canonicalAppSlug(raw: string): string {
  const trimmed = raw.trim();
  const key = trimmed.toLowerCase();
  const compact = key.replace(/[\s_-]+/g, "");
  return ALIASES[key] ?? ALIASES[compact] ?? CATALOG_APP_SLUG[trimmed] ?? compact.replace(/[^a-z0-9]/g, "");
}

/** Apps that can send a customer to Buy Ixis before they have a catalog SKU. */
const EXTRA_DESTINATIONS: Destination[] = [{ slug: "ethixis", label: "Ethixis" }];

export function destinationChoices(): Destination[] {
  const seen = new Set<string>(["wallet"]);
  const items: Destination[] = [{ slug: "wallet", label: LABELS.wallet }];
  for (const item of [...redeemCatalog, ...shopCatalog]) {
    const slug = appSlug(item.app);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    items.push({ slug, label: LABELS[slug] ?? item.app });
  }
  for (const extra of EXTRA_DESTINATIONS) {
    if (seen.has(extra.slug)) continue;
    seen.add(extra.slug);
    items.push(extra);
  }
  return items;
}

export function resolveDestination(raw: string | null | undefined): Destination | null {
  const key = (raw ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (!key) return null;
  // Known aliases first, then any app that has SKUs in the catalog (lyrixis, rawixis, geoxis, …).
  const slug = ALIASES[key] ?? ALIASES[key.replace(/-/g, "")] ?? canonicalAppSlug(key);
  if (!slug) return null;
  return destinationChoices().find((item) => item.slug === slug) ?? null;
}

export function productsForDestination(slug: string) {
  return [...redeemCatalog, ...shopCatalog].filter((item) => appSlug(item.app) === slug);
}
