// Phase 2 data: slugs, seasons (owner-confirmed months), places for the trip builder, FAQ questions.
import { FLEET, HOME, ROUTES } from './data.js';
import { PUBLISHED_GUIDES } from './guides.js';

export const SITE = 'https://maliholidays.com';

export const slugify = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const vehicleSlug = (v) => `${v.seats}-seater`;
export const vehicleBySlug = (s) => FLEET.find((v) => vehicleSlug(v) === s);

export const routeSlug = (r) => slugify(r.en);
export const routeBySlug = (s) => ROUTES.find((r) => routeSlug(r) === s);

// Trip types → URL slugs, photos, related route categories and seasons
export const TRIP_PAGES = [
  { id: 'wedding', slug: 'weddings-and-family', img: '/img/night-lights.jpg', cats: [], seasons: ['weddings', 'summer', 'holidays'] },
  { id: 'pilgrim', slug: 'pilgrimage-and-parish', img: '/img/temple-traditional.jpg', cats: ['pilgrim'], seasons: ['sabarimala', 'nalambalam', 'velankanni'] },
  { id: 'school', slug: 'schools-and-colleges', img: '/img/green-valley.jpg', cats: ['hills', 'long'], seasons: ['schools'] },
  { id: 'corporate', slug: 'corporate-and-staff', img: '/img/fleet-red-soil.jpg', cats: ['hills', 'coast'], seasons: [] },
];
export const tripBySlug = (s) => TRIP_PAGES.find((t) => t.slug === s);

// Busy seasons — months are 0-based. Confirmed by owner on 2026-11-28.
export const SEASONS = [
  { id: 'sabarimala', msg: { en: 'Sabarimala season is on — book your vehicle early', ml: 'ശബരിമല സീസൺ തുടങ്ങി — വാഹനം നേരത്തെ ബുക്ക് ചെയ്യൂ' }, months: [10, 11, 0], type: 'pilgrim', to: 'Sabarimala', en: 'Sabarimala season', ml: 'ശബരിമല സീസൺ' },
  { id: 'nalambalam', msg: { en: 'Nalambalam month — plan your four-temple darshan', ml: 'നാലമ്പല ദർശന മാസം — യാത്ര ഇപ്പോൾ പ്ലാൻ ചെയ്യൂ' }, months: [6, 7], type: 'pilgrim', to: 'Nalambalam', en: 'Nalambalam (Karkidakam)', ml: 'നാലമ്പല ദർശനം (കർക്കിടകം)' },
  { id: 'velankanni', msg: { en: 'Velankanni feast season — book before the rush', ml: 'വേളാങ്കണ്ണി പെരുന്നാൾ — തിരക്കിന് മുൻപ് ബുക്ക് ചെയ്യൂ' }, months: [7, 8], type: 'pilgrim', to: 'Velankanni', en: 'Velankanni feast', ml: 'വേളാങ്കണ്ണി പെരുന്നാൾ' },
  { id: 'schools', msg: { en: 'School & college tour season — plan your study tour', ml: 'സ്കൂൾ & കോളേജ് ടൂർ സീസൺ — പഠനയാത്ര പ്ലാൻ ചെയ്യൂ' }, months: [10, 11, 0, 1], type: 'school', to: '', en: 'School & college tours', ml: 'സ്കൂൾ & കോളേജ് ടൂറുകൾ' },
  { id: 'weddings', msg: { en: 'Wedding season — get the whole family there together', ml: 'കല്യാണ സീസൺ — കുടുംബം മുഴുവൻ ഒരുമിച്ച് എത്താം' }, months: [7, 8, 0, 1, 2, 3, 4], type: 'wedding', to: '', en: 'Wedding season', ml: 'കല്യാണ സീസൺ' },
  { id: 'summer', msg: { en: 'Summer holidays — time for the family trip', ml: 'വേനലവധി — കുടുംബയാത്രയ്ക്ക് സമയമായി' }, months: [3, 4], type: 'family', to: '', en: 'Summer vacation trips', ml: 'വേനലവധി യാത്രകൾ' },
  { id: 'holidays', msg: { en: 'Onam & Christmas holidays — book your family tour', ml: 'ഓണം & ക്രിസ്മസ് അവധി — കുടുംബയാത്ര ബുക്ക് ചെയ്യൂ' }, months: [7, 8, 11], type: 'family', to: '', en: 'Onam & Christmas holidays', ml: 'ഓണം & ക്രിസ്മസ് അവധി' },
];
// The season to feature on the home page this month (first match wins), on the client only.
export function featuredSeason(month) {
  return SEASONS.find((s) => s.months.includes(month)) || null;
}
export const keralaMonth = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', month: 'numeric' }).format(new Date()) - 1;

