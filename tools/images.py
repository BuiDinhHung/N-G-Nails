"""Bereitet die Originalfotos aus /images fuer die Website auf:
schneidet Screenshot-Raender ab und erzeugt WebP in zwei Breiten.
Aufruf:  python tools/images.py      (benoetigt Pillow + numpy)"""
from pathlib import Path
from PIL import Image
import numpy as np, json
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/img'
# Nummer -> (Name, links, oben, rechts, unten abschneiden)
CROPS = {
 '2326': ('schwarz-rot-satin', 34, 14, 3, 48),
 '2479': ('rot-stiletto', 12, 3, 3, 5),
 '2432': ('rot-herz-french', 38, 50, 3, 5),
 '2532': ('rot-glitzer', 66, 44, 3, 5),
 '2677': ('rot-french-herzen', 32, 22, 4, 6),
 '2345': ('french-natur', 52, 432, 4, 4),
 '2386': ('weiss-marmor', 76, 56, 3, 8),
 '2400': ('babyboomer-strick', 72, 46, 4, 6),
 '2512': ('babyboomer-glitzer', 40, 26, 6, 6),
 '2571': ('french-linien', 36, 46, 4, 16),
 '2628': ('gold-glitzer', 46, 50, 4, 5),
 '2600': ('silber-milch', 5, 5, 5, 5),
 '2609': ('marmor-apricot', 38, 50, 4, 5),
 '2587': ('french-schwarz-herzen', 24, 5, 4, 18),
 '2489': ('gold-strass', 14, 40, 4, 8),
 '2447': ('leo-bluete', 64, 44, 4, 5),
 '2462': ('punkte-french', 5, 10, 5, 8),
 '2520': ('punkte-blume', 5, 5, 4, 5),
 '2775': ('retro-blumen', 4, 4, 4, 6),
 '2554': ('flieder-schnee', 58, 18, 4, 5),
 '2377': ('bordeaux-mandel', 74, 46, 4, 8),
 '2504': ('rosa-bluete', 74, 48, 4, 6),
 '2541': ('farbfaecher', 70, 48, 6, 14),
 '2241': ('winter-strick', 82, 28, 4, 5),
 '2281': ('winter-zuckerstange', 5, 5, 5, 8),
 '2300': ('winter-kugel', 62, 4, 4, 44),
 '2312': ('winter-schnee', 108, 24, 4, 5),
 '2710': ('fassade', 4, 4, 4, 4),
}
meta = {}
for num, (name, l, t, r, b) in CROPS.items():
    im = Image.open(ROOT / f'images/screenshot_179665{num}.png').convert('RGB')
    im = im.crop((l, t, im.width - r, im.height - b))
    meta[name] = im.size
    im.save(OUT / f'{name}.webp', quality=86, method=6)
    s = im.copy(); s.thumbnail((640, 5000), Image.LANCZOS)
    s.save(OUT / f'{name}-640.webp', quality=82, method=6)

# Siegel: bunte Freisteller-Raender entfernen, Gelb Richtung Champagner beruhigen
im = Image.open(ROOT / 'images/Luxurious Gold Student Discount Seal.png').convert('RGBA')
a = np.asarray(im).astype(float)
r, g, bl, al = [a[..., i] for i in range(4)]
junk = (bl < 60) & ((r > 190) & ((g > 215) | (g < 70)))   # Neongelb / Rot
al = np.where(junk | (al < 110), 0, al)
import cv2
n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype('uint8'))
al = np.where(lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax(), al, 0)
al = cv2.GaussianBlur(cv2.erode(al.astype('uint8'), np.ones((3, 3))), (3, 3), 0)
rgb = a[..., :3]; gray = rgb.mean(-1, keepdims=True)
rgb = gray + (rgb - gray) * .62
seal = Image.fromarray(np.dstack([rgb.clip(0, 255), al]).astype('uint8'), 'RGBA')
seal = seal.crop(seal.getbbox()); seal.thumbnail((900, 900), Image.LANCZOS)
seal.save(OUT / 'siegel.webp', quality=88, method=6); meta['siegel'] = seal.size

# Vorschaubild fuer Links (1200x630)
h = Image.open(OUT / 'schwarz-rot-satin.webp'); w = 1200
h = h.resize((w, round(h.height * w / h.width)), Image.LANCZOS).crop((0, 340, w, 970))
h.save(OUT / 'og.jpg', quality=86)
(ROOT / 'src/assets/img/sizes.json').write_text(json.dumps(meta, indent=1))
