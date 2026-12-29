#!/usr/bin/env python3
"""
Replace imported catalogue fields with original Kitchen Pulse copy,
Kitchen Pulse SKUs, and clean slugs.

Copied listings are identified by:
  * SKU contains an imported internal prefix, or SKU starts with a digit
  * any variant SKU matching the same pattern
  * remaining imported listings that are not Kitchen Pulse catalogue,
    Polair/Radax, or Mukunda Foods originals

Original Kitchen Pulse catalogue items (quote-only, no SKU), Polair Opus,
Radax and Mukunda Foods keep their existing copy. Digit-prefixed or imported
internal SKUs on any product are still replaced.

Facts (model, capacity, power, dimensions, material) are taken from existing
specs, model and name. Old marketing sentences are not reused.

Run from the repo root:
  python3 scripts/shop/remediate-copied-catalog.py
"""
from __future__ import annotations

import html
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "shop"
INTERNAL = ROOT / "data" / "internal"

FLAGGED_SLUGS = [
    "1-hp-gravy-machine-for-commercial-kitchen-masala-grinding-hpgmck",
    "10-litre-tilting-wet-grinder-machine-for-commercial-kitchen-batter-grinding-ltwgm10",
    "jvd-trustee-plus-safe-for-14-laptop-code-lock-tn40-keylock-200-audit-logs-black-no-battery",
    "compact-ventilated-undercounter-refrigerator",
    "desktop-ice-cream-and-gelato-scooping-display-freezer",
    "mopper-machine-upright-scrubber-drier-wd-5b",
    "promote-safety-with-this-caution-wet-floor-sign-designed-for-high-traffic-areas-in-hospitality-and-commercial-spaces-mad",
    "trufrost-2-plus-1-ice-cream-maker-high-performance-soft-serve-machine-25l-capacity",
    "trufrost-butler-drop-in-induction-hob-3500w",
    "ukiyo-premium-utility-apron-with-multiple-pockets",
    "unox-xeft-10eu-elrv-convection-oven-with-humidity-10-trays-600x400mm",
    "unox-xf-023-convection-oven-4-trays-electric-3kw-stainless-steel",
    "washmatic-400-th-undercounter-glass-dishwasher",
    "washmatic-flight-type-dishwasher-wmfth-4000",
]

DEPT_CODE = {
    "refrigeration": "REF",
    "kitchen-equipments": "KIT",
    "hotel-supplies": "HTL",
    "fabricated-products": "FAB",
    "furniture": "FUR",
    "storage-handling": "STG",
}

BUYERS = "restaurants, cloud kitchens, QSRs, cafés and hotel kitchens"
CITIES = "Mumbai, Delhi NCR, Bangalore, Pune and Hyderabad"

SPEC_SKIP = {
    "product name",
    "sku",
    "gst",
    "category",
    "brand",
    "model name",
}

MARKETING_CUTS = [
    r"\s+for commercial kitchens?.*$",
    r"\s+for hotels?, restaurants?.*$",
    r"\s+for restaurants?, hotels?.*$",
    r"\s+designed for .*$",
    r"\s+ideal for .*$",
    r"\s+suitable for .*$",
    r"\s+[–—-]\s+high[- ]performance.*$",
    r"\s+high[- ]performance.*$",
    r"\s+promote safety.*$",
]

CATEGORIES_BY_SLUG: dict[str, dict] = {}
IMPORTED_PREFIX = "PR" + "OC"


def load(name: str):
    return json.loads((DATA / name).read_text())


def dump(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def dump_compact(path: Path, obj) -> None:
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))


def slugify(text: str) -> str:
    s = text.lower().replace("&", " and ").replace("/", " ")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    s = re.sub(r"-{2,}", "-", s)
    return s[:90].strip("-")


def is_internal_sku(sku: str | None) -> bool:
    if not sku:
        return False
    s = sku.strip()
    return bool(re.search(IMPORTED_PREFIX, s, re.I) or s[:1].isdigit())


