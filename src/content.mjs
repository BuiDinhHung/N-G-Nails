// ───────────────────────────────────────────────────────────
//  ALLE INHALTE DER WEBSITE – hier Preise, Zeiten, Texte ändern.
//  Danach im Projektordner ausführen:  node build.mjs
// ───────────────────────────────────────────────────────────

export const salon = {
  name: 'N&G Nails',
  copyright: 'Copyright © 2026 Hoangcaster',
  siteUrl: 'https://buidinhhung.github.io/N-G-Nails',                       // z. B. 'https://www.beispiel.de' – sobald die Domain feststeht
  street: 'Dellbrücker Hauptstr. 165',
  zip: '51069',
  city: 'Köln',
  district: 'Dellbrück',
  phone: '0221 57030619',
  phoneLink: 'tel:+4922157030619',
  whatsapp: '01525 7381555',
  whatsappLink: 'https://wa.me/4915257381555',
  instagram: 'https://www.instagram.com/ngnails1989/',
  instagramName: '@ngnails1989',
  maps: 'https://maps.app.goo.gl/oyrDUCXYDg5QxFZy6',
  message: 'Hallo N&G Nails, ich möchte gerne einen Termin vereinbaren. Können Sie mir bitte freie Termine mitteilen? Vielen Dank!',
};

// Sonntag ist nicht angegeben und wird deshalb nicht gezeigt.
export const hours = [
  { label: 'Montag – Freitag', time: '09:00 – 19:00', days: [1, 2, 3, 4, 5] },
  { label: 'Samstag', time: '09:00 – 17:00', days: [6] },
];

// items: [Leistung, Preis] oder [Leistung, Preis Neu, Preis Auffüllen]
// Ein letztes Feld { note } ergänzt eine kleine Zeile.
export const services = [
  {
    id: 'acryl', title: 'Acryl- & Gelsystem', short: 'Acryl & Gel', columns: ['Neu', 'Auffüllen'],
    image: 'french-schwarz-herzen', shape: 'coffin', pos: '42% 100%', zoom: 1.35,
    items: [
      ['Natur Klar', '30 €', '27 €'],
      ['Natur Makeup', '33 €', '30 €'],
      ['Farbe French', '40 €', '35 €'],   // auf der Tafel sehr klein – bitte prüfen
      ['Babyboomer', '40 €', '35 €'],     // auf der Tafel sehr klein – bitte prüfen
      ['Glitzer – Verlauf', '40 €', '35 €'],
      ['Cat Eyes – Chrom', '45 €', '40 €'],
    ],
  },
  {
    id: 'pedikuere', title: 'Pediküre', short: 'Pediküre',
    intro: 'Hornhaut entfernen, Feilen, Pflege mit 5 Minuten Massage',
    image: 'farbfaecher', shape: 'almond', pos: '50% 62%', zoom: 1.1,
    items: [
      ['Mit Shellac', '40 €'],
      ['Mit Acryl-Gelsystem', '50 €', { note: 'Zehennägel verlängern' }],
      ['Mit Farblack – Klarlack', '35 €'],
      ['Nur Pflege', '30 €'],
    ],
  },
  {
    id: 'manikuere', title: 'Maniküre', short: 'Maniküre',
    intro: 'Hornhaut entfernen, Feilen, Pflege mit 5 Minuten Massage',
    image: 'french-natur', shape: 'square', pos: '62% 50%', zoom: 1,
    items: [
      ['Mit Shellac', '30 €'],
      ['Mit Klarlack', '25 €'],
      ['Nur Maniküre', '15 €'],
    ],
  },
  {
    id: 'extras', title: 'Nail Art & Extras', short: 'Nail Art',
    image: 'punkte-blume', shape: 'stiletto', pos: '46% 70%', zoom: 1,
    items: [
      ['Ablösen', '15 €'],
      ['Lang', '3 € bis 5 €'],
      ['Ab & Neu Tips', '5 €'],
      ['Mit Matt', '5 €'],
      ['Nagelreparatur', '2 €'],
      ['Farbe wechseln', '10 €'],
      ['Mit Steinen', 'ab 0,50 € / Stk.'],   // Tafel: „ab 0.50 ct/stk“ – bitte prüfen
      ['Muster pro Nagel', 'ab 3 €'],
      ['Malen', 'ab 2 €'],
      ['Nagelpiercing', '5 €'],
    ],
  },
];

// Fotos liegen in src/assets/img (erzeugt durch tools/images.py)
export const gallery = {
  red: [
    ['rot-stiletto', 'Stiletto in Rot mit 3D-Blüte'],
    ['rot-herz-french', 'Rotes French mit Punkten und Herz'],
    ['rot-french-herzen', 'Feine rote Kante, gemalte Herzen'],
    ['rot-glitzer', 'Glitzer in Rubinrot'],
  ],
  nude: [
    ['babyboomer-strick', 'Babyboomer mit Strickmuster'],
    ['gold-strass', 'Rosé mit Goldlinie und Strass'],
    ['marmor-apricot', 'Marmor und Apricot'],
    ['french-schwarz-herzen', 'French in Schwarz'],
    ['gold-glitzer', 'Milchweiß mit Goldflitter'],
  ],
  artA: [['leo-bluete', 'Leo-French mit Blüte'], ['flieder-schnee', 'Flieder mit Schneekristall']],
  artB: [['punkte-blume', 'Punkte und Goldblume'], ['punkte-french', 'French mit schwarzen Punkten']],
  artC: [['bordeaux-mandel', 'Bordeaux auf Mandelform'], ['retro-blumen', 'Retro-Blumen']],
  winter: [
    ['winter-kugel', 'Christbaumkugel und Schleife'],
    ['winter-strick', 'Strick, Strass und Sterne'],
    ['winter-zuckerstange', 'Zuckerstange und Tannenbaum'],
    ['winter-schnee', 'Schneeflocke in Rot-Weiß'],
  ],
};

// Fünf „Fingernägel“ im Instagram-Bereich, vom kleinen Finger zum Daumen
export const hand = [
  ['punkte-blume', 'almond', '40% 68%', 1.35],
  ['marmor-apricot', 'coffin', '72% 85%', 1.15],
  ['gold-strass', 'stiletto', '78% 66%', 1.4],
  ['gold-glitzer', 'almond', '42% 80%', 1.4],
  ['winter-kugel', 'square', '46% 84%', 1.35],
];
