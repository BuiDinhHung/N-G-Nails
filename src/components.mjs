import { readFileSync } from 'node:fs';
import { salon, hours, services, gallery, hand } from './content.mjs';

const sizes = JSON.parse(readFileSync(new URL('./assets/img/sizes.json', import.meta.url)));
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const name = esc(salon.name);
const ext = 'target="_blank" rel="noopener"';
const waLink = (text) => `${salon.whatsappLink}?text=${encodeURIComponent(text)}`;
const wa = waLink(salon.message);

/* ── Bausteine ─────────────────────────────── */
const img = (n, alt, { vw = '100vw', eager = false, style = '' } = {}) => {
  const [w, h] = sizes[n];
  return `<img src="assets/img/${n}.webp" srcset="assets/img/${n}-640.webp 640w, assets/img/${n}.webp ${w}w" sizes="${vw}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${style ? ` style="${style}"` : ''}>`;
};
// Ausschnitt in Nagelform
const nail = (n, shape, pos, zoom, vw) => `<span class="nailclip" style="clip-path:url(#shape-${shape})">${img(n, '', { vw, style: `object-position:${pos};transform:scale(${zoom});transform-origin:${pos}` })}</span>`;
const shot = ([n, cap], cls = '', vw = '(min-width:800px) 45vw, 90vw') => `
<figure class="shot ${cls}" style="--ar:${(sizes[n][0] / sizes[n][1]).toFixed(3)}" data-mask>
  <button class="shot__btn" type="button" data-full="assets/img/${n}.webp" aria-label="${esc(cap)} vergrößern"><span class="shot__img">${img(n, cap, { vw })}</span></button>
  <figcaption>${esc(cap)}</figcaption>
</figure>`;
const lines = (...l) => l.map((t) => `<span class="ln"><span>${t}</span></span>`).join(' ');
const icon = {
  wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 21l1.3-4.700A9 9 0 1 1 7.700 19.700Z"/><path d="M8.700 7.600c-.8.500-1.200 1.400-.9 2.500.8 2.900 2.900 5 5.700 5.800 1.100.3 2-.2 2.500-1l.2-.8-2.100-1.200-1.200 1c-1.300-.6-2.300-1.600-2.900-2.900l.9-1.100-1.100-2.200Z"/></g></svg>',
  tel: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M6.500 3.500h3l1.500 4-2 1.500a12 12 0 0 0 6 6l1.500-2 4 1.500v3c0 1.100-.9 2-2 2A15.500 15.500 0 0 1 4.500 5.500c0-1.100.9-2 2-2Z"/></svg>',
};
// Goldene Linie – angelehnt an den Schwung auf der Visitenkarte des Salons
const swoosh = (cls, d) => `<svg class="swoosh ${cls}" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
const hoursList = () => `<dl class="hours">${hours.map((h) => `<div data-days="${h.days}"><dt>${h.label}</dt><dd>${h.time}</dd></div>`).join('')}</dl>`;

const pages = [['studio', 'Studio'], ['preise', 'Preise'], ['nailart', 'Nail Art'], ['termin', 'Termin']];
const navLinks = (base) => pages.map(([id, t]) => `<a href="${base}#${id}">${t}</a>`).join('');

/* ── Rahmen ────────────────────────────────── */
const header = (base) => `
<a class="skip" href="#main">Zum Inhalt</a>
<header class="nav" data-nav>
  <a class="nav__logo" href="${base || '#top'}" aria-label="${name}, Startseite"><img src="assets/emblem.svg" width="140" height="208" alt=""><span>N<i>&amp;</i>G Nails</span></a>
  <nav class="nav__links" aria-label="Hauptnavigation">${navLinks(base)}</nav>
  <a class="nav__wa" href="${wa}" ${ext} aria-label="Termin per WhatsApp">${icon.wa}<span>WhatsApp</span></a>
  <button class="nav__burger" type="button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="sheet"><i></i><i></i></button>
</header>
<div class="sheet" id="sheet" inert>
  <nav aria-label="Mobile Navigation">${navLinks(base)}</nav>
  <p><a href="${salon.phoneLink}">${salon.phone}</a><br>${salon.street}, ${salon.zip} ${salon.city}</p>
