import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { POST as quotePost } from "../app/api/v1/quotes/route";
import { entitlementDays, findCatalogProduct, freeCatalog, redeemCatalog, shopCatalog } from "../lib/catalog";
import { productsForDestination } from "../lib/checkout/destinations";
import { isMonthlySku } from "../lib/subscriptions";

// 2026-10-04 (Grok, Socixis request, Awad approved): avatar base + website packs free; paid 90s/120s renders.
describe("Socixis catalog", () => {
  it("lists the avatar base and every website pack as free and never quotes them", () => {
    assert.deepEqual(
      freeCatalog.map((item) => item.key).sort(),
      [
        "shop.template.site.saas",
        "shop.template.site.shop",
        "socixis.avatar.base",
        "socixis.site.agency",
        "socixis.site.local",
        "socixis.site.portfolio",
        "socixis.site.restaurant",
        "socixis.site.saas",
        "socixis.site.shop",
      ],
    );
    for (const item of freeCatalog) {
      assert.equal(item.xp, 0, item.key);
      // reserve_xp rejects a zero amount, so a free item must never reach quote/reserve.
      assert.equal(findCatalogProduct(item.key), undefined, item.key);
      assert.ok(!redeemCatalog.some((p) => (p.key as string) === item.key), item.key);
      assert.ok(!shopCatalog.some((p) => (p.key as string) === item.key), item.key);
    }
  });

  it("sells the four paid avatar render tiers (45s/60s/90s/120s) as one-time consumables, no paid 30s", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    for (const [key, xp] of [
      ["socixis.avatar.render.45s", 1500],
      ["socixis.avatar.render.60s", 2000],
      ["socixis.avatar.render.90s", 3000],
      ["socixis.avatar.render.120s", 4000],
    ] as const) {
      const product = findCatalogProduct(key);
      assert.ok(product, key);
      assert.equal(product.xp, xp);
      assert.equal(product.app, "Socixis");
      assert.equal((product as { days?: number }).days, undefined, `${key} is per render, not a period`);
      assert.ok(socixis.includes(key), key);
    }
    // Free avatar videos are capped at 30s on the Socixis side; there is no paid 30s SKU.
    assert.equal(findCatalogProduct("socixis.avatar.render.30s"), undefined);
  });

  it("sells Content Studio image generation (socixis.image.generate) at 25 Ixis per image, as Socixis PR #67 sends it", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.image.generate");
    assert.ok(product, "socixis.image.generate");
    assert.equal(product.key, "socixis.image.generate");
    assert.equal(product.xp, 25);
    assert.equal(product.app, "Socixis");
    assert.equal((product as { days?: number }).days, undefined, "per image, not a period");
    assert.ok(socixis.includes("socixis.image.generate"));
  });

  it("sells Cixy Clips export (socixis.clips.export) at 200 Ixis per clip", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.clips.export");
    assert.ok(product, "socixis.clips.export");
    assert.equal(product.key, "socixis.clips.export");
    assert.equal(product.name, "Cixy Clips export");
    assert.equal(product.xp, 200);
    assert.equal(product.app, "Socixis");
    assert.equal("includes" in product ? product.includes : "", "One exported clip · $2 (per-use)");
    assert.equal((product as { days?: number }).days, undefined, "one-time export, not a period");
    assert.equal(findCatalogProduct("socixis-clips-export"), undefined);
    assert.equal(findCatalogProduct("socixis.clips.export.monthly"), undefined);
    assert.ok(socixis.includes("socixis.clips.export"));
  });

  it("sells Make a video (socixis.short.video) at 300 Ixis per short", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.short.video");
    assert.ok(product, "socixis.short.video");
    assert.equal(product.key, "socixis.short.video");
    assert.equal(product.name, "Make a video");
    assert.equal(product.xp, 300);
    assert.equal(product.app, "Socixis");
    assert.equal("includes" in product ? product.includes : "", "One 45s vertical short · $3.00 (per-use)");
    assert.equal((product as { days?: number }).days, undefined, "one-time short, not a period");
    assert.equal(findCatalogProduct("socixis-short-video"), undefined);
    assert.equal(findCatalogProduct("socixis.short.video.monthly"), undefined);
    assert.ok(socixis.includes("socixis.short.video"));
  });

  it("sells an extra post (socixis.posts.extra) at 100 Ixis", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.posts.extra");
    assert.ok(product, "socixis.posts.extra");
    assert.equal(product.key, "socixis.posts.extra");
    assert.equal(product.name, "Socixis extra post");
    assert.equal(product.xp, 100);
    assert.equal(product.app, "Socixis");
    assert.equal("includes" in product ? product.includes : "", "One extra post · $1 (per-use)");
    assert.equal((product as { days?: number }).days, undefined, "one-time post, not a period");
    assert.equal(findCatalogProduct("socixis-posts-extra"), undefined);
    assert.equal(findCatalogProduct("socixis.posts.extra.monthly"), undefined);
    assert.ok(socixis.includes("socixis.posts.extra"));
  });

  it("sells a Not Following Back scan (socixis.notfollowing.scan) at 500 Ixis", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.notfollowing.scan");
    assert.ok(product, "socixis.notfollowing.scan");
    assert.equal(product.key, "socixis.notfollowing.scan");
    assert.equal(product.name, "Socixis Not Following Back scan");
    assert.equal(product.xp, 500);
    assert.equal(product.app, "Socixis");
    assert.equal("includes" in product ? product.includes : "", "One Not Following Back scan · $4.99 (per-use)");
    assert.equal((product as { days?: number }).days, undefined, "one-time scan, not a period");
    assert.equal(findCatalogProduct("socixis-notfollowing-scan"), undefined);
    assert.equal(findCatalogProduct("socixis.notfollowing.scan.monthly"), undefined);
    assert.ok(socixis.includes("socixis.notfollowing.scan"));
  });

  it("sells Translate video dubbing by the started minute (socixis.dubbing.minute) at 150 Ixis", async () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.dubbing.minute");
    assert.ok(product, "socixis.dubbing.minute");
    assert.equal(product.key, "socixis.dubbing.minute");
    assert.equal(product.name, "Translate video minute");
    assert.equal(product.xp, 150);
    assert.equal(product.app, "Socixis");
    assert.equal("color" in product ? product.color : "", "#ff6bce");
    assert.equal("includes" in product ? product.includes : "", "One started minute per language · $1.50 (per-use)");
    assert.equal(entitlementDays(product), null);
    assert.equal((product as { days?: number }).days, undefined, "per started minute, not a period");
    assert.equal(findCatalogProduct("socixis-dubbing-minute"), undefined);
    assert.equal(findCatalogProduct("socixis.dubbing.minute.monthly"), undefined);
    assert.equal(isMonthlySku("socixis.dubbing.minute"), false);
    assert.ok(socixis.includes("socixis.dubbing.minute"));

    const quoted = await quotePost(
      new Request("http://localhost/api/v1/quotes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productKey: "socixis.dubbing.minute" }),
      }),
    );
    assert.equal(quoted.status, 200);
    const body = (await quoted.json()) as { productKey: string; app: string; name: string; xp: number; usdEquivalent: number };
    assert.equal(body.productKey, "socixis.dubbing.minute");
    assert.equal(body.app, "Socixis");
    assert.equal(body.name, "Translate video minute");
    assert.equal(body.xp, 150);
    assert.equal(body.usdEquivalent, 1.5);
  });

  it("sells same-voice clone setup (socixis.dubbing.voice_setup) at 500 Ixis, one time", async () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    const product = findCatalogProduct("socixis.dubbing.voice_setup");
    assert.ok(product, "socixis.dubbing.voice_setup");
    assert.equal(product.key, "socixis.dubbing.voice_setup");
    assert.equal(product.name, "Same-voice clone setup");
    assert.equal(product.xp, 500);
    assert.equal(product.app, "Socixis");
    assert.equal("color" in product ? product.color : "", "#ff6bce");
    assert.equal("includes" in product ? product.includes : "", "One-time same-voice clone setup · $5 (per-use)");
    assert.equal(entitlementDays(product), null);
    assert.equal((product as { days?: number }).days, undefined, "one-time setup, not a period");
    assert.equal(findCatalogProduct("socixis-dubbing-voice-setup"), undefined);
    assert.equal(findCatalogProduct("socixis.dubbing.voice_setup.monthly"), undefined);
    assert.equal(isMonthlySku("socixis.dubbing.voice_setup"), false);
    assert.ok(socixis.includes("socixis.dubbing.voice_setup"));

    const quoted = await quotePost(
      new Request("http://localhost/api/v1/quotes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productKey: "socixis.dubbing.voice_setup" }),
      }),
    );
    assert.equal(quoted.status, 200);
    const body = (await quoted.json()) as { productKey: string; app: string; name: string; xp: number; usdEquivalent: number };
    assert.equal(body.productKey, "socixis.dubbing.voice_setup");
    assert.equal(body.app, "Socixis");
    assert.equal(body.name, "Same-voice clone setup");
    assert.equal(body.xp, 500);
    assert.equal(body.usdEquivalent, 5);
  });

  it("still sells the Socixis products Socixis delivers: Autopilot, skins and the all-skins pack", () => {
    const socixis: string[] = productsForDestination("socixis").map((p) => p.key);
    for (const key of [
      "socixis.autopilot.monthly",
      "socixis.avatar.pack.all",
      ...["cartoon", "anime", "hero", "retro", "character", "digital"].map((s) => `socixis.avatar.skin.${s}`),
    ]) {
      assert.ok(findCatalogProduct(key), key);
      assert.ok(socixis.includes(key), key);
    }
  });

  it("every paid catalog price is positive (reserve_xp rejects 0)", () => {
    for (const item of [...redeemCatalog, ...shopCatalog]) assert.ok(item.xp > 0, item.key);
  });
});