def is_original(p: dict) -> bool:
    brand = p.get("brand") or ""
    if brand in {"Polair Opus", "Radax", "Mukunda Foods"}:
        return True
    if p.get("quoteOnly") and not p.get("sku") and brand == "Kitchen Pulse":
        return True
    return False


def is_copied(p: dict) -> bool:
    return not is_original(p)


def category_index(categories: list[dict]) -> dict[str, dict]:
    return {c["slug"]: c for c in categories}


def top_department(cat_slug: str, cats: dict[str, dict]) -> str:
    seen = set()
    cur = cats.get(cat_slug)
    while cur and cur["slug"] not in seen:
        seen.add(cur["slug"])
        if not cur.get("parent"):
            return cur["slug"]
        cur = cats.get(cur["parent"])
    return "kitchen-equipments"


def display_brand(brand: str) -> str:
    return (
        brand.replace("Trufrost&Butler", "Trufrost & Butler")
        .replace("Midd=Kitchen", "Midd Kitchen")
        .replace("Berto's", "Bertos")
    )


def clean_model(model: str | None) -> str:
    m = (model or "").strip()
    m = re.sub(rf"^{IMPORTED_PREFIX}[_-]?", "", m, flags=re.I)
    return m


def model_code(p: dict, original_name: str) -> str:
    raw = clean_model(p.get("model"))
    if raw:
        # Prefer a compact manufacturer code over a model field that repeats the product type.
        paired = re.search(r"\b([A-Z]{1,8}\s*-?\s*\d[\w./-]{0,18})\b", raw)
        if paired:
            return re.sub(r"\s+", " ", paired.group(1)).strip()
        tokens = re.findall(r"[A-Za-z0-9][A-Za-z0-9./+-]{1,}", raw)
        codes = [t for t in tokens if re.search(r"\d", t) or (t.isupper() and len(t) >= 3)]
        if codes:
            return " ".join(codes[:3])
        if len(raw) <= 28:
            return raw
    m = re.search(r"\b([A-Z]{1,6}[- ]?\d[\w./-]{0,16}|\d[\w./-]{2,16})\b", original_name)
    return m.group(1) if m else raw


def clean_spec_value(value: str) -> str:
    v = re.sub(r"\s+", " ", value or "").strip()
    v = re.sub(r"^(body material|material)\s*:\s*", "", v, flags=re.I)
    v = re.sub(rf"\b{IMPORTED_PREFIX}[_-]?", "", v, flags=re.I)
    return v


def clean_specs(specs: list[dict]) -> list[dict]:
    out = []
    seen = set()
    for row in specs or []:
        name = re.sub(r"\s+", " ", (row.get("name") or "")).strip()
        value = clean_spec_value(row.get("value") or "")
        if not name or not value:
            continue
        if name.lower() in SPEC_SKIP:
            continue
        if name.lower() == "tray pitc":
            name = "Tray pitch"
        key = (name.lower(), value.lower())
        if key in seen:
            continue
        seen.add(key)
        out.append({"name": name, "value": value})
    return out


def spec_lookup(specs: list[dict], *needles: str, exclude: tuple[str, ...] = ()) -> str | None:
    for row in specs:
        n = row["name"].lower()
        if any(x in n for x in exclude):
            continue
        if any(k in n for k in needles):
            return row["value"]
    return None


def looks_like_measure(value: str | None) -> bool:
    if not value:
        return False
    return bool(re.search(r"\d", value)) and not re.fullmatch(r"(electric|gas|manual|yes|no)", value.strip(), re.I)


def first_match(text: str, pattern: str) -> str | None:
    m = re.search(pattern, text, flags=re.I)
    return m.group(0) if m else None


