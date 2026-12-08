"""Stáhne snímky Mapillary (CC BY-SA 4.0) v obdélníku do fotky/<slozka>/.

Token si uživatel vytvoří sám (mapillary.com/dashboard/developers, Client Token)
a uloží do ~/.mapillary-token. Skript ho nikam nevypisuje.

  python nastroje/mapillary_snimky.py SLOZKA min_lon,min_lat,max_lon,max_lat [--jen-seznam]

Výstup: fotky/SLOZKA/snimky.json (id, datum, autor, poloha, směr, sekvence)
a fotky/SLOZKA/<id>.jpg (náhled 2048 px). Fotky do repozitáře nepatří.
"""
import json, os, re, sys, time, urllib.request, urllib.parse
from datetime import datetime, timezone

UA = "izomapa-snimky/1.0 (+https://www.svamberk.net/horice)"
POLE = ("id,captured_at,compass_angle,computed_compass_angle,geometry,computed_geometry,"
        "sequence,camera_type,is_pano,creator,width,height,thumb_2048_url")


def token():
    with open(os.path.expanduser("~/.mapillary-token"), encoding="utf-8-sig") as f:
        s = f.read().strip()
    m = re.search(r"MLY\|\d+\|[0-9a-f]+?(?=MLY\||$)", s)  # schránka občas vloží token dvakrát
    return m.group(0) if m else s


def get(url, tok):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Authorization": "OAuth " + tok})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def main():
    slozka, bbox = sys.argv[1], sys.argv[2]
    jen_seznam = "--jen-seznam" in sys.argv
    out = os.path.join("fotky", slozka)
    os.makedirs(out, exist_ok=True)
    tok = token()
    url = "https://graph.mapillary.com/images?" + urllib.parse.urlencode(
        {"bbox": bbox, "fields": POLE, "limit": 2000})
    data = json.loads(get(url, tok))["data"]
    snimky = []
    for d in data:
        g = (d.get("computed_geometry") or d["geometry"])["coordinates"]
        snimky.append({
            "id": d["id"],
            "datum": datetime.fromtimestamp(d["captured_at"] / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M"),
            "autor": (d.get("creator") or {}).get("username"),
            "lon": g[0], "lat": g[1],
            "smer": d.get("computed_compass_angle", d.get("compass_angle")),
            "sekvence": d.get("sequence"),
            "kamera": d.get("camera_type"), "pano": d.get("is_pano"),
            "w": d.get("width"), "h": d.get("height"),
            "soubor": f"{d['id']}.jpg",
            "url": f"https://www.mapillary.com/app/?pKey={d['id']}",
        })
    snimky.sort(key=lambda s: (s["sekvence"] or "", s["datum"]))
    with open(os.path.join(out, "snimky.json"), "w", encoding="utf-8") as f:
        json.dump(snimky, f, ensure_ascii=False, indent=1)
    print(f"snímků: {len(snimky)}")
    if jen_seznam:
        return
    urls = {d["id"]: d.get("thumb_2048_url") for d in data}
    for i, s in enumerate(snimky):
        cil = os.path.join(out, s["soubor"])
        if os.path.exists(cil) or not urls.get(s["id"]):
            continue
        req = urllib.request.Request(urls[s["id"]], headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=120) as r, open(cil + ".tmp", "wb") as f:
            f.write(r.read())
        os.replace(cil + ".tmp", cil)
        time.sleep(0.3)
        if i % 20 == 0:
            print(f"  {i + 1}/{len(snimky)}", flush=True)
    print("hotovo")


if __name__ == "__main__":
    main()
