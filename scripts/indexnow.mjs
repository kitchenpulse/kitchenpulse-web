#!/usr/bin/env node
/**
 * Ping IndexNow (Bing, Yandex, Seznam, Naver) with every URL in the live sitemap.
 *
 *   node scripts/indexnow.mjs                  # dry run: prints what would be sent
 *   node scripts/indexnow.mjs --send           # actually submit (production only!)
 *   node scripts/indexnow.mjs --send --prefix /locations   # only URLs under a path
 *
 * Run it only after the pages are live on https://kitchenpulse.in, because the
 * search engines fetch https://kitchenpulse.in/<key>.txt to verify ownership.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "kitchenpulse.in";
const BASE = `https://${HOST}`;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const keyFile = readdirSync(join(root, "public")).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("No IndexNow key file found in /public");
const key = keyFile.replace(/\.txt$/, "");
const send = process.argv.includes("--send");
const prefixIdx = process.argv.indexOf("--prefix");
const prefix = prefixIdx > -1 ? process.argv[prefixIdx + 1] : "";

const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
let urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (prefix) urls = urls.filter((u) => u.startsWith(`${BASE}${prefix}`));
console.log(`${urls.length} URLs from ${BASE}/sitemap.xml${prefix ? ` under ${prefix}` : ""}`);

const liveKey = (await fetch(`${BASE}/${keyFile}`)).ok;
console.log(`Key file ${BASE}/${keyFile} reachable: ${liveKey}`);

if (!send) {
  console.log("Dry run. Re-run with --send once the site is live on production.");
  process.exit(0);
}
if (!liveKey) throw new Error("Key file is not live yet; deploy to production first.");

for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "User-Agent": "KitchenPulse-IndexNow/1.0",
    },
    body: JSON.stringify({ host: HOST, key, keyLocation: `${BASE}/${keyFile}`, urlList: batch }),
  });
  console.log(`Batch ${i / 10000 + 1}: HTTP ${res.status} (${batch.length} URLs)`);
}