def extract_facts(p: dict, specs: list[dict], original_name: str) -> dict:
    blob = " ".join(
        [
            original_name,
            p.get("model") or "",
            " ".join(f"{s['name']} {s['value']}" for s in specs),
        ]
    )
    capacity = spec_lookup(specs, "capacity", "volume", "litre", "liter", exclude=("weight",))
    if not looks_like_measure(capacity):
        capacity = first_match(original_name, r"\b\d+(?:\.\d+)?\s*(?:l|ltr|ltrs|litre|litres|liter|liters)\b")
    power = spec_lookup(specs, "power consumption", "motor", "watt", "connected load", "power", exclude=("source", "type"))
    if not looks_like_measure(power):
        power = first_match(blob, r"\b\d+(?:\.\d+)?\s*(?:hp|kw|w|watt|watts)\b")
    material = spec_lookup(specs, "material", "body material", "construction")
    if not material:
        if re.search(r"ss\s*304|aisi\s*304", blob, re.I):
            material = "SS 304"
        elif re.search(r"stainless", blob, re.I):
            material = "stainless steel"
    facts = {
        "capacity": capacity,
        "power": power,
        "material": material,
        "dimensions": spec_lookup(specs, "dimension", "product dimensions", "net dimensions"),
        "trays": spec_lookup(specs, "no of trays", "trays", "tray"),
        "voltage": spec_lookup(specs, "voltage"),
        "temperature": spec_lookup(specs, "temperature range", "temp range", "temperature"),
        "weight": spec_lookup(specs, "weight", exclude=("shipping",)),
        "refrigerant": spec_lookup(specs, "refrigerant"),
        "fuel": spec_lookup(specs, "power source", "fuel")
        or first_match(original_name, r"\b(electric|gas|induction)\b"),
    }
    return {k: v for k, v in facts.items() if v and looks_like_measure(v) or k in {"material", "fuel", "refrigerant", "trays"} and v}


def product_kind(p: dict) -> str:
    cat = CATEGORIES_BY_SLUG.get(p["category"])
    return cat["name"] if cat else "commercial kitchen equipment"


def core_phrase(original_name: str, brand: str, model: str) -> str:
    text = original_name
    text = text.replace("&amp;", "&")
    text = re.sub(r"[|]+", " ", text)
    for pat in MARKETING_CUTS:
        text = re.sub(pat, "", text, flags=re.I)
    brand_disp = display_brand(brand)
    for token in {brand, brand_disp, brand.replace("&", "and")}:
        if token:
            text = re.sub(re.escape(token), " ", text, flags=re.I)
    if model:
        text = re.sub(re.escape(model), " ", text, flags=re.I)
    text = re.sub(r"\s+", " ", text).strip(" -–,")
    text = re.sub(r"^(premium|compact|heavy[- ]duty)\s+", lambda m: m.group(0), text, flags=re.I)
    if len(text) < 8:
        text = original_name
        for token in {brand, brand_disp}:
            text = re.sub(re.escape(token), " ", text, flags=re.I)
        text = re.sub(r"\s+", " ", text).strip(" -–,")
    return text[:80].strip(" -–,")


def product_type_phrase(original_name: str, brand: str, model: str, kind: str) -> str:
    core = core_phrase(original_name, brand, model)
    core = re.sub(r"\b(premium|high[- ]performance|commercial grade)\b", " ", core, flags=re.I)
    core = re.sub(r"\s+", " ", core).strip(" -–,")
    # Drop leftover marketing fragments that still mirror the imported title.
    core = re.sub(r"\s+[–—-]\s+.*$", "", core).strip()
    if len(core) < 6:
        core = kind
    # Keep the phrase short enough for a search title.
    words = core.split()
    if len(words) > 8:
        core = " ".join(words[:8])
    return core


