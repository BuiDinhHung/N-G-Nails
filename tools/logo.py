"""Erzeugt alle Logo-Dateien (SVG mit Pfaden + PNG) nach /logo und die Web-Version nach src/assets.
Aufruf:  python tools/logo.py      (benoetigt fonttools, brotli, playwright)"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'logo'; OUT.mkdir(exist_ok=True)
F = ROOT / 'src/assets/fonts'
load = lambda n, w: instantiateVariableFont(TTFont(F / n), {'wght': w})
ROMAN, ITALIC, SANS = load('cormorant.woff2', 500), load('cormorant-italic.woff2', 500), load('hanken.woff2', 400)


def glyph(font, ch, x, y, size):
    """Ein Zeichen als Pfad; liefert (Pfad, Vorschub)."""
    gs, name = font.getGlyphSet(), font.getBestCmap()[ord(ch)]
    k = size / font['head'].unitsPerEm
    pen = SVGPathPen(gs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
    gs[name].draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
    return pen.getCommands(), gs[name].width * k


def inked(font, ch, size):
    """sichtbare Grenzen eines Zeichens (x0, y0, x1, y1), y nach oben"""
    gs, name = font.getGlyphSet(), font.getBestCmap()[ord(ch)]
    b = BoundsPen(gs); gs[name].draw(b); k = size / font['head'].unitsPerEm
    return [v * k for v in b.bounds]


def centered(font, ch, cx, cy, size):
    x0, y0, x1, y1 = inked(font, ch, size)
    return glyph(font, ch, cx - (x0 + x1) / 2, cy + (y0 + y1) / 2, size)[0]


def word(parts, x, y, size, track=0):
    """parts: [(Schrift, Text, Farbe)] -> (SVG, Breite)"""
    svg, x0 = '', x
    for font, text, fill in parts:
        for ch in text:
            d, adv = glyph(font, ch, x, y, size)
            svg += f'<path d="{d}" fill="{fill}"/>' if d else ''
            x += adv + track
    return svg, x - x0 - track


DEFS = '''<defs>
<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A87423"/><stop offset=".3" stop-color="#E2BC66"/><stop offset=".48" stop-color="#FBEBBB"/><stop offset=".66" stop-color="#D3A64A"/><stop offset="1" stop-color="#9A691D"/></linearGradient>
<linearGradient id="foilDeep" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8F651C"/><stop offset=".4" stop-color="#C99A3E"/><stop offset=".56" stop-color="#DDB45C"/><stop offset="1" stop-color="#8F651C"/></linearGradient>
</defs>'''


def almond(x, y, w, h):
    p = lambda a, b: f'{x + a * w:.2f} {y + b * h:.2f}'
    return f'M{p(.5, 0)}C{p(.66, 0)} {p(.9, .2)} {p(.96, .44)}C{p(1, .6)} {p(1, .74)} {p(.985, .84)}C{p(.96, .96)} {p(.76, 1)} {p(.5, 1)}C{p(.24, 1)} {p(.04, .96)} {p(.015, .84)}C{p(0, .74)} {p(0, .6)} {p(.04, .44)}C{p(.1, .2)} {p(.34, 0)} {p(.5, 0)}Z'


def tip(x, y, w, h):
    """French-Spitze: oberer Teil der Mandel, unten durch die Smile-Line begrenzt"""
    p = lambda a, b: f'{x + a * w:.2f} {y + b * h:.2f}'
    return f'M{p(.5, 0)}C{p(.66, 0)} {p(.9, .2)} {p(.96, .44)}C{p(.86, .3)} {p(.68, .245)} {p(.5, .245)}C{p(.32, .245)} {p(.14, .3)} {p(.04, .44)}C{p(.1, .2)} {p(.34, 0)} {p(.5, 0)}Z'


def star(cx, cy, r):
    q = r * .1
    return f'M{cx} {cy - r}Q{cx + q} {cy - q} {cx + r} {cy}Q{cx + q} {cy + q} {cx} {cy + r}Q{cx - q} {cy + q} {cx - r} {cy}Q{cx - q} {cy - q} {cx} {cy - r}Z'


RATIO = .62


def emblem(x, y, h, gold='url(#foil)', fine=True, sw=1.0):
    """Mandelnagel mit goldener French-Spitze und &"""
    w = h * RATIO; s = h / 200 * sw
    out = f'<path d="{almond(x, y, w, h)}" fill="none" stroke="{gold}" stroke-width="{4 * s:.2f}"/><path d="{tip(x, y, w, h)}" fill="{gold}"/>'
    out += f'<path d="{centered(ITALIC, "&", x + w / 2, y + h * .635, h * .64)}" fill="{gold}"' + (f' stroke="{gold}" stroke-width="{1.6 * s:.2f}"' if not fine else '') + '/>'
    if fine:
        out += f'<path d="{star(x + w * 1.0, y + h * .13, h * .085)}" fill="{gold}"/>'
    return out


def svg(w, h, body, bg=None, r=0):
    back = f'<rect width="{w}" height="{h}" rx="{r}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" role="img" aria-label="N&amp;G Nails">{DEFS}{back}{body}</svg>'


def name_line(cx, y, size, ink, gold):
    parts = [(ROMAN, 'N', ink), (ITALIC, '&', gold), (ROMAN, 'G Nails', ink)]
    _, w = word(parts, 0, 0, size)
    return word(parts, cx - w / 2, y, size)[0], w


def sub_line(cx, y, size, track, ink, gold, rule):
    parts = [(SANS, 'NAGELSTUDIO', ink)]
    _, w = word(parts, 0, 0, size, track)
    out = word(parts, cx - w / 2, y, size, track)[0]
    ly, gap = y - size * .36, size * 1.1
    for a, b in ((cx - w / 2 - gap - rule, cx - w / 2 - gap), (cx + w / 2 + gap, cx + w / 2 + gap + rule)):
        out += f'<rect x="{a:.1f}" y="{ly:.1f}" width="{b - a:.1f}" height="1.6" fill="{gold}"/>'
    return out


def stacked(ink, gold, bg=None):
    W = H = 1000
    body = emblem(W / 2 - 400 * RATIO / 2, 130, 400, gold, sw=.8)
    body += name_line(W / 2, 722, 190, ink, gold)[0] + sub_line(W / 2, 828, 36, 15, ink, gold, 110)
    return svg(W, H, body, bg)


def horizontal(ink, gold, bg=None):
    W, H = 1200, 400
    x = 336
    body = emblem(80, 50, 300, gold, sw=.9)
    parts = [(ROMAN, 'N', ink), (ITALIC, '&', gold), (ROMAN, 'G Nails', ink)]
    n, w = word(parts, x, 232, 186)
    body += n
    s, sw = word([(SANS, 'NAGELSTUDIO', ink)], x + 8, 308, 34, 13)
    body += s + f'<rect x="{x + 8 + sw + 30:.1f}" y="295" width="{w - sw - 46:.1f}" height="2" fill="{gold}"/>'
    return svg(x + w + 80, H, body, bg)


FILES = {
    'logo-hell': stacked('#16130F', 'url(#foilDeep)', '#FFFDF9'),
    'logo-schwarz': stacked('#FFF8E8', 'url(#foil)', '#100E0C'),
    'logo-transparent-fuer-hell': stacked('#16130F', 'url(#foilDeep)'),
    'logo-transparent-fuer-dunkel': stacked('#FFF8E8', 'url(#foil)'),
    'logo-quer-fuer-hell': horizontal('#16130F', 'url(#foilDeep)'),
    'logo-quer-fuer-dunkel': horizontal('#FFF8E8', 'url(#foil)'),
    'profilbild': svg(1000, 1000, emblem(500 - 620 * RATIO / 2, 180, 620, sw=.8), '#100E0C'),
}
for n, s in FILES.items():
    (OUT / f'{n}.svg').write_text(s, encoding='utf8')
A = ROOT / 'src/assets'
(A / 'favicon.svg').write_text(svg(64, 64, emblem(32 - 52 * RATIO / 2, 6, 52, fine=False, sw=3), '#100E0C', 14), encoding='utf8')
(A / 'emblem.svg').write_text(svg(140, 208, emblem(4, 4, 200, 'url(#foilDeep)')), encoding='utf8')
(A / 'emblem-gold.svg').write_text(svg(140, 208, emblem(4, 4, 200)), encoding='utf8')

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')

    def png(src, dst, w):
        g = b.new_page(viewport={'width': w, 'height': 100})
        g.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{w}px;height:auto}}</style>{src.read_text(encoding="utf8")}')
        g.locator('svg').screenshot(path=str(dst), omit_background=True); g.close()
    for n in FILES:
        png(OUT / f'{n}.svg', OUT / f'{n}.png', 2400 if 'quer' in n else 2000)
    png(A / 'favicon.svg', A / 'favicon-48.png', 48)
    touch = OUT / 'profilbild.svg'
    png(touch, A / 'apple-touch-icon.png', 180)
    png(touch, A / 'logo.png', 600)
