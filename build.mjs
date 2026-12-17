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
const VIDEO_ID = 'nhpQjZYPOCQ';
const TRIPADVISOR = 'https://www.tripadvisor.com/Attraction_Review-g309253-d17607998-Reviews-Black_Stallion_Eco_Park-Tamarindo_Province_of_Guanacaste.html';
const MAPS_URL = 'https://maps.app.goo.gl/biG8GGZx81iQ8oWXA';
const GEO = { lat: 10.290556, lng: -85.7890549 };
const FACEBOOK = 'https://www.facebook.com/BlackStallionHills/';
const PRICES = {
  horse: 75, atv: 75, bbq: 48,
  zipBbq: 138, horseBbq: 120, superCombo: 160, zipAtv: 135,
  suite: 175, rideSnooze: 270, bbqSnooze: 250,
};

// ---- Ribbon and photos -----------------------------------------------------------
const ribbon = () => `<svg class="ribbon" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true">
<path d="M0 0h1200v9c-150 8-300-8-450 0S450 17 300 9 150 1 0 9z" fill="#252870"/>
<path d="M0 9c150-8 150 8 300 0s300 8 450 0 300 8 450 0v8c-150 8-300-8-450 0s-300-8-450 0S150 9 0 17z" fill="#fff"/>
<path d="M0 17c150-8 150 8 300 0s300 8 450 0 300 8 450 0v9H0z" fill="#ec3f30"/></svg>`;

const PHOTOS = {
  hero: [1280, 720, 'Drone footage of the zipline over the ranch hills', 'Tomas aéreas del canopy sobre las colinas de la finca'],
  zip: ['zipline', 600, 400, 'Guest on the zipline above the forest canopy', 'Visitante en el canopy sobre el bosque'],
  horse: ['horses', 1000, 507, 'Horses grazing in the ranch pasture at sunset', 'Caballos pastando en la finca al atardecer'],
  atv: ['atv', 1000, 750, 'Red ATV on a ridge at sunset', 'Cuadraciclo rojo en la colina al atardecer'],
  bbq: ['bbq', 1000, 507, 'BBQ buffet with grilled meats, salads and vegetables', 'Buffet de BBQ con carnes a la parrilla, ensaladas y vegetales'],
  stay: ['tekana', 600, 400, 'Double suite at Tekana with a king-size bed', 'Suite doble de Tekana con cama king'],
  lots: ['views', 1400, 710, 'View from the ranch hills across the forest to the Pacific', 'Vista desde las colinas de la finca hasta el Pacífico'],
};
const GALLERY = [
  ['statue-pool', 1000, 507, 'Black stallion statue beside the pool at base camp', 'Estatua del caballo negro junto a la piscina'],
  ['group', 1000, 750, 'Zipline group in helmets in front of the stallion statues', 'Grupo de canopy con cascos frente a las estatuas de caballos'],
  ['fruit', 1000, 507, 'Fresh fruit decorated with tropical flowers', 'Fruta fresca decorada con flores tropicales'],
  ['atv-guests', 600, 400, 'Guests ready to leave on the ATV tour', 'Visitantes listos para salir en el tour de ATV'],
  ['salsa', 1000, 507, 'Fresh salsa with tortilla chips and a Costa Rican flag', 'Pico de gallo con tortillas y la bandera de Costa Rica'],
  ['flowers', 1000, 507, 'Pink orchid tree flowers at the ranch', 'Flores rosadas en la finca'],
];
const img = ([file, w, h, en, es], t, extra = '') =>
  `<img src="/assets/photos/${file}.webp" width="${w}" height="${h}" alt="${(t.lang === 'es' ? es : en)}" loading="lazy" decoding="async"${extra}>`;