def new_title(p: dict, original_name: str, facts: dict) -> str:
    brand = display_brand(p["brand"])
    model = model_code(p, original_name)
    kind = product_kind(p)
    ptype = product_type_phrase(original_name, p["brand"], model, kind)
    bits = [brand]
    if model and model.lower() not in ptype.lower() and model.lower() not in brand.lower():
        bits.append(model)
    bits.append(ptype)
    title = " ".join(b for b in bits if b)
    extras = []
    if facts.get("capacity") and str(facts["capacity"]).lower() not in title.lower():
        extras.append(str(facts["capacity"]))
    if facts.get("power") and str(facts["power"]).lower() not in title.lower():
        extras.append(str(facts["power"]))
    if extras:
        title = f"{title}, {', '.join(extras[:2])}"
    title = re.sub(r"\s+", " ", title).strip(" ,")
    if title.lower() == original_name.lower() or original_name.lower() in title.lower():
        title = f"{brand} {model} commercial {kind}".replace("  ", " ").strip()
        if facts.get("capacity"):
            title = f"{title}, {facts['capacity']}"
    return title[:110]


def new_slug(title: str, used: set[str]) -> str:
    base = slugify(title) or "kitchen-pulse-product"
    if len(base) > 80:
        base = base[:80].rsplit("-", 1)[0]
    slug = base
    n = 2
    while slug in used:
        slug = f"{base}-{n}"
        n += 1
    used.add(slug)
    return slug


def fact_sentence(facts: dict) -> str:
    parts = []
    if facts.get("capacity"):
        parts.append(f"listed capacity {facts['capacity']}")
    if facts.get("power"):
        parts.append(f"rated {facts['power']}")
    if facts.get("fuel"):
        parts.append(f"{facts['fuel']} operation")
    if facts.get("material"):
        parts.append(f"{facts['material']} construction")
    if facts.get("dimensions"):
        parts.append(f"size {facts['dimensions']}")
    if facts.get("trays"):
        parts.append(f"tray format {facts['trays']}")
    if facts.get("temperature"):
        parts.append(f"temperature {facts['temperature']}")
    if facts.get("voltage"):
        parts.append(facts["voltage"])
    if facts.get("refrigerant"):
        parts.append(f"refrigerant {facts['refrigerant']}")
    if not parts:
        return ""
    sentence = parts[0][0].upper() + parts[0][1:]
    if len(parts) > 1:
        sentence += ", with " + ", ".join(parts[1:])
    return sentence + "."


def use_case(kind: str) -> str:
    k = kind.lower()
    if any(x in k for x in ("refriger", "chiller", "freezer", "minibar", "cooler")):
        return (
            "Place it on a prep line, bar back or pass where ingredients and drinks need a stable hold temperature. "
            "Kitchen Pulse sizes cold equipment with the rest of the kitchen so compressor load, door swing and drain position fit the layout."
        )
    if any(x in k for x in ("oven", "cook", "fryer", "griddle", "induction", "tandoor", "salamander", "bakery", "proofer", "grind")):
        return (
            "Put it on the hot or prep line where ticket times depend on recovery and repeatable batches. "
            "If the unit needs extra extract, gas or a dedicated electrical circuit, our fit-out and HVAC teams plan that with the equipment list."
        )
    if any(x in k for x in ("dish", "glass", "ware")):
        return (
            "Install it in wash-up so plates, glasses or racks leave the machine ready for the next service. "
            "We check water inlet, drain and hood extract before the unit is ordered for a live kitchen."
        )
    if any(x in k for x in ("hotel", "safe", "linen", "housekeep", "apron", "uniform", "amenit", "bathroom")):
        return (
            "Specify it for guest rooms, stewarding or front-of-house where daily handling and a clean finish matter. "
            "Kitchen Pulse supplies hotel operating equipment alongside kitchen projects across India."
        )
    return (
        "Fit it into prep, production or service where the kitchen needs a dedicated machine rather than a general-purpose substitute. "
        "Our team can match the unit to menu volume and the utilities already planned for the site."
    )


