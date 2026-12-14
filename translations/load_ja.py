#!/usr/bin/env python3
"""Génère le SQL d'insertion ja-JP dans la table translation (format ko-KR)."""
import json

D = "/home/romain/work/drburgener/translations"
ja = json.load(open(f"{D}/ja-JP.json"))
assert len(ja) == 59, f"len={len(ja)}"

out = []
for e in ja:
    pid = e["id"]
    assert pid.startswith("prod_"), f"id invalide: {pid}"
    translations = json.dumps({"description": e["description"]}, ensure_ascii=False)
    # échappement SQL : single quotes doublées
    t_sql = translations.replace("'", "''")
    p_sql = pid.replace("'", "''")
    out.append(
        "INSERT INTO translation (id, reference_id, reference, locale_code, "
        "translations, translated_field_count, created_at, updated_at) VALUES ("
        f"gen_random_uuid()::text, '{p_sql}', 'product', 'ja-JP', "
        f"'{t_sql}'::jsonb, 1, now(), now());"
    )

with open(f"{D}/load_ja.sql", "w", encoding="utf-8") as f:
    f.write("BEGIN;\n" + "\n".join(out) + "\nCOMMIT;\n")
print(f"SQL généré : {len(out)} INSERTs → load_ja.sql")
