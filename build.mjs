// Static site generator for blackstallionhills.com — no dependencies.
// Run: node build.mjs   → writes ./dist
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const SITE = 'https://www.blackstallionhills.com';

// ---- Facts to keep in one place (see README: "Da verificare") ----------------
const PHONE = '+506 8869 9765';
const PHONE_HREF = 'tel:+50688699765';
const WHATSAPP = 'https://wa.me/50688699765';
const TEKANA_URL = 'https://tekana.cr';
const TEKANA_PHONE = '+506 8521 3434';
const FACEBOOK = 'https://www.facebook.com/BlackStallionHills/';
const PRICES = {
  horse: 75, atv: 75, bbq: 48,
  zipBbq: 138, horseBbq: 120, superCombo: 160, zipAtv: 135,
  suite: 175, rideSnooze: 270, bbqSnooze: 250,
};

// ---- Illustrations -----------------------------------------------------------
const sky = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

const ribbon = () => `<svg class="ribbon" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true">
<path d="M0 0h1200v9c-150 8-300-8-450 0S450 17 300 9 150 1 0 9z" fill="#252870"/>
<path d="M0 9c150-8 150 8 300 0s300 8 450 0 300 8 450 0v8c-150 8-300-8-450 0s-300-8-450 0S150 9 0 17z" fill="#fff"/>
<path d="M0 17c150-8 150 8 300 0s300 8 450 0 300 8 450 0v9H0z" fill="#ec3f30"/></svg>`;

const heroArt = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs>${sky('hs', [[0, '#11123a'], [.38, '#3a2f7a'], [.62, '#c2496a'], [.8, '#f08a4b'], [1, '#ffd08a']])}
<radialGradient id="hsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#hs)"/>
<g fill="#fff" opacity=".7"><circle cx="210" cy="90" r="1.6"/><circle cx="480" cy="52" r="1.2"/><circle cx="760" cy="120" r="1.4"/><circle cx="1010" cy="60" r="1.2"/><circle cx="1320" cy="110" r="1.6"/><circle cx="1480" cy="44" r="1.1"/><circle cx="110" cy="210" r="1.1"/><circle cx="1210" cy="200" r="1.1"/></g>
<circle cx="1120" cy="560" r="230" fill="url(#hsun)"/>
<circle cx="1120" cy="560" r="62" fill="#fff0bd"/>
<rect y="596" width="1600" height="60" fill="#e9865a" opacity=".55"/>
<path d="M0 610h1600v26H0z" fill="#7c4a86" opacity=".55"/>
<path d="M0 640c120-60 240-74 380-40s230 20 360-22 250-40 390 6 300 30 470-32v348H0z" fill="#5a3a80"/>
<path d="M0 700c160-70 300-62 430-20s260 34 400-18 300-46 430 4 220 36 340 0v234H0z" fill="#3b2a6e"/>
<path d="M0 760c140-50 290-66 450-22s280 40 420-6 270-52 410-8 220 30 320 4v172H0z" fill="#252870"/>
<path d="M0 820c200-56 360-40 520-8s300 24 460-12 300-30 620 6v94H0z" fill="#161747"/>
<path d="M0 862c260-40 520-26 800-8s540 6 800-14v60H0z" fill="#0b0c26"/>
<path d="M150 612C560 668 1020 716 1500 742" fill="none" stroke="#11123a" stroke-width="2.5" opacity=".9"/>
<path d="M132 560v80M150 560v80M124 566h34M1492 700v70M1510 700v70M1484 706h34" stroke="#11123a" stroke-width="5" fill="none"/>
<g transform="translate(742 664)" fill="#11123a"><path d="M0 0v20" stroke="#11123a" stroke-width="2.5"/><circle cx="0" cy="26" r="6.5"/><path d="M-5 32h10l3 18 9 14-5 3-11-15-9 14-5-3 8-15z"/></g>
<g fill="#0b0c26"><path d="M90 640c-18-34 4-62 30-58 10-26 48-24 56 2 26 0 40 30 20 56z"/><path d="M1440 760c-18-30 2-56 26-52 10-22 44-20 50 2 24 0 36 26 18 50z"/></g>
</svg>`;

const scene = (kind) => {
  const pal = {
    zip: [[0, '#2a2d86'], [.7, '#6f6cc0'], [1, '#f3b27a']],
    horse: [[0, '#3a2f7a'], [.55, '#d05a5f'], [1, '#ffcf87']],
    atv: [[0, '#1c5d8f'], [.75, '#8fc5d6'], [1, '#f3e2b4']],
    bbq: [[0, '#0b0c26'], [.7, '#1b1c55'], [1, '#3a2f7a']],
    stay: [[0, '#11123a'], [.6, '#274a6b'], [1, '#7fb0a0']],
    lots: [[0, '#2a5c9a'], [.6, '#9cc7e0'], [1, '#fbe6b8']],
  }[kind];
  const id = `g-${kind}`;
  const hills = {
    zip: ['#3c3a8f', '#252870', '#161747'], horse: ['#7a3f78', '#4a2d70', '#221a4c'],
    atv: ['#4f8a5b', '#2f6a48', '#173f2e'], bbq: ['#15164a', '#0e0f33', '#07081c'],
    stay: ['#285a52', '#17403c', '#0b2624'], lots: ['#6aa26a', '#3f7d55', '#225340'],
  }[kind];
  const extra = {
    zip: `<path d="M20 86C140 120 270 150 392 164" fill="none" stroke="#0b0c26" stroke-width="1.6"/>