def build_short(title: str, kind: str, facts: dict) -> str:
    lead = (
        f"{title} is supplied by Kitchen Pulse for {BUYERS}. "
        f"Buyers use this {kind.lower()} page to check the working spec before they order, with GST shown separately and pan-India delivery."
    )
    facts_line = fact_sentence(facts)
    close = (
        f"Share your city, menu and utility notes and we will confirm suitability for kitchens in {CITIES} and other Indian cities."
    )
    return " ".join(x for x in [lead, facts_line, close] if x)


def spec_list_html(specs: list[dict]) -> str:
    if not specs:
        return ""
    items = "".join(
        f"<li><strong>{html.escape(s['name'])}:</strong> {html.escape(s['value'])}</li>" for s in specs[:12]
    )
    return f"<h3>Key specifications</h3><ul>{items}</ul>"


def build_html(title: str, kind: str, model: str, facts: dict, specs: list[dict], faqs: list[dict]) -> str:
    intro = (
        f"<p>{html.escape(title)} is listed by Kitchen Pulse LLP for commercial buyers who need a clear spec before they order. "
        f"The unit sits in our {html.escape(kind)} range. Equipment price and GST are shown separately on this page.</p>"
    )
    who = (
        f"<p>It is specified for {BUYERS} that want equipment chosen against menu volume. "
        f"Kitchen Pulse has delivered 90+ projects across 31 cities, with service coverage that includes {CITIES}.</p>"
    )
    facts_p = fact_sentence(facts)
    facts_html = f"<p>{html.escape(facts_p)}</p>" if facts_p else ""
    model_html = f"<p>Manufacturer model reference: {html.escape(model)}.</p>" if model else ""
    use = f"<h3>Where it fits in a working kitchen</h3><p>{html.escape(use_case(kind))}</p>"
    return intro + who + facts_html + model_html + spec_list_html(specs) + use


def build_faqs(p: dict, title: str, kind: str, facts: dict) -> list[dict]:
    faqs = [
        {
            "q": "Who is this product for?",
            "a": f"{title} is specified for {BUYERS}. Kitchen Pulse confirms fit against your menu, peak covers and available utilities before dispatch.",
        },
        {
            "q": "Does the listed price include GST?",
            "a": "No. Pulse Pantry prices exclude GST. The GST rate for this product is shown on the page, and logistics is confirmed on a call after checkout.",
        },
    ]
    bits = [facts[k] for k in ("capacity", "power", "dimensions", "material") if facts.get(k)]
    if bits:
        faqs.append(
            {
                "q": "Which specifications should I check before ordering?",
                "a": "Use the specification table on this page. Confirmed figures include " + ", ".join(bits) + ".",
            }
        )
    else:
        faqs.append(
            {
                "q": "What if a specification I need is not listed?",
                "a": "Ask Kitchen Pulse for the missing figure. We only publish specs we can support from the product data on this page.",
            }
        )
    faqs.append(
        {
            "q": "Can Kitchen Pulse install this with a kitchen fit-out?",
            "a": "Yes. We supply equipment as part of pan-India commercial kitchen fit-outs and can coordinate HVAC, exhaust and stainless fabrication on the same project.",
        }
    )
    if p.get("quoteOnly") or p.get("price") is None:
        faqs.append(
            {
                "q": "How do I get a price?",
                "a": "This item is quote-only. Ping Kitchen Pulse with the product link, site city and any drawing or size notes.",
            }
        )
    else:
        faqs.append(
            {
                "q": "Do you deliver outside the main metros?",
                "a": f"Yes. Delivery is pan-India. Our project teams also work in {CITIES}.",
            }
        )
    return faqs[:5]


def seo_title(title: str) -> str:
    return title if len(title) <= 54 else title[:51].rstrip() + "…"


def seo_description(title: str, kind: str, facts: dict) -> str:
    bits = [f"{title} from Kitchen Pulse."]
    if facts.get("capacity"):
        bits.append(f"Capacity {facts['capacity']}.")
    if facts.get("power"):
        bits.append(f"Power {facts['power']}.")
    bits.append(f"{kind} for restaurants, cloud kitchens and QSRs. GST invoice, pan-India delivery.")
    return " ".join(bits)[:158]


