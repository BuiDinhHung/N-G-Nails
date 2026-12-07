// Baut die fertige Website nach /dist.   Aufruf:  node build.mjs
import { cpSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as c from './src/components.mjs';
import { salon } from './src/content.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
// überschreibt vorhandene Dateien, löscht aber nichts
cpSync(at('src/assets'), at('dist/assets'), { recursive: true, filter: (f) => !f.endsWith('sizes.json') });
copyFileSync(at('src/styles.css'), at('dist/assets/styles.css'));
copyFileSync(at('src/main.js'), at('dist/assets/main.js'));

const write = (f, o) => writeFileSync(at(`dist/${f}`), c.page({ path: f === 'index.html' ? '' : f, ...o }));
write('index.html', {
  home: true,
  title: `${salon.name} | Nagelstudio in Köln-Dellbrück`,
  description: 'Nagelstudio in Köln-Dellbrück: Acryl & Gel, Maniküre, Pediküre und Nail Art. Schüler & Studenten ab 25 €. Termin einfach per WhatsApp.',
  body: [c.hero, c.studio, c.prices, c.nailart, c.offer, c.care, c.insta, c.booking].map((f) => f()).join('\n'),
});
write('impressum.html', { title: `Impressum | ${salon.name}`, description: 'Impressum von N&G Nails, Köln-Dellbrück', body: c.impressum() });
write('datenschutz.html', { title: `Datenschutz | ${salon.name}`, description: 'Datenschutz bei N&G Nails, Köln-Dellbrück', body: c.datenschutz() });
writeFileSync(at('dist/robots.txt'), 'User-agent: *\nAllow: /\n');
console.log('Fertig: dist/index.html');
