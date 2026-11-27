// Single source of truth for business facts. Edit here — no CMS yet.
// Every fact below was confirmed by the owner (see ../BRIEF.md).

export const CONTACT = {
  phones: ['+919645909124', '+919447983833'],
  phonesDisplay: ['96459 09124', '94479 83833'],
  whatsapp: '919645909124', // primary WhatsApp line (both numbers have WhatsApp)
  email: 'mohadanxil@gmail.com',
  instagram: 'https://www.instagram.com/mali_holidays/',
  google: 'https://maps.app.goo.gl/BBR5AKgibRqb67zc7',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3924.915724834352!2d76.19638347539411!3d10.348623589775247!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7f70df0d336a3%3A0xd3475ae3f98ae8c9!2sMali%20Holidays!5e0!3m2!1sen!2sin!4v1795815852434!5m2!1sen!2sin',
  rating: 4.8,
  reviews: 56,
  since: 2012,
};

// kind drives the illustration. Vehicle names/types are PROVISIONAL — owner to confirm per seat count.
export const FLEET = [
  { seats: 5, kind: 'car', name: { en: 'Sedan', ml: 'സെഡാൻ' } },
  { seats: 7, kind: 'suv', name: { en: 'SUV', ml: 'എസ്‌യുവി' } },
  { seats: 9, kind: 'van', name: { en: 'Winger', ml: 'വിംഗർ' } },
  { seats: 10, kind: 'van', name: { en: 'Tempo Traveller', ml: 'ടെമ്പോ ട്രാവലർ' } },
  { seats: 12, kind: 'van', name: { en: 'Tempo Traveller', ml: 'ടെമ്പോ ട്രാവലർ' } },
  { seats: 17, kind: 'traveller', name: { en: 'Tempo Traveller', ml: 'ടെമ്പോ ട്രാവലർ' } },
  { seats: 19, kind: 'traveller', name: { en: 'Tempo Traveller', ml: 'ടെമ്പോ ട്രാവലർ' } },
  { seats: 26, kind: 'traveller', name: { en: 'Tempo Traveller', ml: 'ടെമ്പോ ട്രാവലർ' } },
  { seats: 35, kind: 'minibus', name: { en: 'Coach', ml: 'കോച്ച്' } },
  { seats: 49, kind: 'bus', name: { en: 'Coach', ml: 'കോച്ച്' } },
];

export const bestFit = (people) => FLEET.find((v) => v.seats >= people) || FLEET[FLEET.length - 1];

// Map projection for the South India SVG (viewBox 0 0 600 760)
export const LON0 = 73.6, LON1 = 80.6, LAT0 = 7.8, LAT1 = 15.7;
export const project = ([lat, lon]) => [((lon - LON0) / (LON1 - LON0)) * 600, ((LAT1 - lat) / (LAT1 - LAT0)) * 760];

export const HOME = { name: { en: 'Irinjalakuda', ml: 'ഇരിങ്ങാലക്കുട' }, at: [10.343, 76.211] };

export const CATEGORIES = [
  { id: 'hills', en: 'Hills', ml: 'മലനിരകൾ' },
  { id: 'pilgrim', en: 'Pilgrimage', ml: 'തീർത്ഥാടനം' },
  { id: 'coast', en: 'Coast', ml: 'കടൽത്തീരം' },
  { id: 'long', en: 'Long tours', ml: 'ദീർഘയാത്ര' },
];

