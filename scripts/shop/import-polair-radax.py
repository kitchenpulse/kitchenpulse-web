#!/usr/bin/env python3
"""
Import the Polair Opus refrigeration range and the Radax Speed Oven into the shop.

Sources
  * Polair Opus product catalogue (6 pages) and Radax Speed Oven brochure (4 pages):
    specifications, model numbers and photos.
  * Bakery & HoReCa Business Expo (Mumbai) price list: customer price per model, INR, excl. GST.
    Only the customer price column is used here.
  * Models in the catalogue without a price in the list are added as quote-only ("Ping us for the price").

Image sources are transparent PNGs cut out of the catalogue PDFs (PyMuPDF) in
/workspace/polair-radax-src/xp and /workspace/polair-radax-src/xr. Idempotent by slug.
"""
import json, os, re, html
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "data", "shop")
IMG_OUT = os.path.join(ROOT, "public", "shop-img")
SRC = "/workspace/polair-radax-src"

def slugify(name):
    s = name.lower().replace("/", " ").replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def make_image(src, dest):
    im = Image.open(src).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    alpha = im.getchannel("A")
    bb = alpha.point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, im.width, im.height)
    im = Image.alpha_composite(bg, im).convert("RGB").crop(bb)
    box = 880
    s = box / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    canvas = Image.new("RGB", (1000, 1000), (255, 255, 255))
    canvas.paste(im, ((1000 - im.width) // 2, (1000 - im.height) // 2))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    canvas.save(dest, "WEBP", quality=84, method=4)

# model, name suffix, price (INR excl. GST, customer price), category, also, image, specs
C = "Chiller"
PRODUCTS = [
  # ---- Professional Series: upright
  dict(model="GN 700 2D C", desc="700 L Upright Chiller", price=71000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_2.png", series="Professional Series",
       cap="700 L", spec=[("Temperature range","0 to +6 °C"),("Dimensions (W × D × H)","697 × 925 × 1960 mm"),("Power","350 W"),("Current / phase","2.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","4"),("Shelf size","530 × 650 mm (GN 2/1)"),("Max shelf load","40 kg"),("Castors or legs","4 legs"),("Net / gross weight","114 / 139 kg")]),
  dict(model="GN 700 2D F", desc="700 L Upright Freezer", price=90000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_1.png", series="Professional Series",
       cap="700 L", spec=[("Temperature range","-18 to -24 °C"),("Dimensions (W × D × H)","735 × 960 × 1996 mm"),("Power","950 W"),("Current / phase","3.0 A / 1 ph"),("Insulation thickness","61 mm"),("No. of doors","2"),("No. of shelves","4"),("Shelf size","530 × 650 mm (GN 2/1)"),("Max shelf load","40 kg"),("Castors or legs","4 legs"),("Net / gross weight","128 / 152 kg")]),
  dict(model="GN 1400 4D C", desc="1400 L Upright Chiller", price=110000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_0.png", series="Professional Series",
       cap="1400 L", spec=[("Temperature range","0 to +6 °C"),("Dimensions (W × D × H)","1402 × 925 × 1960 mm"),("Power","550 W"),("Current / phase","3.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","4"),("No. of shelves","8"),("Shelf size","530 × 650 mm (GN 2/1)"),("Max shelf load","40 kg"),("Castors or legs","6 legs"),("Net / gross weight","184 / 218 kg")]),
  dict(model="GN 1400 4D F", desc="1400 L Upright Freezer", price=147000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_0.png", series="Professional Series",
       cap="1400 L", spec=[("Temperature range","-18 to -24 °C"),("Dimensions (W × D × H)","1402 × 925 × 1960 mm"),("Power","2000 W"),("Current / phase","5.5 A / 1 ph"),("Insulation thickness","61 mm"),("No. of doors","4"),("No. of shelves","8"),("Shelf size","530 × 650 mm (GN 2/1)"),("Max shelf load","40 kg"),("Castors or legs","6 legs"),("Net / gross weight","217 / 247 kg")]),
  dict(model="GN 700 FC", desc="700 L Combo Chiller / Freezer", price=120000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_3.png", series="Professional Series",
       cap="700 L", spec=[("Temperature range","0 to +6 °C (chiller) and -18 to -24 °C (freezer)"),("Dimensions (W × D × H)","735 × 960 × 1996 mm"),("Power","600 W"),("Current / phase","4.0 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","4"),("Shelf size","530 × 650 mm"),("Max shelf load","40 kg"),("Castors or legs","4 legs"),("Net / gross weight","130 / 155 kg")]),
  dict(model="GN 1400 FC", desc="1400 L Combo Chiller / Freezer", price=130000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p2_0.png", series="Professional Series",
       cap="1400 L", spec=[("Temperature range","0 to +6 °C (chiller) and -18 to -24 °C (freezer)"),("Dimensions (W × D × H)","1402 × 925 × 1960 mm"),("Power","900 W"),("Current / phase","6.0 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","8"),("Shelf size","530 × 650 mm"),("Max shelf load","40 kg"),("Castors or legs","6 legs"),("Net / gross weight","219 / 249 kg")]),
  # ---- Professional Series: undercounter
  dict(model="GN 2D C", desc="2 Door Undercounter Chiller", price=65000, cat="undercounter-refrigerators", also=[], img="xp/p3_1.png", series="Professional Series",
       spec=[("Temperature range","-2 to +10 °C"),("Dimensions (W × D × H)","1200 × 705 × 850/910 mm"),("Power","350 W"),("Current / phase","3.0 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","2"),("Shelf size","576 × 324 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","130 / 150 kg")]),
  dict(model="GN 3D C", desc="3 Door Undercounter Chiller", price=85000, cat="undercounter-refrigerators", also=[], img="xp/p3_0.png", series="Professional Series",
       spec=[("Temperature range","-2 to +10 °C"),("Dimensions (W × D × H)","1628 × 705 × 850/910 mm"),("Power","350 W"),("Current / phase","3.0 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","3"),("No. of shelves","3"),("Shelf size","576 × 324 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","150 / 175 kg")]),
  dict(model="GN 2D F", desc="2 Door Undercounter Freezer", price=90000, cat="undercounter-freezer", also=[], img="xp/p3_1.png", series="Professional Series",
       spec=[("Temperature range","-18 to -24 °C"),("Dimensions (W × D × H)","1200 × 705 × 850/910 mm"),("Power","550 W"),("Current / phase","3.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","2"),("Shelf size","576 × 324 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","130 / 150 kg")]),
  dict(model="GN 3D F", desc="3 Door Undercounter Freezer", price=100000, cat="undercounter-freezer", also=[], img="xp/p3_0.png", series="Professional Series",
       spec=[("Temperature range","-18 to -24 °C"),("Dimensions (W × D × H)","1628 × 705 × 850/910 mm"),("Power","550 W"),("Current / phase","3.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","3"),("No. of shelves","3"),("Shelf size","576 × 324 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","150 / 175 kg")]),
  # ---- Professional Series: prep counters
  dict(model="GN 2D PC", desc="2 Door Preparation Counter", price=110000, cat="refrigerated-prep-tables", also=["undercounter-refrigerators"], img="xp/p3_3.png", series="Professional Series",
       spec=[("Temperature range","0 to +10 °C"),("Dimensions (W × D × H)","1200 × 705 × 850/1040 mm"),("Power","350 W"),("Current / phase","2.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","2"),("Shelf size","576 × 324 mm"),("GN 1/3 slots in display case","6"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","130 / 150 kg")]),
  dict(model="GN 3D PC", desc="3 Door Preparation Counter", price=120000, cat="refrigerated-prep-tables", also=["undercounter-refrigerators"], img="xp/p3_2.png", series="Professional Series",
       spec=[("Temperature range","0 to +10 °C"),("Dimensions (W × D × H)","1628 × 705 × 850/1040 mm"),("Power","350 W"),("Current / phase","3.0 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","3"),("No. of shelves","3"),("Shelf size","576 × 324 mm"),("GN 1/3 slots in display case","9"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","150 / 175 kg")]),
  # ---- AK series
  dict(model="AK 50 C", desc="500 L Upright Chiller with Polymer Coat", price=55000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p4_3.png", series="AK Series",
       cap="500 L", spec=[("Temperature range","0 to +6 °C"),("Dimensions (W × D × H)","697 × 695 × 1960 mm"),("Power","350 W"),("Current / phase","2.5 A / 1 ph"),("No. of doors","1"),("No. of shelves","4"),("Shelf size","595 × 455 mm"),("Net / gross weight","95 / 114 kg")]),
  dict(model="AK 50 F", desc="500 L Upright Freezer with Polymer Coat", price=65000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p4_3.png", series="AK Series",
       cap="500 L", spec=[("Temperature range","-18 to -24 °C"),("Dimensions (W × D × H)","697 × 695 × 1960 mm"),("Power","550 W"),("Current / phase","3.5 A / 1 ph"),("No. of doors","1"),("No. of shelves","4"),("Shelf size","595 × 455 mm"),("Net / gross weight","102 / 121 kg")]),
  dict(model="AK 100 C", desc="1000 L Upright Chiller with Polymer Coat", price=80000, cat="reach-in-refrigerators-freezers", also=[], img="xp/p4_2.png", series="AK Series",
       cap="1000 L", spec=[("Temperature range","0 to +6 °C"),("Dimensions (W × D × H)","1402 × 695 × 1960 mm"),("Power","550 W"),("Current / phase","3.5 A / 1 ph"),("No. of doors","2"),("No. of shelves","8"),("Shelf size","595 × 455 mm"),("Net / gross weight","155 / 184 kg")]),
  dict(model="AK 2D C", desc="2 Door Undercounter Chiller with Polymer Coat and SS Top", price=65000, cat="undercounter-refrigerators", also=[], img="xp/p4_0.png", series="AK Series",
       spec=[("Temperature range","-2 to +10 °C"),("Dimensions (W × D × H)","1200 × 705 × 850/910 mm"),("Power","350 W"),("Current / phase","3.0 A / 1 ph"),("No. of doors","2"),("No. of shelves","2"),("Shelf size","576 × 324 mm"),("Net / gross weight","130 / 150 kg")]),
  dict(model="AK 3D C", desc="3 Door Undercounter Chiller with Polymer Coat and SS Top", price=71000, cat="undercounter-refrigerators", also=[], img="xp/p4_1.png", series="AK Series",
       spec=[("Temperature range","-2 to +10 °C"),("Dimensions (W × D × H)","1628 × 705 × 850/910 mm"),("Power","350 W"),("Current / phase","3.0 A / 1 ph"),("No. of doors","3"),("No. of shelves","3"),("Shelf size","576 × 324 mm"),("Net / gross weight","150 / 175 kg")]),
  # ---- Bar counters (back bar)
  dict(model="BB 2D", desc="2 Door Back Bar Cooler", price=50000, cat="bar-beverage-refrigeration", also=["undercounter-refrigerators"], img="xp/p1_1.png", series="Professional Series",
       spec=[("Temperature range","+1 to +10 °C"),("Dimensions (W × D × H)","900 × 520 × 850 mm"),("Power","250 W"),("Current / phase","2.6 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","4"),("Shelf size","400 × 360 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","75 / 100 kg")]),
  dict(model="BB 3D", desc="3 Door Back Bar Cooler", price=60000, cat="bar-beverage-refrigeration", also=["undercounter-refrigerators"], img="xp/p3_5.png", series="Professional Series",
       spec=[("Temperature range","+1 to +10 °C"),("Dimensions (W × D × H)","1350 × 520 × 850 mm"),("Power","250 W"),("Current / phase","3.5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","3"),("No. of shelves","6"),("Shelf size","400 × 360 mm"),("Max shelf load","25 kg"),("Castors or legs","6 legs")]),
  # ---- Visi coolers
  dict(model="Visi 200", desc="200 L Visi Cooler", price=30000, cat="visi-coolers", also=["bar-beverage-refrigeration"], img="xp/p5_5.png", series="Visi Coolers",
       cap="200 L", spec=[("Temperature range","up to +7 °C"),("Dimensions (W × D × H)","395 × 485 × 2000 mm"),("Facing (0.5 L cans per shelf)","4"),("No. of shelves","4"),("Power","230 W"),("Net weight","72 kg")]),
  dict(model="Visi 400", desc="400 L Visi Cooler", price=33000, cat="visi-coolers", also=["bar-beverage-refrigeration"], img="xp/p5_6.png", series="Visi Coolers",
       cap="400 L", spec=[("Temperature range","up to +7 °C"),("Dimensions (W × D × H)","590 × 590 × 2015 mm"),("Facing (0.5 L cans per shelf)","7"),("No. of shelves","4"),("Power","300 W"),("Net weight","90 kg")]),
  dict(model="Visi 1000", desc="1000 L Visi Cooler", price=83000, cat="visi-coolers", also=["bar-beverage-refrigeration"], img="xp/p5_3.png", series="Visi Coolers",
       cap="1000 L", spec=[("Temperature range","up to +7 °C"),("Dimensions (W × D × H)","902 × 785 × 2150 mm"),("Facing (0.5 L cans per shelf)","8"),("No. of shelves","4"),("Power","540 W"),("Net weight","180 kg")]),
  # ---- Pastry showcases
  dict(model="FG 02", desc="2 Feet Flat Glass Pastry Display", price=75000, cat="cake-pastry-display-cabinets", also=[], img="xp/p5_0.png", series="Pastry Showcase",
       spec=[("Temperature range","0 to +7 °C"),("Dimensions (W × D × H)","640 × 695 × 1310 mm"),("No. of shelves","Base + 3"),("Power","400 W"),("Net weight","122 kg")]),
  dict(model="FG 03", desc="3 Feet Flat Glass Pastry Display", price=80000, cat="cake-pastry-display-cabinets", also=[], img="xp/p5_0.png", series="Pastry Showcase",
       spec=[("Temperature range","0 to +7 °C"),("Dimensions (W × D × H)","880 × 695 × 1310 mm"),("No. of shelves","Base + 3"),("Power","600 W"),("Net weight","142 kg")]),
  dict(model="FG 04", desc="4 Feet Flat Glass Pastry Display", price=90000, cat="cake-pastry-display-cabinets", also=[], img="xp/p5_2.png", series="Pastry Showcase",
       spec=[("Temperature range","0 to +7 °C"),("Dimensions (W × D × H)","1330 × 695 × 1310 mm"),("No. of shelves","Base + 3"),("Power","600 W"),("Net weight","174 kg")]),
  # ---- Blast freezers
  dict(model="GN 5 BF", desc="5 Tray Blast Freezer", price=245000, cat="blast-freezers", also=[], img="xp/p6_2.png", series="Blast Freezer",
       spec=[("Tray capacity","5 × GN 1/1 or EN 40 × 60"),("Dimensions (W × D × H)","800 × 800 × 920 mm"),("Chilling","+90 to +3 °C in 90 min"),("Cooled product weight","20 kg"),("Freezing","+90 to -18 °C in 240 min"),("Lowest chamber temperature","down to -35 °C"),("Guides","Universal for GN 1/1 and EN 40 × 60"),("Power supply","230 V / 50 Hz"),("Power","800 W")]),
  dict(model="GN 7 BF", desc="7 Tray Blast Freezer", price=None, cat="blast-freezers", also=[], img="xp/p6_0.png", series="Blast Freezer",
       spec=[("Tray capacity","7 × GN 1/1 or EN 40 × 60"),("Dimensions (W × D × H)","800 × 800 × 1620 mm"),("Chilling","+90 to +3 °C in 90 min"),("Cooled product weight","35 kg"),("Freezing","+90 to -18 °C in 240 min"),("Lowest chamber temperature","down to -35 °C"),("Guides","Universal for GN 1/1 and EN 40 × 60"),("Power supply","400 V / 50 Hz"),("Power","1300 W")]),
  dict(model="GN 10 BF", desc="10 Tray Blast Freezer", price=300000, cat="blast-freezers", also=[], img="xp/p6_0.png", series="Blast Freezer",
       spec=[("Tray capacity","10 × GN 1/1 or EN 40 × 60"),("Dimensions (W × D × H)","800 × 800 × 1620 mm"),("Chilling","+90 to +3 °C in 90 min"),("Cooled product weight","35 kg"),("Freezing","+90 to -18 °C in 240 min"),("Lowest chamber temperature","down to -35 °C"),("Guides","Universal for GN 1/1 and EN 40 × 60"),("Power supply","400 V / 50 Hz"),("Power","1300 W")]),
  dict(model="GN 15 BF", desc="15 Tray Blast Freezer", price=450000, cat="blast-freezers", also=[], img="xp/p6_0.png", series="Blast Freezer",
       spec=[("Tray capacity","15 × GN 1/1 or EN 40 × 60"),("Dimensions (W × D × H)","800 × 800 × 1910 mm"),("Chilling","+90 to +3 °C in 90 min"),("Cooled product weight","65 kg"),("Freezing","+90 to -18 °C in 240 min"),("Lowest chamber temperature","down to -35 °C"),("Guides","Universal for GN 1/1 and EN 40 × 60"),("Power supply","400 V / 50 Hz"),("Power","2700 W")]),
  # ---- Saladette (catalogue only, no price in the list)
  dict(model="Saladette", desc="Saladette Refrigerated Prep Counter", price=None, cat="refrigerated-prep-tables", also=["undercounter-refrigerators"], img="xp/p3_4.png", series="Professional Series", name_override="Polair Opus Saladette Refrigerated Prep Counter",
       spec=[("Temperature range","0 to +10 °C"),("Dimensions (W × D × H)","900 × 700 × 850 mm"),("Power","350 W"),("Current / phase","5 A / 1 ph"),("Insulation thickness","43 mm"),("No. of doors","2"),("No. of shelves","2"),("Shelf size","576 × 324 mm"),("Max shelf load","25 kg"),("Castors or legs","4 legs"),("Net / gross weight","100 / 125 kg")]),
]

def polair_product(d):
    model = d["model"]
    name = d.get("name_override") or f"Polair Opus {model} – {d['desc']}"
    slug = slugify(name)
    cap = d.get("cap")
    spec = [("Model", model), ("Series", d["series"])]
    if cap: spec.append(("Capacity", cap))
    spec += d["spec"]
    specs = [{"name": n, "value": v} for n, v in spec]
    temp = next((v for n, v in d["spec"] if n == "Temperature range"), None)
    dim = next(v for n, v in d["spec"] if n == "Dimensions (W × D × H)")
    if temp:
        short = f"Polair Opus {model}, {d['desc']} ({d['series']}). Temperature {temp}. Size {dim}."
    else:
        trays = next(v for n, v in d["spec"] if n == "Tray capacity")
        short = f"Polair Opus {model}, {d['desc']}. Tray capacity {trays}, chamber down to -35 °C. Size {dim}."
    feats = "".join(f"<li><strong>{html.escape(n)}:</strong> {html.escape(v)}</li>" for n, v in d["spec"])
    desc = (
        "<h5><strong>Specifications:</strong></h5><ul>" + feats + "</ul>"
        f"<p>The <strong>Polair Opus {html.escape(model)}</strong> is a {html.escape(d['desc'])} from the Polair Opus {html.escape(d['series'])}, "
        "supplied by Kitchen Pulse for restaurants, cafés, bakeries and hotel kitchens.</p>"
        "<p>Product photo is the catalogue image for this range. Prices exclude GST; transportation is extra at actuals.</p>"
    )
    prod = {
        "slug": slug, "name": name, "brand": "Polair Opus", "ownBrand": False,
        "category": d["cat"], "sku": re.sub(r"[^A-Za-z0-9]+", "-", model).strip("-").upper(),
        "model": model, "price": d["price"], "mrp": None, "gstRate": 18, "inStock": True,
        "images": [f"/shop-img/{slug}/0.webp"], "short": short, "descriptionHtml": desc,
        "specs": specs, "variants": [],
    }
    if d["also"]: prod["categories"] = list(d["also"])
    if d["price"] is None:
        prod["quoteOnly"] = True
        prod["quoteNote"] = "Standard model. Price on request."
    return prod

RADAX = dict(
    slug="radax-speed-oven-cis-35",
    name="Radax Speed Oven CIS 35 – Compact High-Speed Oven (2.4\" LCD, 100 Programs)",
    spec=[("Model","CIS 35"),("Type","Speed oven (convection with 3D impingement)"),("Display","2.4\" IPS LCD"),("Colour","Black"),("Fan speeds","5"),("Max. cooking temperature","260 °C"),("Cooking programs","100"),("Chimney","20 mm, open"),("Max. tray load","3 kg"),("Size incl. handle (W × D × H)","460 × 655 × 525 mm"),("Power","3.4 kW"),("Voltage","220–240 V / 50/60 Hz"),("Weight","36 kg"),("Connectivity","USB 2.0 / Wi-Fi"),("Internal catalytic filter","Optional")],
)

def radax_product():
    d = RADAX
    feats = "".join(f"<li><strong>{html.escape(n)}:</strong> {html.escape(v)}</li>" for n, v in d["spec"])
    desc = (
        "<h5><strong>Features:</strong></h5><ul>"
        "<li>Convection cooking with 5 fan speeds to adjust airflow.</li>"
        "<li>3D impingement: directed hot-air jets intensify browning.</li>"
        "<li>Ventless operation available with the optional internal catalytic filter (no vapour, no smoke).</li>"
        "<li>Space-saving design: 460 mm width for hot food in a compact footprint.</li>"
        "<li>100 cooking programs, 2.4\" IPS LCD, USB 2.0 and Wi-Fi.</li>"
        "</ul>"
        "<h5><strong>Typical cooking times (preheated oven, minutes):</strong></h5><ul>"
        "<li>Pizza: 1:45–2:50</li><li>Sandwich: 0:45–1:30</li><li>Chicken wrap: 1:30–2:00</li><li>Chicken nuggets: 2:00</li></ul>"
        "<p>The <strong>Radax Speed Oven</strong> is built for fast, precise and consistent hot food service, with a 2–3 minute cycle for hot and fresh food. "
        "It suits bars and cafeterias, petrol stations and convenience stores, quick-service restaurants, healthcare facilities, hotel room service, stadiums and theatres, and kiosks and food trucks.</p>"
        "<p>Cooking times are for a preheated oven and actual timing varies with the product. Prices exclude GST; transportation is extra at actuals.</p>"
        "<h5><strong>Technical specifications:</strong></h5><ul>" + feats + "</ul>"
    )
    return {
        "slug": d["slug"], "name": d["name"], "brand": "Radax", "ownBrand": False,
        "category": "high-speed-ovens", "sku": "CIS-35", "model": "CIS 35",
        "price": 235000, "mrp": None, "gstRate": 18, "inStock": True,
        "images": [f"/shop-img/{d['slug']}/0.webp"],
        "short": "Radax Speed Oven CIS 35: 2.4\" IPS LCD, 100 programs, 5 fan speeds, up to 260 °C, 3.4 kW. Compact 460 mm wide body. Optional catalytic filter for ventless use.",
        "descriptionHtml": desc,
        "specs": [{"name": n, "value": v} for n, v in d["spec"]],
        "variants": [],
    }

def main():
    path = os.path.join(DATA, "products.json")
    prods = json.load(open(path))
    by_slug = {p["slug"]: i for i, p in enumerate(prods)}
    ov_path = os.path.join(DATA, "category-overrides.json")
    ov = json.load(open(ov_path))
    new = []
    for d in PRODUCTS:
        p = polair_product(d)
        make_image(os.path.join(SRC, d["img"]), os.path.join(IMG_OUT, p["slug"], "0.webp"))
        new.append((p, d["cat"], d["also"]))
    rp = radax_product()
    make_image(os.path.join(SRC, "xr/r1_2.png"), os.path.join(IMG_OUT, rp["slug"], "0.webp"))
    new.append((rp, "high-speed-ovens", []))
    added = 0
    for p, cat, also in new:
        if p["slug"] in by_slug: prods[by_slug[p["slug"]]] = p
        else: prods.append(p); added += 1
        entry = {"primary": cat}
        if also: entry["also"] = also
        ov[p["slug"]] = entry
    json.dump(prods, open(path, "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(ov, open(ov_path, "w"), indent=1, ensure_ascii=False)
    print(f"added {added}, total {len(prods)}")

if __name__ == "__main__":
    main()

