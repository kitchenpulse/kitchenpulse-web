#!/usr/bin/env python3
"""Pulse Pantry listing cleanup (titles, boilerplate copy, lead time, invented MRP, categories).

Usage: python3 scripts/shop/listing-cleanup.py [--dry-run]
Reads data/shop/products.json, rewrites it in place (compact JSON, same key order),
and writes scripts/shop/listing-cleanup-report.json with per-product changes.
Original pre-rewrite names (before commit 2a3eaf4) are read from git history.
"""
import json, re, sys, html, collections, subprocess, os

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PATH = os.path.join(REPO, 'data/shop/products.json')
DRY = '--dry-run' in sys.argv

def load_originals():
    old = json.loads(subprocess.check_output(['git', '-C', REPO, 'show', '2a3eaf4^:data/shop/products.json']))
    red = json.load(open(os.path.join(REPO, 'data/shop/product-slug-redirects.json')))
    osl = {p['slug']: p for p in old}
    new2old = collections.defaultdict(list)
    for k, v in red.items():
        new2old[v].append(k)
    def orig(p):
        for o in new2old.get(p['slug'], []):
            if o in osl:
                return osl[o]
        return osl.get(p['slug'])
    return orig

def broken_title(n):
    n = n.strip()
    if len(n) == 110: return 'truncated at 110 chars'
    if re.search(r'(&|\bfor|\bwith|\bof|\band|\bx|\bor|,|/|-|\()$', n, re.I): return 'cut off mid-phrase'
    if n.count('(') != n.count(')'): return 'unclosed parenthesis'
    parts = [x.strip() for x in n.split(', ')]
    if any(re.search(r'(&|\bfor|\bwith|\bof|\band|\bor)$', x, re.I) for x in parts[:-1]): return 'phrase split by appended spec'
    if any(re.search(r'\d\s*x$', x, re.I) for x in parts[:-1]): return 'dimension cut off'
    if len(parts) > 1 and len(set(x.lower() for x in parts[1:])) < len(parts[1:]): return 'duplicate appended spec'
    return None

def norm(s):
    return re.sub(r'[^a-z0-9]', '', (s or '').lower())

# Hand-checked names where the automatic rebuild from the original name was awkward.
OVERRIDES = {
    'KP-KIT-0543': 'Kitchen Pulse NE431 Neapolitan Wood & Gas Fired Dome Style Pizza Oven with Trolley',
    'KP-KIT-0072': 'Akasa CPO 13 Electric Conveyor Pizza Oven, 4500W',
    'KP-KIT-0220': 'Kitchen Pulse MB-60 Cime Saturno Triple Boiler Commercial Espresso Machine, 2 Groups',
    'KP-KIT-0268': 'Electrolux 283013 Electric Salamander, Open on 3 Sides, Wall-Mountable',
    'KP-KIT-0332': 'Henny Penny HC 15 Heated Holding Cabinet, Full Size, Vented Module',
    'KP-REF-0006': "Berto's BC5T-GV Blast Chiller, 5 Trays, -40 to +80°C, with Steam Generator",
    'KP-KIT-0031': 'Kitchen Pulse 5 Kg Atta Kneading Machine, 0.5 HP',
    'KP-KIT-0788': 'Thrill International THR-CU.03.0.00 Vortex Cube Glass Sanitizing and Chilling Machine',
    'KP-REF-0293': 'Kitchen Pulse Pacojet 4 Commercial Ice Cream Maker',
    'KP-KIT-0631': 'Roller Grill Double Panini Cast Iron Contact Grill',
    'KP-KIT-0136': 'Berjaya BJY-E3KW-1PRM 1 Deck 1 Tray Electric Baking Oven with Digital Temperature Control',
    'KP-KIT-0115': 'Alto-Shaam 750-S Halo Heat Low Temp Holding Cabinet',
}

def clean_name(p, o):
    if p['sku'] in OVERRIDES:
        return OVERRIDES[p['sku']]
    brand = p['brand'].strip()
    n = o['name'] if o else p['name'].split(', ')[0]
    n = n.replace('|', ' ')
    n = re.sub(r'\s*[–—]\s*', ' ', n)
    n = re.sub(r'\(\s+', '(', n).replace(' )', ')')
    n = re.sub(r'\s+', ' ', n).strip(' -.,')
    bnorm = norm(brand.replace('By Electrolux', ''))
    if bnorm and bnorm not in norm(n):
        n = f'{brand} {n}'
    # use the brand's own casing at the start
    if n.lower().startswith(brand.lower()) and not n.startswith(brand):
        n = brand + n[len(brand):]
    model = (p.get('model') or '').strip()
    if model and len(model) <= 24 and norm(model) and norm(model) not in norm(n):
        if n.lower().startswith(brand.lower()):
            n = brand + ' ' + model + n[len(brand):]
        else:
            n = f'{model} {n}'
    return re.sub(r'\s+', ' ', n).strip(' -.,')