</div>`;

const footer = (base) => `
<footer class="foot">
  <div class="foot__cols">
    <address>${salon.street}<br>${salon.zip} ${salon.city}-${salon.district}<br><a href="${salon.maps}" ${ext}>Route planen</a></address>
    ${hoursList()}
    <p><a href="${salon.phoneLink}">${salon.phone}</a><br><a href="${wa}" ${ext}>WhatsApp ${salon.whatsapp}</a><br><a href="${salon.instagram}" ${ext}>Instagram ${salon.instagramName}</a></p>
    <nav aria-label="Fußnavigation">${navLinks(base)}</nav>
  </div>
  <p class="foot__mark" aria-hidden="true"><img src="assets/emblem-gold.svg" width="140" height="208" alt="" loading="lazy">N<i>&amp;</i>G Nails</p>
  <div class="foot__legal"><span>${esc(salon.copyright)}</span><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></div>
</footer>
<div class="dock" data-dock><a class="dock__wa" href="${wa}" ${ext}>${icon.wa} Termin per WhatsApp</a><a class="dock__tel" href="${salon.phoneLink}" aria-label="Anrufen: ${salon.phone}">${icon.tel}</a></div>`;

/* ── Abschnitte ────────────────────────────── */
// Funkelpunkte auf den Strasssteinen im Hero-Foto: [links %, oben %, Größe]
const gems = [[14, 61, 1], [36, 43, 1.2], [61, 47, 1], [82, 69, 1.25], [34, 74, .7], [59, 79, .85]];
export const hero = () => `
<section class="hero" id="top">
  <div class="hero__silk" aria-hidden="true"></div>
  <div class="hero__black" aria-hidden="true"></div>
  ${swoosh('hero__edge', 'M550 0 C400 120 430 280 660 400')}
  <div class="hero__pics">
    <figure class="hero__photo">${img('gold-strass', 'Rosé schimmernde Nägel mit feiner Goldlinie und Strass', { vw: '(min-width:800px) 46vw, 90vw', eager: true })}</figure>
    <span class="hero__ring" aria-hidden="true"></span>
    <span class="hero__gems" aria-hidden="true">${gems.map(([x, y, s], i) => `<i style="left:${x}%;top:${y}%;--s:${s};--d:${(i * 1.37) % 5}s"></i>`).join('')}</span>
    <figure class="hero__small">${img('babyboomer-strick', 'Weiche Babyboomer-Nägel mit zartem Strickmuster', { vw: '(min-width:800px) 18vw, 34vw', eager: true })}</figure>
  </div>
  <canvas class="hero__dust dust" aria-hidden="true"></canvas>
  <div class="hero__copy">
    <p class="hero__mark" aria-hidden="true">N<i>&amp;</i>G Nails</p>
    <h1>Ihre Nägel. Ihre <em>Signatur.</em></h1>
    <p class="hero__text">Nagelstudio in Köln-Dellbrück. Mit ruhiger Hand, feinem Pinsel und viel Liebe zum Detail.</p>
    <div class="hero__cta"><a class="btn" href="${wa}" ${ext}>${icon.wa}Termin per WhatsApp</a><a class="deal" href="#angebot"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5 1.5 10 12 15l10.5-5Z"/><path d="M6 12.3V17c3.4 2.6 8.6 2.6 12 0v-4.7M22.5 10v6"/></svg><span>Schüler &amp; Studenten</span> <b>ab 25&nbsp;€</b></a></div>
  </div>
</section>`;

export const studio = () => `
<section class="studio" id="studio">
  <h2 class="studio__title">${lines('Schönheit', 'in jedem <em>Detail.</em>')}</h2>
  <figure class="studio__close" data-mask>${img('gold-glitzer', 'Milchig weiße Nägel mit feinem Goldflitter', { vw: '(min-width:800px) 40vw, 90vw' })}</figure>
  <div class="studio__text">
    <p class="lead">Ankommen, Hände ablegen, durchatmen.</p>
    <p>Bei ${name} nehmen wir uns Zeit für Form, Farbe und jede feine Linie. Ob zartes French oder ein Motiv, das sonst niemand trägt: Sie sagen, was Ihnen gefällt, und wir setzen es um.</p>
    <a class="link" href="${salon.maps}" ${ext}>So finden Sie uns</a>
  </div>
  <figure class="studio__front" data-mask>${img('fassade', 'Das Studio N&G Nails in der Dellbrücker Hauptstraße 165', { vw: '(min-width:800px) 36vw, 80vw' })}</figure>
  ${swoosh('studio__swoosh', 'M0 60 C260 20 360 260 560 250 S 860 120 1000 340')}
