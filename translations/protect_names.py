#!/usr/bin/env python3
"""Protection layer: keep product/line names + brand terms in Latin script.

Case-sensitive exact replacement, longest-first, with placeholder tokens that
survive MyMemory translation. Restores exact source strings afterwards.
"""
import re

TITLES = [
    "Alpine Purity Mask", "Black Pearl Face Peeling", "Body Exfoliating Perfect Skin",
    "Cleansing Duo", "Cleansing Milk", "Collagen Duo", "Collagen Intense Face Cream",
    "Collagen Intense Face Serum", "Collagen Intense Stick", "Combination Skin Solution",
    "DIAMOND GLOW SERUM", "Dry Skin Solution", "Essential Collection",
    "Essential Experience Collection", "Face Sunscreen SPF 50+", "Floral Toner",
    "Glycopeel Concentrate", "Grand Cru Gold Face Serum", "Green Caviar Face Cream",
    "HA-Xpress Face Serum", "Hydra Balance Face Cream", "Hydra Kit",
    "Hydra Mask and Eye Collection", "Hydra Mask and Eye Experience", "Hydra-Filler Face Mask",
    "Hyperpigmented Skin Solution", "Instant Eye Radiance Cream", "Instant Eye Radiance Patch",
    "Mature Skin Solution", "My Skin Collection", "My Skin Collection & Rose de Caroline",
    "Nutriderm Face Serum", "Nutrivital Body Milk", "Oily Skin Solution", "Oligo-Oxi +",
    "Pearls of Vitamin C+", "Perfect Body Duo", "Precious Care", "Purity Lotion",
    "ROSE DE CAROLINE FACE CREAM", "ROSE DE CAROLINE FACE SERUM", "Revival Collection",
    "Rose de Caroline Cream & Grand Cru Gold Serum", "Rose de Caroline by Dr Burgener Switzerland",
    "Royal Mask", "SKIN TIME", "Scented Candle", "Sensitive Skin Solution",
    "Set of 7 Large Gloves, Weekly Pack", "Signature Duo Caviar", "Skin Gold",
    "TIME RENEW ASTAXANTHIN (30 ml)", "TIME RENEW MATRIX (50 ml)", "Timeless Eyes Collection",
    "Total Body Shape", "Ultimate Renewal Collection", "Vita C Pearls Intense Collection",
    "Vita C+ Face Cream", "White Glacier Face Peeling",
]

BRAND_TERMS = [
    "Dr Burgener Switzerland", "Dr. Burgener Switzerland", "Dr. Marc Burgener",
    "Dr. Pauline Burgener", "The Burgener Clinic", "Burgener Clinic", "Dr Burgener",
    "Dr. Burgener", "B-mediC", "Switzerland", "Lausanne", "Instagram", "CHF", "Chopard",
    "Burgener",
]

# Additional product/line names + real-world usage variants found in descriptions
EXTRA_LINE_NAMES = [
    "Alpine Purity Skincare System", "Royal Jelly Mask", "Grand Cru Gold Serum",
    "Grand Cru Complex", "Instant Radiance Eye Collection", "Instant Radiance Eye Cream",
    "Instant Radiance Eye Patches", "Total Body Shape Sculpting Cream", "Nutriderm Serum",
    "Green Caviar Cream", "Nutrivital Body Fluid", "Body Peeling Package",
    "Resurfacing Anti-Spot Concentrate", "Eye Contour Experience", "Rose de Caroline",
    "Ficu Vita", "Novoretin", "Caulerpa Lentillifera", "HA-XPRESS Face Serum",
    "HA-Xpress Serum", "Collagen Intense Sticks", "Intense Collagen Face Serum",
    "Diamond Glow Serum", "Grand Cru Gold", "Collagen Mask",
    # real usage variants of all-caps / hyphenated titles
    "Rose de Caroline Face Cream", "Rose de Caroline Face Serum",
    "Hydra Filler Face Mask", "Hydra Filler Mask",
    "Instant Eye Radiance Patches",
    "TIME RENEW MATRIX", "TIME RENEW ASTAXANTHIN", "TIME RENEW",
    "My Skin Collection x Chopard", "Rose de Caroline by Dr Burgener Switzerland x Chopard",
]

_PROTECTED = sorted(set(TITLES + BRAND_TERMS + EXTRA_LINE_NAMES), key=len, reverse=True)

def _ph(i):
    return f"XQP{i:03d}XQ"

def protect(text):
    """Replace protected names with placeholders (longest-first). Returns (text, mapping)."""
    mapping = {}
    out = text
    for i, name in enumerate(_PROTECTED):
        if name in out:
            ph = _ph(i)
            out = out.replace(name, ph)
            mapping[ph] = name
    return out, mapping

def restore(text, mapping):
    out = text
    for ph in sorted(mapping.keys(), key=len, reverse=True):
        out = out.replace(ph, mapping[ph])
    return out

def find_remaining_placeholders(text):
    return re.findall(r'XQP\d{3}XQ', text)

if __name__ == '__main__':
    print(f"Protected terms: {len(_PROTECTED)}")
    sample = ("Indulge yourself with Dr Burgener Switzerland's luxurious Collagen Duo! "
              "The Hydra Filler Mask and Rose de Caroline Face Cream from Dr Burgener Switzerland, "
              "made for Chopard. My Skin Collection x Chopard.")
    prot, mp = protect(sample)
    print("PROTECTED:", prot)