export const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ml: ['ജനു', 'ഫെബ്', 'മാർ', 'ഏപ്രി', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗ', 'സെപ്', 'ഒക്ടോ', 'നവം', 'ഡിസം'],
};

// Named places for the multi-stop builder
export const PLACES = [
  { id: 'guruvayur', en: 'Guruvayur', ml: 'ഗുരുവായൂർ', at: [10.594, 76.04] },
  { id: 'thriprayar', en: 'Thriprayar', ml: 'തൃപ്രയാർ', at: [10.41, 76.11] },
  { id: 'munnar', en: 'Munnar', ml: 'മൂന്നാർ', at: [10.089, 77.06] },
  { id: 'vagamon', en: 'Vagamon', ml: 'വാഗമൺ', at: [9.686, 76.905] },
  { id: 'alleppey', en: 'Alleppey', ml: 'ആലപ്പുഴ', at: [9.498, 76.338] },
  { id: 'sabarimala', en: 'Sabarimala', ml: 'ശബരിമല', at: [9.435, 77.08] },
  { id: 'varkala', en: 'Varkala', ml: 'വർക്കല', at: [8.733, 76.716] },
  { id: 'kanyakumari', en: 'Kanyakumari', ml: 'കന്യാകുമാരി', at: [8.088, 77.538] },
  { id: 'kodaikanal', en: 'Kodaikanal', ml: 'കൊടൈക്കനാൽ', at: [10.238, 77.489] },
  { id: 'palani', en: 'Palani', ml: 'പഴനി', at: [10.45, 77.52] },
  { id: 'madurai', en: 'Madurai', ml: 'മധുര', at: [9.925, 78.12] },
  { id: 'rameswaram', en: 'Rameswaram', ml: 'രാമേശ്വരം', at: [9.288, 79.313] },
  { id: 'velankanni', en: 'Velankanni', ml: 'വേളാങ്കണ്ണി', at: [10.68, 79.85] },
  { id: 'isha', en: 'Isha, Coimbatore', ml: 'ഈശ, കോയമ്പത്തൂർ', at: [10.973, 76.74] },
  { id: 'ooty', en: 'Ooty', ml: 'ഊട്ടി', at: [11.41, 76.695] },
  { id: 'mysore', en: 'Mysore', ml: 'മൈസൂർ', at: [12.295, 76.639] },
  { id: 'bengaluru', en: 'Bengaluru', ml: 'ബെംഗളൂരു', at: [12.97, 77.59] },
  { id: 'mookambika', en: 'Mookambika', ml: 'മൂകാംബിക', at: [13.858, 74.79] },
  { id: 'hampi', en: 'Hampi', ml: 'ഹംപി', at: [15.335, 76.46] },
  { id: 'pondicherry', en: 'Pondicherry', ml: 'പോണ്ടിച്ചേരി', at: [11.94, 79.83] },
  { id: 'mahabalipuram', en: 'Mahabalipuram', ml: 'മഹാബലിപുരം', at: [12.62, 80.19] },
  { id: 'chennai', en: 'Chennai', ml: 'ചെന്നൈ', at: [13.083, 80.27] },
];
export const START = { id: 'home', ...HOME.name, at: HOME.at };