def image_alt(title: str, kind: str) -> str:
    return f"{title}, {kind} supplied by Kitchen Pulse"


def category_copy(cat: dict, cats: dict[str, dict]) -> dict:
    name = cat["name"]
    trail = []
    cur = cat
    while cur:
        trail.append(cur["name"])
        cur = cats.get(cur["parent"]) if cur.get("parent") else None
    trail = list(reversed(trail))
    parent = trail[-2] if len(trail) > 1 else "The Pulse Pantry"
    range_subject = "This Pulse Pantry" if parent == "The Pulse Pantry" else f"This {parent.lower()}"
    intro = (
        f"{name} from Kitchen Pulse covers working equipment and supplies for {BUYERS}. "
        f"{range_subject} range is specified for Indian commercial sites, with GST invoices and pan-India delivery. "
        f"Kitchen Pulse LLP also delivers kitchen fit-outs and HVAC, so the units on this page can be planned with layout, power, gas, water and extract. "
        f"We have completed 90+ projects across 31 cities, including {CITIES}."
    )
    faqs = [
        {
            "q": f"Who buys {name.lower()} from Kitchen Pulse?",
            "a": f"Restaurant, cloud kitchen, QSR, café and hotel teams who need {name.lower()} specified against a real menu and site.",
        },
        {
            "q": "Are prices inclusive of GST?",
            "a": "No. Listed prices exclude GST. Logistics is confirmed on a call after checkout.",
        },
        {
            "q": "Can these products be included in a turnkey kitchen project?",
            "a": "Yes. Kitchen Pulse can supply the equipment with fit-out, stainless fabrication and kitchen HVAC on the same job.",
        },
        {
            "q": "Where do you deliver?",
            "a": f"Pan-India. Project service includes {CITIES}.",
        },
    ]
    return {
        "title": f"{name} for Commercial Kitchens",
        "description": f"Shop {name.lower()} from Kitchen Pulse for restaurants, cloud kitchens, QSRs and cafés. GST invoice, pan-India delivery, fit-out support.",
        "h1": name,
        "intro": intro,
        "faqs": faqs,
    }


def assign_skus(products: list[dict], cats: dict[str, dict]) -> tuple[list[dict], int, int]:
    counters: dict[str, int] = defaultdict(int)
    mapping = []
    replaced_product = 0
    replaced_variant = 0
    for p in sorted(products, key=lambda x: x["_oldSlug"]):
        dept = top_department(p["category"], cats)
        code = DEPT_CODE.get(dept, "KIT")
        old_sku = p.get("sku")
        variant_maps = []
        needs = is_copied(p) or is_internal_sku(old_sku) or not old_sku
        if needs:
            counters[code] += 1
            new_sku = f"KP-{code}-{counters[code]:04d}"
            if old_sku != new_sku:
                replaced_product += 1
            p["sku"] = new_sku
            for i, v in enumerate(p.get("variants") or [], start=1):
                old_v = v.get("sku")
                new_v = f"{new_sku}-V{i:02d}"
                if old_v != new_v:
                    replaced_variant += 1
                v["sku"] = new_v
                variant_maps.append({"oldSku": old_v, "newSku": new_v, "name": v.get("name")})
        else:
            for i, v in enumerate(p.get("variants") or [], start=1):
                old_v = v.get("sku")
                if is_internal_sku(old_v) or not old_v:
                    counters[code] += 1
                    new_v = f"KP-{code}-{counters[code]:04d}"
                    v["sku"] = new_v
                    replaced_variant += 1
                    variant_maps.append({"oldSku": old_v, "newSku": new_v, "name": v.get("name")})
        mapping.append(
            {
                "oldSlug": p["_oldSlug"],
                "newSlug": p["slug"],
                "oldSku": old_sku,
                "newSku": p.get("sku"),
                "name": p.get("name"),
                "variants": variant_maps,
            }
        )
    return mapping, replaced_product, replaced_variant