<g transform="translate(206 138)" fill="#0b0c26"><path d="M0 0v10" stroke="#0b0c26" stroke-width="1.6"/><circle cy="14" r="4.5"/><path d="M-3.5 18h7l2 12 6 9-3.5 2-7.5-10-6 10-3.5-2 5.5-10z"/></g>
<path d="M14 60v60M26 60v60M8 66h24" stroke="#0b0c26" stroke-width="3.5" fill="none"/>`,
    horse: `<circle cx="290" cy="150" r="34" fill="#ffe7a8"/>
<g fill="#120e2c" transform="translate(120 172)"><path d="M0 26c2-12 14-16 30-15 12 1 22-1 30-9l6-14 9-6 2 8 8 9-4 5-9-3-4 12c-1 10-4 16-9 20l1 27h-5l-4-23H27l-6 23h-5l2-25c-6-3-9-7-10-11l-6 8z"/><path d="M38 12c-2-10 1-17 7-20 5 4 6 10 3 19z"/><circle cx="43" cy="-12" r="5"/><path d="M35-14h17l-2-4H38z"/></g>
<path d="M0 246h400" stroke="#120e2c" stroke-width="2"/>`,
    atv: `<path d="M-10 300c70-50 150-64 210-44s120 8 210-40v84H-10z" fill="#c9a36a"/>
<path d="M60 300c50-30 110-40 150-30" fill="none" stroke="#a37f4a" stroke-width="2" stroke-dasharray="6 7"/>
<g transform="translate(220 212)" fill="#101425"><circle cx="0" cy="22" r="11"/><circle cx="46" cy="22" r="11"/><path d="M-6 12h44l10-12 8 2-6 14H-2z"/><path d="M14-22c5 0 8 4 8 8l6 12-3 12h-9l-4-18z"/><circle cx="16" cy="-28" r="6.5"/></g>`,
    bbq: `<g fill="#fff" opacity=".85"><circle cx="40" cy="30" r="1.2"/><circle cx="110" cy="62" r="1"/><circle cx="180" cy="24" r="1.3"/><circle cx="250" cy="70" r="1"/><circle cx="330" cy="36" r="1.3"/><circle cx="370" cy="96" r="1"/><circle cx="70" cy="110" r="1"/><circle cx="296" cy="120" r="1.1"/></g>
<circle cx="200" cy="226" r="70" fill="#ec3f30" opacity=".18"/><circle cx="200" cy="232" r="38" fill="#ff8a3c" opacity=".3"/>
<path d="M200 186c12 16 20 26 16 40-3 10-10 14-16 14s-13-4-16-14c-3-12 6-18 8-28 4 4 6 7 6 11 3-7 4-14 2-23z" fill="#ffb347"/>
<path d="M200 208c6 8 9 13 7 20-1 5-4 7-7 7s-6-2-7-7c-2-7 4-12 7-20z" fill="#fff0bd"/>
<path d="M168 244l64 12M232 244l-64 12" stroke="#3a2416" stroke-width="7" stroke-linecap="round"/>`,
    stay: `<g fill="#06171a"><path d="M40 300V170l-26 20 40-70 40 70-26-20v130zM330 300V150l-30 24 46-84 46 84-30-24v150z"/></g>
<g transform="translate(140 176)"><path d="M-10 40L60 0l70 40z" fill="#0b2624"/><rect x="2" y="40" width="116" height="62" fill="#f1e3c4"/><rect x="16" y="52" width="38" height="34" fill="#ffc861"/><rect x="68" y="52" width="38" height="50" fill="#ffb347"/><path d="M35 52v34M16 69h38" stroke="#0b2624" stroke-width="2"/><rect x="-6" y="102" width="132" height="8" fill="#0b2624"/></g>`,
    lots: `<path d="M0 188h400v16H0z" fill="#2f6fa8"/><path d="M0 196h400" stroke="#fff" stroke-width="1" opacity=".5"/>
