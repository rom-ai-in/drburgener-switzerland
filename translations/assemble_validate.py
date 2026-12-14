# -*- coding: utf-8 -*-
"""Assemble pt-PT.json from source-en.json + chunk translation files, then validate."""
import json, re, sys, importlib.util

BASE = '/home/romain/work/drburgener/translations'
src = json.load(open(BASE + '/source-en.json', encoding='utf-8'))

# Load all chunk translations
trans = {}
for ci in range(6):
    spec = importlib.util.spec_from_file_location('chunk%d' % ci, BASE + '/chunk%d.py' % ci)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    for k, v in mod.T.items():
        assert k not in trans, 'duplicate index %d' % k
        trans[k] = v

missing = [i for i in range(len(src)) if i not in trans]
assert not missing, 'missing translations for indices: %s' % missing
extra = [k for k in trans if k >= len(src)]
assert not extra, 'extra indices: %s' % extra

# Build output in source order
out = [{'id': src[i]['id'], 'description': trans[i]} for i in range(len(src))]

with open(BASE + '/pt-PT.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
    f.write('\n')

# ---- VALIDATION ----
o = json.load(open(BASE + '/pt-PT.json', encoding='utf-8'))
errs = []
if len(o) != 59:
    errs.append('count != 59: %d' % len(o))
if [e['id'] for e in o] != [e['id'] for e in src]:
    errs.append('ids differ or order differs')
for e in o:
    if set(e.keys()) != {'id', 'description'}:
        errs.append('bad keys for %s' % e['id'])
    if not e['description'].strip():
        errs.append('empty description for %s' % e['id'])

# ratio stats
ratios = []
flagged = []
for i, e in enumerate(o):
    s = len(src[i]['description']); t = len(e['description'])
    r = t / s
    ratios.append(r)
    if r < 0.4 or r > 2.5:
        flagged.append((i, src[i]['title'], s, t, round(r, 2)))
print('entries:', len(o))
print('ratio min/avg/max: %.2f / %.2f / %.2f' % (min(ratios), sum(ratios)/len(ratios), max(ratios)))
print('flagged ratios:', flagged if flagged else 'none')

# leftover-English scan
pat = re.compile(r'\b(the|your|skin|with|and|for|our|this|that|from|are|is|it|in|of|to|and|you|yourself)\b', re.IGNORECASE)
# exclude product names / brand tokens that legitimately stay English
allow = {'Dr', 'Burgener', 'Switzerland', 'Lausanne', 'Instagram', 'Chopard', 'Chopard’s'}
hits = {}
for i, e in enumerate(o):
    d = e['description']
    # strip product names (verbatim-kept) before scanning
    for name in ['Alpine Purity Mask', 'Black Pearl Face Peeling', 'Body Exfoliating Perfect Skin',
                 'Cleansing Duo', 'Cleansing Milk', 'Floral Toner', 'Collagen Duo', 'Collagen Intense Face Cream',
                 'Collagen Intense Face Serum', 'Collagen Intense Sticks', 'Combination Skin Solution',
                 'Diamond Glow Serum', 'Dry Skin Solution', 'Essential Collection', 'Essential Experience Collection',
                 'Face Sunscreen SPF 50+', 'Glycopeel Concentrate', 'Grand Cru Gold Face Serum',
                 'Green Caviar Face Cream', 'HA-Xpress Face Serum', 'HA-XPRESS Face Serum', 'Hydra Balance Face Cream',
                 'Hydra Kit', 'Hydra Mask and Eye Collection', 'Hydra Mask and Eye Experience', 'Hydra-Filler Face Mask',
                 'Hyperpigmented Skin Solution', 'Instant Eye Radiance Cream', 'Instant Eye Radiance Patch',
                 'Mature Skin Solution', 'My Skin Collection', 'Nutriderm Face Serum', 'Nutrivital Body Milk',
                 'Oily Skin Solution', 'Oligo-Oxi+', 'Pearls of Vitamin C+', 'Perfect Body Duo', 'Precious Care',
                 'Purity Lotion', 'Rose de Caroline Face Cream', 'Rose de Caroline Face Serum', 'Revival Collection',
                 'Rose de Caroline', 'Grand Cru Gold Serum', 'Royal Jelly Mask', 'SKIN TIME', 'Scented Candle',
                 'Sensitive Skin Solution', 'Signature Duo Caviar', 'Skin Gold', 'TIME RENEW', 'Timeless Eyes Collection',
                 'Total Body Shape', 'Ultimate Renewal Collection', 'Vita C Pearls Intense Collection',
                 'Vita C+ Face Cream', 'White Glacier Face Peeling', 'Alpine Purity Skincare System',
                 'Collagen Mask', 'Intense Collagen Face Serum', 'Collagen Intense Face Serum',
                 'Instant Radiance Eye Collection', 'Instant Radiance Eye Cream', 'Instant Radiance Eye Patches',
                 'Repair Green Caviar Cream', 'Green Caviar Cream', 'Nutrivital Body Fluid', 'Grand Cru Gold',
                 'Vita C+', 'HA-Xpress', 'HA-XPRESS', 'Hydra Filler Mask', 'Hydra Filler Face Mask',
                 'Instant Eye Radiance Patches', 'Eye Radiance Patch', 'My Skin Collection x Chopard',
                 'Rose de Caroline x Chopard', 'Snow Algae', 'Lotus maritimus', 'Imperatoria cylindrica',
                 'Caulerpa Lentillifera', 'Epilobium fleischeri', 'Lavandula Floral Water', 'Coll-Peptide',
                 'Liftonin-Xpress', 'Novoretin', 'Hyalnature', 'Actiflow', 'Ficu Vita', 'Ceramosides',
                 'Resurfacing Anti-Spot Concentrate', 'Repairing Grand Cru Complex', 'Fluffy', 'Weekly Pack',
                 '7 Large Fluffy Gloves', 'Anti-Aging Luxury Duo', 'Swiss perfection', 'Total Body Shape Sculpting Cream']:
        d = d.replace(name, ' PRODUCTNAME ')
    for m in pat.finditer(d):
        w = m.group(0)
        if w in allow:
            continue
        hits.setdefault(w.lower(), []).append(i)
print('leftover-english word hits (word: indices):')
for w, idxs in sorted(hits.items(), key=lambda x: -len(x[1])):
    print('  %s: %d %s' % (w, len(idxs), idxs[:12]))
if not hits:
    print('  none')

# structural checks
print('errors:', errs if errs else 'NONE')
sys.exit(1 if errs else 0)
