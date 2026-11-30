import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { T2 } from './i18n2.js';

// Malayalam copy drafted by Claude — OWNER TO REVIEW before launch.
const T = {
  en: {
    nav: { fleet: 'Fleet', routes: 'Routes', trust: 'Why us', plan: 'Plan your trip' },
    loader: 'Irinjalakuda · since',
    hero: {
      eyebrow: 'Contract carriage · Irinjalakuda',
      l1: 'Your people.',
      l2: 'Our road.',
      sub: 'AC buses, Tempo Travellers and cars for weddings, parishes, schools and offices — anywhere in South India, since 2012.',
      cta: 'Plan your trip',
      scroll: 'Scroll to start the journey',
      stats: ['Google rating', 'AC vehicles', 'Open, every day'],
    },
    manifesto:
      'We are a family business from Irinjalakuda. For more than a decade we have taken wedding parties to the mandapam, parishes to Velankanni, classrooms to Ooty and offices to the hills — and brought every one of them home.',
    matcher: {
      eyebrow: 'Step 1 — Your group',
      q: 'How many of you are going?',
      hint: 'Drag, or use the arrow keys',
      fit: 'Best fit',
      seats: 'seats',
      people: 'people',
      ask: 'Ask for this vehicle',
    },
    fleet: { eyebrow: 'The fleet', title: 'Ten vehicles. All AC.', drag: 'Drag', seats: 'seats', ac: 'AC' },
    inside: {
      eyebrow: 'Step inside',
      title: 'Find your seat.',
      sub: 'Tap a vehicle, then tap the seats. Every one of them is air‑conditioned.',
      picked: 'seats picked',
      reset: 'Clear',
      driver: 'Driver',
      door: 'Door',
      features: ['Air‑conditioned', 'Push‑back seats', 'Experienced driver'],
      photo: 'Inside one of our Travellers',
    },
    routes: {
      eyebrow: 'Where we go',
      title: 'South India, from our doorstep.',
      sub: 'Hover a place — or pick a kind of trip. Every line starts in Irinjalakuda.',
      all: 'All',
      more: 'Not on the map? We go there too — just ask.',
    },
    trips: {
      eyebrow: 'Who travels with us',
      items: [
        { id: 'wedding', t: 'Weddings & family', d: 'The bride’s side, the groom’s side, and the cousins who are always late. Everyone arrives together.' },
        { id: 'pilgrim', t: 'Pilgrimage & parish', d: 'Sabarimala, Velankanni, Nalambalam, Guruvayur — unhurried, respectful, on time for darshan and mass.' },
        { id: 'school', t: 'Schools & colleges', d: 'Study tours and IVs with drivers who are patient with a whole bus of excited students.' },
        { id: 'corporate', t: 'Corporate & staff', d: 'Offsites, events and staff movement — punctual, clean, one call to arrange.' },
      ],
    },
    trust: {
      eyebrow: 'Why groups come back',
      title: 'Safe hands, start to finish.',
      reviews: 'reviews on Google',
      points: [
        { t: 'Insured vehicles', d: 'Every vehicle in the fleet is insured.' },
        { t: 'Permits, handled', d: 'Going out of state? We arrange the permits for your trip.' },
        { t: '10+ years at the wheel', d: 'Experienced drivers who know South India’s roads.' },
        { t: 'GPS & 24×7 support', d: 'Tracked vehicles and a phone that is always answered.' },
      ],
      quotes: [
        '“Good vehicle, reasonable rate, very good behaviour of driver, good punctuality.”',
        '“The staff of the vehicle mingle with us as our own family.”',
        '“Good timing, food arrangement.”',
      ],
      readAll: 'Read all reviews',
    },
    plan: {
      eyebrow: 'Step 2 — Tell us the plan',
      title: 'Plan your trip',
      s1: 'We are',
      s2: 'people, planning a',
      s3: 'trip from',
      s4: 'to',
      s5: 'on',
      s6: 'for',
      s7: 'days.',
      name: 'Your name',
      phone: 'Phone number',
      types: { wedding: 'wedding', corporate: 'corporate', school: 'school / college', pilgrim: 'pilgrimage', family: 'family' },
      from: 'Irinjalakuda',
      to: 'destination',
      wa: 'Send on WhatsApp',
      email: 'Email it to us',
      call: 'Call now',
      sent: 'Thank you — we’ll get back to you shortly.',
      err: 'We couldn’t send that by email just now. Your details are filled in — please send it on WhatsApp or call us instead.',
      note: 'No prices online — rates depend on season and route, so we quote every trip personally.',
      sending: 'Sending…',
      needPhone: 'Please add a phone number so we can reply.',
      rate: 'Too many enquiries from this device just now — please use WhatsApp or call us.',
    },
    footer: {
      address: 'Near Koodalmanikyam Temple, KSRTC Road, Irinjalakuda, Kerala 680121',
      hours: 'Open 24 hours',
      call: 'Call',
      follow: 'Follow',
      made: 'Contract carriage across South India.',
    },
    waMsg: (p) =>
      `Hi Mali Holidays! We are ${p.people} people planning a ${p.type} trip from ${p.from}${p.to ? ` to ${p.to}` : ''}${p.date ? ` on ${p.date}` : ''}${p.days ? ` for ${p.days} day(s)` : ''}.${p.name ? ` — ${p.name}` : ''}${p.phone ? ` (${p.phone})` : ''}`,
    waVehicle: (v) => `Hi Mali Holidays! We'd like to enquire about the ${v.seats}-seat ${v.name.en}.`,
  },
  ml: {
    nav: { fleet: 'വാഹനങ്ങൾ', routes: 'യാത്രകൾ', trust: 'എന്തുകൊണ്ട് ഞങ്ങൾ', plan: 'യാത്ര പ്ലാൻ ചെയ്യാം' },
    loader: 'ഇരിങ്ങാലക്കുട · മുതൽ',
    hero: {
      eyebrow: 'കോൺട്രാക്ട് കാര്യേജ് · ഇരിങ്ങാലക്കുട',
      l1: 'നിങ്ങളുടെ ആളുകൾ.',
      l2: 'ഞങ്ങളുടെ വഴി.',
      sub: 'കല്യാണം, പള്ളി, സ്കൂൾ, ഓഫീസ് യാത്രകൾക്ക് എസി ബസുകൾ, ടെമ്പോ ട്രാവലറുകൾ, കാറുകൾ — 2012 മുതൽ ദക്ഷിണേന്ത്യ മുഴുവൻ.',
      cta: 'യാത്ര പ്ലാൻ ചെയ്യാം',
      scroll: 'യാത്ര തുടങ്ങാൻ താഴേക്ക് നീക്കൂ',
      stats: ['ഗൂഗിൾ റേറ്റിംഗ്', 'എസി വാഹനങ്ങൾ', 'എല്ലാ ദിവസവും തുറന്ന്'],
    },
    manifesto:
      'ഇരിങ്ങാലക്കുടയിലെ ഒരു കുടുംബ സ്ഥാപനമാണ് ഞങ്ങൾ. പത്തിലേറെ വർഷമായി കല്യാണ സംഘങ്ങളെ മണ്ഡപത്തിലേക്കും, ഇടവകകളെ വേളാങ്കണ്ണിയിലേക്കും, ക്ലാസ് മുറികളെ ഊട്ടിയിലേക്കും, ഓഫീസുകളെ മലനിരകളിലേക്കും കൊണ്ടുപോയി — എല്ലാവരെയും സുരക്ഷിതമായി തിരികെ എത്തിച്ചു.',
    matcher: {
      eyebrow: 'ഘട്ടം 1 — നിങ്ങളുടെ സംഘം',
      q: 'എത്ര പേരുണ്ട് യാത്രയ്ക്ക്?',
      hint: 'വലിക്കുക, അല്ലെങ്കിൽ ആരോ കീകൾ ഉപയോഗിക്കുക',
      fit: 'ഏറ്റവും അനുയോജ്യം',
      seats: 'സീറ്റ്',
      people: 'പേർ',
      ask: 'ഈ വാഹനത്തെക്കുറിച്ച് ചോദിക്കാം',
    },
    fleet: { eyebrow: 'ഞങ്ങളുടെ വാഹനങ്ങൾ', title: 'പത്ത് വാഹനങ്ങൾ. എല്ലാം എസി.', drag: 'വലിക്കൂ', seats: 'സീറ്റ്', ac: 'എസി' },
    inside: {
      eyebrow: 'അകത്തേക്ക്',
      title: 'നിങ്ങളുടെ സീറ്റ് കണ്ടെത്തൂ.',
      sub: 'ഒരു വാഹനം തിരഞ്ഞെടുക്കൂ, പിന്നെ സീറ്റുകളിൽ തൊടൂ. എല്ലാം എയർ കണ്ടീഷൻ ചെയ്തവ.',
      picked: 'സീറ്റുകൾ തിരഞ്ഞെടുത്തു',
      reset: 'മായ്ക്കുക',
      driver: 'ഡ്രൈവർ',
      door: 'വാതിൽ',
      features: ['എയർ കണ്ടീഷൻ', 'പുഷ്‌ബാക്ക് സീറ്റുകൾ', 'പരിചയസമ്പന്നനായ ഡ്രൈവർ'],
      photo: 'ഞങ്ങളുടെ ഒരു ട്രാവലറിനുള്ളിൽ',
    },
    routes: {
      eyebrow: 'ഞങ്ങൾ പോകുന്നിടം',
      title: 'ദക്ഷിണേന്ത്യ, ഞങ്ങളുടെ മുറ്റത്തുനിന്ന്.',
      sub: 'ഒരു സ്ഥലത്ത് തൊടൂ — അല്ലെങ്കിൽ യാത്രയുടെ തരം തിരഞ്ഞെടുക്കൂ. എല്ലാ വഴിയും ഇരിങ്ങാലക്കുടയിൽ നിന്ന്.',
      all: 'എല്ലാം',
      more: 'മാപ്പിൽ ഇല്ലേ? അവിടെയും ഞങ്ങൾ പോകും — ചോദിച്ചാൽ മതി.',
    },
    trips: {
      eyebrow: 'ഞങ്ങളോടൊപ്പം യാത്ര ചെയ്യുന്നവർ',
      items: [
        { id: 'wedding', t: 'കല്യാണവും കുടുംബവും', d: 'വധുവിന്റെ വീട്ടുകാർ, വരന്റെ വീട്ടുകാർ, എപ്പോഴും വൈകുന്ന കസിൻസ് — എല്ലാവരും ഒരുമിച്ച് എത്തും.' },
        { id: 'pilgrim', t: 'തീർത്ഥാടനവും ഇടവകയും', d: 'ശബരിമല, വേളാങ്കണ്ണി, നാലമ്പലം, ഗുരുവായൂർ — തിരക്കില്ലാതെ, ഭക്തിയോടെ, ദർശനത്തിനും കുർബാനയ്ക്കും സമയത്ത്.' },
        { id: 'school', t: 'സ്കൂളും കോളേജും', d: 'പഠനയാത്രകളും ഐവികളും — ഒരു ബസ് നിറയെ കുട്ടികളോടും ക്ഷമയുള്ള ഡ്രൈവർമാരോടൊപ്പം.' },
        { id: 'corporate', t: 'കോർപ്പറേറ്റ് & സ്റ്റാഫ്', d: 'ഓഫ്‌സൈറ്റുകൾ, പരിപാടികൾ, സ്റ്റാഫ് യാത്ര — കൃത്യസമയം, വൃത്തി, ഒരു വിളിയിൽ എല്ലാം.' },
      ],
    },
    trust: {
      eyebrow: 'സംഘങ്ങൾ വീണ്ടും വരുന്നത് എന്തുകൊണ്ട്',
      title: 'തുടക്കം മുതൽ ഒടുക്കം വരെ സുരക്ഷിതം.',
      reviews: 'ഗൂഗിൾ റിവ്യൂകൾ',
      points: [
        { t: 'ഇൻഷുർ ചെയ്ത വാഹനങ്ങൾ', d: 'ഞങ്ങളുടെ എല്ലാ വാഹനങ്ങളും ഇൻഷുർ ചെയ്തവയാണ്.' },
        { t: 'പെർമിറ്റ് ഞങ്ങൾ നോക്കും', d: 'സംസ്ഥാനത്തിന് പുറത്തേക്കാണോ? നിങ്ങളുടെ യാത്രയ്ക്കുള്ള പെർമിറ്റ് ഞങ്ങൾ എടുക്കും.' },
        { t: '10+ വർഷത്തെ പരിചയം', d: 'ദക്ഷിണേന്ത്യയിലെ വഴികൾ അറിയുന്ന പരിചയസമ്പന്നരായ ഡ്രൈവർമാർ.' },
        { t: 'ജിപിഎസ് & 24×7 സഹായം', d: 'ട്രാക്ക് ചെയ്യുന്ന വാഹനങ്ങൾ, എപ്പോഴും എടുക്കുന്ന ഫോൺ.' },
      ],
      quotes: [
        '“Good vehicle, reasonable rate, very good behaviour of driver, good punctuality.”',
        '“The staff of the vehicle mingle with us as our own family.”',
        '“Good timing, food arrangement.”',
      ],
      readAll: 'എല്ലാ റിവ്യൂകളും വായിക്കാം',
    },
    plan: {
      eyebrow: 'ഘട്ടം 2 — പ്ലാൻ പറയൂ',
      title: 'യാത്ര പ്ലാൻ ചെയ്യാം',
      s1: 'ഞങ്ങൾ',
      s2: 'പേരുണ്ട്,',
      s3: 'യാത്ര —',
      s4: 'മുതൽ',
      s5: 'വരെ,',
      s6: 'തീയതി മുതൽ',
      s7: 'ദിവസം.',
      name: 'നിങ്ങളുടെ പേര്',
      phone: 'ഫോൺ നമ്പർ',
      types: { wedding: 'കല്യാണ', corporate: 'കോർപ്പറേറ്റ്', school: 'സ്കൂൾ / കോളേജ്', pilgrim: 'തീർത്ഥാടന', family: 'കുടുംബ' },
      from: 'ഇരിങ്ങാലക്കുട',
      to: 'ലക്ഷ്യസ്ഥാനം',
      wa: 'വാട്സ്ആപ്പിൽ അയക്കാം',
      email: 'ഇമെയിൽ ചെയ്യാം',
      call: 'ഇപ്പോൾ വിളിക്കാം',
      sent: 'നന്ദി — ഞങ്ങൾ ഉടൻ ബന്ധപ്പെടും.',
      err: 'ഇമെയിൽ വഴി ഇപ്പോൾ അയക്കാൻ കഴിഞ്ഞില്ല. നിങ്ങളുടെ വിവരങ്ങൾ തയ്യാറാണ് — ദയവായി വാട്സ്ആപ്പ് ചെയ്യുകയോ വിളിക്കുകയോ ചെയ്യൂ.',
      note: 'ഓൺലൈനിൽ നിരക്കുകൾ ഇല്ല — സീസണും റൂട്ടും അനുസരിച്ച് മാറുന്നതിനാൽ ഓരോ യാത്രയ്ക്കും ഞങ്ങൾ നേരിട്ട് നിരക്ക് പറയും.',
      sending: 'അയക്കുന്നു…',
      needPhone: 'മറുപടി തരാൻ ഒരു ഫോൺ നമ്പർ ചേർക്കൂ.',
      rate: 'ഈ ഉപകരണത്തിൽ നിന്ന് ഇപ്പോൾ ഒരുപാട് അന്വേഷണങ്ങൾ — വാട്സ്ആപ്പ് ചെയ്യുകയോ വിളിക്കുകയോ ചെയ്യൂ.',
    },
    footer: {
      address: 'കൂടൽമാണിക്യം ക്ഷേത്രത്തിന് സമീപം, കെഎസ്ആർടിസി റോഡ്, ഇരിങ്ങാലക്കുട, കേരളം 680121',
      hours: '24 മണിക്കൂറും തുറന്നിരിക്കുന്നു',
      call: 'വിളിക്കൂ',
      follow: 'ഫോളോ ചെയ്യൂ',
      made: 'ദക്ഷിണേന്ത്യ മുഴുവൻ കോൺട്രാക്ട് കാര്യേജ്.',
    },
    waMsg: (p) =>
      `നമസ്കാരം Mali Holidays! ഞങ്ങൾ ${p.people} പേർ, ${p.from} മുതൽ${p.to ? ` ${p.to} വരെ` : ''} ഒരു ${p.type} യാത്ര പ്ലാൻ ചെയ്യുന്നു${p.date ? `, ${p.date} മുതൽ` : ''}${p.days ? ` ${p.days} ദിവസം` : ''}.${p.name ? ` — ${p.name}` : ''}${p.phone ? ` (${p.phone})` : ''}`,
    waVehicle: (v) => `നമസ്കാരം Mali Holidays! ${v.seats} സീറ്റ് ${v.name.ml}-നെക്കുറിച്ച് അറിയണം.`,
  },
};

const Ctx = createContext(null);

export function LangProvider({ children }) {
  // Start in English on both server and client (prerender-safe), then restore the visitor's choice.
  const [lang, setLang] = useState('en');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const s = localStorage.getItem('mali-lang'); if (s === 'ml') setLang('ml'); } catch { /* storage unavailable */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    if (loaded) { try { localStorage.setItem('mali-lang', lang); } catch { /* storage unavailable */ } }
  }, [lang, loaded]);
  const t = useMemo(() => ({ ...T[lang], ...T2[lang] }), [lang]);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
