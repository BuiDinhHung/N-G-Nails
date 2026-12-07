"""Erzeugt die Seiden-Textur (Perlmutt/Champagner) fuer Hintergruende.  python tools/silk.py"""
from pathlib import Path
import numpy as np
from PIL import Image
W, H = 1800, 1200
x, y = np.meshgrid(np.linspace(0, 1.5, W), np.linspace(0, 1, H))
u = x * .72 + y * 1.05
v = x * 1.05 - y * .55
w = u + .16 * np.sin(2.3 * v + .6) + .07 * np.sin(5.1 * v - 2 * u)
h = .55 * np.sin(7.0 * w) + .30 * np.sin(12.3 * w + 2.2 * np.sin(1.7 * v)) + .16 * np.sin(21 * w + 3 * np.sin(2.1 * v + 1))
gy, gx = np.gradient(h * 60)
s = (-.62 * gx - .78 * gy); s = s / np.abs(s).max()
t = np.clip(.60 + .62 * s, 0, 1)[..., None]
def ramp(t):
    p = t * 3; i = np.clip(p.astype(int), 0, 2); f = (p - i)[..., None]
    return i, f
noise = np.random.default_rng(1).normal(0, 1.1, (H, W, 1))
SETS = {
    'seide': [[234, 222, 203], [246, 239, 228], [253, 250, 245], [255, 255, 253]],
    'seide-schwarz': [[8, 7, 6], [14, 12, 10], [28, 23, 16], [104, 79, 38]],
}
for name, stops in SETS.items():
    stops = np.array(stops, float)
    # Schwarz: weiche, schmale Lichter statt breiter Streifen
    i, f = ramp(np.clip(.5 + .5 * s, 0, 1) ** 1.7 if 'schwarz' in name else t[..., 0])
    rgb = stops[i] * (1 - f) + stops[i + 1] * f + noise
    Image.fromarray(rgb.clip(0, 255).astype('uint8')).save(Path(__file__).parent.parent / f'src/assets/img/{name}.webp', quality=86, method=6)
