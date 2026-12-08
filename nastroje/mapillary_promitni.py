"""Promítne budovy ze scény do snímků Mapillary (kamera z OpenSfM: computed_rotation,
camera_parameters) a nakreslí je, aby šlo poznat, který dům je na snímku který.

  python nastroje/mapillary_promitni.py SLOZKA test ID_SNIMKU      -> SLOZKA/test_<id>.jpg (všechny budovy)
  python nastroje/mapillary_promitni.py SLOZKA domy CP1,CP2,...     -> SLOZKA/domy/<čp>/*.jpg + domy.json

SLOZKA je ve fotky/ (snimky.json + kamery.json z mapillary_snimky.py). Scéna: build/ (čtverec 0,0).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import geo  # noqa: E402

VYSKA_KAMERY = 1.4   # palubní kamera za sklem auta
ULICE = "náměstí Jiřího z Poděbrad"


def font(sz, bold=True):
    for n in (("arialbd.ttf" if bold else "arial.ttf"), "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(n, sz)
        except OSError:
            pass
    return ImageFont.load_default()


class Teren:
    def __init__(self, s):
        self.H, self.n, self.half, self.st = s["heights"], s["n"], s["half"], s["step"]

    def z(self, x, y):
        c = (x + self.half) / self.st
        r = (self.half - y) / self.st
        c0, r0 = int(c), int(r)
        fx, fy = c - c0, r - r0
        g = lambda rr, cc: self.H[min(max(rr, 0), self.n - 1) * self.n + min(max(cc, 0), self.n - 1)]
        return ((1 - fx) * (1 - fy) * g(r0, c0) + fx * (1 - fy) * g(r0, c0 + 1)
                + (1 - fx) * fy * g(r0 + 1, c0) + fx * fy * g(r0 + 1, c0 + 1))


def rodrigues(v):
    v = np.asarray(v, float)
    th = np.linalg.norm(v)
    if th < 1e-12:
        return np.eye(3)
    k = v / th
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * K @ K


class Kamera:
    def __init__(self, k, teren, W, H):
        lon, lat = (k.get("computed_geometry") or k["geometry"])["coordinates"]
        x, y = geo.to_local(lon, lat)
        self.C = np.array([x, y, teren.z(x, y) + VYSKA_KAMERY])
        self.R = rodrigues(k["computed_rotation"])
        f, k1, k2 = (k.get("camera_parameters") or [0.6, 0, 0])[:3]
        self.f, self.k1, self.k2, self.W, self.H = f, k1, k2, W, H
        fw = self.R.T @ np.array([0, 0, 1.0])
        self.smer = math.degrees(math.atan2(fw[0], fw[1])) % 360

    def bod(self, X):
        p = self.R @ (np.asarray(X, float) - self.C)
        if p[2] < 0.5:
            return None
        xn, yn = p[0] / p[2], p[1] / p[2]
        r2 = xn * xn + yn * yn
        d = 1 + self.k1 * r2 + self.k2 * r2 * r2
        m = max(self.W, self.H)
        return (self.f * d * xn * m + self.W / 2, self.f * d * yn * m + self.H / 2, p[2])


def nacti(slozka):
    s = json.load(open("build/scene.json", encoding="utf-8"))
    info = json.load(open("build/info_src.json", encoding="utf-8"))["buildings"]
    sn = json.load(open(os.path.join("fotky", slozka, "snimky.json"), encoding="utf-8"))
    kam = json.load(open(os.path.join("fotky", slozka, "kamery.json"), encoding="utf-8"))
    sb = {b["id"]: b for b in s["buildings"]}
    return Teren(s), sb, info, sn, kam


def cp_budovy(ib):
    for a in ib.get("addr") or []:
        if a.startswith(ULICE):
            return a.split()[-1]
    return None


def obrys(b, kam, zdi=True):
    """Seznam čar (u0, v0, u1, v1) obrysu budovy: pata, římsa, nároží."""
    p = b["p"]
    z0, z1 = b.get("g", b["b"]), b["e"]
    car = []
    for i in range(len(p)):
        a, c = p[i], p[(i + 1) % len(p)]
        for z in ((z0, z1) if zdi else (z1,)):
            A, B = kam.bod((a[0], a[1], z)), kam.bod((c[0], c[1], z))
            if A and B:
                car.append((A[0], A[1], B[0], B[1]))
        A, B = kam.bod((a[0], a[1], z0)), kam.bod((a[0], a[1], z1))
        if zdi and A and B:
            car.append((A[0], A[1], B[0], B[1]))
    return car


def test(slozka, sid):
    teren, sb, info, sn, kam = nacti(slozka)
    im = Image.open(os.path.join("fotky", slozka, f"{sid}.jpg")).convert("RGB")
    k = Kamera(kam[sid], teren, *im.size)
    print("směr z rotace", round(k.smer, 1), "z API", round(kam[sid].get("computed_compass_angle", 0), 1))
    d = ImageDraw.Draw(im)
    f = font(28)
    for ib in info:
        b = sb.get(ib["id"])
        if not b:
            continue
        cx = sum(q[0] for q in b["p"]) / len(b["p"]); cy = sum(q[1] for q in b["p"]) / len(b["p"])
        if math.hypot(cx - k.C[0], cy - k.C[1]) > 160:
            continue
        for u0, v0, u1, v1 in obrys(b, k):
            d.line([u0, v0, u1, v1], fill=(255, 255, 0), width=2)
        cp = cp_budovy(ib)
        P = k.bod((cx, cy, b["e"] + 1))
        if cp and P and 0 <= P[0] < im.size[0] and 0 <= P[1] < im.size[1]:
            d.text((P[0], P[1]), cp, fill=(255, 0, 255), font=f, anchor="mm", stroke_width=3, stroke_fill="white")
    out = os.path.join("fotky", slozka, f"test_{sid}.jpg")
    im.save(out, quality=88)
    print(out)


def bod_kam(k, X):
    return k.R @ (np.asarray(X, float) - k.C)


def proj_poly(k, pts3):
    """polygon ve světě -> ořez rovinou z = 0,5 m před kamerou -> pixely"""
    P = [bod_kam(k, X) for X in pts3]
    out = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        ina, inb = a[2] >= 0.5, b[2] >= 0.5
        if ina:
            out.append(a)
        if ina != inb:
            t = (0.5 - a[2]) / (b[2] - a[2])
            out.append(a + t * (b - a))
    px = []
    m = max(k.W, k.H)
    for p in out:
        xn, yn = p[0] / p[2], p[1] / p[2]
        r2 = xn * xn + yn * yn
        d = 1 + k.k1 * min(r2, 1.5) + k.k2 * min(r2, 1.5) ** 2
        px.append((k.f * d * xn * m + k.W / 2, k.f * d * yn * m + k.H / 2))
    return px


def osa_namesti(sn):
    """osa náměstí = trasa jízdy 2025 po náměstí (lokální souřadnice)"""
    tr = [x for x in sn if x["datum"].startswith("2025-07-24") and 50.3676 < x["lat"] < 50.3697 and 15.6310 < x["lon"] < 15.6335]
    from collections import Counter
    hl = Counter(x["sekvence"] for x in tr).most_common(1)[0][0]       # jen hlavní průjezd, ne odbočky do bočních ulic
    P = np.array([[float(v) for v in geo.to_local(x["lon"], x["lat"])] for x in tr if x["sekvence"] == hl])
    c = P.mean(axis=0); _, _, vt = np.linalg.svd(P - c); d = vt[0]
    kolmo = np.abs((P - c) @ np.array([-d[1], d[0]]))
    P = P[kolmo < 12.0]                                                  # odbočka na konci jízdy leží daleko od přímky náměstí
    P = P[np.argsort((P - c) @ d)]
    from shapely.geometry import LineString
    return LineString([(float(a), float(b)) for a, b in P])


def pruceli(b, osa, prah=0.75):
    """hrany půdorysu do náměstí: normála ven míří k ose a hrana je nejblíž ose (do +4 m)"""
    from shapely.geometry import Point
    p = b["p"]
    sx = sum(q[0] for q in p); sy = sum(q[1] for q in p)
    plocha = sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
    hr = []
    for i in range(len(p)):
        a, c = p[i], p[(i + 1) % len(p)]
        L = math.hypot(c[0] - a[0], c[1] - a[1])
        if L < 1.5:
            continue
        mx, my = (a[0] + c[0]) / 2, (a[1] + c[1]) / 2
        nx, ny = (c[1] - a[1]) / L, -(c[0] - a[0]) / L       # pro CCW polygon normála ven
        if plocha < 0:
            nx, ny = -nx, -ny
        q = osa.interpolate(osa.project(Point(mx, my)))
        vx, vy = q.x - mx, q.y - my
        dd = math.hypot(vx, vy) or 1
        if (nx * vx + ny * vy) / dd > prah:
            hr.append((dd, a, c, (nx, ny)))
    if not hr:
        return pruceli(b, osa, 0.35) if prah > 0.35 else []   # konec náměstí: osa končí, průčelí je k ní šikmo
    m = min(h[0] for h in hr)
    return [h for h in hr if h[0] < m + 4]


def domy(slozka, cisla):
    from shapely.geometry import Polygon, box
    teren, sb, info, sn, kam = nacti(slozka)
    osa = osa_namesti(sn)
    snd = {x["id"]: x for x in sn}
    dom = json.load(open("assets/dominanty.json", encoding="utf-8"))
    cil = {}
    volne = {c.rstrip("~").split(":")[1] if c.startswith("pt:") else c.rstrip("~") for c in cisla if c.endswith("~")}
    cisla = [c.rstrip("~") for c in cisla]   # čp~ = průčelí šikmo k ose (konec náměstí): volnější výběr hran
    for c in cisla:
        if c.startswith("pt:"):                 # pt:čp:lat:lon = budova bez adresy na náměstí (např. roh Haberské)
            _, cc, la, lo = c.split(":")
            x, y = geo.to_local(float(lo), float(la))
            from shapely.geometry import Point
            ids = [ib["id"] for ib in info if ib["id"] in sb and Polygon(sb[ib["id"]]["p"]).buffer(0.5).contains(Point(x, y))]
            cil[cc] = ids
        else:
            cil[c] = [ib["id"] for ib in info if cp_budovy(ib) == c and ib["id"] in sb]
    vse = {}
    for c, ids in cil.items():
        for i in ids:
            vse[i] = c
    # sousedé pro popisky: všechny budovy na náměstí
    sousede = {ib["id"]: cp_budovy(ib) for ib in info if cp_budovy(ib) and ib["id"] in sb}
    sousede.update(vse)
    fr = {i: pruceli(sb[i], osa, 0.35 if sousede[i] in volne else 0.75) for i in sousede}
    os.makedirs(os.path.join("fotky", slozka, "domy"), exist_ok=True)
    vysledek = {}
    kamery = {}
    for sid, kk in kam.items():
        W, H = 2048, round(2048 * kk["height"] / kk["width"])
        kamery[sid] = Kamera(kk, teren, W, H)
    for c, ids in cil.items():
        kand = []
        for sid, k in kamery.items():
            obr = box(0, 0, k.W, k.H)
            plo, uhly = 0.0, []
            for i in ids:
                b = sb[i]
                for dd, a, e, n in fr[i]:
                    q = proj_poly(k, [(a[0], a[1], b["g"]), (e[0], e[1], b["g"]), (e[0], e[1], b["e"]), (a[0], a[1], b["e"])])
                    if len(q) < 3:
                        continue
                    pg = Polygon(q).buffer(0)
                    plo += pg.intersection(obr).area
                    mx, my = (a[0] + e[0]) / 2, (a[1] + e[1]) / 2
                    vx, vy = k.C[0] - mx, k.C[1] - my
                    dist = math.hypot(vx, vy)
                    uhly.append((math.degrees(math.acos(max(-1, min(1, (n[0] * vx + n[1] * vy) / dist)))), dist))
            if plo < 2000 or not uhly:
                continue
            uhel = min(u for u, _ in uhly); dist = min(d for _, d in uhly)
            if uhel > 82 or dist > 90:
                continue
            datum = snd[sid]["datum"]
            vaha = 1.0 if datum.startswith("2025") else 0.8 if datum.startswith("2024") else 0.45
            kand.append((plo * vaha * math.cos(math.radians(uhel)) ** 0.5, sid, datum, round(uhel), round(dist)))
        kand.sort(reverse=True)
        vyber, sekv = [], {}
        for sc, sid, datum, uhel, dist in kand:
            s = snd[sid]["sekvence"]
            if sekv.get(s, 0) >= 2:
                continue
            sekv[s] = sekv.get(s, 0) + 1
            vyber.append({"id": sid, "datum": datum, "uhel_k_pruceli": uhel, "vzdalenost_m": dist,
                          "autor": snd[sid]["autor"], "url": snd[sid]["url"]})
            if len(vyber) >= 5:
                break
        vysledek[c] = {"budovy": ids, "snimky": vyber,
                       "data": [{"id": i, "zed_m": round(sb[i]["e"] - sb[i]["g"], 1), "strecha": sb[i]["r"],
                                 "vyska_strechy_m": sb[i]["rh"], "zed_rgb": sb[i]["wc"], "strecha_rgb": sb[i]["rc"],
                                 "styl_oken": sb[i]["s"], "vyska_patra": sb[i].get("fh"), "vylohy": sb[i].get("shop", 0),
                                 "delka_pruceli_m": round(sum(math.hypot(e[0] - a[0], e[1] - a[1]) for _, a, e, _ in fr[i]), 1)}
                                for i in ids]}
        print(c, len(kand), "kandidátů ->", [(v["datum"][:10], v["uhel_k_pruceli"], v["vzdalenost_m"]) for v in vyber])
    json.dump(vysledek, open(os.path.join("fotky", slozka, "domy.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return vysledek, sb, sousede, fr, kamery


def kresli(slozka, vysledek, sb, sousede, fr, kamery, orig=True):
    """anotované snímky: průčelí hledaného domu tlustě, sousední průčelí tence s čísly"""
    out0 = os.path.join("fotky", slozka, "domy")
    for c, v in vysledek.items():
        od = os.path.join(out0, c)
        os.makedirs(od, exist_ok=True)
        for n, s in enumerate(v["snimky"]):
            sid = s["id"]
            src = os.path.join("fotky", slozka, "orig", f"{sid}.jpg") if orig else None
            if not src or not os.path.exists(src):
                src = os.path.join("fotky", slozka, f"{sid}.jpg")
            im = Image.open(src).convert("RGB")
            sc = im.size[0] / 2048
            k = kamery[sid]
            d = ImageDraw.Draw(im)
            fb, fs = font(int(34 * sc)), font(int(24 * sc))
            bb = []
            for i, cc in sousede.items():
                b = sb[i]
                cel = cc == c and i in v["budovy"]
                for dd, a, e, nn in fr.get(i, []):
                    q = proj_poly(k, [(a[0], a[1], b["g"]), (e[0], e[1], b["g"]), (e[0], e[1], b["e"]), (a[0], a[1], b["e"])])
                    if len(q) < 3:
                        continue
                    q = [(x * sc, y * sc) for x, y in q]
                    if cel:
                        d.line(q + [q[0]], fill=(255, 0, 200), width=max(3, int(5 * sc)))
                        bb += q
                        r = proj_poly(k, [(a[0], a[1], b["e"] + b["rh"]), (e[0], e[1], b["e"] + b["rh"]), (e[0], e[1], b["e"] + b["rh"] + 0.01)])
                        bb += [(x * sc, y * sc) for x, y in r]
                    elif len(q) == 4:
                        for (x0, y0), (x1, y1) in ((q[0], q[3]), (q[1], q[2])):
                            d.line([x0, y0, x1, y1], fill=(255, 230, 0), width=max(2, int(2 * sc)))
                    t = proj_poly(k, [((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, b["e"] + 1.0), ((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, b["e"] + 1.01),
                                      ((a[0] + e[0]) / 2 + 0.01, (a[1] + e[1]) / 2, b["e"] + 1.0)])
                    if t:
                        x, y = t[0][0] * sc, t[0][1] * sc
                        if 0 <= x < im.size[0] and 0 <= y < im.size[1]:
                            d.text((x, y), ("čp. " + cc) if cel else cc, fill=(255, 0, 200) if cel else (255, 230, 0),
                                   font=fb if cel else fs, anchor="mm", stroke_width=3, stroke_fill="black")
            cel_ = im.copy()
            cel_.thumbnail((1600, 1600))
            cel_.save(os.path.join(od, f"{n + 1}_{s['datum'][:10]}_{sid}_cely.jpg"), quality=85)
            if bb:
                xs = [p[0] for p in bb]; ys = [p[1] for p in bb]
                x0, x1 = max(0, min(xs)), min(im.size[0], max(xs)); y0, y1 = max(0, min(ys)), min(im.size[1], max(ys))
                pw, ph = (x1 - x0) * 0.25 + 40 * sc, (y1 - y0) * 0.2 + 40 * sc
                vy = Image.open(src).convert("RGB").crop((int(max(0, x0 - pw)), int(max(0, y0 - ph * 1.6)),
                                                          int(min(im.size[0], x1 + pw)), int(min(im.size[1], y1 + ph))))
                vy.thumbnail((1600, 1600))
                vy.save(os.path.join(od, f"{n + 1}_{s['datum'][:10]}_{sid}_vyrez_bez_cary.jpg"), quality=90)
                s["vyrez_offset"] = [int(max(0, x0 - pw)), int(max(0, y0 - ph * 1.6))]


def stahni_orig(slozka, ids):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import urllib.parse, urllib.request
    from mapillary_snimky import token, get, UA
    tok = token()
    od = os.path.join("fotky", slozka, "orig")
    os.makedirs(od, exist_ok=True)
    ids = [i for i in ids if not os.path.exists(os.path.join(od, f"{i}.jpg"))]
    for j in range(0, len(ids), 50):
        url = "https://graph.mapillary.com/images?" + urllib.parse.urlencode({"image_ids": ",".join(ids[j:j + 50]), "fields": "id,thumb_original_url"})
        for d in json.loads(get(url, tok))["data"]:
            req = urllib.request.Request(d["thumb_original_url"], headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r, open(os.path.join(od, f"{d['id']}.jpg"), "wb") as f:
                f.write(r.read())


if __name__ == "__main__":
    if sys.argv[2] == "test":
        test(sys.argv[1], sys.argv[3])
    elif sys.argv[2] == "domy":
        v, sb, sous, fr, kam = domy(sys.argv[1], sys.argv[3].split(","))
        stahni_orig(sys.argv[1], sorted({s["id"] for x in v.values() for s in x["snimky"]}))
        kresli(sys.argv[1], v, sb, sous, fr, kam)
        json.dump(v, open(os.path.join("fotky", sys.argv[1], "domy.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
