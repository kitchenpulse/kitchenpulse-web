import json, re, subprocess, collections

def load_originals(repo):
    old = json.loads(subprocess.check_output(['git', '-C', repo, 'show', '2a3eaf4^:data/shop/products.json']))
    red = json.load(open(repo + '/data/shop/product-slug-redirects.json'))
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
    if len(n) == 110: return 'len110'
    if re.search(r'(&|\bfor|\bwith|\bof|\band|\bx|\bor|,|/|-|\()$', n, re.I): return 'dangling'
    if n.count('(') != n.count(')'): return 'paren'
    parts = [x.strip() for x in n.split(', ')]
    if any(re.search(r'(&|\bfor|\bwith|\bof|\band|\bor)$', x, re.I) for x in parts[:-1]): return 'midsplit'
    if any(re.search(r'\d\s*x$', x, re.I) for x in parts[:-1]): return 'midsplit'
    if len(parts) > 1 and len(set(x.lower() for x in parts[1:])) < len(parts[1:]): return 'dupsuffix'
    return None

def norm(s):
    return re.sub(r'[^a-z0-9]', '', (s or '').lower())

def clean_name(p, o):
    brand = p['brand'].strip()
    if o:
        n = o['name']
    else:
        n = p['name']
        # drop trailing comma-separated spec fragments
        n = n.split(', ')[0]
    n = n.replace('|', ' ').replace('–', ' ').replace('—', ' ')
    n = re.sub(r'\s+', ' ', n).strip(' -.,')
    # brand prefix
    bnorm = norm(brand.replace('By Electrolux', ''))
    if bnorm and not norm(n).startswith(bnorm[:6]):
        # brand appears elsewhere? still prefix only if absent
        if bnorm not in norm(n):
            n = f'{brand} {n}'
    # model
    model = (p.get('model') or '').strip()
    if model and len(model) <= 24 and norm(model) and norm(model) not in norm(n):
        # insert model after brand
        if norm(n).startswith(norm(brand)) and brand:
            n = brand + ' ' + model + n[len(brand):] if n.lower().startswith(brand.lower()) else f'{model} {n}'
        else:
            n = f'{model} {n}'
    n = re.sub(r'\s+', ' ', n).strip(' -.,')
    # tidy casing for all-caps brand words left as is
    return n