SKIP_SPECS = {
    'suitable for', 'usage', 'service type', 'application', 'packing type', 'certifications',
    'minimum order quantity', 'description', 'key features', 'available variants', 'model',
    'model name/number', 'lead time', 'usage environment', 'application area', 'usage/application',
    'usage type', 'country of origin', 'brand', 'availability', 'warranty',
}
PRIORITY = ['product type', 'type', 'oven type', 'machine type', 'capacity', 'pizza capacity',
            'production capacity', 'power', 'power consumption', 'motor', 'material', 'body material',
            'product dimensions', 'dimensions (l×w×h)', 'dimensions', 'gross volume', 'temperature range']

def useful_specs(p):
    out = []
    for s in p['specs']:
        name = s['name'].strip()
        val = re.sub(r'\s+', ' ', str(s['value'])).strip(' ,;')
        if not val or name.lower() in SKIP_SPECS:
            continue
        if val.count(',') >= 2 and len(val) > 40:
            continue  # variant dump
        if len(val) > 70 or len(val) < 1:
            continue
        if re.search(r'(?i)prockured|modinary|coldshell', val + name):
            continue
        out.append((name, val))
    def rank(item):
        n = item[0].lower()
        return PRIORITY.index(n) if n in PRIORITY else len(PRIORITY)
    out.sort(key=rank)
    # drop duplicates by value
    seen, res = set(), []
    for n, v in out:
        k = norm(v)
        if k in seen: continue
        seen.add(k); res.append((n, v))
    return res

def esc(s):
    return html.escape(s, quote=False)

def cat_name(p, cats):
    c = cats.get(p['category'])
    return c['name'] if c else ''

def singular(cat):
    return cat

def make_copy(p, name, cats):
    specs = useful_specs(p)
    cat = cat_name(p, cats)
    bits = [f"{n.lower()} {v}" for n, v in specs[:3]]
    if bits:
        short = f"{name}. Listed details: " + '; '.join(bits) + '.'
    else:
        short = f"{name}. Supplied by Kitchen Pulse for commercial kitchens and foodservice operations."
    paras = [f"<p>{esc(name)} is supplied by Kitchen Pulse" + (f" in our {esc(cat)} range" if cat else '') + ".</p>"]
    if specs:
        items = ''.join(f'<li>{esc(n)}: {esc(v)}</li>' for n, v in specs[:6])
        paras.append(f'<p>Details from the specification table:</p><ul>{items}</ul>')
    if p.get('variants'):
        attrs = []
        for v in p['variants']:
            for k in (v.get('attributes') or {}):
                if k not in attrs: attrs.append(k)
        if attrs:
            paras.append(f"<p>Available options: {esc(', '.join(attrs))}. Choose the option on this page to see its price.</p>")
    lead = next((s['value'] for s in p['specs'] if s['name'].lower() == 'lead time'), None)
    if lead:
        paras.append(f'<p>Lead time: {esc(lead)}.</p>')
    paras.append('<p>Delivery usually takes 3–5 days in metro cities and 5–7 days in other cities after dispatch confirmation. Express delivery options are available on request.</p>')
    return short, ''.join(paras)

def seo_title(name):
    if len(name) <= 60:
        return name
    cut = name[:60]
    if ' ' in cut:
        cut = cut[:cut.rfind(' ')]
    return cut.rstrip(' ,-&')

def near_ten_percent(mrp, price):
    if not mrp or not price:
        return False
    r = mrp / price
    return 1.08 <= r <= 1.12