// Straight-line distance × road factor. Clearly labelled "approx." wherever shown.
const R = 6371;
export function km([la1, lo1], [la2, lo2]) {
  const r = (d) => (d * Math.PI) / 180;
  const a = Math.sin(r(la2 - la1) / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(r(lo2 - lo1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a)) * 1.35;
}
export const hours = (d) => d / 45;
export function routeKm(stops) {
  let total = 0;
  for (let i = 1; i < stops.length; i++) total += km(stops[i - 1], stops[i]);
  return total;
}

// FAQ — questions only. Answers are PLACEHOLDERS until the owner replies (BRIEF.md).
export const FAQ = [
  { en: 'Is the interstate permit included in your quote?', ml: 'സംസ്ഥാനാന്തര പെർമിറ്റ് നിരക്കിൽ ഉൾപ്പെടുമോ?' },
  { en: 'Is driver bata included, or paid separately?', ml: 'ഡ്രൈവർ ബാറ്റ നിരക്കിൽ ഉൾപ്പെടുമോ, അതോ വേറെ കൊടുക്കണോ?' },
  { en: 'Who pays for tolls and parking?', ml: 'ടോളും പാർക്കിംഗും ആരാണ് കൊടുക്കേണ്ടത്?' },
  { en: 'What about night halts for the driver?', ml: 'രാത്രി താമസത്തിന് ഡ്രൈവറുടെ കാര്യം എങ്ങനെ?' },
  { en: 'How far ahead should we book?', ml: 'എത്ര ദിവസം മുൻപ് ബുക്ക് ചെയ്യണം?' },
  { en: 'What is your cancellation policy?', ml: 'ക്യാൻസലേഷൻ നയം എന്താണ്?' },
  { en: 'Can we add extra stops on the way?', ml: 'വഴിയിൽ കൂടുതൽ സ്ഥലങ്ങളിൽ നിർത്താമോ?' },
  { en: 'Is food allowed inside the vehicle?', ml: 'വാഹനത്തിനുള്ളിൽ ഭക്ഷണം കഴിക്കാമോ?' },
  { en: 'Is there a music system or TV?', ml: 'മ്യൂസിക് സിസ്റ്റമോ ടിവിയോ ഉണ്ടോ?' },
];

// Real photos for the "From the road" wall. Tags are scene types only (exact places not confirmed).
export const GALLERY = [
  { src: '/img/hill-road.jpg', tag: 'hills' }, { src: '/img/temple-arch.jpg', tag: 'temple' },
  { src: '/img/beach-blue.jpg', tag: 'coast' }, { src: '/img/night-lights.jpg', tag: 'night' },
  { src: '/img/mist.jpg', tag: 'hills' }, { src: '/img/church.jpg', tag: 'church' },
  { src: '/img/coast-road.jpg', tag: 'coast' }, { src: '/img/dusk-lights.jpg', tag: 'night' },
  { src: '/img/green-mountain.jpg', tag: 'hills' }, { src: '/img/kerala-temple.jpg', tag: 'temple' },
  { src: '/img/bamboo-forest.jpg', tag: 'forest' }, { src: '/img/viewpoint-clouds.jpg', tag: 'hills' },
  { src: '/img/fleet-red-soil.jpg', tag: 'fleet' }, { src: '/img/temple-traditional.jpg', tag: 'temple' },
  { src: '/img/green-valley.jpg', tag: 'hills' }, { src: '/img/minibus.jpg', tag: 'fleet' },
];

export const ALL_PATHS = [
  '/', '/fleet', '/trip-builder', '/faq',
  ...FLEET.map((v) => `/fleet/${vehicleSlug(v)}`),
  ...TRIP_PAGES.map((t) => `/trips/${t.slug}`),
  ...ROUTES.map((r) => `/routes/${routeSlug(r)}`),
  ...(PUBLISHED_GUIDES.length ? ['/guides', ...PUBLISHED_GUIDES.map((g) => `/guides/${g.slug}`)] : []),
];
