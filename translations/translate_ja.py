#!/usr/bin/env python3
"""Translate Dr Burgener EN->JA via Google Translate web endpoint (gtx),
with name-protection (product/line/brand names kept in Latin script).

Pipeline per description:
  split sentences -> chunk (<=MAX_CHUNK) -> [protect -> Google -> verify PH -> restore]
  sentence-level fallback if a chunk loses placeholders.
Incremental json.dump every CHUNK_SIZE products (resume-safe, source order).
"""
import json, re, sys, time, os, importlib.util
import requests

BASE = '/home/romain/work/drburgener/translations'
SRC = f'{BASE}/source-en.json'
OUT = f'{BASE}/ja-JP.json'
LOG = f'{BASE}/translate_ja.log'
MAX_CHUNK = 1000
CHUNK_SIZE = 10
GTX = "https://translate.google.com/translate_a/single"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

def load_mod(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m

prot = load_mod(f'{BASE}/protect_names.py', 'pn')

ABBREV = ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.', 'Sr.', 'Jr.', 'St.', 'vs.',
          'etc.', 'e.g.', 'i.e.', 'No.', 'Fig.', 'Inc.', 'Ltd.', 'Co.']

def log(msg):
    line = f"[{time.strftime('%H:%M:%S')}] {msg}"
    print(line, flush=True)
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(line + '\n')

def split_sentences(text):
    protected = text
    for a in ABBREV:
        protected = protected.replace(a, a.replace('.', '\u0001'))
    parts = re.split(r'(?<=[.!?])\s+(?=[A-Z0-9"(\'\u201c])', protected)
    parts = [p.replace('\u0001', '.') for p in parts]
    merged = []
    for p in parts:
        if merged and len(p.strip()) < 3:
            merged[-1] = merged[-1] + ' ' + p
        else:
            merged.append(p)
    return [m.strip() for m in merged if m.strip()]

def chunk_sentences(sents, max_len=MAX_CHUNK):
    chunks, cur = [], ''
    for s in sents:
        if not cur:
            cur = s
        elif len(cur) + 1 + len(s) <= max_len:
            cur = cur + ' ' + s
        else:
            chunks.append(cur)
            cur = s
    if cur:
        chunks.append(cur)
    return chunks

def has_kana(s):
    return any(0x3040 <= ord(c) <= 0x30FF for c in s)

# Remove space MyMemory/Google sometimes inserts between a Latin name and a
# following standalone bound particle. Lookahead prevents touching a particle
# syllable that is the first syllable of a Korean word (e.g. "Mask 가격").
_SP_PARTICLES = ['の', 'に', 'を', 'は', 'で', 'と', 'も', 'が', 'や', 'か', 'へ', 'え']
_SPACING_RE = re.compile(r'([A-Za-z0-9\)\+])\s+(?=' + '|'.join(_SP_PARTICLES) + r')')

def fix_ja_spacing(text):
    # remove stray spaces Google inserts between Latin names and JA particles
    prev = None
    while prev != text:
        prev = text
        text = _SPACING_RE.sub(r'\1', text)
    return text

HALT = {'stop': False}

def google_tr(text, retries=5):
    """Return (translated, status). status OK/FAIL(...)."""
    if HALT['stop']:
        return None, 'HALT'
    last = None
    for attempt in range(retries):
        try:
            r = requests.get(GTX, params={"client": "gtx", "sl": "en", "tl": "ja",
                                          "dt": "t", "q": text},
                             headers=HEADERS, timeout=30)
            if r.status_code == 200:
                try:
                    data = r.json()
                except Exception as e:
                    last = f'parse:{e}'; time.sleep(1.0 * (attempt + 1)); continue
                out = ""
                if data and isinstance(data[0], list):
                    for seg in data[0]:
                        if seg and isinstance(seg[0], str):
                            out += seg[0]
                if not out.strip():
                    last = 'empty'; time.sleep(0.8 * (attempt + 1)); continue
                if not has_kana(out):
                    last = 'nokana'; time.sleep(0.6 * (attempt + 1)); continue
                return out, 'OK'
            elif r.status_code in (429, 403, 500, 502, 503):
                last = f'http{r.status_code}'
                time.sleep(min(2 ** attempt * 2, 30))
            else:
                last = f'http{r.status_code}'; time.sleep(2 ** attempt)
        except Exception as e:
            last = type(e).__name__; time.sleep(2 ** attempt)
    return None, f'FAIL({last})'