<g fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 5" opacity=".9"><path d="M60 250l80-18 70 22-78 24z"/><path d="M210 254l76-20 74 20-80 26z"/></g>
<g transform="translate(118 228)"><path d="M-4 12L16 0l20 12z" fill="#ec3f30"/><rect y="12" width="32" height="16" fill="#fff"/></g>`,
  }[kind];
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${sky(id, pal)}</defs>
<rect width="400" height="300" fill="url(#${id})"/>
<path d="M0 206c50-30 100-34 150-16s90 10 140-12 80-14 110-2v124H0z" fill="${hills[0]}"/>
<path d="M0 236c60-26 120-22 170-6s100 12 150-8 60-10 80-4v82H0z" fill="${hills[1]}"/>
<path d="M0 268c80-20 150-14 210-4s120 4 190-10v46H0z" fill="${hills[2]}"/>
${extra}</svg>`;
};

// ---- Copy ---------------------------------------------------------------------
const usd = (n) => `$${n}`;
const T = {
  en: {
    lang: 'en', path: '/', other: { code: 'ES', href: '/es/', label: 'Versión en español' },
    title: 'Black Stallion Eco Ranch | Zipline, Horseback, ATV & Ranch BBQ near Tamarindo',
    desc: 'A 1,500-acre private ranch 10 minutes from Tamarindo, Costa Rica. Canopy zipline, horseback and ATV tours, a gourmet ranch BBQ at sunset, jungle suites and home lots.',
    nav: ['Tours', 'BBQ', 'Combos', 'Stay', 'Real Estate', 'Visit'], book: 'Book', menuLabel: 'Menu', skip: 'Skip to content',
    heroEyebrow: 'Tamarindo · Guanacaste · Costa Rica',
    h1: 'Ride, zip and feast in the Guanacaste hills',
    heroP: 'Black Stallion is a 1,500-acre private eco ranch ten minutes from Tamarindo. Spend the afternoon on horseback, on the zipline or on an ATV, then stay for a ranch BBQ under the stars.',
    cta1: 'Book a tour', cta2: 'See the tours',
    facts: [['1,500', 'acres of private ranch'], ['10 min', 'drive from Tamarindo'], ['360°', 'views to the Pacific'], ['6:30 PM', 'BBQ served at sunset']],
    toursEyebrow: 'Tours', toursH: 'Four ways to see the ranch',
    toursP: 'Every tour runs on our own land with local guides. Come for one, or combine them and finish with dinner.',
    from: 'From', perPerson: 'per person', bookThis: 'Book this', ask: 'Ask for rates',
    L: { duration: 'Duration', starts: 'Starts', good: 'Good to know' },
    tours: [
      { k: 'zip', name: 'Canopy Zipline Tour', p: 'Fly from hilltop to hilltop over the forest, with ocean views on every side.', duration: '2 hours', starts: '9:00, 9:45, 11:00 AM · 2:00 PM', good: 'Max 220 lb (100 kg)', price: null },
      { k: 'horse', name: 'Ride the Ranch Horseback Tour', p: 'A relaxed ride across the ranch with a local cowboy. The 3 PM ride ends in sunset light.', duration: '1.5 hours', starts: '9:00 AM · 3:00 PM', good: 'All riding levels', price: PRICES.horse },
      { k: 'atv', name: 'ATV Quad Tour', p: 'Follow jungle trails and ridge roads on your own quad. No license needed.', duration: '1.5 hours', starts: '9 AM · 11 AM · 1 PM · 3 PM', good: 'Drivers 17 and over', price: PRICES.atv },
      { k: 'bbq', name: 'Gourmet Ranch BBQ', p: 'A buffet off the grill, served outdoors as the sun goes down. Start time can follow your schedule.', duration: 'Evening', starts: 'Around 6:30 PM', good: 'Kids 10 and under eat free (max 2)', price: PRICES.bbq },
    ],
    bbqEyebrow: 'The Ranch BBQ', bbqH: 'Dinner under the Guanacaste sky',
    bbqP: 'The BBQ is the reason many guests come back. We cook over the fire while you watch the sun set, then you eat at long tables in the open air.',
    bbqPoints: [['Buffet style', 'Go back as often as you like'], ['Kids eat free', '10 and under, up to two per booking'], ['Drinks', 'Beer, wine and fresh juices with the combos'], ['Groups', 'Families, weddings and company dinners']],
    bbqCta: 'Reserve the BBQ',
    menuH: 'On the grill',
    menu: [['Ranch chicken', ''], ['Ribs', ''], ['Steak', ''], ['Pork', ''], ['Vegetables & salads', 'From the buffet'], ['Tropical desserts', '']],
    combosEyebrow: 'Combos', combosH: 'Do more, pay less',
    combosP: 'Most guests pair a tour with the BBQ. The Super Ranch Combo covers the full day and saves $35 per person.',
    combos: [
      { name: 'Super Ranch Combo', p: 'Horseback tour, canopy zipline and BBQ dinner. Beer, wine and fresh juices included.', price: PRICES.superCombo },
      { name: 'Canopy Zipline + Gourmet BBQ', p: 'Zipline at 4:30 PM, BBQ at 6:30 PM.', price: PRICES.zipBbq },
      { name: 'Horseback Tour + Gourmet BBQ', p: 'Sunset ride at 3:00 PM, then dinner at the ranch.', price: PRICES.horseBbq },
      { name: 'Canopy Zipline + ATV', p: 'One hour on the zipline and one on the quad. Adults only.', price: PRICES.zipAtv },
    ],
    combosNote: 'Prices are per person in US dollars and are starting rates. We confirm the final price when you book.',
    stayEyebrow: 'Stay at the ranch', stayH: 'Tekana, a boutique jungle retreat',
    stayP: 'Wake up inside the ranch. The double suite has a king-size bed and large windows that look straight into the jungle.',
    stayTicks: ['Breakfast, parking and Wi-Fi included', 'Check-in and check-out at 12:00', 'Packages for two with a horseback ride or the BBQ'],
    stayRates: [['Double suite, per night', PRICES.suite], ['BBQ & Snooze, 2 guests', PRICES.bbqSnooze], ['Ride & Snooze, 2 guests', PRICES.rideSnooze]],
    stayCta: 'Ask about a stay', stayCta2: 'Visit tekana.cr',
    reEyebrow: 'Real Estate', reH: 'Build your home in Black Stallion Hills',
    reP: 'Black Stallion Hills is the residential side of the ranch: a quiet community in the hills, ten minutes from Tamarindo and fifteen from Playa Avellanas.',
    reTicks: ['Home lots of about 1.2 acres', 'Hill, valley and ocean views', 'Beaches, schools and shops within a short drive'],
    reCta: 'Ask about available lots',
    visitEyebrow: 'Plan your visit', visitH: 'Before you come',
    visitCards: {
      times: ['Start times', [['Zipline', '9:00 · 9:45 · 11:00 · 2:00'], ['Horseback', '9:00 AM · 3:00 PM'], ['ATV', '9 · 11 · 1 · 3'], ['BBQ', 'About 6:30 PM']]],
      bring: ['What to bring', ['Closed shoes', 'Sunglasses', 'A bandana for the dust', 'An extra T-shirt']],
      there: ['Getting here', ['Ten minutes by car from Tamarindo', 'Pick-up on request, Tamarindo area only', 'Free parking at the ranch', 'Zipline weight limit 220 lb (100 kg)']],
    },
    bookEyebrow: 'Book', bookH: 'Tell us when you are coming',
    bookP: 'Send the form and we will reply with availability and the final price. For same-day bookings, call or message us.',
    contact: { phone: 'Phone', whatsapp: 'WhatsApp', where: 'Where', whereV: 'Tamarindo, Santa Cruz, Guanacaste', wa: 'Message us' },
    form: { name: 'Name', email: 'Email', phone: 'Phone / WhatsApp', date: 'Date', guests: 'Guests', tour: 'What would you like to book?', msg: 'Anything we should know?', send: 'Send request', note: 'We only use your details to answer this request.', pickup: 'I need pick-up from Tamarindo', other: 'Something else', lots: 'Real estate: available lots', stay: 'Tekana: a stay at the ranch' },
    thanksPath: '/thanks/', thanksH: 'Thank you', thanksP: 'We have your request and will reply with availability shortly. For same-day bookings, please call or message us.', back: 'Back to the home page',
    foot: { about: 'A 1,500-acre private eco ranch in the hills above Tamarindo, Costa Rica.', explore: 'Explore', contact: 'Contact', rights: 'All rights reserved.', made: 'Website made by' },
  },
  es: {
    lang: 'es', path: '/es/', other: { code: 'EN', href: '/', label: 'English version' },
    title: 'Black Stallion Eco Ranch | Canopy, cabalgata, ATV y BBQ cerca de Tamarindo',
    desc: 'Una finca privada de 1.500 acres a 10 minutos de Tamarindo, Costa Rica. Canopy, cabalgatas y tours en ATV, BBQ gourmet al atardecer, suites en la selva y lotes residenciales.',
    nav: ['Tours', 'BBQ', 'Combos', 'Hospedaje', 'Bienes Raíces', 'Visita'], book: 'Reservar', menuLabel: 'Menú', skip: 'Ir al contenido',
    heroEyebrow: 'Tamarindo · Guanacaste · Costa Rica',
    h1: 'Cabalgue, vuele y cene en las colinas de Guanacaste',
    heroP: 'Black Stallion es una finca ecológica privada de 1.500 acres, a diez minutos de Tamarindo. Pase la tarde a caballo, en el canopy o en ATV, y quédese a la BBQ bajo las estrellas.',
    cta1: 'Reservar un tour', cta2: 'Ver los tours',
    facts: [['1.500', 'acres de finca privada'], ['10 min', 'en carro desde Tamarindo'], ['360°', 'de vistas hasta el Pacífico'], ['6:30 p. m.', 'BBQ al atardecer']],
    toursEyebrow: 'Tours', toursH: 'Cuatro formas de conocer la finca',
    toursP: 'Todos los tours se hacen en nuestra propia finca, con guías locales. Elija uno, o combínelos y termine con la cena.',
    from: 'Desde', perPerson: 'por persona', bookThis: 'Reservar', ask: 'Consulte tarifas',
    L: { duration: 'Duración', starts: 'Salidas', good: 'Tenga en cuenta' },
    tours: [
      { k: 'zip', name: 'Tour de Canopy', p: 'Vuele de colina en colina sobre el bosque, con vistas al mar en todas direcciones.', duration: '2 horas', starts: '9:00, 9:45, 11:00 a. m. · 2:00 p. m.', good: 'Máximo 100 kg (220 lb)', price: null },
      { k: 'horse', name: 'Cabalgata por la finca', p: 'Un paseo tranquilo por la finca con un sabanero local. La salida de las 3 p. m. termina con la luz del atardecer.', duration: '1,5 horas', starts: '9:00 a. m. · 3:00 p. m.', good: 'Todos los niveles', price: PRICES.horse },
      { k: 'atv', name: 'Tour en ATV', p: 'Recorra senderos de selva y caminos de montaña en su propio cuadraciclo. No se necesita licencia.', duration: '1,5 horas', starts: '9 a. m. · 11 a. m. · 1 p. m. · 3 p. m.', good: 'Conductores de 17 años o más', price: PRICES.atv },
      { k: 'bbq', name: 'BBQ gourmet de la finca', p: 'Un buffet a la parrilla, servido al aire libre mientras cae el sol. La hora se puede ajustar a su agenda.', duration: 'Noche', starts: 'Hacia las 6:30 p. m.', good: 'Niños hasta 10 años comen gratis (máx. 2)', price: PRICES.bbq },
    ],
    bbqEyebrow: 'La BBQ de la finca', bbqH: 'Cena bajo el cielo de Guanacaste',
    bbqP: 'Muchos visitantes vuelven por la BBQ. Cocinamos al fuego mientras usted ve el atardecer, y después se cena en mesas largas al aire libre.',
    bbqPoints: [['Estilo buffet', 'Repita cuantas veces quiera'], ['Niños gratis', 'Hasta 10 años, máximo dos por reserva'], ['Bebidas', 'Cerveza, vino y jugos naturales con los combos'], ['Grupos', 'Familias, bodas y cenas de empresa']],
    bbqCta: 'Reservar la BBQ',
    menuH: 'A la parrilla',
    menu: [['Pollo ranchero', ''], ['Costillas', ''], ['Res', ''], ['Cerdo', ''], ['Vegetales y ensaladas', 'Del buffet'], ['Postres tropicales', '']],
    combosEyebrow: 'Combos', combosH: 'Más actividades, mejor precio',
    combosP: 'La mayoría combina un tour con la BBQ. El Super Ranch Combo cubre el día completo y ahorra $35 por persona.',
    combos: [
      { name: 'Super Ranch Combo', p: 'Cabalgata, canopy y cena BBQ. Incluye cerveza, vino y jugos naturales.', price: PRICES.superCombo },
      { name: 'Canopy + BBQ gourmet', p: 'Canopy a las 4:30 p. m., BBQ a las 6:30 p. m.', price: PRICES.zipBbq },
      { name: 'Cabalgata + BBQ gourmet', p: 'Cabalgata al atardecer a las 3:00 p. m. y cena en la finca.', price: PRICES.horseBbq },
      { name: 'Canopy + ATV', p: 'Una hora de canopy y una de cuadraciclo. Solo adultos.', price: PRICES.zipAtv },
    ],
    combosNote: 'Precios por persona en dólares estadounidenses, a partir de la tarifa indicada. Confirmamos el precio final al reservar.',
    stayEyebrow: 'Hospédese en la finca', stayH: 'Tekana, un retiro boutique en la selva',
    stayP: 'Despierte dentro de la finca. La suite doble tiene cama king y ventanales que dan directamente a la selva.',
    stayTicks: ['Desayuno, parqueo y wifi incluidos', 'Entrada y salida a las 12:00', 'Paquetes para dos con cabalgata o BBQ'],
    stayRates: [['Suite doble, por noche', PRICES.suite], ['BBQ & Snooze, 2 personas', PRICES.bbqSnooze], ['Ride & Snooze, 2 personas', PRICES.rideSnooze]],
    stayCta: 'Consultar hospedaje', stayCta2: 'Visitar tekana.cr',
    reEyebrow: 'Bienes Raíces', reH: 'Construya su casa en Black Stallion Hills',
    reP: 'Black Stallion Hills es la parte residencial de la finca: una comunidad tranquila en las colinas, a diez minutos de Tamarindo y a quince de Playa Avellanas.',
    reTicks: ['Lotes residenciales de unos 5.000 m² (1,2 acres)', 'Vistas a las colinas, al valle y al mar', 'Playas, escuelas y comercios a pocos minutos'],
    reCta: 'Consultar lotes disponibles',
    visitEyebrow: 'Planifique su visita', visitH: 'Antes de venir',
    visitCards: {
      times: ['Horarios', [['Canopy', '9:00 · 9:45 · 11:00 · 2:00'], ['Cabalgata', '9:00 a. m. · 3:00 p. m.'], ['ATV', '9 · 11 · 1 · 3'], ['BBQ', 'Hacia las 6:30 p. m.']]],
      bring: ['Qué traer', ['Zapatos cerrados', 'Anteojos de sol', 'Un pañuelo para el polvo', 'Una camiseta extra']],
      there: ['Cómo llegar', ['A diez minutos en carro desde Tamarindo', 'Transporte a solicitud, solo zona de Tamarindo', 'Parqueo gratis en la finca', 'Peso máximo en el canopy: 100 kg (220 lb)']],
    },
    bookEyebrow: 'Reservas', bookH: 'Cuéntenos cuándo viene',
    bookP: 'Envíe el formulario y le respondemos con la disponibilidad y el precio final. Para reservas del mismo día, llámenos o escríbanos.',
    contact: { phone: 'Teléfono', whatsapp: 'WhatsApp', where: 'Ubicación', whereV: 'Tamarindo, Santa Cruz, Guanacaste', wa: 'Escríbanos' },
    form: { name: 'Nombre', email: 'Correo', phone: 'Teléfono / WhatsApp', date: 'Fecha', guests: 'Personas', tour: '¿Qué desea reservar?', msg: '¿Algo que debamos saber?', send: 'Enviar solicitud', note: 'Usamos sus datos únicamente para responder a esta solicitud.', pickup: 'Necesito transporte desde Tamarindo', other: 'Otra consulta', lots: 'Bienes raíces: lotes disponibles', stay: 'Tekana: hospedaje en la finca' },
    thanksPath: '/es/gracias/', thanksH: 'Gracias', thanksP: 'Recibimos su solicitud y le responderemos pronto con la disponibilidad. Para reservas del mismo día, llámenos o escríbanos.', back: 'Volver al inicio',
    foot: { about: 'Una finca ecológica privada de 1.500 acres en las colinas de Tamarindo, Costa Rica.', explore: 'Explorar', contact: 'Contacto', rights: 'Todos los derechos reservados.', made: 'Sitio web hecho por' },
  },
};