// stops: [lat, lon]; a route may have several legs.
export const ROUTES = [
  { cat: 'hills', en: 'Munnar', ml: 'മൂന്നാർ', stops: [[10.089, 77.06]], photo: '/img/mist.jpg' },
  { cat: 'hills', en: 'Ooty', ml: 'ഊട്ടി', stops: [[11.41, 76.695]], photo: '/img/green-valley.jpg' },
  { cat: 'hills', en: 'Kodaikanal', ml: 'കൊടൈക്കനാൽ', stops: [[10.238, 77.489]], photo: '/img/viewpoint-clouds.jpg' },
  { cat: 'hills', en: 'Vagamon', ml: 'വാഗമൺ', stops: [[9.686, 76.905]], photo: '/img/green-mountain.jpg' },
  { cat: 'pilgrim', en: 'Sabarimala', ml: 'ശബരിമല', stops: [[9.435, 77.08]], photo: '/img/bamboo-forest.jpg' },
  { cat: 'pilgrim', en: 'Madurai – Rameswaram', ml: 'മധുര – രാമേശ്വരം', stops: [[9.925, 78.12], [9.288, 79.313]] },
  { cat: 'pilgrim', en: 'Palani', ml: 'പഴനി', stops: [[10.45, 77.52]] },
  { cat: 'pilgrim', en: 'Mookambika', ml: 'മൂകാംബിക', stops: [[13.858, 74.79]] },
  { cat: 'pilgrim', en: 'Isha, Coimbatore', ml: 'ഈശ, കോയമ്പത്തൂർ', stops: [[10.973, 76.74]] },
  { cat: 'pilgrim', en: 'Velankanni', ml: 'വേളാങ്കണ്ണി', stops: [[10.68, 79.85]], photo: '/img/church.jpg' },
  { cat: 'pilgrim', en: 'Guruvayur', ml: 'ഗുരുവായൂർ', stops: [[10.594, 76.04]], photo: '/img/kerala-temple.jpg' },
  { cat: 'pilgrim', en: 'Nalambalam', ml: 'നാലമ്പലം', stops: [[10.41, 76.11], [10.2, 76.31], [10.33, 76.25]], photo: '/img/temple-traditional.jpg' },
  { cat: 'coast', en: 'Alleppey', ml: 'ആലപ്പുഴ', stops: [[9.498, 76.338]] },
  { cat: 'coast', en: 'Kanyakumari', ml: 'കന്യാകുമാരി', stops: [[8.088, 77.538]], photo: '/img/coast-road.jpg' },
  { cat: 'coast', en: 'Varkala', ml: 'വർക്കല', stops: [[8.733, 76.716]], photo: '/img/beach-blue.jpg' },
  { cat: 'long', en: 'Mysore – Bengaluru', ml: 'മൈസൂർ – ബെംഗളൂരു', stops: [[12.295, 76.639], [12.97, 77.59]] },
  { cat: 'long', en: 'Hampi', ml: 'ഹംപി', stops: [[15.335, 76.46]] },
  { cat: 'long', en: 'Chennai – Mahabalipuram – Pondicherry', ml: 'ചെന്നൈ – മഹാബലിപുരം – പോണ്ടിച്ചേരി', stops: [[13.083, 80.27], [12.62, 80.19], [11.94, 79.83]] },
];

// Simplified South India coastline (lat, lon), clockwise from the north-west.
export const COAST = [
  [15.7, 73.75], [15.0, 73.95], [14.4, 74.3], [13.9, 74.5], [13.3, 74.68], [12.85, 74.82], [12.4, 75.02], [11.85, 75.38],
  [11.3, 75.75], [10.85, 75.92], [10.35, 76.08], [9.95, 76.22], [9.45, 76.33], [8.95, 76.55], [8.5, 76.92], [8.2, 77.25],
  [8.08, 77.54], [8.35, 77.85], [8.8, 78.15], [9.1, 78.55], [9.25, 79.0], [9.3, 79.3], [9.55, 79.1], [9.95, 79.3],
  [10.3, 79.85], [10.75, 79.86], [11.3, 79.8], [11.95, 79.85], [12.6, 80.18], [13.1, 80.3], [13.6, 80.25], [14.2, 80.15],
  [14.8, 80.1], [15.4, 80.25], [15.7, 80.35], [15.7, 73.75],
];

export const TRIP_TYPES = ['wedding', 'corporate', 'school', 'pilgrim', 'family'];