def translate_segment(text):
    protected, mapping = prot.protect(text)
    if not mapping:
        t, status = google_tr(protected)
        return (t, status) if status == 'OK' else (None, status)
    txt, status = google_tr(protected)
    if status != 'OK':
        return None, status
    remaining = set(prot.find_remaining_placeholders(txt))
    if remaining != set(mapping.keys()):
        return None, 'PH_LOST'
    return prot.restore(txt, mapping), 'OK'

def translate_chunk(chunk):
    ko, status = translate_segment(chunk)
    if status == 'OK':
        return ko, 'OK'
    if status == 'HALT':
        return None, 'HALT'
    sents = split_sentences(chunk)
    parts = []
    for s in sents:
        ko_s, st_s = translate_segment(s)
        if st_s == 'OK':
            parts.append(ko_s.strip())
        elif st_s == 'HALT':
            return None, 'HALT'
        else:
            return None, f'FAIL(sent:{st_s})'
        time.sleep(0.2)
    return ' '.join(parts), 'OK'

def translate_description(desc):
    sents = split_sentences(desc)
    chunks = chunk_sentences(sents)
    ko_parts = []
    for ch in chunks:
        ko, status = translate_chunk(ch)
        if status != 'OK':
            return None, status
        ko_parts.append(ko.strip())
        time.sleep(0.25)
    full = re.sub(r'\s+', ' ', ' '.join(ko_parts)).strip()
    if prot.find_remaining_placeholders(full):
        return None, 'PH_LEAK'
    full = fix_ja_spacing(full)
    return full, 'OK'

def main():
    with open(SRC, 'r', encoding='utf-8') as f:
        source = json.load(f)
    results = {}
    if os.path.exists(OUT):
        try:
            with open(OUT, 'r', encoding='utf-8') as f:
                for e in json.load(f):
                    if e.get('description'):
                        results[e['id']] = e['description']
            log(f"resuming: {len(results)} already done")
        except Exception as e:
            log(f"could not load existing: {e}")

    def dump():
        ordered = [{"id": p['id'], "description": results[p['id']]}
                   for p in source if p['id'] in results]
        tmp = OUT + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(ordered, f, ensure_ascii=False, indent=1)
        os.replace(tmp, OUT)
        return len(ordered)

    total = len(source)
    failures = []
    consec_fail = 0
    for idx, p in enumerate(source):
        if p['id'] in results:
            continue
        ko, status = translate_description(p['description'])
        if status == 'OK':
            results[p['id']] = ko
            consec_fail = 0
            log(f"[{idx+1}/{total}] OK  {p['title'][:38]:40s} ko={len(ko)}c")
        else:
            consec_fail += 1
            failures.append((idx, p['title'], status))
            log(f"[{idx+1}/{total}] FAIL {status} :: {p['title'][:38]}")
            if consec_fail >= 6:
                log("6 consecutive failures -- halting (endpoint likely blocked)")
                HALT['stop'] = True
        if (idx + 1) % CHUNK_SIZE == 0:
            log(f"  -> dumped {dump()} entries")

    n = dump()
    log(f"DONE completed={n}/{total} failures={len(failures)}")
    for idx, title, st in failures:
        log(f"  FAIL idx={idx} {title[:40]} : {st}")
    return 0 if (not failures and n == total) else 1

if __name__ == '__main__':
    sys.exit(main())