// ---- Templates ----------------------------------------------------------------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const anchors = ['tours', 'bbq', 'combos', 'stay', 'real-estate', 'visit'];
const logo = readFileSync(join(root, 'src/assets/logo.svg'), 'utf8');
const logoWhite = readFileSync(join(root, 'src/assets/logo-white.svg'), 'utf8');

const head = (t, { path, title, noindex }) => `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(t.desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="en" href="${SITE}/">
<link rel="alternate" hreflang="es" href="${SITE}/es/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>`;

const header = (t, home = '') => `<header class="site-header"><div class="wrap">
<a class="brand" href="${t.path}" aria-label="Black Stallion Eco Ranch">${logo}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${t.menuLabel}</button>
<nav class="nav" id="nav" aria-label="Main">
${t.nav.map((n, i) => `<a href="${home}#${anchors[i]}">${n}</a>`).join('\n')}
<a class="lang" href="${t.other.href}" hreflang="${t.other.code.toLowerCase()}" aria-label="${t.other.label}">${t.other.code}</a>
<a class="btn" href="${home}#book">${t.book}</a>
</nav></div></header>`;

const footer = (t, home = '') => `<footer class="site-footer"><div class="wrap">
<div class="foot-grid">
<div><div class="brand">${logoWhite}</div><p>${t.foot.about}</p></div>
<div><h3>${t.foot.explore}</h3><ul>${t.nav.map((n, i) => `<li><a href="${home}#${anchors[i]}">${n}</a></li>`).join('')}</ul></div>
<div><h3>${t.foot.contact}</h3><ul>
<li><a href="${PHONE_HREF}">${PHONE}</a></li>
<li><a href="${WHATSAPP}" rel="noopener">WhatsApp</a></li>
<li><a href="${FACEBOOK}" rel="noopener">Facebook</a></li>
<li>${t.contact.whereV}, Costa Rica</li></ul></div>
</div>
<div class="legal"><span>© ${new Date().getFullYear()} Black Stallion Eco Ranch. ${t.foot.rights}</span>
<span>${t.foot.made} <a href="https://www.1000feetabove.com" rel="noopener">1000 Feet</a></span></div>
</div></footer>
<script src="/assets/site.js" defer></script>
</body></html>`;