</section>`;

const row = (item) => {
  const extra = typeof item.at(-1) === 'object' ? item.at(-1) : null;
  const [title, ...cols] = extra ? item.slice(0, -1) : item;
  return `<tr><th scope="row">${esc(title)}${extra ? `<small>${esc(extra.note)}</small>` : ''}</th>${cols.map((p) => `<td>${esc(p)}</td>`).join('')}</tr>`;
};
export const prices = () => `
<section class="menu" id="preise">
  <div class="menu__stage" aria-hidden="true">
    <div class="menu__nail">${services.map((s, i) => `<div class="nailimg${i ? '' : ' is-on'}" data-nail="${s.id}">${nail(s.image, s.shape, s.pos, s.zoom, '40vw')}</div>`).join('')}</div>
  </div>
  <div class="menu__list">
    <h2>${lines('Leistungen', '&amp; <em>Preise</em>')}</h2>
    ${services.map((s) => `
    <article class="cat" id="${s.id}" data-cat="${s.id}">
      <h3>${esc(s.title)}</h3>
      ${s.intro ? `<p class="cat__intro">${esc(s.intro)}</p>` : ''}
      <table class="${s.columns ? 'has-cols' : ''}"><caption class="sr">Preise ${esc(s.title)}</caption>
        ${s.columns ? `<thead><tr><td></td>${s.columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>` : ''}
        <tbody>${s.items.map(row).join('')}</tbody>
      </table>
    </article>`).join('')}
  </div>
</section>`;

export const nailart = () => `
<section class="art" id="nailart">
  <h2 class="art__title"><span class="art__a">Nail</span> <span class="art__b"><em>Art</em></span></h2>

  <div class="strip" data-strip>
    <div class="strip__track" role="group" aria-label="Nude und French">
      <h3>Nude <em>&amp;</em> <br>French</h3>
      ${gallery.nude.map((g) => shot(g, '', '(min-width:800px) 45vw, 90vw')).join('')}
    </div>
    <div class="strip__line" aria-hidden="true"><i></i></div>
  </div>

  <div class="mix">
    <div class="mix__col mix__col--a">${gallery.artA.map((g) => shot(g)).join('')}</div>
    <div class="mix__col mix__col--b"><h3>Gemalt, <em>gepunktet,</em> geblümt</h3>${gallery.artB.map((g) => shot(g)).join('')}</div>
    <div class="mix__col mix__col--c">${gallery.artC.map((g) => shot(g, '', '(min-width:800px) 24vw, 70vw')).join('')}</div>
  </div>

  <div class="red">
    ${shot(gallery.red[0], 'red__a', '(min-width:800px) 56vw, 100vw')}
    ${shot(gallery.red[1], 'red__b')}
    ${shot(gallery.red[2], 'red__c')}
    ${shot(gallery.red[3], 'red__d')}
    <h3 class="red__h">Rot</h3>
  </div>

  <div class="winter">
    <h3 class="winter__h">Winter</h3>
    ${gallery.winter.map((g, i) => shot(g, `winter__${i}`)).join('')}
  </div>
</section>`;

export const offer = () => `
<section class="offer" id="angebot">
  <canvas class="dust" aria-hidden="true"></canvas>
  <img class="offer__seal" src="assets/img/siegel.webp" width="${sizes.siegel[0]}" height="${sizes.siegel[1]}" alt="Siegel: ab 25 € für Schüler und Studenten" loading="lazy">
  <div class="offer__text">
    <h2>${lines('Schönheit', '<em>steht Ihnen.</em>')}</h2>
    <p>Für Schüler und Studenten gibt es bei uns Nägel schon ab 25&nbsp;€.</p>
    <a class="btn" href="${waLink('Hallo N&G Nails, ich interessiere mich für das Angebot ab 25 € für Schüler & Studenten und möchte gerne einen Termin anfragen. Vielen Dank!')}" ${ext}>Jetzt Termin anfragen</a>
  </div>
</section>`;

export const care = () => `
<section class="care" id="pflege">
  <p class="care__five" aria-hidden="true" data-drift="-70">5</p>
  <figure class="care__img" data-mask>${img('babyboomer-strick', 'Gepflegte Hände mit Babyboomer-Nägeln in weichem Licht', { vw: '(min-width:800px) 42vw, 100vw' })}</figure>
  <div class="care__text">
    <h2>${lines('Fünf Minuten,', 'die nur <em>Ihnen</em>', 'gehören.')}</h2>
    <p>Zu Maniküre und Pediküre gehört bei uns eine kleine Massage. Lehnen Sie sich zurück, wir kümmern uns um den Rest.</p>
  </div>
  <ol class="care__steps"><li>Hornhaut entfernen</li><li>Feilen</li><li>Pflege <em>mit Massage</em></li></ol>
</section>`;

export const insta = () => `
<section class="insta" aria-label="Instagram">
  <a class="insta__hand" href="${salon.instagram}" ${ext} aria-label="${name} auf Instagram">
    ${hand.map(([n, s, pos, z], i) => `<span class="finger finger--${i}">${nail(n, s, pos, z, '25vw')}</span>`).join('')}
  </a>
  <div class="insta__text"><h2>Mehr Nail Art gibt es <em>auf Instagram.</em></h2><a class="link" href="${salon.instagram}" ${ext}>${salon.instagramName} folgen</a></div>
</section>`;

const chips = (n, legend, opts) => `<fieldset><legend>${legend}</legend><div class="chips">${opts.map(([v, t]) => `<label><input type="radio" name="${n}" value="${esc(v)}" aria-label="${esc(v)}"><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
export const booking = () => `
<section class="book" id="termin">
  <canvas class="dust" aria-hidden="true"></canvas>
  <h2>${lines('Wann dürfen wir', 'Sie <em>begrüßen?</em>')}</h2>
  <form class="book__form" data-book data-wa="${salon.whatsappLink}" data-default="${esc(salon.message)}" data-salon="${name}">
    ${chips('service', 'Was wünschen Sie?', services.map((s) => [s.title, s.short]))}
    ${chips('day', 'Welcher Tag passt?', [['Montag', 'Mo'], ['Dienstag', 'Di'], ['Mittwoch', 'Mi'], ['Donnerstag', 'Do'], ['Freitag', 'Fr'], ['Samstag', 'Sa']])}
    ${chips('time', 'Wann am liebsten?', [['vormittags', 'Vormittags'], ['mittags', 'Mittags'], ['nachmittags', 'Nachmittags']])}
    <div class="book__msg"><span>Ihre Nachricht</span><p data-msg aria-live="polite">${esc(salon.message)}</p></div>
    <a class="btn btn--wa" data-send href="${wa}" ${ext}>${icon.wa}<span>Per WhatsApp anfragen</span></a>
  </form>
  <div class="book__info">
    <div><h3>Anrufen</h3><a class="big" href="${salon.phoneLink}">${salon.phone}</a></div>
    <div><h3>Öffnungszeiten</h3>${hoursList()}</div>
    <div><h3>Adresse</h3><address>${salon.street}<br>${salon.zip} ${salon.city}-${salon.district}</address><a class="link" href="${salon.maps}" ${ext}>Route in Google Maps</a></div>
    <div><h3>Instagram</h3><a class="link" href="${salon.instagram}" ${ext}>${salon.instagramName}</a></div>
  </div>
</section>`;

/* ── Seiten ────────────────────────────────── */
const shapes = `<svg class="sr" width="0" height="0" aria-hidden="true"><defs>
<clipPath id="hero-curve" clipPathUnits="objectBoundingBox"><path d="M.55 0C.4 .3 .43 .7 .66 1H1V0Z"/></clipPath>
<clipPath id="shape-almond" clipPathUnits="objectBoundingBox"><path d="M.5 0C.7 0 .99 .28 1 .52C1.01 .78 .97 .9 .82 .96C.68 1.013 .32 1.013 .18 .96C.03 .9 -.01 .78 0 .52C.01 .28 .3 0 .5 0Z"/></clipPath>
<clipPath id="shape-coffin" clipPathUnits="objectBoundingBox"><path d="M.2 .02Q.21 0 .26 0H.74Q.79 0 .8 .02C.86 .2 .99 .4 1 .58C1.005 .8 .97 .9 .82 .96C.68 1.013 .32 1.013 .18 .96C.03 .9 -.005 .8 0 .58C.01 .4 .14 .2 .2 .02Z"/></clipPath>
<clipPath id="shape-stiletto" clipPathUnits="objectBoundingBox"><path d="M.5 0C.6 .04 .98 .36 1 .6C1.015 .8 .97 .9 .82 .96C.68 1.013 .32 1.013 .18 .96C.03 .9 -.015 .8 0 .6C.02 .36 .4 .04 .5 0Z"/></clipPath>
<clipPath id="shape-square" clipPathUnits="objectBoundingBox"><path d="M.1 0H.9Q.97 0 .97 .04L1 .6C1.005 .8 .97 .9 .82 .96C.68 1.013 .32 1.013 .18 .96C.03 .9 -.005 .8 0 .6L.03 .04Q.03 0 .1 0Z"/></clipPath>
</defs></svg>`;
const lightbox = '<dialog class="box" aria-label="Bildansicht"><button class="box__x" type="button">Schließen</button><button class="box__p" type="button" aria-label="Vorheriges Bild">←</button><figure><img alt=""><figcaption></figcaption></figure><button class="box__n" type="button" aria-label="Nächstes Bild">→</button></dialog>';

const jsonld = () => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'NailSalon', name: salon.name, telephone: salon.phoneLink.slice(4),
  ...(salon.siteUrl && { url: salon.siteUrl, logo: `${salon.siteUrl}/assets/logo.png`, image: `${salon.siteUrl}/assets/img/og.jpg` }),
  address: { '@type': 'PostalAddress', streetAddress: salon.street, postalCode: salon.zip, addressLocality: salon.city, addressCountry: 'DE' },
  hasMap: salon.maps, sameAs: [salon.instagram],
  openingHoursSpecification: hours.map((h) => {
    const [opens, closes] = h.time.split(' – ');
    const en = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => en[d]), opens, closes };
  }),
}).replace(/</g, '\\u003c');

export const page = ({ title, description, body, home = false, path = '' }) => {
  const base = home ? '' : 'index.html';
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><meta name="theme-color" content="#14110E">
${home ? '' : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${salon.siteUrl ? salon.siteUrl + '/' : ''}assets/img/og.jpg"><meta name="twitter:card" content="summary_large_image">
${salon.siteUrl ? `<link rel="canonical" href="${salon.siteUrl}/${path}">` : ''}
<link rel="icon" href="assets/favicon-48.png" sizes="48x48" type="image/png"><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/cormorant.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/styles.css">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.ng)document.documentElement.classList.add('seen');sessionStorage.ng=1}catch(e){}</script>
${home ? `<script type="application/ld+json">${jsonld()}</script>` : ''}
</head>
<body class="${home ? 'home' : 'legal'}">
${home ? '<div class="loader" aria-hidden="true"><span>&amp;</span></div>' : ''}
${shapes}${header(base)}
<main id="main">${body}</main>
${footer(base)}
${home ? lightbox : ''}
${home ? ['gsap.min', 'ScrollTrigger.min', 'lenis.min'].map((f) => `<script src="assets/vendor/${f}.js" defer></script>`).join('') : ''}
<script src="assets/main.js" defer></script>
</body></html>`;
};

const todo = (t) => `<mark>[${t}]</mark>`;
const addr = `${name}<br>${salon.street}<br>${salon.zip} ${salon.city}`;
export const impressum = () => `<article class="doc"><h1>Impressum</h1>
<h2>Angaben gemäß § 5 DDG</h2><p>${addr}</p><p>Inhaber/in: ${todo('Vor- und Nachname ergänzen')}</p>
<h2>Kontakt</h2><p>Telefon: <a href="${salon.phoneLink}">${salon.phone}</a><br>E-Mail: ${todo('E-Mail-Adresse ergänzen')}</p>
<h2>Umsatzsteuer</h2><p>${todo('USt-IdNr. ergänzen, falls vorhanden')}</p>
<h2>Verbraucherstreitbeilegung</h2><p>${todo('Angabe ergänzen')}</p></article>`;
export const datenschutz = () => `<article class="doc"><h1>Datenschutz</h1>
<p>${todo('Entwurf: bitte vor Veröffentlichung rechtlich prüfen und ergänzen')}</p>
<h2>Verantwortlich</h2><p>${addr}<br>${todo('Inhaber/in und E-Mail-Adresse ergänzen')}</p>
<h2>Hosting</h2><p>${todo('Hosting-Anbieter, Serverprotokolle und Rechtsgrundlage ergänzen')}</p>
<h2>Diese Website</h2><p>Schriften, Bilder und Skripte werden vom eigenen Server geladen. Es werden keine Analyse-Dienste eingebunden und keine Cookies gesetzt. Damit die Eingangsanimation nur einmal erscheint, merkt sich Ihr Browser dies bis zum Schließen des Tabs (Session Storage).</p>
<h2>WhatsApp, Instagram und Google Maps</h2><p>Diese Dienste sind nur verlinkt. Daten werden erst übertragen, wenn Sie den Link öffnen. ${todo('Hinweise zu den Anbietern ergänzen')}</p>
<h2>Ihre Rechte</h2><p>${todo('Betroffenenrechte und zuständige Aufsichtsbehörde ergänzen')}</p></article>`;