const photo = (k, t, extra) => img(PHOTOS[k], t, extra);
const heroVideo = (t) => `<video autoplay muted loop playsinline preload="metadata" poster="/assets/photos/hero-poster.webp" aria-label="${t.lang === 'es' ? PHOTOS.hero[3] : PHOTOS.hero[2]}">
<source src="/assets/hero-small.mp4" type="video/mp4" media="(max-width: 700px)">
<source src="/assets/hero.mp4" type="video/mp4"></video>`;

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
    award: ['2025 Winner', 'Top 10% Worldwide'], cta1: 'Book a tour', cta2: 'See the tours',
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
    videoLabel: 'Play the Black Stallion Eco Ranch video', videoCap: 'Watch the ranch in action',
    stayEyebrow: 'Stay at the ranch', stayH: 'Tekana, a boutique jungle retreat',
    stayP: 'Wake up inside the ranch. The double suite has a king-size bed and large windows that look straight into the jungle.',
    stayTicks: ['Breakfast, parking and Wi-Fi included', 'Check-in and check-out at 12:00', 'Packages for two with a horseback ride or the BBQ'],
    stayRates: [['Double suite, per night', PRICES.suite], ['BBQ & Snooze, 2 guests', PRICES.bbqSnooze], ['Ride & Snooze, 2 guests', PRICES.rideSnooze]],
    stayCta: 'Ask about a stay', stayCta2: 'Visit tekana.cr',
    reEyebrow: 'Real Estate', reH: 'Build your home in Black Stallion Hills',
    reP: 'Black Stallion Hills is the residential side of the ranch: a quiet community in the hills, ten minutes from Tamarindo and fifteen from Playa Avellanas.',
    reTicks: ['Home lots of about 1.2 acres', 'Hill, valley and ocean views', 'Beaches, schools and shops within a short drive'],
    reCta: 'Ask about available lots',
    galEyebrow: 'Gallery', galH: 'Around the ranch',
    mapTitle: 'Map: Black Stallion Eco Ranch', mapCta: 'Open in Google Maps',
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
    award: ['Ganador 2025', 'Top 10% mundial'], cta1: 'Reservar un tour', cta2: 'Ver los tours',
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
    videoLabel: 'Reproducir el video de Black Stallion Eco Ranch', videoCap: 'Vea la finca en acción',
    stayEyebrow: 'Hospédese en la finca', stayH: 'Tekana, un retiro boutique en la selva',
    stayP: 'Despierte dentro de la finca. La suite doble tiene cama king y ventanales que dan directamente a la selva.',
    stayTicks: ['Desayuno, parqueo y wifi incluidos', 'Entrada y salida a las 12:00', 'Paquetes para dos con cabalgata o BBQ'],
    stayRates: [['Suite doble, por noche', PRICES.suite], ['BBQ & Snooze, 2 personas', PRICES.bbqSnooze], ['Ride & Snooze, 2 personas', PRICES.rideSnooze]],
    stayCta: 'Consultar hospedaje', stayCta2: 'Visitar tekana.cr',
    reEyebrow: 'Bienes Raíces', reH: 'Construya su casa en Black Stallion Hills',
    reP: 'Black Stallion Hills es la parte residencial de la finca: una comunidad tranquila en las colinas, a diez minutos de Tamarindo y a quince de Playa Avellanas.',
    reTicks: ['Lotes residenciales de unos 5.000 m² (1,2 acres)', 'Vistas a las colinas, al valle y al mar', 'Playas, escuelas y comercios a pocos minutos'],
    reCta: 'Consultar lotes disponibles',
    galEyebrow: 'Galería', galH: 'Por la finca',
    mapTitle: 'Mapa: Black Stallion Eco Ranch', mapCta: 'Abrir en Google Maps',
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
<meta property="og:image" content="${SITE}/assets/og.jpg">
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
  telephone: PHONE.replace(/ /g, ''), image: `${SITE}/assets/og.jpg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Tamarindo', addressRegion: 'Guanacaste', addressCountry: 'CR' },
  geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng }, hasMap: MAPS_URL,
  sameAs: [FACEBOOK],
});

const home = (t) => `${head(t, { path: t.path, title: t.title })}
${header(t)}
<main id="main">
<section class="hero" style="padding:0"><div class="hero-art">${heroVideo(t)}</div>
<div class="wrap"><img class="hero-logo" src="/assets/logo-outline.svg" width="196" height="83" alt="" aria-hidden="true">
<span class="eyebrow">${t.heroEyebrow}</span><h1>${t.h1}</h1><p>${t.heroP}</p>
<div class="cta-row"><a class="btn light" href="#book">${t.cta1}</a><a class="btn ghost-light" href="#tours">${t.cta2}</a></div>
<a class="award" href="${TRIPADVISOR}" rel="noopener"><img src="/assets/tripadvisor-2025.png" width="200" height="200" alt="Tripadvisor Travellers' Choice Awards 2025">
<span><b>${t.award[0]}</b>${t.award[1]}</span></a></div></section>
${ribbon()}
<div class="facts"><div class="wrap"><ul>${t.facts.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul></div></div>

<section id="tours"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.toursEyebrow}</span><h2>${t.toursH}</h2></div><p class="lede">${t.toursP}</p></div>
<div class="tours">${t.tours.map((x) => `<article class="tour"><div class="tour-art">${photo(x.k, t)}</div><div class="tour-body">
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
<p class="note">${t.combosNote}</p>
<a class="video" href="https://www.youtube.com/watch?v=${VIDEO_ID}" data-video="${VIDEO_ID}" rel="noopener" aria-label="${t.videoLabel}">
<img src="https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg'" width="1280" height="720" alt="" loading="lazy" decoding="async">
<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
<span class="video-cap">${t.videoCap}</span></a>
</div></section>

<section class="alt" id="stay"><div class="wrap split">
<div class="art-frame">${photo('stay', t)}</div>
<div><span class="eyebrow">${t.stayEyebrow}</span><h2>${t.stayH}</h2><p class="lede" style="margin-top:18px">${t.stayP}</p>
<div class="stay-rates">${t.stayRates.map(([s, p]) => `<div><span>${s}</span><b>${t.from.toLowerCase()} ${usd(p)}</b></div>`).join('')}</div>
<ul class="ticks">${t.stayTicks.map((x) => `<li>${x}</li>`).join('')}</ul>
<div class="cta-row"><a class="btn" href="#book" data-tour="${esc(t.form.stay)}">${t.stayCta}</a><a class="btn ghost" href="${TEKANA_URL}" rel="noopener">${t.stayCta2}</a></div></div>
</div></section>

<section id="real-estate"><div class="wrap split">
<div><span class="eyebrow">${t.reEyebrow}</span><h2>${t.reH}</h2><p class="lede" style="margin-top:18px">${t.reP}</p>
<ul class="ticks">${t.reTicks.map((x) => `<li>${x}</li>`).join('')}</ul>
<a class="btn" href="#book" data-tour="${esc(t.form.lots)}">${t.reCta}</a></div>
<div class="art-frame">${photo('lots', t, ' style="object-position:left center"')}</div>
</div></section>

<section class="gallery-sec" aria-labelledby="gal-h"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.galEyebrow}</span><h2 id="gal-h">${t.galH}</h2></div></div>
<div class="gallery">${GALLERY.map((g) => `<figure>${img(g, t)}</figure>`).join('')}</div></div></section>

<section class="alt" id="visit"><div class="wrap">
<div class="section-head"><div><span class="eyebrow">${t.visitEyebrow}</span><h2>${t.visitH}</h2></div></div>
<div class="visit-grid">
<div class="visit-card"><h3>${t.visitCards.times[0]}</h3><ul class="times">${t.visitCards.times[1].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>
<div class="visit-card"><h3>${t.visitCards.bring[0]}</h3><ul>${t.visitCards.bring[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div class="visit-card"><h3>${t.visitCards.there[0]}</h3><ul>${t.visitCards.there[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
</div>
<div class="map"><iframe src="https://www.google.com/maps?q=${GEO.lat},${GEO.lng}&z=13&hl=${t.lang}&output=embed" title="${t.mapTitle}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
<p class="map-cta"><a class="btn" href="${MAPS_URL}" rel="noopener">${t.mapCta}</a></p>
</div></section>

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