const priceBlock = (t, p) => p
  ? `<div class="price">${t.from}<b>${usd(p)}</b>${t.perPerson}</div>`
  : `<div class="price"><b style="font-size:1.1rem">${t.ask}</b></div>`;

const jsonLd = (t) => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'TouristAttraction',
  name: 'Black Stallion Eco Ranch', url: SITE + t.path, description: t.desc,
  telephone: PHONE.replace(/ /g, ''), image: `${SITE}/assets/og.png`,
  address: { '@type': 'PostalAddress', addressLocality: 'Tamarindo', addressRegion: 'Guanacaste', addressCountry: 'CR' },
  sameAs: [FACEBOOK],
});

const home = (t) => `${head(t, { path: t.path, title: t.title })}
${header(t)}
<main id="main">
<section class="hero" style="padding:0"><div class="hero-art">${heroArt()}</div>
<div class="wrap"><span class="eyebrow">${t.heroEyebrow}</span><h1>${t.h1}</h1><p>${t.heroP}</p>
<div class="cta-row"><a class="btn light" href="#book">${t.cta1}</a><a class="btn ghost-light" href="#tours">${t.cta2}</a></div></div></section>
${ribbon()}
<div class="facts"><div class="wrap"><ul>${t.facts.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul></div></div>

<section id="tours"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.toursEyebrow}</span><h2>${t.toursH}</h2></div><p class="lede">${t.toursP}</p></div>
<div class="tours">${t.tours.map((x) => `<article class="tour"><div class="tour-art">${scene(x.k)}</div><div class="tour-body">
<h3>${x.name}</h3><p>${x.p}</p>
<ul class="specs"><li><span>${t.L.duration}</span><span>${x.duration}</span></li><li><span>${t.L.starts}</span><span>${x.starts}</span></li><li><span>${t.L.good}</span><span>${x.good}</span></li></ul>
<div class="tour-foot">${priceBlock(t, x.price)}<a class="link" href="#book" data-tour="${esc(x.name)}">${t.bookThis}</a></div>
</div></article>`).join('')}</div></div></section>

<section class="bbq" id="bbq"><div class="wrap bbq-grid">
<div><span class="eyebrow">${t.bbqEyebrow}</span><h2>${t.bbqH}</h2><p class="lede" style="margin-top:18px">${t.bbqP}</p>
<ul class="bbq-points">${t.bbqPoints.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul>
<a class="btn light" href="#book" data-tour="${esc(t.tours[3].name)}">${t.bbqCta}</a></div>
<div class="menu"><h3>${t.menuH}</h3><ul>${t.menu.map(([a, b]) => `<li>${a}${b ? `<small>${b}</small>` : ''}</li>`).join('')}</ul>
${priceBlock(t, PRICES.bbq).replace('class="price"', 'class="price" style="color:#d7d3e6"').replace('<b>', '<b style="color:#fff">')}</div>
</div></section>

<section id="combos"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.combosEyebrow}</span><h2>${t.combosH}</h2></div><p class="lede">${t.combosP}</p></div>
<div class="combos">${t.combos.map((c) => `<div class="combo"><h3>${c.name}</h3><p>${c.p}</p>${priceBlock(t, c.price)}<a class="link" href="#book" data-tour="${esc(c.name)}">${t.bookThis}</a></div>`).join('')}</div>
<p class="note">${t.combosNote}</p></div></section>

<section class="alt" id="stay"><div class="wrap split">
<div class="art-frame">${scene('stay')}</div>
<div><span class="eyebrow">${t.stayEyebrow}</span><h2>${t.stayH}</h2><p class="lede" style="margin-top:18px">${t.stayP}</p>
<div class="stay-rates">${t.stayRates.map(([s, p]) => `<div><span>${s}</span><b>${t.from.toLowerCase()} ${usd(p)}</b></div>`).join('')}</div>
<ul class="ticks">${t.stayTicks.map((x) => `<li>${x}</li>`).join('')}</ul>
<div class="cta-row"><a class="btn" href="#book" data-tour="${esc(t.form.stay)}">${t.stayCta}</a><a class="btn ghost" href="${TEKANA_URL}" rel="noopener">${t.stayCta2}</a></div></div>
</div></section>

<section id="real-estate"><div class="wrap split">
<div><span class="eyebrow">${t.reEyebrow}</span><h2>${t.reH}</h2><p class="lede" style="margin-top:18px">${t.reP}</p>
<ul class="ticks">${t.reTicks.map((x) => `<li>${x}</li>`).join('')}</ul>
<a class="btn" href="#book" data-tour="${esc(t.form.lots)}">${t.reCta}</a></div>
<div class="art-frame">${scene('lots')}</div>
</div></section>

<section class="alt" id="visit"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.visitEyebrow}</span><h2>${t.visitH}</h2></div></div>
<div class="visit-grid">
<div class="visit-card"><h3>${t.visitCards.times[0]}</h3><ul class="times">${t.visitCards.times[1].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>
<div class="visit-card"><h3>${t.visitCards.bring[0]}</h3><ul>${t.visitCards.bring[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div class="visit-card"><h3>${t.visitCards.there[0]}</h3><ul>${t.visitCards.there[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
</div></div></section>

<section class="book" id="book"><div class="wrap book-grid">
<div><span class="eyebrow">${t.bookEyebrow}</span><h2>${t.bookH}</h2><p class="lede" style="margin-top:18px">${t.bookP}</p>
<ul class="contact-list">
<li><span>${t.contact.phone}</span><a href="${PHONE_HREF}">${PHONE}</a></li>
<li><span>${t.contact.whatsapp}</span><a href="${WHATSAPP}" rel="noopener">${t.contact.wa}</a></li>
<li><span>${t.contact.where}</span><b>${t.contact.whereV}</b></li>
</ul></div>
<form name="booking" method="POST" action="${t.thanksPath}" data-netlify="true" netlify-honeypot="company">
<input type="hidden" name="form-name" value="booking"><input type="hidden" name="language" value="${t.lang}">
<p class="hp" aria-hidden="true"><label>Company <input name="company" tabindex="-1" autocomplete="off"></label></p>
<div><label for="f-name">${t.form.name}</label><input id="f-name" name="name" required autocomplete="name"></div>
<div><label for="f-email">${t.form.email}</label><input id="f-email" name="email" type="email" required autocomplete="email"></div>
<div><label for="f-phone">${t.form.phone}</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
<div><label for="f-date">${t.form.date}</label><input id="f-date" name="date" type="date"></div>
<div class="full"><label for="f-tour">${t.form.tour}</label><select id="f-tour" name="tour">
${[...t.tours.map((x) => x.name), ...t.combos.map((x) => x.name), t.form.stay, t.form.lots, t.form.other].map((n) => `<option>${esc(n)}</option>`).join('')}
</select></div>
<div><label for="f-guests">${t.form.guests}</label><input id="f-guests" name="guests" type="number" min="1" max="60" value="2"></div>
<div style="align-self:end"><label style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;font-size:.95rem;font-weight:400;margin:0 0 12px"><input type="checkbox" name="pickup" value="yes" style="width:auto"> ${t.form.pickup}</label></div>
<div class="full"><label for="f-msg">${t.form.msg}</label><textarea id="f-msg" name="message"></textarea></div>
<div class="full"><button class="btn" type="submit">${t.form.send}</button></div>
<p class="form-note full">${t.form.note}</p>
</form>
</div></section>
</main>
<script type="application/ld+json">${jsonLd(t)}</script>
${footer(t)}`;

