import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import {
  getDefaultSiteMediaMap,
  getSiteMediaExtension,
  hasExpectedSiteMediaSignature,
  isSiteMediaSlot,
  resolveSiteMediaMap,
  SITE_MEDIA_DEFINITIONS,
  SITE_MEDIA_SECTIONS,
} from "../src/lib/site-media/catalog.ts";

test("registers every editable photo position exactly once", () => {
  const keys = SITE_MEDIA_DEFINITIONS.map(({ key }) => key);

  assert.equal(keys.length, 19);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(
    new Set(SITE_MEDIA_DEFINITIONS.map(({ section }) => section)),
    new Set(SITE_MEDIA_SECTIONS),
  );
});

test("keeps active photo positions accepted by the database slot constraint", () => {
  const migrationsDirectory = new URL(
    "../supabase/migrations/",
    import.meta.url,
  );
  const constraintMigrations = readdirSync(migrationsDirectory)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) =>
      readFileSync(new URL(name, migrationsDirectory), "utf8"),
    )
    .filter((sql) => sql.includes("site_media_known_slot"));
  const migration = constraintMigrations.at(-1);

  assert.ok(migration, "expected a site_media_known_slot migration");
  const databaseSlots = [
    ...migration.matchAll(
      /'(team|home|structure|modality)-[a-z0-9-]+'/g,
    ),
  ].map(([match]) => match.slice(1, -1));
  const catalogSlots = SITE_MEDIA_DEFINITIONS.map(({ key }) => key);

  // Retired positions may remain stored so their history is preserved.
  for (const slot of catalogSlots) {
    assert.ok(databaseSlots.includes(slot), `database rejects active slot ${slot}`);
  }
});

test("keeps the Structure gallery synchronized with its editable slots", () => {
  const gallery = readFileSync(
    new URL("../src/components/structure-gallery.tsx", import.meta.url),
    "utf8",
  );
  const gallerySlots = [
    ...gallery.matchAll(/slot: "(structure-[a-z0-9-]+)"/g),
  ].map(([, slot]) => slot);
  const catalogSlots = SITE_MEDIA_DEFINITIONS.filter(
    ({ section }) => section === "Estrutura",
  ).map(({ key }) => key);

  assert.equal(gallerySlots.length, 8);
  assert.deepEqual(gallerySlots, catalogSlots);
});

test("keeps a local fallback for every editable position", () => {
  const defaults = getDefaultSiteMediaMap();

  for (const definition of SITE_MEDIA_DEFINITIONS) {
    assert.match(definition.defaultSrc, /^\/images\//);
    assert.equal(
      existsSync(
        new URL(`../public${definition.defaultSrc}`, import.meta.url),
      ),
      true,
      `missing fallback file for ${definition.key}`,
    );
    assert.equal(defaults[definition.key], definition.defaultSrc);
    assert.ok(definition.alt.length > 10);
    assert.ok(definition.recommendation.length > 10);
  }
});

test("accepts known overrides and ignores unknown database rows", () => {
  const resolved = resolveSiteMediaMap([
    {
      slot: "team-gett-lima",
      url: "https://example.supabase.co/storage/gett.jpg",
    },
    { slot: "not-a-real-slot", url: "https://example.com/ignored.jpg" },
    { slot: "team-vinicius-alves", url: "https://example.com/retired.jpg" },
    { slot: "team-wallacy", url: "   " },
  ]);

  assert.equal(
    resolved["team-gett-lima"],
    "https://example.supabase.co/storage/gett.jpg",
  );
  assert.equal(
    resolved["team-wallacy"],
    "/images/hero-beach-tennis-wallacy.png",
  );
  assert.equal(isSiteMediaSlot("team-gett-lima"), true);
  assert.equal(isSiteMediaSlot("structure-sand-courts-invitation"), true);
  assert.equal(isSiteMediaSlot("not-a-real-slot"), false);
  assert.equal(isSiteMediaSlot("team-vinicius-alves"), false);
  assert.equal(Object.hasOwn(resolved, "team-vinicius-alves"), false);
});

test("derives immutable file extensions from validated MIME types", () => {
  assert.equal(getSiteMediaExtension("image/jpeg"), "jpg");
  assert.equal(getSiteMediaExtension("image/png"), "png");
  assert.equal(getSiteMediaExtension("image/webp"), "webp");
});

test("verifies JPEG, PNG and WebP signatures before publishing", () => {
  assert.equal(
    hasExpectedSiteMediaSignature(
      new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
      "image/jpeg",
    ),
    true,
  );
  assert.equal(
    hasExpectedSiteMediaSignature(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      "image/png",
    ),
    true,
  );
  assert.equal(
    hasExpectedSiteMediaSignature(
      new Uint8Array([
        0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
      ]),
      "image/webp",
    ),
    true,
  );
  assert.equal(
    hasExpectedSiteMediaSignature(
      new TextEncoder().encode("<svg onload=alert(1)></svg>"),
      "image/png",
    ),
    false,
  );
});
