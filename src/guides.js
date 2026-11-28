// Trip guides — DRAFTS written by Claude for the owner to check.
// A guide only goes live (menu, sitemap, Google) when its `draft` is set to false.
// Keep business promises out of these: no prices, no claims the owner hasn't confirmed.

export const GUIDES = [
  {
    slug: 'sabarimala-trip-checklist',
    draft: true,
    cat: 'pilgrim',
    stops: [[9.435, 77.08]],
    og: ['Sabarimala', 'trip checklist'],
    title: { en: 'Sabarimala trip checklist for groups', ml: 'സംഘങ്ങൾക്കുള്ള ശബരിമല യാത്രാ ചെക്ക്‌ലിസ്റ്റ്' },
    summary: { en: 'Planning the season trip for your group from Irinjalakuda — timing, packing and what to sort out before you leave.', ml: 'ഇരിങ്ങാലക്കുടയിൽ നിന്ന് സംഘമായി ശബരിമല യാത്ര — സമയം, ഒരുക്കങ്ങൾ, പുറപ്പെടും മുൻപ് ചെയ്യേണ്ടവ.' },
    to: 'Sabarimala',
    sections: [
      { h: 'When groups go', p: 'Our busiest Sabarimala months are November to January — the Mandala–Makaravilakku season. Vehicles book out early in this period, so it helps to fix your dates and group size first and book well ahead.' },
      { h: 'Before you book', list: [
        'Final head count — it decides the vehicle size (5 to 49 seats).',
        'Departure point and time — most groups like to leave late at night or before dawn.',
        'Any extra stops on the way (other temples, a meal stop).',
        'Who in the group is the contact person for the driver.',
      ] },
      { h: 'Packing for the group', list: [
        'Each pilgrim’s irumudi and personal items, packed so they are easy to carry.',
        'Water bottles, light snacks and any regular medicines.',
        'A small torch, a towel and a change of clothes.',
        'Copies of ID for everyone in the group.',
      ] },
      { h: 'Good to know', p: 'Crowd rules, timings and parking arrangements at Pamba and Nilakkal are set by the authorities each season and can change. Check the latest official announcements before you travel — and ask us, we’ll plan the timing with you.' },
    ],
  },
  {
    slug: 'munnar-2-day-group-trip',
    draft: true,
    cat: 'hills',
    stops: [[10.089, 77.06]],
    og: ['Munnar in 2 days', 'with your group'],
    title: { en: 'Munnar in 2 days: a group trip plan', ml: 'രണ്ട് ദിവസം മൂന്നാറിൽ: ഒരു സംഘ യാത്രാ പ്ലാൻ' },
    summary: { en: 'A relaxed two-day plan to the tea hills for families, friends and office groups travelling together.', ml: 'കുടുംബങ്ങൾക്കും സുഹൃത്തുക്കൾക്കും ഓഫീസ് സംഘങ്ങൾക്കും തേയിലക്കുന്നുകളിലേക്ക് രണ്ട് ദിവസത്തെ ഒരു പ്ലാൻ.' },
    to: 'Munnar',
    sections: [
      { h: 'Day 1 — up into the hills', p: 'Leave Irinjalakuda early so the climb from the plains happens in daylight. Break the drive with a breakfast stop, then reach Munnar by early afternoon. Spend the evening around the town and viewpoints, and settle in early — hill evenings get cool.' },
      { h: 'Day 2 — tea country, then home', p: 'Start early while the mist is still on the hills. Pick one or two sights rather than rushing through many, have lunch, and start the drive back in the afternoon so most of the hill road is covered before dark.' },
      { h: 'Tips for groups', list: [
        'Hill roads are narrow and winding — anyone prone to travel sickness should sit near the front.',
        'Carry a light jacket or shawl for the evenings.',
        'Agree on meeting times at each stop; groups lose the most time waiting for one person.',
        'Book your stay before you book the vehicle, so the dates are fixed.',
      ] },
    ],
  },
  {
    slug: 'velankanni-from-irinjalakuda',
    draft: true,
    cat: 'pilgrim',
    stops: [[10.68, 79.85]],
    og: ['Velankanni', 'from Irinjalakuda'],
    title: { en: 'Velankanni from Irinjalakuda: planning a parish trip', ml: 'ഇരിങ്ങാലക്കുടയിൽ നിന്ന് വേളാങ്കണ്ണി: ഇടവക യാത്ര പ്ലാൻ ചെയ്യാം' },
    summary: { en: 'A long overnight journey across to the east coast — how parish and family groups usually plan it.', ml: 'കിഴക്കൻ തീരത്തേക്കുള്ള ഒരു നീണ്ട രാത്രി യാത്ര — ഇടവകകളും കുടുംബങ്ങളും സാധാരണ എങ്ങനെ പ്ലാൻ ചെയ്യുന്നു.' },
    to: 'Velankanni',
    sections: [
      { h: 'The journey', p: 'Velankanni is a long drive from Irinjalakuda, across Tamil Nadu to the coast near Nagapattinam. Most groups travel overnight so they arrive in the morning, and plan at least one full day there before the return.' },
      { h: 'Feast season', p: 'Late August to early September — the feast — is our busiest Velankanni period. Book early for those dates, and expect more crowds and traffic near the shrine.' },
      { h: 'Interstate travel', p: 'This is an out-of-state trip. We arrange the permit for your journey — just tell us the dates and the number of people when you enquire.' },
      { h: 'Plan with your group', list: [
        'Fix the dates and the final head count first.',
        'Decide on overnight stays and meal stops along the way.',
        'Carry ID for everyone, plus any regular medicines.',
        'Keep one contact person for the driver.',
      ] },
    ],
  },
  {
    slug: 'school-study-tour-planning',
    draft: true,
    cat: 'school',
    stops: [[11.41, 76.695]],
    og: ['Planning a', 'school study tour'],
    title: { en: 'Planning a school or college study tour', ml: 'സ്കൂൾ / കോളേജ് പഠനയാത്ര പ്ലാൻ ചെയ്യാം' },
    summary: { en: 'A teacher’s checklist for a smooth study tour or IV — from head count to the trip back.', ml: 'പഠനയാത്രയോ ഐവിയോ സുഗമമാക്കാൻ അധ്യാപകർക്കുള്ള ഒരു ചെക്ക്‌ലിസ്റ്റ് — എണ്ണം മുതൽ മടക്കയാത്ര വരെ.' },
    to: '',
    sections: [
      { h: 'When schools travel', p: 'November to February is our school and college tour season. Popular choices are the hills (Ooty, Kodaikanal, Munnar), Mysore–Bengaluru and heritage trips like Hampi.' },
      { h: 'Before you book', list: [
        'Confirmed number of students and staff — this decides one big coach or two smaller vehicles.',
        'Permission letters and parent consent collected early.',
        'A day-by-day plan with realistic driving times.',
        'Names and phone numbers of the teachers in charge.',
      ] },
      { h: 'On the trip', list: [
        'Head counts at every stop, before the vehicle moves.',
        'A first-aid kit and the students’ medical notes with a teacher.',
        'Fixed meal and rest stops agreed with the driver in advance.',
      ] },
      { h: 'Interstate?', p: 'For tours outside Kerala we arrange the permit for your trip. Share your dates and route when you enquire.' },
    ],
  },
];

export const guideBySlug = (s) => GUIDES.find((g) => g.slug === s);
export const PUBLISHED_GUIDES = GUIDES.filter((g) => !g.draft);