const thanks = (t) => `${head(t, { path: t.thanksPath, title: `${t.thanksH} | Black Stallion Eco Ranch`, noindex: true })}
${header(t, t.path)}
<main id="main"><section class="thanks"><div class="wrap"><span class="eyebrow">Black Stallion Eco Ranch</span>
<h1>${t.thanksH}</h1><p class="lede">${t.thanksP}</p>
<div class="cta-row" style="justify-content:center"><a class="btn" href="${t.path}">${t.back}</a><a class="btn ghost" href="${WHATSAPP}" rel="noopener">WhatsApp</a></div></div></section></main>
${footer(t, t.path)}`;

// ---- Write ----------------------------------------------------------------------
const out = (p, s) => { const f = join(dist, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
rmSync(dist, { recursive: true, force: true });
cpSync(join(root, 'src/assets'), join(dist, 'assets'), { recursive: true });
out('index.html', home(T.en));
out('es/index.html', home(T.es));
out('thanks/index.html', thanks(T.en));
out('es/gracias/index.html', thanks(T.es));
out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['/', '/es/'].map((u) => `<url><loc>${SITE}${u}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="es" href="${SITE}/es/"/></url>`).join('\n')}
</urlset>\n`);
// Old URLs of the previous site → new sections
out('_redirects', `/en                 /                301
/en/real-estate     /#real-estate    301
/en/activity/*      /#tours          301
/en/mobile/*        /#tours          301
/en/*               /                301
/es/real-estate     /es/#real-estate 301
/es/activity/*      /es/#tours       301
/es/mobile/*        /es/#tours       301
`);
console.log('Built', dist);
