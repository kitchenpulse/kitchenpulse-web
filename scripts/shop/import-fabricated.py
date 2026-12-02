#!/usr/bin/env python3
"""
Import Kitchen Pulse fabrication catalogue items into the shop.

Source: the Kitchen Pulse product catalogue data
(/workspace/kitchen-pulse-catalogue/data.py, used to build
public/catalogue/Kitchen-Pulse-Product-Catalogue.pdf).

Items are quote-only: no price, no cart. Idempotent by slug.
"""
import html, json, os, re, shutil, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "data", "shop")
CATALOGUE_DATA = "/workspace/kitchen-pulse-catalogue/data.py"
ASSET_DIR = "/workspace/kitchen-pulse-catalogue/assets"
IMG_OUT = os.path.join(ROOT, "public", "shop-img")

SECTION = {
    "Work Tables & Prep Stations": "work-tables",
    "Sinks, Wash Stations & Gratings": "sink-units",
    "Cooking Ranges & Burners": "fabricated-cooking-ranges",
    "Tandoors, Grills & Barbecue": "fabricated-tandoors-grills",
    "Steam & Bulk Cooking": "fabricated-steam-bulk",
    "Bain Maries & Food Holding": "fabricated-holding",
    "Service & Display Counters": "service-counters",
    "Trolleys": "transport-trolleys",
    "Dining & Canteen Furniture": "dining-canteen-furniture",
}
SUB = {
    "Racks & Storage": "storage-racking",
    "Bar Fabrication": "fabricated-bar",
    "Dishwash Area": "dish-landing-table",
    "Exhaust & Fresh Air": "exhaust-ventilation-system",
}

def slugify(name: str) -> str:
    s = name.lower().replace("/", " ").replace("&", " and ")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s

def load_fab_pages():
    ns = {}
    src = open(CATALOGUE_DATA).read().split("COOK_PAGES")[0]
    exec(src, ns)
    return ns["FAB_PAGES"]

def items():
    out = []
    for page in load_fab_pages():
        title = page["title"]
        for block in page["blocks"]:
            cat = SUB.get(block.get("sub") or "") or SECTION.get(title)
            if not cat:
                raise SystemExit(f"no category mapping for {title!r} / {block.get('sub')!r}")
            for iid, name, desc, specs in block["items"]:
                out.append({"id": iid, "name": name, "desc": desc, "specs": list(specs), "category": cat})
    return out

def convert_image(src_jpg: str, dest_webp: str):
    from PIL import Image
    os.makedirs(os.path.dirname(dest_webp), exist_ok=True)
    im = Image.open(src_jpg)
    if im.mode not in ("RGB", "L"):
        im = im.convert("RGB")
    elif im.mode == "L":
        im = im.convert("RGB")
    im.save(dest_webp, "WEBP", quality=82, method=4)

def main():
    prods = json.load(open(os.path.join(DATA, "products.json")))
    by_slug = {p["slug"]: p for p in prods}
    existing_slugs = set(by_slug)
    added = 0
    for it in items():
        slug = slugify(it["name"])
        if slug in existing_slugs and not by_slug[slug].get("quoteOnly") and by_slug[slug].get("category") not in {
            it["category"], "work-tables", "sink-units", "service-counters", "storage-racking",
            "transport-trolleys", "dish-landing-table", "exhaust-ventilation-system",
            "wall-shelves", "dustbin", "fabricated-equipments",
        }:
            slug = "fabricated-" + slug
        src = os.path.join(ASSET_DIR, it["id"] + ".jpg")
        if not os.path.isfile(src):
            raise SystemExit(f"missing image {src}")
        rel = f"/shop-img/{slug}/0.webp"
        dest = os.path.join(ROOT, "public" + rel)
        if not os.path.isfile(dest):
            convert_image(src, dest)
        short = it["desc"].strip()
        spec_rows = []
        for i, s in enumerate(it["specs"]):
            # Catalogue bullets are already short facts (material, size guidance, features).
            if "SS 304" in s or s.startswith("SS "):
                spec_rows.append({"name": "Material", "value": s})
            elif "Custom" in s or "custom" in s:
                spec_rows.append({"name": "Size", "value": s})
            else:
                spec_rows.append({"name": "Feature" if i else "Details", "value": s})
        # de-dupe name keys
        seen = {}
        rows = []
        for row in spec_rows:
            n = row["name"]
            if n in seen:
                seen[n] += 1
                row = {"name": n, "value": row["value"]}
                # keep unique keys for the table
                row["name"] = n if seen[n] == 0 else f"{n} ({seen[n]})"
            else:
                seen[n] = 0
            rows.append(row)
        desc_html = (
            f"<p>{html.escape(short)}</p>"
            "<p>Sizes are made to order. Ping us for the price — we will quote this unit to your drawing.</p>"
        )
        product = {
            "slug": slug,
            "name": it["name"],
            "brand": "Kitchen Pulse",
            "ownBrand": True,
            "category": it["category"],
            "sku": None,
            "model": None,
            "price": None,
            "mrp": None,
            "gstRate": 18,
            "inStock": True,
            "quoteOnly": True,
            "images": [rel],
            "short": short,
            "descriptionHtml": desc_html,
            "specs": rows,
            "variants": [],
        }
        if slug in by_slug:
            # Refresh catalogue facts on re-run, keep slug.
            old = by_slug[slug]
            if old.get("quoteOnly") or old.get("price") is None:
                old.update(product)
            # else leave a pre-existing priced SKU alone; quoteOnly is applied later for the tree
            continue
        prods.append(product)
        by_slug[slug] = product
        existing_slugs.add(slug)
        added += 1
    json.dump(prods, open(os.path.join(DATA, "products.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"fabricated catalogue items: {len(items())}; newly added: {added}; total products: {len(prods)}")

if __name__ == "__main__":
    main()