def main():
    ps = json.load(open(PATH, encoding='utf8'))
    cats = {c['slug']: c for c in json.load(open(os.path.join(REPO, 'data/shop/categories.json')))}
    orig = load_originals()
    report = collections.defaultdict(list)
    for p in ps:
        old_name = p['name']
        reason = broken_title(old_name)
        new_name = old_name
        if reason:
            new_name = clean_name(p, orig(p))
            if new_name != old_name:
                p['name'] = new_name
                report['titles'].append({'sku': p['sku'], 'reason': reason, 'before': old_name, 'after': new_name})
        # lead time
        for s in p['specs']:
            if s['name'].lower() == 'lead time' and p['sku'] == 'KP-KIT-0543':
                before = s['value']
                s['value'] = '25 to 30 days after order receiving'
                report['lead_times'].append({'sku': p['sku'], 'before': before, 'after': s['value']})
        if p['sku'] == 'KP-KIT-0543':
            p['descriptionHtml'] = p['descriptionHtml'].replace('25 to 30 Days After Order Receiving, 30–35 days', '25 to 30 days after order receiving')
        # MRP
        removed = False
        if near_ten_percent(p.get('mrp'), p.get('price')):
            report['mrp'].append({'sku': p['sku'], 'price': p['price'], 'mrp': p['mrp']})
            p['mrp'] = None
            removed = True
        for v in p['variants']:
            if removed or near_ten_percent(v.get('mrp'), v.get('price')):
                if v.get('mrp') is not None:
                    v['mrp'] = None
                    report['variant_mrp'].append({'sku': v['sku']})
        # category: pizza ovens cross-listed under Bakery & Dough Equipment
        if p['category'] == 'pizza-ovens' and 'bakery-dough-equipment' in (p.get('categories') or []):
            p['categories'] = [c for c in p['categories'] if c != 'bakery-dough-equipment']
            if not p['categories']:
                del p['categories']
            report['categories'].append({'sku': p['sku'], 'removed_secondary': 'bakery-dough-equipment'})
        # copy
        bp = 'is supplied by Kitchen Pulse for restaurants' in p['short'] or 'is listed by Kitchen Pulse LLP for commercial buyers' in p['descriptionHtml']
        if bp or new_name != old_name:
            if bp:
                short, desc = make_copy(p, p['name'], cats)
                if p['sku'] == 'KP-KIT-0543':
                    short = ('Kitchen Pulse NE431 is a made-to-order Neapolitan dome pizza oven on a trolley. '
                             'It runs on gas and wood, is built from stainless steel and brick, and comes in 2, 3 or 4 pizza sizes for 12-inch pizzas.')
                    desc = ('<p>The Kitchen Pulse NE431 is a dome-style Neapolitan pizza oven mounted on a trolley, made to order for pizzerias, restaurants, cafés and live pizza counters.</p>'
                            '<p>It can be fired with gas or wood and is built from stainless steel and brick. Choose a 2, 3 or 4 pizza capacity, each sized for 12-inch pizzas. Shape, size and brand logo can be customised.</p>'
                            '<p>Lead time: 25 to 30 days after order receiving.</p>'
                            '<p>Delivery usually takes 3–5 days in metro cities and 5–7 days in other cities after dispatch confirmation. Express delivery options are available on request.</p>')
                p['short'] = short
                # keep the specification list from the old description if present
                m = re.search(r'<h3>Key specifications</h3><ul>.*?</ul>', p['descriptionHtml'])
                p['descriptionHtml'] = desc + (m.group(0) if m and p['sku'] != 'KP-KIT-0543' else '')
                if p['sku'] == 'KP-KIT-0543':
                    specs_html = '<h3>Key specifications</h3><ul>' + ''.join(
                        f"<li><strong>{esc(s['name'])}:</strong> {esc(s['value'])}</li>" for s in p['specs']) + '</ul>'
                    p['descriptionHtml'] += specs_html
                report['descriptions'].append(p['sku'])
            else:
                for k in ('short', 'descriptionHtml'):
                    p[k] = p[k].replace(old_name, new_name).replace(esc(old_name), esc(new_name))
                report['descriptions_name_only'].append(p['sku'])
        if new_name != old_name or bp:
            cat = cat_name(p, cats)
            p['seoTitle'] = seo_title(p['name'])
            sd = f"{p['name']} from Kitchen Pulse."
            if cat: sd += f" {cat}."
            sd += " GST invoice, pan-India delivery."
            p['seoDescription'] = sd[:158]
            p['imageAlt'] = f"{p['name']}, {cat} supplied by Kitchen Pulse" if cat else p['name']
            for f in p['faqs']:
                f['a'] = f['a'].replace(old_name, p['name'])
                f['q'] = f['q'].replace(old_name, p['name'])
                if p['sku'] == 'KP-KIT-0543' and f['q'] == 'Which specifications should I check before ordering?':
                    f['a'] = 'Use the specification table on this page. It lists the oven type, gas and wood firing, stainless steel and brick construction, trolley mounting and the 2, 3 and 4 pizza capacity options.'
    if not DRY:
        with open(PATH, 'w', encoding='utf8') as fh:
            fh.write(json.dumps(ps, ensure_ascii=False, separators=(',', ':')))
            fh.write('\n')
        json.dump(report, open(os.path.join(REPO, 'scripts/shop/listing-cleanup-report.json'), 'w'), ensure_ascii=False, indent=1)
    for k, v in report.items():
        print(k, len(v))

if __name__ == '__main__':
    main()