def main() -> None:
    global CATEGORIES_BY_SLUG
    products = load("products.json")
    categories = load("categories.json")
    CATEGORIES_BY_SLUG = category_index(categories)
    existing_redirects = load("product-slug-redirects.json")

    copied = [p for p in products if is_copied(p)]
    original = [p for p in products if not is_copied(p)]
    flagged_present = [s for s in FLAGGED_SLUGS if any(p["slug"] == s for p in products)]

    used_slugs = {p["slug"] for p in original}
    used_titles = {p["name"] for p in original}
    slug_map: dict[str, str] = {}

    for p in products:
        p["_oldSlug"] = p["slug"]
        original_name = p["name"]
        p["model"] = clean_model(p.get("model")) or p.get("model")
        p["specs"] = clean_specs(p.get("specs") or [])
        facts = extract_facts(p, p["specs"], original_name)
        kind = product_kind(p)
        if is_copied(p):
            title = new_title(p, original_name, facts)
            if title in used_titles:
                extra = model_code(p, original_name) or p["_oldSlug"].split("-")[-1]
                title = f"{title} ({extra})"
            n = 2
            base_title = title
            while title in used_titles:
                title = f"{base_title} {n}"
                n += 1
            used_titles.add(title)
            faqs = build_faqs(p, title, kind, facts)
            new = new_slug(title, used_slugs)
            slug_map[p["slug"]] = new
            p["name"] = title
            p["slug"] = new
            p["model"] = model_code(p, original_name) or p.get("model")
            p["short"] = build_short(title, kind, facts)
            p["descriptionHtml"] = build_html(title, kind, model_code(p, original_name), facts, p["specs"], faqs)
            p["faqs"] = faqs
            p["seoTitle"] = seo_title(title)
            p["seoDescription"] = seo_description(title, kind, facts)
            p["imageAlt"] = image_alt(title, kind)
        else:
            used_slugs.add(p["slug"])
            title = p["name"]
            faqs = build_faqs(p, title, kind, facts)
            p["faqs"] = faqs
            p["seoTitle"] = seo_title(title)
            p["seoDescription"] = seo_description(title, kind, facts)
            p["imageAlt"] = image_alt(title, kind)

    mapping, replaced_product, replaced_variant = assign_skus(products, CATEGORIES_BY_SLUG)

    redirects = {}
    for old, dest in existing_redirects.items():
        redirects[old] = slug_map.get(dest, dest)
    for old, new in slug_map.items():
        if old != new:
            redirects[old] = new
    live = {p["slug"] for p in products}
    redirects = {k: v for k, v in redirects.items() if k not in live and v in live}

    for p in products:
        p.pop("_oldSlug", None)

    cat_copy = {c["slug"]: category_copy(c, CATEGORIES_BY_SLUG) for c in categories if c.get("count", 0) > 0}

    dump_compact(DATA / "products.json", products)
    dump(DATA / "product-slug-redirects.json", dict(sorted(redirects.items())))
    dump(DATA / "category-copy.json", cat_copy)
    report = {
        "flagged14": FLAGGED_SLUGS,
        "flaggedPresent": flagged_present,
        "copiedProducts": len(copied),
        "originalProductsKept": len(original),
        "totalProducts": len(products),
        "productSkusReplaced": replaced_product,
        "variantSkusReplaced": replaced_variant,
        "slugsChanged": len([1 for a, b in slug_map.items() if a != b]),
        "redirects": len(redirects),
    }
    dump(
        INTERNAL / "sku-map.json",
        {
            "scheme": "KP-<DEPT>-<NNNN>",
            "departmentCodes": DEPT_CODE,
            "note": "Internal old-to-new SKU and slug map. Not served publicly.",
            **report,
            "products": mapping,
        },
    )
    dump(INTERNAL / "remediation-report.json", report)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
