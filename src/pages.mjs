import cfg from '../site.config.mjs'
import { UPDATES, NEXT, ACTIVITIES } from './updates.mjs'
import { SEMINAR } from './seminars.mjs'

const APPS = [
  { id: 'poultry', name: 'PoultryMedix', pickBn: 'মুরগি', pickEn: 'Poultry', live: true,
    lineBn: 'রোগের লক্ষণ যাচাই, প্রেসক্রিপশন, টিকা, খামারের হিসাব ও ভেটের পরামর্শ।', lineEn: 'Disease checks, prescriptions, vaccines, farm numbers and vet consultations.' },
  { id: 'livestock', name: 'LivestockMedix', pickBn: 'গবাদিপশু', pickEn: 'Livestock',
    lineBn: 'গবাদিপশুর খামারির জন্য।', lineEn: 'For livestock farmers.' },
  { id: 'pet', name: 'PetMedix', pickBn: 'পোষা প্রাণী', pickEn: 'Pets',
    lineBn: 'ঘরের পোষা প্রাণীর জন্য।', lineEn: 'For the animals at home.' },
  { id: 'fish', name: 'FishMedix', pickBn: 'মাছ', pickEn: 'Fish',
    lineBn: 'মাছচাষির জন্য।', lineEn: 'For fish farmers.' },
]
const arrow = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
const name = (n) => `<span class="nm" lang="en">${n.replace('Medix', '<b>Medix</b>')}</span>`

// The PoultryMedix page: one topic at a time beside one phone. `fresh` marks what is new; clear it after a few weeks.
const TOUR = [
  { id: 'check', shot: 'check', tab: ['রোগ যাচাই', 'Disease check'], title: ['রোগ যাচাই', 'Disease check'], alt: ['রোগ যাচাইয়ের ফলাফল', 'A disease check result'],
    lead: ['লক্ষণ লিখুন, চাইলে অসুস্থ মুরগি, পায়খানা বা কাটা মুরগির স্পষ্ট ছবি দিন।', 'Describe the signs. You can add a clear photo of the sick bird, its droppings or an opened bird.'],
    points: [['কোন লক্ষণগুলো বুঝেছে আগে তা দেখায়, ভুল হলে ঠিক করে নিন', 'It first shows which signs it understood, so you can correct them'], ['সম্ভাব্য রোগ: সম্ভাবনা বেশি, হতে পারে বা কম', 'Possible diseases marked likely, possible or less likely'], ['খামারে এখন কী করবেন, আর কখন ভেট ডাকবেন', 'What to do on the farm now and when to call a vet'], ['ইন্টারনেট না থাকলেও লেখা লক্ষণ মিলিয়ে দেখে, তবে ফল “হতে পারে”-র ওপরে যায় না', 'Without internet it still compares written signs, but never goes above “possible”']] },
  { id: 'scan', shot: 'scan', tab: ['ওষুধ ও বিক্রির তারিখ', 'Medicine and selling date'], title: ['ওষুধের পর বিক্রির নিরাপদ তারিখ', 'The safe selling date after medicine'], alt: ['প্রেসক্রিপশন স্ক্যানে নিষিদ্ধ ওষুধের লাল সতর্কতা', 'Red warning for a banned medicine after a prescription scan'],
    lead: ['প্রেসক্রিপশনের ছবি তুলুন বা ওষুধের নাম খুঁজুন।', 'Take a photo of the prescription or search for the medicine.'],
    points: [['স্ক্যানে পড়া নামগুলো আপনি মিলিয়ে নিলে তবেই যাচাই হয়', 'Nothing is checked until you confirm the names the scan read'], ['মাংস ও ডিম কোন তারিখ থেকে বিক্রি নিরাপদ', 'The date from which meat and eggs are safe to sell'], ['বাংলাদেশে নিষিদ্ধ ওষুধে লাল সতর্কতা, কোনো ডোজ দেখায় না', 'A red warning and no dose for medicines banned in Bangladesh'], ['তথ্য না থাকলে “ডাটাবেজে নেই” বলে, আন্দাজ করে না', 'When a value is missing it says “not in database” and never guesses']] },
  { id: 'plan', shot: 'plan', tab: ['খামারের পরিকল্পনা', 'Farm planning'], title: ['নতুন খামারের পরিকল্পনা', 'Planning a new farm'], alt: ['খামার পরিকল্পনার টুলগুলো', 'The farm planning tools'],
    lead: ['মুরগির সংখ্যা দিন, শেডের মাপ ও খরচের হিসাব পেয়ে যান।', 'Enter the number of birds to get the shed size and the costs.'],
    points: [['খাবার ও পানির পাত্র কয়টি লাগবে', 'How many feeders and drinkers you need'], ['খাদ্য রূপান্তর হার (FCR) ও প্রতি কেজির খরচ', 'Feed conversion ratio and cost per kilogram'], ['জৈব-নিরাপত্তার চেকলিস্ট ও নিরাপদ দূরত্ব', 'Biosecurity checklist and safe distances']] },
  { id: 'shed', shot: 'shed', fresh: true, tab: ['3D শেড', '3D shed'], title: ['আবহাওয়া দেখে চলা 3D শেড', 'A 3D shed that follows the weather'], alt: ['ফ্যান, খাবার ও পানির পাত্রসহ 3D শেড', '3D shed with fans, feeders and drinkers'],
    lead: ['শেড বানানোর আগেই ঘুরিয়ে দেখুন, ভেতরে কী কোথায় থাকবে।', 'Look around the shed before you build it and see where everything goes.'],
    points: [['খামারের এখনকার আবহাওয়া দেখে ফ্যান, প্যাড ও পর্দা চলে', 'Fans, pads and curtains follow the current weather at your farm'], ['কেন ফ্যান চলছে বা বন্ধ, তা লেখা থাকে', 'It says why a fan is on or off'], ['খোলা শেড ও নিয়ন্ত্রিত (EC) শেড, দুটির নকশা', 'Plans for open sheds and controlled (EC) sheds']] },
  { id: 'map', shot: 'map', fresh: true, tab: ['খামারের ম্যাপ', 'Farm map'], title: ['পুরো খামার এক ম্যাপে', 'The whole farm on one map'], alt: ['শেড, গেট ও গুদামসহ খামারের 3D ম্যাপ', '3D farm map with shed, gate and store'],
    lead: ['শেড, গেট, গুদাম, পুকুর ও মরা পাখির গর্ত কোথায় বসবে সাজিয়ে নিন।', 'Arrange the shed, gate, store, pond and dead-bird pit.'],
    points: [['জিনিস সরালে নিরাপদ দূরত্ব ঠিক আছে কি না জানায়', 'Move something and it tells you whether the distance is still safe'], ['গরম ও শীতের বাতাসের দিক দেখা যায়', 'Shows the wind direction in summer and winter']] },
  { id: 'mixed', shot: 'mixed', fresh: true, tab: ['মিশ্র খামার', 'Mixed farm'], title: ['কয়েক রকম পাখির গাইড', 'A guide for several kinds of birds'], alt: ['সোনালী ও হাঁস একসঙ্গে রাখার সতর্কতা', 'Warning about keeping Sonali chickens with ducks'],
    lead: ['কোন পাখির সঙ্গে কোন পাখি রাখা ঠিক নয়, আর রাখলে কী নিয়ম মানবেন।', 'Which birds should not share a farm, and what to do if they already do.'],
    points: [['কোন শেডে আগে ঢুকবেন, কোনটিতে পরে', 'Which shed to enter first and which one last'], ['প্রতিটি দলের টিকা, খাবার ও খরচ', 'Vaccines, feed and cost for each flock']] },
  { id: 'pigeon', shot: 'pigeon', fresh: true, tab: ['কবুতরের ঘর', 'Pigeon house'], title: ['কবুতরের ঘরের নকশা', 'Planning a pigeon house'], alt: ['খুঁটির ওপর কবুতরের খোপের 3D নকশা', '3D plan of pigeon boxes on posts'],
    lead: ['কত জোড়া রাখবেন জানালে খোপ, লফট বা খাঁচার মাপ দেয়।', 'Tell it how many pairs you keep and it sizes the boxes, loft or cages.'],
    points: [['বিড়াল ও ইঁদুর ঠেকানোর টিনের চাল, দরজার উচ্চতাসহ 3D নকশা', '3D plan with door heights and the tin guard against cats and rats'], ['খাবার ও বাচ্চার হিসাব', 'Feed and squab estimates']] },
  { id: 'roles', shot: 'roles', fresh: true, tab: ['চার ভূমিকা', 'Four roles'], title: ['এক অ্যাকাউন্টে চার ভূমিকা', 'Four roles in one account'], alt: ['প্রথম পাতায় ভূমিকা বাছাই', 'Choosing a role on the first page'],
    lead: ['খামারি, ভেট শিক্ষার্থী, ইন্টার্ন ভেট ও রেজিস্টার্ড ভেটের জন্য আলাদা পর্দা।', 'Separate screens for farmers, vet students, intern vets and registered vets.'],
    points: [['খামারি হিসেবে শুরু করতে পরিচয় যাচাই লাগে না', 'Starting as a farmer needs no identity check'], ['শিক্ষার্থী, ইন্টার্ন ও ভেটের পরিচয় আগে যাচাই হয়', 'Students, interns and vets are verified first'], ['ইন্টার্নের প্রেসক্রিপশনে রেজিস্টার্ড ভেটের স্বাক্ষর লাগে', 'An intern’s prescription needs a registered vet’s signature']] },
]

export function pages(lang) {
  const T = (bn, en) => (lang === 'bn' ? bn : en)
  const u = (path) => (lang === 'bn' ? path : '/en' + path)
  const phone = (shot, alt, cls = '') => `<figure class="phone ${cls}"><img src="/img/app-${shot}-${lang}.webp" width="640" height="1313" alt="${alt}" loading="lazy" decoding="async"></figure>`
  const shotPic = (src, alt) => `<button type="button" class="shot" data-zoom="${src}" aria-label="${T('ছবি বড় করে দেখুন', 'Enlarge the picture')}: ${alt}"><img src="${src}" width="640" height="1313" alt="" loading="lazy" decoding="async"></button>`
  const mail = (subject, label = cfg.email) => `<a href="mailto:${cfg.email}?subject=${encodeURIComponent(subject)}">${label}</a>`
  const soon = T('পরীক্ষা চলছে, শিগগিরই উন্মুক্ত হবে', 'In testing, opening soon')
  const getApp = () => cfg.poultryWebApp || cfg.poultryAndroid
    ? `<div class="acts">${cfg.poultryWebApp ? `<a class="btn" href="${cfg.poultryWebApp}">${T('ওয়েবে খুলুন', 'Open web app')}</a>` : ''}${cfg.poultryAndroid ? `<a class="btn alt" href="${cfg.poultryAndroid}">${T('Android অ্যাপ নিন', 'Get the Android app')}</a>` : ''}</div>`
    : `<p class="soon">${soon}</p>`
  const P = ([bn, en]) => T(bn, en)
  const filmUrl = `https://drive.google.com/file/d/${cfg.film.id}/view`
  const film = `
<section class="wrap film" id="film">
  <a class="play" href="${filmUrl}" data-film="${cfg.film.id}" aria-label="${T('প্রামাণ্যচিত্রটি চালান', 'Play the documentary')}"><img src="/img/film-documentary.webp" width="1280" height="720" alt="${T('একটি খামারের মুরগি, প্রামাণ্যচিত্রের দৃশ্য', 'Chickens on a farm, a scene from the documentary')}" loading="lazy" decoding="async"><span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></a>
  <div><h2>${T('৩ মিনিটে PoultryMedix-এর গল্প', 'The PoultryMedix story in 3 minutes')}</h2>
    <p class="lead">${T('একজন শিক্ষার্থী-খামারি, একটি অসুস্থ শেড আর ভুল অ্যান্টিবায়োটিকের ঝুঁকি। প্রামাণ্যচিত্রে অ্যাপের আসল পর্দা দেখা যায়।', 'A student with a small farm, a sick flock and the risk of the wrong antibiotic. The documentary shows real screens from the app.')}</p>
    <div class="acts"><a class="btn" href="${filmUrl}" data-film="${cfg.film.id}">${T('ভিডিওটি দেখুন', 'Watch the film')}</a></div>
    <p class="note">${T('৩:১২ মিনিট, বাংলা কণ্ঠ, ইংরেজি সাবটাইটেল', '3:12 minutes, Bangla voice, English subtitles')}</p></div>
</section>`
  const day = (d) => new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), d.length > 7 ? { day: 'numeric', month: 'long', year: 'numeric' } : { month: 'long', year: 'numeric' }).format(new Date(d.length > 7 ? `${d}T12:00:00` : `${d}-15T12:00:00`)).replace(',', '')
  const go = ([href, label]) => `<a class="more" href="${href.startsWith('/') ? u(href) : href}">${P(label)}${arrow}</a>`
  const status = (a) => (a.live ? soon : T('পরিকল্পনায় আছে', 'Planned'))

  // ---- Home -------------------------------------------------------------------------------------
  const ring = `
<form class="ring" aria-label="${T('একটি প্রাণী বাছুন', 'Choose an animal')}">
  <div class="disc">
    <img class="all" src="/img/ring-all.webp" width="900" height="900" alt="" fetchpriority="high">
    <img class="base" src="/img/ring-base.webp" width="900" height="900" alt="">
    ${APPS.map((a) => `<label class="hot hot-${a.id}" for="r-${a.id}"><img src="/img/ring-${a.id}.webp" width="900" height="900" alt=""></label>`).join('\n    ')}
  </div>
  <div class="pick">
    ${APPS.map((a) => `<input type="radio" name="app" id="r-${a.id}" value="${a.id}"><label for="r-${a.id}">${T(a.pickBn, a.pickEn)}</label>`).join('\n    ')}
  </div>
  <div class="told">
    <p class="hint">${T('একটি প্রাণী বাছুন, কোন অ্যাপটি তার জন্য দেখুন', 'Choose an animal to see which app looks after it')}</p>
    ${APPS.map((a) => `<p class="t-${a.id}">${name(a.name)}<span>${status(a)}</span><a href="${u(`/${a.id}/`)}">${T('দেখুন', 'View')}${arrow}</a></p>`).join('\n    ')}
  </div>
</form>`

  const home = {
    data: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'PraniMedix', alternateName: ['প্রাণিমেডিক্স', 'Prani Medix'], url: `${cfg.siteUrl}/` }, { '@context': 'https://schema.org', '@type': 'Organization', name: 'PraniMedix', url: cfg.siteUrl, logo: `${cfg.siteUrl}/img/icon-192.png`, email: cfg.email, sameAs: [cfg.facebook], founder: { '@type': 'Person', name: 'Md. Nafizur Rahman', jobTitle: 'Founder & CEO', url: cfg.founder.portfolio } }],
    path: '/', title: T('PraniMedix | প্রাণীর রোগ ধরা পড়ুক শুরুতেই', 'PraniMedix | Catch animal disease early'),
    desc: T('বাংলাদেশের খামারি, ভেট ও ভেটেরিনারি শিক্ষার্থীদের জন্য প্রাণিস্বাস্থ্যের অ্যাপ। প্রথমটি মুরগির জন্য, PoultryMedix।', 'Animal health apps for farmers, vets and veterinary students in Bangladesh. The first is PoultryMedix, for poultry.'),
    body: `
<section class="hero"><div class="wrap split">
  <div>
    <h1>${T('প্রাণীর রোগ ধরা পড়ুক শুরুতেই', 'Catch animal disease early')}</h1>
    <p class="lead">${T('বাংলাদেশের খামারি, ভেট ও ভেটেরিনারি শিক্ষার্থীদের জন্য আমরা প্রাণিস্বাস্থ্যের অ্যাপ বানাই। শুরু মুরগি দিয়ে, এরপর গবাদিপশু, পোষা প্রাণী ও মাছ।', 'We make animal health apps for farmers, vets and veterinary students in Bangladesh. We start with poultry. Livestock, pets and fish come next.')}</p>
    <div class="acts"><a class="btn" href="#apps">${T('অ্যাপগুলো দেখুন', 'See the apps')}</a><a class="btn alt" href="${u('/safety/')}">${T('AI কতটা নিরাপদ', 'How safe is the AI')}</a></div>
  </div>
  ${ring}
</div></section>

<section class="wrap" id="apps">
  <h2>${T('চার ধরনের প্রাণী, চারটি অ্যাপ', 'Four kinds of animals, four apps')}</h2>
  <ul class="apps">
    ${APPS.map((a) => `<li class="${a.live ? 'first' : ''}"><a href="${u(`/${a.id}/`)}"><img src="/img/app-${a.id}.webp" width="560" height="560" alt="" loading="lazy"><span class="tx"><span class="h">${name(a.name)}</span><span>${T(a.lineBn, a.lineEn)}</span></span><span class="st">${status(a)}</span></a></li>`).join('\n    ')}
  </ul>
</section>

<section class="wrap flush" id="grown" hidden><h2>${T('এ পর্যন্ত', 'So far')}</h2><dl class="nums"></dl>
  <a class="more" href="${u('/results/')}">${T('গ্রাফ ও সব হিসাব', 'Graphs and all totals')}${arrow}</a></section>

<section class="wrap" id="next" hidden>
  <h2>${T('আসছে', 'Coming up')}</h2>
  <ul class="courses"></ul>
  <a class="more" href="${u('/learn/')}">${T('সব কোর্স, সেমিনার ও খবর', 'All courses, seminars and news')}${arrow}</a>
</section>

<section class="wrap">
  <h2>${T('কাদের জন্য', 'Who it is for')}</h2>
  <div class="who">
    <div><h3>${T('খামারি ও প্রাণীর মালিক', 'Farmers and animal owners')}</h3><p>${T('অসুস্থতার লক্ষণ আগে চিনতে, আর কখন ভেট ডাকতে হবে তা বুঝতে।', 'To spot the signs of illness early and know when to call a vet.')}</p></div>
    <div><h3>${T('রেজিস্টার্ড ভেট', 'Registered vets')}</h3><p>${T('দূর থেকেও পরামর্শ ও প্রেসক্রিপশন দিতে, রেকর্ড গুছিয়ে রেখে।', 'To advise and prescribe from a distance, with the records in order.')}</p></div>
    <div><h3>${T('শিক্ষার্থী ও ইন্টার্ন', 'Students and interns')}</h3><p>${T('বইয়ের পড়া আসল কেসের সঙ্গে মিলিয়ে শিখতে।', 'To learn by matching the textbook with real cases.')}</p></div>
  </div>
</section>

<section class="wrap"><h2>${T('সাম্প্রতিক', 'Latest')}</h2><div class="latest">
  <div><h3>${T('অ্যাপের আপডেট', 'App updates')}</h3><ul class="brief" data-posts="update">${UPDATES.slice(0, 3).map((x) => `<li><time datetime="${x.date}">${day(x.date)}</time><span>${P(x.title)}</span></li>`).join('')}</ul>${go(['/updates/', ['সব আপডেট', 'All updates']])}</div>
  <div><h3>${T('খবর ও কার্যক্রম', 'News and activities')}</h3><ul class="brief" data-posts="activity">${ACTIVITIES.slice(0, 3).map((x) => `<li><time datetime="${x.date}">${day(x.date)}</time><span>${P(x.title)}</span></li>`).join('')}</ul>${go(['/activities/', ['সব খবর ও কার্যক্রম', 'All news and activities']])}</div>
</div></section>

<section class="band"><div class="wrap split">
  <h2>${T('AI একা কোনো সিদ্ধান্ত নেয় না', 'The AI never decides alone')}</h2>
  <div><ul class="rules">
    <li>${T('নিশ্চিত না হলে রোগের নাম না বলে প্রশ্ন করে', 'When unsure, it asks questions instead of naming a disease')}</li>
    <li>${T('রোগ যাচাইয়ের ফলাফলে ওষুধ বা ডোজ লেখে না', 'A disease check never shows a medicine or a dose')}</li>
    <li>${T('যা বলে, তার সূত্র দেখায়', 'It shows the source of what it says')}</li></ul>
    <a class="more" href="${u('/safety/')}">${T('পুরো প্রক্রিয়াটি দেখুন', 'See the whole process')}${arrow}</a></div>
</div></section>

<section id="voices" hidden>
  <div class="wrap voices-head"><div><h2>${T('আপনারা যা বলছেন', 'What people say')}</h2><p class="total"></p></div>
    <div class="acts"><button type="button" class="btn alt pause" hidden>${T('থামান', 'Pause')}</button><a class="btn alt every" href="${u('/reviews/')}#all" hidden>${T('সব দেখুন', 'See all')}</a><a class="btn" href="${u('/reviews/')}" data-own="${T('আপনার মতামত বদলান', 'Edit your feedback')}">${T('মতামত দিন', 'Give feedback')}</a></div></div>
  <div class="strip"><ul class="voices"><li class="note">${T('এখনো কেউ মন্তব্য লেখেননি। প্রথমটি আপনার হোক।', 'No comments yet. Yours can be the first.')}</li></ul></div>
</section>

<section class="wrap split person">
  <img src="/img/team-nafizur.webp" width="947" height="922" alt="Md. Nafizur Rahman" loading="lazy">
  <div>
    <h2>${T('ভেটেরিনারি শিক্ষার্থীদের হাতে গড়া', 'Built by veterinary students')}</h2>
    <p class="lead">${T('<b>Md. Nafizur Rahman</b> PraniMedix-এর প্রতিষ্ঠাতা ও প্রধান নির্বাহী (Founder &amp; CEO)। রাজশাহী বিশ্ববিদ্যালয়ের ভেটেরিনারি অ্যান্ড অ্যানিম্যাল সায়েন্সেস বিভাগের এই শিক্ষার্থীর সঙ্গে কাজ করছেন আরও তিনজন ভেটেরিনারি শিক্ষার্থী।', '<b>Md. Nafizur Rahman</b> is the Founder &amp; CEO of PraniMedix and a student at the Department of Veterinary and Animal Sciences, University of Rajshahi. Three more veterinary students work on the team.')}</p>
    <a class="more" href="${u('/about/')}">${T('টিমের সঙ্গে পরিচিত হোন', 'Meet the team')}${arrow}</a>
  </div>
</section>` }

  // ---- PoultryMedix -----------------------------------------------------------------------------
  const feat = (h, items) => `<div><h3>${h}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`
  const poultry = {
    path: '/poultry/', title: T('PoultryMedix | মুরগির খামারের স্বাস্থ্য সহকারী', 'PoultryMedix | Health support for poultry farms'),
    desc: T('মুরগির রোগের লক্ষণ যাচাই, প্রেসক্রিপশন ও উইথড্রয়াল সময়, টিকা, শেডের হিসাব এবং ভেটের পরামর্শ এক অ্যাপে।', 'Poultry disease checks, prescriptions and withdrawal times, vaccines, shed planning and vet consultations in one app.'),
    body: `
<section class="hero"><div class="wrap split">
  <div><img class="logo" src="/img/app-poultry.webp" width="512" height="512" alt="">
    <h1><span lang="en">PoultryMedix</span></h1>
    <p class="lead">${T('খামারে মুরগি অসুস্থ হলে কী করবেন, ওষুধের পর কবে বিক্রি করবেন, কোন টিকা কবে দেবেন: সব এক জায়গায়, বাংলায়।', 'What to do when birds fall sick, when they are safe to sell after medicine and which vaccine is due: all in one place, in Bangla and English.')}</p>
    ${getApp()}
    <p class="note">${T('ওয়েব ও Android। খবর পেতে লিখুন', 'Web and Android. For news, write to')} ${mail('PoultryMedix')}</p></div>
  ${phone('home', T('PoultryMedix-এর হোম স্ক্রিনের টুলগুলো', 'The tools on the PoultryMedix home screen')).replace('loading="lazy"', '')}
</div></section>
${film}
<section class="wrap split story">
  <div>
    <h2>${T('নিজের ভাষায় লিখুন, অ্যাপ লক্ষণ বুঝে নেবে', 'Write it your way and the app finds the signs')}</h2>
    <p class="lead">${T('শুদ্ধ বানান বা ডাক্তারি শব্দ জানতে হবে না। বাংলা, ইংরেজি, বাংলিশ বা আঞ্চলিক ভাষা, সবই চলে।', 'No medical words or perfect spelling needed. Bangla, English, a mix of both or a local dialect all work.')}</p>
  </div>
  <div>
    <dl class="trail">
      <div><dt>${T('খামারি লিখলেন', 'The farmer writes')}</dt><dd class="said">${T('আমার ব্রয়লার মুরগির বয়স ২৫ দিন। লাল পায়খানা করছে, ঝিমাচ্ছে, খাবার কম খাচ্ছে। কাশি নাই।', 'My broilers are 25 days old. They pass bloody droppings, look sleepy and eat less. No cough.')}</dd></div>
      <div><dt>${T('অ্যাপ বুঝল', 'The app understands')}</dt><dd>${T('রক্তমিশ্রিত পায়খানা, ঝিমুনি, খাবার কম খাওয়া। কাশি নেই।', 'Bloody droppings, drowsy birds, eating less. No coughing.')}</dd></div>
      <div><dt>${T('অ্যাপ জানাল', 'The app answers')}</dt><dd><strong>${T('কক্সিডিওসিস (রক্ত আমাশয়), সম্ভাবনা বেশি', 'Coccidiosis, likely')}</strong><br>${T('সঙ্গে কারণ, খামারে এখন কী করবেন এবং তথ্যের সূত্র। ওষুধের জন্য ভেটের কাছে যেতে বলে।', 'With the reason, what to do on the farm now and the sources. For medicine it sends you to a vet.')}</dd></div>
    </dl>
    <p class="note">${T('উদাহরণ লেখা দিয়ে PoultryMedix-এ করা পরীক্ষা।', 'A test run in PoultryMedix with sample text.')}</p>
  </div>
</section>
<section class="wrap" id="features"><h2>${T('অ্যাপে যা যা আছে', 'What the app does')}</h2>
  <p class="lead">${T('একটি বিষয় বাছুন, পাশের ফোনে তার আসল পর্দা দেখুন।', 'Choose a topic to see its real screen on the phone.')}</p>
  <div class="tour">
    ${TOUR.map((x, k) => `<input type="radio" name="tour" id="t-${x.id}" value="${x.id}"${k ? '' : ' checked'}>`).join('')}
    <div class="topics">${TOUR.map((x) => `<label for="t-${x.id}">${P(x.tab)}${x.fresh ? `<span class="fresh">${T('নতুন', 'New')}</span>` : ''}</label>`).join('')}</div>
    <div class="panes">${TOUR.map((x) => `<article class="pane p-${x.id}"><div><h3>${P(x.title)}</h3><p class="lead">${P(x.lead)}</p><ul class="ticks">${x.points.map((y) => `<li>${P(y)}</li>`).join('')}</ul></div>${phone(x.shot, P(x.alt))}</article>`).join('')}</div>
  </div>
</section>
<section class="wrap">
  <h2>${T('কার কী কাজে লাগে', 'Who it helps, and how')}</h2>
  <p class="lead">${T('PoultryMedix-এ এখন যা আছে।', 'What PoultryMedix has today.')}</p>
  <div class="who">
    <div><h3>${T('খামারি', 'Farmers')}</h3><ul>
      <li>${T('লক্ষণ বা ছবি দিয়ে রোগ যাচাই', 'Check a disease from signs or a photo')}</li>
      <li>${T('ওষুধের পর মাংস ও ডিম কবে বিক্রি নিরাপদ', 'When meat and eggs are safe to sell after medicine')}</li>
      <li>${T('টিকার সময়সূচি ও মনে করিয়ে দেওয়া', 'Vaccine schedule with reminders')}</li>
      <li>${T('শেডের নকশা ও লাভ-খরচের হিসাব', 'Shed design and break-even costs')}</li></ul></div>
    <div><h3>${T('রেজিস্টার্ড ভেট', 'Registered vets')}</h3><ul>
      <li>${T('খামারির সঙ্গে ভিডিও পরামর্শ', 'Video consultations with farmers')}</li>
      <li>${T('ডিজিটাল প্রেসক্রিপশন', 'Digital prescriptions')}</li>
      <li>${T('ইন্টার্নের প্রেসক্রিপশনে কো-সাইন', 'Co-signing interns’ prescriptions')}</li>
      <li>${T('চিকিৎসা প্রোটোকলসহ হ্যান্ডবুক', 'A handbook with treatment protocols')}</li></ul></div>
    <div><h3>${T('শিক্ষার্থী ও ইন্টার্ন', 'Students and interns')}</h3><ul>
      <li>${T('রোগের হ্যান্ডবুক ও ছবির গ্যালারি', 'Disease handbook and picture gallery')}</li>
      <li>${T('Vet Circle-এ কেস নিয়ে আলোচনা', 'Case discussions in Vet Circle')}</li>
      <li>${T('কুইজ ও সাপ্তাহিক কেস চ্যালেঞ্জ', 'Quizzes and weekly case challenges')}</li>
      <li>${T('হ্যান্ডবুকে সংশোধনের প্রস্তাব', 'Suggesting edits to the handbook')}</li></ul></div>
  </div>
</section>
<section class="wrap flush" id="grown" hidden><h2>${T('এ পর্যন্ত', 'So far')}</h2><dl class="nums"></dl>
  <a class="more" href="${u('/results/')}">${T('গ্রাফ ও সব হিসাব', 'Graphs and all totals')}${arrow}</a></section>
<section class="wrap" id="results" hidden><h2>${T('ব্যবহারকারীরা কী পেলেন', 'What users got')}</h2>
  <p class="lead">${T('গত ১২ মাসের মোট হিসাব, কারও নাম ছাড়া। উত্তরগুলো ব্যবহারকারীদের নিজের দেওয়া।', 'Totals of the last 12 months, without names. People answered these themselves.')}</p><dl class="got"></dl></section>
<section class="wrap"><div class="soonbox"><h2>${T('ফলাফল ও তথ্য', 'Results and data')}</h2><p>${T('কোথায় কোন রোগ, কোন অ্যান্টিবায়োটিক কত, সেবার পরে পাখি কেমন।', 'Which disease where, which antibiotics, and how birds were after care.')}</p><a class="more" href="${u('/results/')}">${T('ফলাফল দেখুন', 'See the results')}${arrow}</a></div></section>
<section class="wrap"><h2>${T('আরও যা আছে', 'Also in the app')}</h2><div class="who">
  ${feat(T('ভেট ও আশপাশের খবর', 'Vets and your area'), [T('ভেটের সঙ্গে সময় নিয়ে ভিডিও পরামর্শ', 'Booked video consultations with a vet'), T('কাছের প্রাণিসম্পদ অফিস ও হাসপাতাল', 'Nearby livestock offices and hospitals'), T('এলাকার রোগের প্রাদুর্ভাব ম্যাপ', 'Outbreak map for your area')])}
  ${feat(T('খামারের প্রতিদিন', 'Everyday farm work'), [T('টিকার সময়সূচি', 'Vaccine schedule'), T('শেডের তাপমাত্রা ও গরমের সতর্কতা', 'Shed temperature and heat alerts'), T('একাধিক শেডের হিসাব', 'Records for several sheds')])}
  ${feat(T('শেখা', 'Learning'), [T('রোগের হ্যান্ডবুক', 'Disease handbook'), T('ফ্রি সেমিনার', 'Free seminars'), T('ভেট ও শিক্ষার্থীদের Vet Circle', 'Vet Circle for vets and students')])}
</div></section>
<section class="wrap"><p class="caution">${T('PoultryMedix প্রাথমিক যাচাইয়ের সহায়ক, ভেটের বিকল্প নয়। চিকিৎসা শুরুর আগে রেজিস্টার্ড ভেটেরিনারিয়ানের পরামর্শ নিন।', 'PoultryMedix helps with a first check. It does not replace a vet. Talk to a registered veterinarian before starting treatment.')}</p></section>` }

  // ---- Planned apps -----------------------------------------------------------------------------
  const plans = {
    livestock: [T('গরু, ছাগল ও ভেড়ার খামারির জন্য একই যত্নে', 'The same care for cattle, goat and sheep farmers'), T('গরু, ছাগল, ভেড়া', 'cattle, goats and sheep')],
    pet: [T('ঘরের কুকুর, বিড়াল, খরগোশ ও পাখির জন্য', 'For the dogs, cats, rabbits and birds at home'), T('কুকুর, বিড়াল, খরগোশ ও পাখি', 'dogs, cats, rabbits and birds')],
    fish: [T('পুকুর ও ঘেরের মাছচাষির জন্য', 'For farmers who raise fish in ponds'), T('চাষের মাছ', 'farmed fish')],
  }
  const planned = APPS.filter((a) => !a.live).map((a) => ({
    path: `/${a.id}/`, title: `${a.name} | ${T('পরিকল্পনায় আছে', 'Planned')}`, desc: plans[a.id][0],
    body: `
<section class="hero"><div class="wrap split">
  <div><h1><span lang="en">${a.name}</span></h1><p class="lead">${plans[a.id][0]}</p>
    <p class="soon">${T('পরিকল্পনায় আছে, কাজ এখনো শুরু হয়নি', 'Planned, work has not started yet')}</p></div>
  <div class="disc solo"><img src="/img/app-${a.id}.webp" width="560" height="560" alt="${a.name}"></div>
</div></section>
<section class="wrap split"><h2>${T('যেভাবে এগোব', 'How we will go about it')}</h2>
  <ol class="steps"><li>${T('PoultryMedix সবার জন্য চালু করা এবং ব্যবহারকারীদের কথা শোনা', 'Open PoultryMedix to everyone and listen to the people who use it')}</li>
  <li>${T(`${plans[a.id][1]}: এদের রোগ, ওষুধ ও উইথড্রয়াল সময়ের তথ্য সূত্রসহ গোছানো`, `Collect sourced facts on diseases, medicines and withdrawal times for ${plans[a.id][1]}`)}</li>
  <li>${T('রেজিস্টার্ড ভেটদের দিয়ে সেই তথ্য যাচাই করানো', 'Have registered vets review those facts')}</li>
  <li>${T('একই লগইন দিয়ে ব্যবহার করা যায় এমন অ্যাপ বানানো', 'Build the app so that the same sign-in works')}</li></ol></section>
<section class="wrap split"><h2>${T('আপনার কী দরকার, জানান', 'Tell us what you need')}</h2>
  <p class="lead">${T('আপনি খামারি, ভেট বা প্রাণীর মালিক হলে কোন সমস্যাটা সবচেয়ে বেশি ভোগায় লিখে পাঠান।', 'If you are a farmer, a vet or an owner, write to us about the problem that troubles you most.')}<br>${mail(a.name)}</p></section>` }))

  // ---- Safety -----------------------------------------------------------------------------------
  const step = (h, p) => `<li><h3>${h}</h3><p>${p}</p></li>`
  const safety = {
    path: '/safety/', title: T('AI কতটা নিরাপদ | PraniMedix', 'How safe is the AI | PraniMedix'),
    desc: T('PoultryMedix-এর AI কীভাবে রোগ যাচাই করে, কোন তথ্যের ওপর ভরসা করে এবং কোথায় থামে।', 'How the AI in PoultryMedix checks for disease, which facts it relies on and where it stops.'),
    body: `
<section class="wrap top"><h1>${T('AI কতটা নিরাপদ', 'How safe is the AI')}</h1>
  <p class="lead">${T('ভুল রোগ বলা মানে ভুল চিকিৎসা। তাই PoultryMedix-এ AI একা রোগ ঠিক করে না, চারটি ধাপ পেরিয়ে উত্তর আসে।', 'A wrong disease means a wrong treatment. So in PoultryMedix the AI does not decide alone: an answer passes four steps.')}</p></section>
<section class="wrap"><h2>${T('একটি উত্তর যেভাবে তৈরি হয়', 'How an answer is made')}</h2><ol class="path">
  ${step(T('আগে দেখে ছবিটা ঠিক কি না', 'First, is the photo right'), T('ছবিতে মুরগি, পায়খানা বা রোগের চিহ্ন না থাকলে, কিংবা ছবি ঝাপসা হলে সেটি বাদ যায়। একই ধাপে আপনার লেখা থেকে লক্ষণগুলো আলাদা করে।', 'A photo that does not show a bird, droppings or a lesion, or that is blurred, is not used. In the same step your words are turned into signs.'))}
  ${step(T('ছবির মডেল মতামত দেয়', 'The photo model gives an opinion'), T('মুরগির রোগের ছবি দিয়ে শেখানো আলাদা একটি মডেল ছবি দেখে। তার মতামত শুধু সহায়ক, একা রোগের নাম দিতে পারে না।', 'A separate model trained on poultry disease photos looks at the picture. Its opinion only supports the answer. It cannot name a disease alone.'))}
  ${step(T('আমাদের বই ও ডাটাবেজের সঙ্গে মেলায়', 'Signs are matched with our book and database'), T('AI শুধু আমাদের তালিকার রোগ থেকে বাছতে পারে এবং কোন তথ্য থেকে বলছে তা দেখাতে হয়।', 'The AI can only choose from diseases in our own reference and must show which entry it used.'))}
  ${step(T('না পেলে প্রকাশিত গবেষণা খোঁজে', 'If nothing fits, it searches published studies'), T('PubMed-এর গবেষণাপত্র থেকে ব্যাখ্যা করে, সঙ্গে লিংক দেয়, যাতে আপনি বা আপনার ভেট নিজে পড়ে দেখতে পারেন।', 'It explains from papers in PubMed and links them, so you or your vet can read them.'))}
</ol></section>
<section class="wrap"><div class="two"><div><h2>${T('যা কখনো করে না', 'What it never does')}</h2><ul class="no">
  <li>${T('রোগ যাচাইয়ের উত্তরে ওষুধের নাম বা ডোজ দেয় না', 'Give a medicine name or dose in a disease check')}</li>
  <li>${T('“৯৮% নিশ্চিত” ধরনের সংখ্যা দেখায় না', 'Show numbers like “98% sure”')}</li>
  <li>${T('লক্ষণ কম হলে রোগ আন্দাজ করে না, প্রশ্ন করে', 'Guess when there are too few signs. It asks questions')}</li>
  <li>${T('কম প্রমাণে “সম্ভাবনা বেশি” বলে না, অন্তত দুটি লক্ষণ মিলতে হয়', 'Say “likely” on thin evidence. At least two signs must match')}</li></ul></div>
<div><h2>${T('যেখানে এখনো সীমাবদ্ধতা আছে', 'Where it is still limited')}</h2><ul class="no">
  <li>${T('ছবির মডেল এখনো উন্নত করা হচ্ছে, সব রোগ চেনে না', 'The photo model is still being improved and does not know every disease')}</li>
  <li>${T('কিছু তথ্যে “খসড়া” লেখা থাকে: রেজিস্টার্ড ভেটের চূড়ান্ত সম্মতি বাকি', 'Some entries are marked “draft” until a registered vet signs them off')}</li>
  <li>${T('একই লক্ষণ একাধিক রোগে হয়, নিশ্চিত হতে ল্যাব পরীক্ষা লাগতে পারে', 'Several diseases share the same signs, so a lab test may be needed')}</li>
  <li>${T('AI ভুল করতে পারে', 'AI can be wrong')}</li></ul></div></div></section>
<section class="wrap split"><h2>${T('কখন অ্যাপ রেখে ভেট ডাকবেন', 'When to put the app down and call a vet')}</h2><div>
  <ul class="ticks"><li>${T('হঠাৎ অনেক মুরগি মারা যাচ্ছে', 'Many birds die suddenly')}</li><li>${T('রোগ দ্রুত ছড়াচ্ছে', 'The disease is spreading fast')}</li><li>${T('শ্বাসকষ্ট, খিঁচুনি বা মাথা ফুলে যাওয়া দেখা যাচ্ছে', 'You see gasping, twitching or swollen heads')}</li><li>${T('খামারের কেউ অসুস্থ বোধ করছেন', 'Someone on the farm feels ill')}</li></ul>
  <p class="caution">${T('রোগের প্রাদুর্ভাব সন্দেহ হলে প্রাণিসম্পদ অধিদপ্তরের হটলাইন <a href="tel:16358">১৬৩৫৮</a> নম্বরে জানান।', 'If you suspect an outbreak, call the Department of Livestock Services hotline on <a href="tel:16358">16358</a>.')}</p></div></section>
<section class="wrap split"><h2>${T('তথ্যের সূত্র', 'Where the facts come from')}</h2><ul class="plain">
  <li>${T('PoultryMedix হ্যান্ডবুক, আমাদের নিজেদের বই', 'The PoultryMedix handbook, our own book')}</li><li><a href="https://www.merckvetmanual.com">Merck Veterinary Manual</a></li><li><a href="https://www.woah.org">${T('বিশ্ব প্রাণিস্বাস্থ্য সংস্থা (WOAH)', 'World Organisation for Animal Health (WOAH)')}</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov">PubMed</a></li><li><a href="https://dls.gov.bd">${T('প্রাণিসম্পদ অধিদপ্তর, বাংলাদেশ', 'Department of Livestock Services, Bangladesh')}</a></li></ul></section>` }

  // ---- Courses, seminars, news (filled live from the academy by academy.js) ------------------------
  const wait = `<li class="note">${T('তালিকা আনা হচ্ছে', 'Loading the list')}</li>`
  const learn = {
    path: '/learn/', title: T('কোর্স ও সেমিনার | PraniMedix', 'Courses and seminars | PraniMedix'),
    desc: T('খামারি, তরুণ উদ্যোক্তা ও ভেটেরিনারি শিক্ষার্থীদের জন্য PraniMedix ও Zun Synthesis Academy-র কোর্স, সেমিনার ও খবর।', 'Courses, seminars and news for farmers, young entrepreneurs and veterinary students, by PraniMedix and Zun Synthesis Academy.'),
    body: `
<section class="wrap top"><h1>${T('কোর্স ও সেমিনার', 'Courses and seminars')}</h1>
  <p class="lead">${T('খামারি, তরুণ উদ্যোক্তা, ভেট ও শিক্ষার্থীদের জন্য। আয়োজন করছে PraniMedix ও Zun Synthesis Academy।', 'For farmers, young entrepreneurs, vets and students. Run by PraniMedix together with Zun Synthesis Academy.')}</p></section>
<section class="wrap flush"><ul class="courses" id="courses" aria-live="polite" aria-busy="true">${wait}</ul>
  <noscript><p><a href="https://www.zunsynthesisacademy.me">${T('একাডেমির সাইটে তালিকাটি দেখুন', 'See the list on the academy site')}</a></p></noscript></section>
<section class="wrap split"><h2>${T('নিবন্ধন যেভাবে হয়', 'How registration works')}</h2>
  <ol class="steps"><li>${T('নিবন্ধনের বোতাম চাপলে সেমিনারের Google Form অথবা Zun Synthesis Academy-র সাইট খুলবে', 'The register button opens the seminar’s Google Form or the Zun Synthesis Academy site')}</li>
  <li>${T('একাডেমির সাইট খুললে সেখানে একাডেমির অ্যাকাউন্ট দিয়ে নিবন্ধন করুন। এটি PoultryMedix অ্যাপের অ্যাকাউন্ট থেকে আলাদা', 'On the academy site, register with an academy account. It is separate from your PoultryMedix app account')}</li>
  <li>${T('পেইড কোর্সের ফি, ক্লাসের লিংক ও সার্টিফিকেটও একাডেমির সাইটেই পাবেন', 'Course fees, class links and certificates are also handled on the academy site')}</li></ol></section>
<section class="wrap split"><h2>${T('খবর', 'News')}</h2><ul class="news" id="news" aria-live="polite" aria-busy="true">${wait}</ul></section>` }

  // ---- Our own seminar, kept as a record after the day ----------------------------------------------
  const S = SEMINAR
  const seminar = {
    path: `/learn/${S.slug}/`, title: `${P(S.title)} | PraniMedix`, desc: P(S.sub), share: `${S.image}.jpg`,
    data: { '@context': 'https://schema.org', '@type': 'EducationEvent', name: `${S.title[1]}: ${S.sub[1]}`, description: S.intro[1], startDate: '2027-01-08T19:00:00+06:00', endDate: '2027-01-08T20:30:00+06:00',
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', isAccessibleForFree: true, image: `${cfg.siteUrl}${S.image}.jpg`,
      location: { '@type': 'VirtualLocation', url: `${cfg.siteUrl}/learn/${S.slug}/` }, organizer: [{ '@type': 'Organization', name: 'PraniMedix', url: cfg.siteUrl }, { '@type': 'Organization', name: 'Zun Synthesis Academy', url: 'https://www.zunsynthesisacademy.me' }] },
    body: `
<section class="wrap top"><p class="kind">${P(S.kind)}</p><h1>${P(S.title)}</h1>
  <p class="lead">${P(S.sub)}</p></section>
<section class="wrap flush"><div class="course"><img src="${S.image}.webp" width="1280" height="720" alt="${T('সেমিনারের পোস্টার', 'Seminar poster')}"><div>
  <dl>${S.facts.map(([k, v]) => `<div><dt>${P(k)}</dt><dd>${P(v)}</dd></div>`).join('')}</dl>
  <div class="acts" data-seminar="${S.slug}" aria-live="polite"></div></div></div>
  <p class="lead">${P(S.intro)}</p></section>
<section class="wrap split"><h2>${P(S.after[0])}</h2><p>${P(S.after[1])}</p></section>
<section class="wrap"><h2>${P(S.topics[0])}</h2><ul class="topics">${S.topics[1].map(([h, t]) => `<li><h3>${P(h)}</h3><p>${P(t)}</p></li>`).join('')}</ul></section>
<section class="wrap split"><h2>${P(S.who[0])}</h2><ul class="ticks">${S.who[1].map((x) => `<li>${P(x)}</li>`).join('')}</ul></section>
<section class="wrap split"><div><h2>${P(S.team[0])}</h2><p class="under">${P(S.team[1])}</p></div><div><ul class="plain">${S.team[2].map((x) => `<li>${P(x)}</li>`).join('')}</ul><p class="under">${P(S.team[3])}</p></div></section>
<section class="wrap split"><h2>${P(S.waiver[0])}</h2><p>${P(S.waiver[1])}</p></section>
<section class="wrap split"><h2>${P(S.film[0])}</h2><div><p>${P(S.film[1])}</p><div class="acts"><a class="btn alt" href="${u('/poultry/#film')}">${P(S.film[2])}</a></div></div></section>` }

  // ---- Updates, activities ----------------------------------------------------------------------
  const updates = {
    path: '/updates/', title: T('অ্যাপের আপডেট | PraniMedix', 'App updates | PraniMedix'),
    desc: T('PoultryMedix-এ কবে কোন ফিচার যোগ হয়েছে এবং সামনে কী আসছে।', 'What was added to PoultryMedix and when, and what comes next.'),
    body: `
<section class="wrap top"><h1>${T('অ্যাপের আপডেট', 'App updates')}</h1>
  <p class="lead">${T('কবে কী যোগ হলো, এক জায়গায়। PoultryMedix এখনো পরীক্ষামূলক, তাই নতুন ফিচার আগে আমাদের টিম ব্যবহার করে দেখে।', 'What was added and when. PoultryMedix is still in testing, so our own team uses new features first.')}</p></section>
<section class="wrap flush"><div class="soonbox"><h2>${T('সামনে যা আসছে', 'What comes next')}</h2><ul class="dots">${NEXT.map((x) => `<li>${P(x)}</li>`).join('')}</ul></div></section>
<section class="wrap flush"><ol class="log" data-posts="update">${UPDATES.map((x) => `<li><div><time datetime="${x.date}">${day(x.date)}</time><span class="st" lang="en">${x.app}</span></div><div${x.image ? ' class="withpic"' : ''}><div><h2>${P(x.title)}</h2><ul>${x.items.map((i) => `<li>${P(i)}</li>`).join('')}</ul></div>${x.image ? shotPic(`/img/${x.image}-${lang}.webp`, P(x.title)) : ''}</div></li>`).join('')}</ol></section>` }
  const activities = {
    path: '/activities/', title: T('খবর ও কার্যক্রম | PraniMedix', 'News and activities | PraniMedix'),
    desc: T('PraniMedix-এর সেমিনার, প্রতিযোগিতা, গবেষণা ও মাঠের কাজ।', 'Seminars, competitions, research and field work at PraniMedix.'),
    body: `
<section class="wrap top"><h1>${T('খবর ও কার্যক্রম', 'News and activities')}</h1>
  <p class="lead">${T('সেমিনার, প্রতিযোগিতা ও গবেষণা: অ্যাপের বাইরে আমরা যা করছি।', 'Seminars, competitions and research: what we do beyond the app.')}</p></section>
<a id="film-link" data-id="${cfg.film.id}" href="${filmUrl}" hidden></a>
<section class="wrap flush"><ol class="log" data-posts="activity">${ACTIVITIES.map((x) => `<li><div><time datetime="${x.date}">${day(x.date)}</time><span class="st">${P(x.kind)}</span></div><div${x.image ? ' class="withpic"' : ''}><div><h2>${P(x.title)}</h2><p>${P(x.text)}</p>${x.link ? go(x.link) : ''}</div>${x.image === 'film-documentary' ? `<a class="play small" href="${filmUrl}" data-film="${cfg.film.id}" aria-label="${T('প্রামাণ্যচিত্রটি চালান', 'Play the documentary')}"><img src="/img/film-documentary.webp" width="1280" height="720" alt="" loading="lazy"><span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></a>` : x.image ? `<img src="/img/${x.image}.webp" width="800" height="1000" alt="${T('AI Battle-এর আয়োজকদের দেওয়া কার্ড: PoultryMedix, টিম T07, সেরা ২৫', 'Card from the AI Battle organisers: PoultryMedix, team T07, top 25')}" loading="lazy">` : ''}</div></li>`).join('')}</ol></section>
<section class="wrap split"><h2>${T('আমাদের সঙ্গে কিছু করতে চান?', 'Want to do something together?')}</h2><div><p class="lead">${T('খামারি প্রশিক্ষণ, সেমিনার বা গবেষণার প্রস্তাব থাকলে জানান।', 'Tell us if you have farmer training, a seminar or research in mind.')}</p>${go(['/join/', ['যেভাবে যুক্ত হবেন', 'How to join']])}</div></section>` }

  // ---- Join, questions --------------------------------------------------------------------------
  const ask = (h, p, items, subject) => `<div><h2>${h}</h2><p>${p}</p><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul><a class="btn" href="mailto:${cfg.email}?subject=${encodeURIComponent(subject)}">${T('ইমেইল করুন', 'Write to us')}</a></div>`
  const join = {
    path: '/join/', title: T('যুক্ত হোন | PraniMedix', 'Join us | PraniMedix'),
    desc: T('ভেট, খামারি, শিক্ষার্থী বা প্রতিষ্ঠান হিসেবে PraniMedix-এর সঙ্গে কাজ করুন।', 'Work with PraniMedix as a vet, a farmer, a student or an organisation.'),
    body: `
<section class="wrap top"><h1>${T('যুক্ত হোন', 'Join us')}</h1>
  <p class="lead">${T(`যেকোনোটির জন্য ${mail('PraniMedix')} ঠিকানায় লিখুন। নিচের তথ্যগুলো দিলে আমরা দ্রুত উত্তর দিতে পারব।`, `Write to ${mail('PraniMedix')} for any of these. With the details below we can answer faster.`)}</p></section>
<section class="wrap flush"><div class="join">
  ${ask(T('রেজিস্টার্ড ভেট', 'Registered vets'), T('খামারিদের পরামর্শ দিন, অথবা আমাদের রোগ ও ওষুধের তথ্য যাচাই করুন।', 'Advise farmers, or review our disease and medicine facts.'), [T('নাম ও BVC রেজিস্ট্রেশন নম্বর', 'Name and BVC registration number'), T('কোন প্রাণী নিয়ে কাজ করেন', 'Which animals you work with'), T('কর্মস্থলের জেলা', 'District where you work')], T('ভেট হিসেবে যুক্ত হতে চাই', 'Joining as a vet'))}
  ${ask(T('খামারি', 'Farmers'), T('সবার আগে PoultryMedix ব্যবহার করে দেখুন আর কোথায় সমস্যা হয় জানান।', 'Try PoultryMedix before others and tell us where it gets hard.'), [T('খামারের জেলা ও উপজেলা', 'District and upazila of the farm'), T('মুরগির ধরন ও সংখ্যা', 'Type and number of birds'), T('ফোনটি Android কি না', 'Whether your phone is Android')], T('PoultryMedix পরীক্ষা করতে চাই', 'Testing PoultryMedix'))}
  ${ask(T('ভেটেরিনারি শিক্ষার্থী', 'Veterinary students'), T('মাঠের তথ্য সংগ্রহ, হ্যান্ডবুক ও সেমিনারে সহায়তা করুন।', 'Help with field data, the handbook and seminars.'), [T('বিশ্ববিদ্যালয় ও বর্ষ', 'University and year'), T('কোন কাজে আগ্রহ', 'What you would like to work on'), T('সপ্তাহে কত সময় দিতে পারবেন', 'Hours you can give each week')], T('শিক্ষার্থী হিসেবে যুক্ত হতে চাই', 'Joining as a student'))}
  ${ask(T('প্রতিষ্ঠান ও গবেষক', 'Organisations and researchers'), T('প্রশিক্ষণ, গবেষণা বা প্রাণিস্বাস্থ্যের প্রকল্পে একসঙ্গে কাজ করুন।', 'Work together on training, research or an animal health project.'), [T('প্রতিষ্ঠানের নাম ও ওয়েবসাইট', 'Name and website of the organisation'), T('কী করতে চান, দু-তিন লাইনে', 'What you want to do, in two or three lines'), T('সম্ভাব্য সময়', 'Possible dates')], T('সহযোগিতার প্রস্তাব', 'Working together'))}
</div></section>` }
  const QA = [
    [T('PraniMedix আর PoultryMedix কি একই?', 'Are PraniMedix and PoultryMedix the same?'), T('PraniMedix মূল প্রতিষ্ঠানের নাম। PoultryMedix তার প্রথম অ্যাপ, মুরগির জন্য। গবাদিপশু, পোষা প্রাণী ও মাছের অ্যাপ পরিকল্পনায় আছে।', 'PraniMedix is the parent name. PoultryMedix is its first app, for poultry. Apps for livestock, pets and fish are planned.')],
    [T('PoultryMedix কবে ব্যবহার করতে পারব?', 'When can I use PoultryMedix?'), T('এখন পরীক্ষা চলছে। সবার জন্য খুললে এই সাইটের PoultryMedix পেজে বোতাম আসবে।', 'It is in testing now. When it opens to everyone, a button will appear on the PoultryMedix page of this site.')],
    [T('অ্যাপ কি ভেটের কাজ করে দেবে?', 'Does the app replace a vet?'), T('না। অ্যাপ লক্ষণ দেখে সম্ভাব্য রোগের ধারণা দেয়। চিকিৎসা ও ওষুধ ঠিক করবেন রেজিস্টার্ড ভেট।', 'No. It gives an idea of possible diseases from the signs. A registered vet decides on treatment and medicine.')],
    [T('AI ভুল করলে কী হবে?', 'What if the AI is wrong?'), T('AI ভুল করতে পারে। তাই ফল নিশ্চিত হিসেবে দেখানো হয় না, সূত্র দেখানো হয় এবং ভেটের পরামর্শ নিতে বলা হয়। মুরগির অবস্থা খারাপ হলে অ্যাপের জন্য অপেক্ষা করবেন না।', 'AI can be wrong. That is why results are never shown as certain, sources are listed and you are told to see a vet. If the birds get worse, do not wait for the app.')],
    [T('ইন্টারনেট ছাড়া চলে?', 'Does it work without internet?'), T('কিছু অংশ চলে। লেখা লক্ষণ মিলিয়ে দেখা এবং Android-এ রোগের রেফারেন্স পড়া যায়। AI, ভিডিও পরামর্শ ও ম্যাপের জন্য ইন্টারনেট লাগে।', 'Some parts do. You can compare written signs, and read the disease reference on Android. The AI, video consultations and maps need internet.')],
    [T('ভেটের পরামর্শে টাকা লাগে?', 'Does a vet consultation cost money?'), T('ভেট নিজের ফি ঠিক করেন, বুকিংয়ের আগে অ্যাপে তা দেখায়। পিন বা OTP কাউকে দেবেন না, আমরাও চাইব না।', 'Each vet sets a fee, shown in the app before you book. Never give anyone your PIN or OTP. We will not ask for them.')],
    [T('কোর্স বা সেমিনারে কোথায় নিবন্ধন করব?', 'Where do I register for a course or seminar?'), T(`Zun Synthesis Academy-র সাইটে। <a href="${u('/learn/')}">কোর্স ও সেমিনার</a> পেজের বোতাম চাপলে সেখানে নিয়ে যাবে।`, `On the Zun Synthesis Academy site. The button on the <a href="${u('/learn/')}">courses and seminars</a> page takes you there.`)],
    [T('আমার খামারের তথ্য কে দেখতে পায়?', 'Who can see my farm’s information?'), T(`আপনি, আর পরামর্শ নিলে সেই ভেট। প্রাদুর্ভাবের ম্যাপে কোনো একটি খামার আলাদা করে দেখানো হয় না। আশপাশের খামারের ম্যাপে শুধু অনুমতি দেওয়া খামারের ধরন ও আনুমানিক জায়গা দেখায়, নাম বা নম্বর নয়। বিস্তারিত <a href="${u('/privacy/')}">প্রাইভেসি নীতিতে</a>।`, `You, and the vet you consult. The outbreak map never shows a single farm. The nearby farms map shows only the type and approximate place of farms whose owners allowed it, never a name or number. Details are in the <a href="${u('/privacy/')}">privacy policy</a>.`)],
    [T('অ্যাকাউন্ট মুছতে পারব?', 'Can I delete my account?'), T(`পারবেন। নিয়মটি <a href="${u('/delete-account/')}">অ্যাকাউন্ট মোছার পেজে</a> আছে।`, `Yes. The <a href="${u('/delete-account/')}">delete account page</a> explains how.`)],
  ]
  const faq = {
    path: '/faq/', title: T('সাধারণ প্রশ্ন | PraniMedix', 'Common questions | PraniMedix'),
    desc: T('PraniMedix ও PoultryMedix নিয়ে সবচেয়ে বেশি জিজ্ঞেস করা প্রশ্নের উত্তর।', 'Answers to common questions about PraniMedix and PoultryMedix.'),
    data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: QA.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
    body: `
<section class="wrap top"><h1>${T('সাধারণ প্রশ্ন', 'Common questions')}</h1></section>
<section class="wrap flush"><div class="qa">${QA.map(([q, a]) => `<details><summary><h2>${q}</h2><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><p>${a}</p></details>`).join('')}</div>
  <p class="lead after">${T(`উত্তর না পেলে লিখুন: ${mail(T('প্রশ্ন', 'Question'))}`, `Not here? Write to ${mail('Question')}`)}</p></section>` }

  // ---- Feedback ---------------------------------------------------------------------------------
  const reviews = {
    path: '/reviews/', title: T('মতামত ও রেটিং | PraniMedix', 'Feedback and ratings | PraniMedix'),
    desc: T('PraniMedix কেমন লাগল জানান। রেটিং দিন, মন্তব্য বা পরামর্শ লিখুন, অন্যরা কী বলছেন পড়ুন।', 'Tell us what you think of PraniMedix. Leave a rating, a comment or a suggestion, and read what others say.'),
    body: `
<div id="reviews">
<section class="wrap split feedback">
  <div><h1 data-own="${T('আপনার মতামত বদলান', 'Edit your feedback')}">${T('কেমন লাগল, জানান', 'Tell us what you think')}</h1><p class="total" aria-live="polite"></p>
    <p class="lead">${T('ভালো লাগা, সমস্যা, পরামর্শ, যা খুশি লিখুন। শুধু রেটিং বা শুধু মন্তব্য দিলেও চলবে। অ্যাকাউন্ট লাগে না। এই ব্রাউজার থেকে একটি মতামত দেওয়া যায়, পরে এখানেই বদলাতে বা মুছতে পারবেন।', 'What you liked, what went wrong, what you would like to see. A rating alone or a comment alone is fine. No account needed. Each browser can leave one, and you can change or delete it here later.')}</p>
    <p class="note">${T('আপনার নাম ও মন্তব্য সবাই দেখতে পাবেন, তাই ফোন নম্বর বা ঠিকানা লিখবেন না। ছবিও সঙ্গে সঙ্গে দেখা যায়। ছবিতে অন্য কেউ থাকলে আগে তাঁর অনুমতি নিন। গালি, বিজ্ঞাপন, অপ্রাসঙ্গিক লেখা ও ছবি সরিয়ে দেওয়া হয়। সমালোচনা করতে পারেন, সেটা সরানো হয় না।', 'Your name and comment are public, so leave out phone numbers and addresses. Pictures are public at once too. If someone else is in the picture, ask them first. Abuse, adverts and unrelated text or pictures are removed. Criticism is welcome and stays.')}</p></div>
  <form id="review-form" class="sheet" novalidate>
    <p class="mine" hidden></p>
    <fieldset><legend>${T('রেটিং', 'Rating')}</legend><div class="stars">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="rating" value="${n}"><span class="sr">${T(['১ তারা', '২ তারা', '৩ তারা', '৪ তারা', '৫ তারা'][n - 1], `${n} ${n === 1 ? 'star' : 'stars'}`)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg></label>`).join('')}</div><button type="button" class="clear" hidden>${T('রেটিং বাদ দিন', 'Remove rating')}</button></fieldset>
    <div><label for="r-comment">${T('মন্তব্য বা পরামর্শ', 'Comment or suggestion')}</label><textarea id="r-comment" name="comment" rows="4" maxlength="1000"></textarea><p class="left" aria-live="polite"></p></div>
    <div class="pair"><div><label for="r-district">${T('জেলা', 'District')}</label><input id="r-district" name="district" maxlength="60" autocomplete="off" placeholder="${T('লিখুন বা বেছে নিন', 'Type or choose')}"></div>
      <div class="area"><label for="r-upazila">${T('উপজেলা', 'Upazila')}</label><input id="r-upazila" name="upazila" maxlength="60" autocomplete="off" placeholder="${T('আগে জেলা দিন', 'District first')}"></div></div>
    <div><label for="r-photo">${T('ছবি (না দিলেও চলবে)', 'Picture (optional)')}</label><input id="r-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp">
      <img class="shot-in" alt="${T('আপনার বেছে নেওয়া ছবি', 'The picture you chose')}" hidden><button type="button" class="clear unpic" hidden>${T('ছবি বাদ দিন', 'Remove picture')}</button></div>
    <div class="pair"><div><label for="r-name">${T('নাম (না দিলেও চলবে)', 'Name (optional)')}</label><input id="r-name" name="name" maxlength="60" autocomplete="name"></div>
      <div><label for="r-who">${T('আপনি কে (না দিলেও চলবে)', 'You are (optional)')}</label><select id="r-who" name="who"><option value="">${T('বেছে নিন', 'Choose')}</option><option value="farmer">${T('খামারি বা প্রাণীর মালিক', 'Farmer or animal owner')}</option><option value="vet">${T('ভেটেরিনারিয়ান', 'Veterinarian')}</option><option value="student">${T('শিক্ষার্থী', 'Student')}</option><option value="other">${T('অন্য কেউ', 'Someone else')}</option></select></div></div>
    <div class="sr" aria-hidden="true"><label for="r-website">Website</label><input id="r-website" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="acts"><button type="submit" class="btn">${T('পাঠান', 'Send')}</button><button type="button" class="btn alt remove" hidden>${T('মুছে ফেলুন', 'Delete')}</button></div>
    <p class="say" role="status" hidden></p>
    <noscript><p>${T(`লিখতে JavaScript চালু থাকতে হবে। ইমেইলও করতে পারেন: ${mail('মতামত')}`, `Writing here needs JavaScript. You can also email ${mail('Feedback')}`)}</p></noscript>
  </form>
</section>
<section id="all">
  <div class="wrap voices-head"><h2>${T('সবাই যা লিখেছেন', 'What others wrote')}</h2>
    <div class="acts"><button type="button" class="btn alt pause" hidden>${T('থামান', 'Pause')}</button><button type="button" class="btn alt every" hidden>${T('সব দেখুন', 'See all')}</button></div></div>
  <div class="strip"><ul class="voices" aria-busy="true"><li class="note">${T('আনা হচ্ছে…', 'Loading…')}</li></ul></div>
  <div class="wrap"><button type="button" class="btn alt further" hidden>${T('আরও দেখুন', 'Show more')}</button></div></section>
</div>` }

  // ---- Results and data -------------------------------------------------------------------------
  const shut = `<button type="button" class="shut" aria-label="${T('বন্ধ করুন', 'Close')}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`
  const win = (id, title, inside, after = '') => `<dialog class="win" id="w-${id}" aria-labelledby="w-${id}-t"><div><header><h2 id="w-${id}-t">${title}</h2>${shut}</header>${inside}${after}</div></dialog>`
  const card = (id, title, note) => `<li><button type="button" class="fig" data-card="${id}" aria-haspopup="dialog"><span class="h">${title}</span><strong>…</strong><small>${note}</small></button></li>`
  const collecting = `<div class="in"><p>${T('তথ্য জমছে। যথেষ্ট মানুষের উত্তর এলে এখানে হিসাব দেখা যাবে।', 'We are still collecting. The totals appear here when enough people have answered.')}</p></div>`
  const source = `<form class="picks one"><label>${T('তথ্যের উৎস', 'Source')}<select name="source"><option value="all">${T('সব উৎস', 'All sources')}</option><option value="vet">${T('ভেটের প্রেসক্রিপশন', 'Vet prescriptions')}</option><option value="contribute">${T('যাচাই করা অবদান', 'Verified contributions')}</option><option value="app">${T('অ্যাপ ব্যবহারকারী', 'App users')}</option></select></label></form>`
  const pickOne = (list) => list.map(([v, b, e]) => `<option value="${v}">${T(b, e)}</option>`).join('')
  const results = {
    path: '/results/', title: T('ফলাফল ও তথ্য | PraniMedix', 'Results and data | PraniMedix'),
    desc: T('আমাদের অ্যাপ থেকে পাওয়া মোট হিসাব: কত ব্যবহারকারী, কত পরামর্শ ও প্রেসক্রিপশন, কোথায় কোন রোগ, কোন অ্যান্টিবায়োটিক কত। মাস ধরে গ্রাফ ও সংখ্যা।', 'Totals from our apps: users, consultations, prescriptions, which disease where, which antibiotics. Graphs and numbers by month.'),
    body: `
<section class="wrap top"><h1>${T('ফলাফল ও তথ্য', 'Results and data')}</h1>
  <p class="lead">${T('আমাদের অ্যাপের মোট হিসাব, কারও নাম ছাড়া। নতুন তথ্য এলে নিজে থেকে বদলায়। একটি ঘরে চাপলে গ্রাফ ও সংখ্যা খুলবে।', 'Totals from our apps, without names. They update by themselves. Choose a card for the graphs and numbers.')}</p></section>
<section class="wrap flush" id="figures"><h2><span lang="en">PoultryMedix</span>${T('-এর ফলাফল', ' results')}</h2>
  <form class="picks one" id="when"><label>${T('কোন মাস', 'Which month')}<select name="month"><option value="">${T('সব মাস', 'All months')}</option></select></label></form>
  <ul class="figs">
    ${card('users', T('অ্যাপ ব্যবহারকারী', 'App users'), T('কোন মোডে কত জন', 'By mode'))}
    ${card('care_calls', T('টেলিমেডিসিন সেবা', 'Telemedicine'), T('ভেটের পরামর্শ', 'Consultations with a vet'))}
    ${card('rx', T('প্রেসক্রিপশন', 'Prescriptions'), T('লেখা ও যাচাই', 'Written and checked'))}
    ${card('disease', T('রোগ ও প্রাদুর্ভাব', 'Diseases and outbreaks'), T('কোথায় কোন রোগ', 'Which disease, where'))}
    ${card('medicine', T('অ্যান্টিবায়োটিকের ব্যবহার', 'Use of antibiotics'), T('কোনটি কতবার', 'Which, how often'))}
    ${card('care', T('সেবার পরে পাখি কেমন', 'Birds after care'), T('খামারিদের উত্তর', 'What farmers said'))}
  </ul>
  <p class="note">${T('অন্য অ্যাপ চালু হলে সেগুলোর ফলাফলও এখানে আসবে।', 'The results of our other apps will join here when they open.')}</p>
  <noscript><p>${T('হিসাব দেখতে JavaScript চালু থাকতে হবে।', 'The totals need JavaScript.')}</p></noscript></section>
<section class="wrap split"><h2>${T('কোর্স ও সেমিনার', 'Courses and seminars')}</h2><div><p>${T('PraniMedix এসেছে Zun Synthesis Academy (ZSA) থেকে। দুটিরই প্রতিষ্ঠাতা ও প্রধান নির্বাহী Md. Nafizur Rahman। নতুন কোর্স ও সেমিনারে নিবন্ধন হয় ZSA-এর সাইটে।', 'PraniMedix comes from Zun Synthesis Academy (ZSA). Md. Nafizur Rahman is the founder and CEO of both. Registration for new courses and seminars is on the ZSA site.')}</p>
  <div class="acts"><a class="btn alt" href="${u('/learn/')}">${T('নতুন কোর্স ও সেমিনার', 'New courses and seminars')}</a><a class="btn alt" href="https://www.zunsynthesisacademy.me">${T('ZSA-এর ওয়েবসাইট', 'ZSA website')}</a></div></div></section>
<section class="band" id="request"><div class="wrap split"><h2>${T('গবেষণার জন্য তথ্য দরকার?', 'Need data for research?')}</h2><div>
  <ol class="steps"><li>${T('আবেদন করুন: কে, কী কাজে, কত দিনের তথ্য', 'Apply: who you are, what for, which period')}</li>
  <li>${T('আমরা দেখি, দরকারে আপনার সঙ্গে কথা বলি', 'We read it and talk to you if needed')}</li>
  <li>${T('অনুমতি হলে নাম-ঠিকানা ছাড়া ফাইল ইমেইলে পাঠাই', 'Once approved, we email a file without names or addresses')}</li></ol>
  <div class="acts" id="ask"><button type="button" class="btn" data-open="request">${T('আবেদন করুন', 'Apply')}</button></div></div></div></section>
${win('users', T('অ্যাপ ব্যবহারকারী', 'App users'), collecting, `<p class="note">${T('যাঁরা অ্যাকাউন্ট খুলে নিজের পরিচয় বেছে নিয়েছেন। কারও নাম এখানে আসে না।', 'People who opened an account and chose who they are. No names appear here.')}</p>`)}
${win('care_calls', T('টেলিমেডিসিন সেবা', 'Telemedicine'), collecting, `<p class="note">${T('শুধু যে পরামর্শ সত্যিই হয়েছে। পরীক্ষার বুকিং ধরা হয়নি।', 'Only consultations that really took place. Test bookings are not counted.')}</p>`)}
${win('rx', T('প্রেসক্রিপশন', 'Prescriptions'), collecting, `<p class="note">${T('“যাচাই” মানে ব্যবহারকারী অ্যাপে প্রেসক্রিপশনের ছবি বা ওষুধের নাম দিয়ে দেখে নিয়েছেন।', '“Checked” means a user looked up a prescription photo or a medicine name in the app.')}</p>`)}
${win('care', T('সেবার পরে পাখি কেমন', 'Birds after care'), collecting, `<p class="note">${T('গত ১২ মাসে ব্যবহারকারীরা নিজেরা যা জানিয়েছেন। এটি বৈজ্ঞানিক প্রমাণ নয়।', 'What users said themselves in the last 12 months. It is not scientific proof.')}</p>`)}
${win('disease', T('রোগ ও প্রাদুর্ভাব', 'Diseases and outbreaks'), source + collecting, `<p class="note">${T('অ্যাপের যাচাই, ভেটের প্রেসক্রিপশন ও যাচাই করা অবদান থেকে। সন্দেহ করা রোগও আছে, সব ল্যাবে নিশ্চিত নয়। ৩ জনের কম হলে দেখানো হয় না।', 'From checks in the app, vet prescriptions and verified contributions. It includes suspected diseases; not all were confirmed in a laboratory. Groups below 3 people are left out.')}</p>`)}
${win('medicine', T('অ্যান্টিবায়োটিকের ব্যবহার', 'Use of antibiotics'), source + collecting, `<p class="note">${T('শুধু যাঁরা গবেষণায় রাজি, তাঁদের হিসাব। পুরো দেশের চিত্র নয়, আর এটি কোনো ওষুধের পরামর্শও নয়।', 'Only from people who agreed to research. It is not a picture of the whole country, and it is not advice to use any medicine.')}</p>`)}
${win('request', T('তথ্যের জন্য আবেদন', 'Apply for data'), `<form id="data-form" class="sheet plain-sheet" novalidate>
  <div class="pair"><div><label for="d-name">${T('নাম', 'Name')}</label><input id="d-name" name="name" maxlength="120" autocomplete="name"></div>
    <div><label for="d-role">${T('আপনি কে', 'You are')}</label><select id="d-role" name="role"><option value="">${T('বেছে নিন', 'Choose')}</option>${pickOne([['researcher', 'গবেষক বা শিক্ষক', 'Researcher or teacher'], ['student', 'শিক্ষার্থী', 'Student'], ['vet', 'ভেটেরিনারিয়ান', 'Veterinarian'], ['government', 'সরকারি দপ্তর', 'Government office'], ['company', 'কোম্পানি বা এনজিও', 'Company or NGO'], ['other', 'অন্য কেউ', 'Someone else']])}</select></div></div>
  <div class="pair"><div><label for="d-email">${T('ইমেইল', 'Email')}</label><input id="d-email" name="email" type="email" maxlength="160" autocomplete="email"></div>
    <div><label for="d-phone">${T('ফোন (না দিলেও চলবে)', 'Phone (optional)')}</label><input id="d-phone" name="phone" type="tel" maxlength="40" autocomplete="tel"></div></div>
  <div><label for="d-organization">${T('প্রতিষ্ঠান', 'Organisation')}</label><input id="d-organization" name="organization" maxlength="160" autocomplete="organization"></div>
  <div class="pair"><div><label for="d-purpose">${T('কী কাজে', 'What for')}</label><select id="d-purpose" name="purpose">${pickOne([['research', 'গবেষণা', 'Research'], ['surveillance', 'রোগ নজরদারি', 'Disease surveillance'], ['reporting', 'প্রতিবেদন', 'Reporting']])}</select></div>
    <div><label for="d-days">${T('কত দিনের তথ্য', 'Period')}</label><select id="d-days" name="days">${pickOne([['90', 'গত ৩ মাস', 'Last 3 months'], ['30', 'গত ১ মাস', 'Last month'], ['180', 'গত ৬ মাস', 'Last 6 months'], ['365', 'গত ১ বছর', 'Last year']])}</select></div></div>
  <div><label for="d-details">${T('গবেষণার বিষয়, আর কোন তথ্য দরকার', 'Your topic, and which data you need')}</label><textarea id="d-details" name="details" rows="3" maxlength="2000"></textarea></div>
  <div><label for="d-ethics">${T('এথিক্স কমিটির নাম ও অনুমোদন নম্বর', 'Ethics committee and approval number')}</label><input id="d-ethics" name="ethics" maxlength="160" autocomplete="off" aria-describedby="d-ethics-tip"><p class="left" id="d-ethics-tip">${T('অনুমোদন না লাগলে কেন লাগবে না, লিখুন।', 'If none is needed, say why.')}</p></div>
  <div class="sr" aria-hidden="true"><label for="d-website">Website</label><input id="d-website" name="website" tabindex="-1" autocomplete="off"></div>
  <label class="tick"><input type="checkbox" name="agreed"><span>${T('তথ্যের উৎস হিসেবে PraniMedix-এর নাম দেব, কাউকে চেনার চেষ্টা করব না, আর অন্য কাউকে দেব না।', 'I will name PraniMedix as the source, will not try to identify anyone, and will not pass the data on.')}</span></label>
  <div class="acts"><button type="submit" class="btn">${T('পাঠান', 'Send')}</button></div>
  <p class="say" role="status" hidden></p>
</form>`)}` }

  // ---- About ------------------------------------------------------------------------------------
  const F = cfg.founder
  const mate = (img, n, role) => `<li>${img ? `<img src="/img/team-${img}.webp" width="720" height="700" alt="${n}" loading="lazy">` : `<span class="ini" aria-hidden="true">${n.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>`}<div><h3 lang="en">${n}</h3><p>${role}</p></div></li>`
  const role = T('ভেটেরিনারি শিক্ষার্থী। অ্যান্টিবায়োটিক রেজিস্ট্যান্স গবেষণা, মাঠের তথ্য সংগ্রহ ও যাচাই, অ্যাপ তৈরিতে সহায়তা।', 'Veterinary student. Antimicrobial resistance research, field data collection and checking, app development support.')
  const about = {
    path: '/about/', title: T('আমাদের সম্পর্কে | PraniMedix', 'About us | PraniMedix'),
    desc: T('PraniMedix-এর পেছনের মানুষ, আমাদের কাজ ও যোগাযোগের ঠিকানা।', 'The people behind PraniMedix, what we do and how to reach us.'),
    body: `
<section class="wrap top"><h1>${T('আমাদের সম্পর্কে', 'About us')}</h1>
  <p class="lead">${T('গ্রামের খামারে ভেট পৌঁছাতে সময় লাগে, আর সেই ফাঁকে অনেকে আন্দাজে অ্যান্টিবায়োটিক দেন। আমরা চাই ওই সময়টুকুতে খামারির হাতে ঠিক তথ্য থাকুক, আর ওষুধ আসুক ভেটের কাছ থেকে।', 'It takes time for a vet to reach a village farm, and in that gap many people give antibiotics by guesswork. We want farmers to have the right facts in that time, and the medicine to come from a vet.')}</p></section>
<section class="wrap split person">
  <img src="/img/team-nafizur.webp" width="947" height="922" alt="Md. Nafizur Rahman">
  <div><h2 lang="en">Md. Nafizur Rahman</h2>
    <p class="lead">${T('প্রতিষ্ঠাতা ও প্রধান নির্বাহী (Founder &amp; CEO)', 'Founder &amp; CEO')}</p>
    <p>${T('রাজশাহী বিশ্ববিদ্যালয়ের ভেটেরিনারি অ্যান্ড অ্যানিম্যাল সায়েন্সেস বিভাগের DVM শিক্ষার্থী (লেভেল ৪, সেমিস্টার ২)। বাড়ি মাগুরা। PoultryMedix-এর ভাবনা, গবেষণা ও অ্যাপ তৈরির কাজ তাঁর হাতে।', 'DVM student (Level 4, Semester 2) at the Department of Veterinary and Animal Sciences, University of Rajshahi. From Magura. Leads the idea, the research and the app development of PoultryMedix.')}</p>
    <p>${T('গবেষণার আগ্রহ: ওয়ান হেলথ, অ্যান্টিবায়োটিক রেজিস্ট্যান্স, সংক্রামক রোগ, ন্যানোমেডিসিন ও বন্যপ্রাণী সংরক্ষণ। বন্যপ্রাণী উদ্ধারে স্বেচ্ছাসেবক হিসেবেও কাজ করেন।', 'Research interests: One Health, antimicrobial resistance, infectious diseases, nanomedicine and wildlife conservation. Also volunteers in wildlife rescue.')}</p>
    <p class="links"><a href="${F.portfolio}">${T('পোর্টফোলিও', 'Portfolio')}</a><a href="${F.linkedin}">LinkedIn</a><a href="${F.orcid}">ORCID</a><a href="${F.facebook}">Facebook</a></p></div>
</section>
<section class="wrap"><h2>${T('টিমের বাকি সদস্য', 'The rest of the team')}</h2><ul class="mates">
  ${mate('fathynul', 'Md Fathynul Islam', role)}
  ${mate('tika', 'Tika B.K.', role)}
  ${mate('', 'Afia Anjum Eisha', T('রাজশাহী বিশ্ববিদ্যালয়ের তৃতীয় বর্ষের DVM শিক্ষার্থী। ছোট প্রাণীর ক্লিনিক, জরুরি ট্রায়াজ ও প্রাথমিক রোগ নির্ণয়ে সহায়তার অভিজ্ঞতা আছে।', 'Third-year DVM student at the University of Rajshahi, with experience assisting in small animal clinics, emergency triage and basic diagnostics.'))}
</ul><p class="note">${T('রাজশাহী বিশ্ববিদ্যালয়ের ভেটেরিনারি অ্যান্ড অ্যানিম্যাল সায়েন্সেস বিভাগ ও সম্মানিত শিক্ষকদের দিকনির্দেশনার জন্য আমরা কৃতজ্ঞ।', 'We are grateful to our teachers and the Department of Veterinary and Animal Sciences, University of Rajshahi, for their guidance.')}</p></section>
<section class="wrap split"><h2>${T('যেখান থেকে শুরু', 'Where it began')}</h2><div><p>${T('PraniMedix এসেছে <a href="https://www.zunsynthesisacademy.me">Zun Synthesis Academy (ZSA)</a> থেকে। দুটিরই প্রতিষ্ঠাতা ও প্রধান নির্বাহী Md. Nafizur Rahman। ZSA কোর্স ও সেমিনারের আয়োজন, নিবন্ধন ও সার্টিফিকেট দেখে, PraniMedix দেখে প্রাণীর স্বাস্থ্যের অ্যাপ।', 'PraniMedix comes from <a href="https://www.zunsynthesisacademy.me">Zun Synthesis Academy (ZSA)</a>. Md. Nafizur Rahman is the founder and CEO of both. ZSA runs courses, seminars, registration and certificates; PraniMedix makes the animal health apps.')}</p></div></section>
<section class="wrap split" id="contact"><h2>${T('যোগাযোগ', 'Contact')}</h2><div>
  <p class="big">${mail('PraniMedix')}</p>
  <p class="links"><a href="${cfg.facebook}">${T('Facebook পেজ', 'Facebook page')}</a></p>
  <p class="lead">${T('অ্যাপ নিয়ে প্রশ্ন, ভেট হিসেবে যুক্ত হওয়া, গবেষণায় সহযোগিতা বা তথ্যে ভুল ধরিয়ে দেওয়া, সবকিছুর জন্য এই ঠিকানায় লিখুন।', 'Write here with questions about the app, to join as a vet, to work with us on research or to point out a mistake in our facts.')}</p></div></section>` }

  // ---- Legal ------------------------------------------------------------------------------------
  const LEGAL = [['/terms/', T('ব্যবহারের শর্ত', 'Terms of use')], ['/privacy/', T('প্রাইভেসি নীতি', 'Privacy policy')], ['/delete-account/', T('অ্যাকাউন্ট মোছা', 'Delete account')]]
  const legal = (path, title, intro, parts) => ({ path, title: `${title} | PraniMedix`, desc: intro.replace(/<[^>]+>/g, ''),
    body: `<article class="wrap legal"><nav class="tabs" aria-label="${T('নীতি', 'Policies')}">${LEGAL.map(([p, l]) => `<a href="${u(p)}"${p === path ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav><h1>${title}</h1><p class="note">${T('সর্বশেষ হালনাগাদ', 'Last updated')}: ${cfg.updated[lang]}</p><p class="lead">${intro}</p>
${parts.map(([h, b]) => `<h2>${h}</h2>${Array.isArray(b) ? `<ul>${b.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${b}</p>`}`).join('\n')}</article>` })

  const privacy = legal('/privacy/', T('প্রাইভেসি নীতি', 'Privacy policy'),
    T('এই নীতি PraniMedix ওয়েবসাইট এবং PoultryMedix ওয়েব ও Android অ্যাপের জন্য। কোন তথ্য নিই, কেন নিই এবং কার কাছে যায়, তা এখানে লেখা আছে।', 'This policy covers the PraniMedix website and the PoultryMedix web and Android apps. It says what we collect, why, and who receives it.'), [
    [T('অ্যাপ যে তথ্য নেয়', 'What the app collects'), [
      T('<b>অ্যাকাউন্ট:</b> নাম, ইমেইল বা ফোন নম্বর, ভূমিকা (খামারি, শিক্ষার্থী, ইন্টার্ন বা ভেট), ঠিকানার জেলা, উপজেলা ও ইউনিয়ন। ভেটদের ক্ষেত্রে রেজিস্ট্রেশন তথ্য।', '<b>Account:</b> name, email or phone number, role (farmer, student, intern or vet), district, upazila and union. For vets, registration details.'),
      T('<b>খামার:</b> শেড, মুরগির ধরন, সংখ্যা ও বয়স, টিকা ও চিকিৎসার হিসাব।', '<b>Farm:</b> sheds, bird type, number and age, vaccine and treatment records.'),
      T('<b>স্বাস্থ্য যাচাই:</b> আপনার লেখা লক্ষণ, দেওয়া ছবি বা শব্দ, প্রেসক্রিপশনের ছবি এবং তার ফলাফল।', '<b>Health checks:</b> the signs you write, photos or sounds you add, prescription images and the results.'),
      T('<b>অবস্থান:</b> অনুমতি দিলে, আবহাওয়া, কাছের হাসপাতাল ও প্রাদুর্ভাবের ম্যাপের জন্য।', '<b>Location:</b> if you allow it, for weather, nearby hospitals and the outbreak map.'),
      T('<b>পেমেন্ট:</b> ভেটের ফি দিলে প্রেরকের নম্বর ও TrxID। পিন, OTP বা কার্ডের তথ্য আমরা কখনো চাই না।', '<b>Payment:</b> if you pay a vet’s fee, the sender’s number and TrxID. We never ask for a PIN, OTP or card details.')]],
    [T('মতামত ও রেটিং', 'Feedback and ratings'), T(`এই সাইটের <a href="${u('/reviews/')}">মতামতের পেজে</a> যে নাম, পরিচয়, জেলা, উপজেলা, রেটিং, মন্তব্য ও ছবি দেন, তা সবাই দেখতে পান। ছবির ভেতরে থাকা জায়গার তথ্য পাঠানোর আগেই মুছে যায়। আপত্তিকর ছবি বা লেখা আমরা সরিয়ে দিই। পরে বদলানোর সুবিধার জন্য আপনার ব্রাউজারে একটি সংকেত থাকে। একই জায়গা থেকে বারবার লেখা ঠেকাতে ইন্টারনেট ঠিকানার (IP) একটি সাংকেতিক রূপ দুই দিন থাকে, আসল ঠিকানা রাখা হয় না। নতুন মন্তব্যের একটি কপি আমাদের ইমেইলে আসে, পাঠায় Zun Synthesis Academy-র সার্ভার। নিজের মতামত একই ব্রাউজার থেকে মুছতে পারবেন। ব্রাউজারের তথ্য মুছে ফেললে আমাদের লিখুন, আমরা মুছে দেব।`, `The name, role, district, upazila, rating, comment and picture you leave on this site’s <a href="${u('/reviews/')}">feedback page</a> are public. Location details inside a photo are removed before it is sent. We take down pictures and text that do not belong. A code stays in your browser so that you can change your feedback later. To stop repeated posting we keep a scrambled form of the internet address (IP) for two days, never the address itself. A copy of each new comment is emailed to us through the Zun Synthesis Academy server. You can delete your feedback from the same browser. If you have cleared the browser’s data, write to us and we will delete it.`)],
    [T('ফোনের অনুমতি', 'Phone permissions'), T('ক্যামেরা ও ছবি (লক্ষণ বা প্রেসক্রিপশনের জন্য), মাইক্রোফোন (শব্দ রেকর্ড ও ভিডিও পরামর্শের জন্য), অবস্থান এবং নোটিফিকেশন। সেই কাজের সময়ই অনুমতি চাওয়া হয়, না দিলেও অ্যাপের বাকি অংশ চলে।', 'Camera and photos (for signs or prescriptions), microphone (for sound recordings and video consultations), location and notifications. Each is asked for when that task needs it, and the rest of the app works without it.')],
    [T('তথ্য কেন ব্যবহার করি', 'Why we use it'), [
      T('রোগ যাচাই, উইথড্রয়াল সময়, টিকা ও পরামর্শের সেবা দিতে', 'To provide disease checks, withdrawal times, vaccines and consultations'),
      T('এলাকায় রোগ ছড়াচ্ছে কি না দেখাতে। কয়েকজন আলাদা ব্যবহারকারী না জানালে ম্যাপে কিছু দেখানো হয় না, তাই একটি খামার আলাদা করে চেনা যায় না', 'To show whether disease is spreading in an area. Nothing appears on the map until several different users report it, so a single farm cannot be picked out'),
      T('আশপাশের খামারের ম্যাপ দেখাতে। আপনি অনুমতি দিলে তবেই সাইন ইন করা অন্য ব্যবহারকারীরা আপনার খামারের ধরন ও আনুমানিক জায়গা (প্রায় ১৫০ মিটারের মধ্যে) দেখেন, নাম বা নম্বর নয়', 'To show the map of nearby farms. Only if you allow it, other signed-in users see your farm type and approximate place (to about 150 metres), never your name or number'),
      T('পরিচয় বাদ দিয়ে প্রাণিস্বাস্থ্য ও অ্যান্টিবায়োটিক ব্যবহারের গবেষণায়। এতে নাম, অ্যাকাউন্ট বা ছবি থাকে না', 'For animal health and antibiotic-use research with identities removed. It never includes names, accounts or images')]],
    [T('কারা তথ্য প্রক্রিয়া করে', 'Who processes the data'), [
      T('<b>Supabase:</b> অ্যাকাউন্ট ও ডাটাবেজ সংরক্ষণ', '<b>Supabase:</b> stores accounts and the database'),
      T('<b>Render:</b> আমাদের সার্ভার চালায়', '<b>Render:</b> runs our server'),
      T('<b>Google Gemini:</b> রোগ বা প্রেসক্রিপশন যাচাইয়ের সময় আপনার লেখা ও ছবি পড়ে। এতে Google-এর শর্ত প্রযোজ্য, তাই ছবিতে মানুষের মুখ বা ব্যক্তিগত তথ্য রাখবেন না', '<b>Google Gemini:</b> reads your text and images during a disease or prescription check. Google’s terms apply, so keep faces and personal details out of photos'),
      T('<b>OpenWeather, OpenStreetMap, Esri:</b> আবহাওয়া ও ম্যাপ দেখাতে অবস্থানের স্থানাঙ্ক পায়', '<b>OpenWeather, OpenStreetMap, Esri:</b> receive coordinates to show weather and maps'),
      T('<b>Cloudflare:</b> আমাদের নিজের অডিও ও ভিডিও কল। দুই ফোন সরাসরি যুক্ত হতে না পারলে কলটি এনক্রিপ্ট করা অবস্থায় Cloudflare হয়ে যায়', '<b>Cloudflare:</b> our own audio and video call. When two phones cannot connect directly, the call passes through Cloudflare, encrypted')]],
    [T('যা করি না', 'What we do not do'), T('আপনার ব্যক্তিগত তথ্য বিক্রি করি না এবং ওষুধ বা বিজ্ঞাপন কোম্পানিকে দিই না।', 'We do not sell your personal data or give it to pharmaceutical or advertising companies.')],
    [T('এই ওয়েবসাইট', 'This website'), T('এখানে লগইন, বিজ্ঞাপন বা ট্র্যাকিং নেই। হালকা বা গাঢ় থিমের পছন্দটি শুধু আপনার ব্রাউজারে থাকে। লেখার ফন্ট Google Fonts থেকে আসে, তাই ফন্ট আনার সময় Google আপনার আইপি ঠিকানা দেখতে পায়। কোর্স ও খবরের তালিকা একইভাবে Zun Synthesis Academy ও PraniMedix-এর ডাটাবেজ (Supabase) থেকে আসে। প্রামাণ্যচিত্রটি Google Drive থেকে চলে, আর আপনি চালালে তবেই Google-এর সঙ্গে সংযোগ হয়। মতামতের অনুবাদ আপনার ব্রাউজার নিজেই করে। যেখানে তা সম্ভব নয়, সেখানে Google Translate-এর লিংক চাপলে শুধু মতামতের লেখাটুকু Google-এ যায়, নাম বা ছবি নয়। গবেষণার তথ্য চেয়ে আবেদন করলে আপনার নাম, ইমেইল, ফোন ও লেখাটুকু শুধু আমাদের টিম দেখে, আবেদনের উত্তর দিতে।', 'There is no sign-in, advertising or tracking here. Your light or dark choice stays in your browser. Fonts load from Google Fonts, so Google sees your IP address when they load. The course and news list loads the same way from the Zun Synthesis Academy and PraniMedix databases (Supabase). The documentary plays from Google Drive, and only connects to Google when you press play. Your own browser translates the comments. Where it cannot, a link opens Google Translate, and only the words of the comment go to Google, not the name or picture. If you apply for research data, only our team sees your name, email, phone and what you wrote, to answer the request.')],
    [T('আপনার অধিকার', 'Your rights'), T(`নিজের তথ্য দেখতে, ঠিক করতে বা মুছতে চাইলে ${mail('Privacy')} ঠিকানায় লিখুন। <a href="${u('/delete-account/')}">অ্যাকাউন্ট মোছার নিয়ম</a> আলাদা পেজে আছে।`, `To see, correct or delete your data, write to ${mail('Privacy')}. <a href="${u('/delete-account/')}">How to delete your account</a> has its own page.`)],
    [T('নীতির পরিবর্তন', 'Changes'), T('নীতি বদলালে এই পেজের তারিখ বদলাবে, আর বড় পরিবর্তন অ্যাপেও জানানো হবে।', 'When this policy changes, the date on this page changes too. Important changes are also announced in the app.')],
  ])
  const terms = legal('/terms/', T('ব্যবহারের শর্ত', 'Terms of use'),
    T('PraniMedix ওয়েবসাইট বা PoultryMedix অ্যাপ ব্যবহার করলে এই শর্তগুলো মেনে নিচ্ছেন।', 'By using the PraniMedix website or the PoultryMedix app you accept these terms.'), [
    [T('এটি চিকিৎসকের বিকল্প নয়', 'It does not replace a vet'), T('রোগ যাচাইয়ের ফল প্রাথমিক ধারণা মাত্র। চূড়ান্ত রোগ নির্ণয়, প্রেসক্রিপশন ও অ্যান্টিবায়োটিকের সিদ্ধান্ত রেজিস্টার্ড ভেটেরিনারিয়ানের।', 'A disease check is only a first indication. The final diagnosis, prescription and any antibiotic decision belong to a registered veterinarian.')],
    [T('ওষুধ ও উইথড্রয়াল সময়', 'Medicines and withdrawal times'), T('ব্যবহারের আগে ওষুধের অনুমোদিত লেবেল ও ভেটের সঙ্গে মিলিয়ে নিন। “খসড়া” বা “যাচাই বাকি” লেখা তথ্যের ওপর একা ভরসা করবেন না।', 'Check against the approved label and with a vet before use. Do not rely on entries marked “draft” or “pending verification” alone.')],
    [T('আপনার দায়িত্ব', 'Your part'), [T('সঠিক তথ্য দেওয়া এবং নিজের অ্যাকাউন্ট নিরাপদ রাখা', 'Give correct information and keep your account safe'), T('ভেট না হলে ভেট হিসেবে অ্যাকাউন্ট না খোলা', 'Do not register as a vet if you are not one'), T('অন্যের ব্যক্তিগত তথ্য বা অনুমতি ছাড়া ছবি না দেওয়া', 'Do not upload other people’s personal data, or photos without permission'), T('ভুয়া রোগের খবর না দেওয়া', 'Do not send false disease reports')]],
    [T('ভেটের পরামর্শ ও ফি', 'Vet consultations and fees'), T('পরামর্শের দায়িত্ব সংশ্লিষ্ট ভেটের। ফি দেওয়ার আগে অ্যাপে দেখানো পরিমাণ মিলিয়ে নিন। ফি নিয়ে সমস্যা হলে TrxID-সহ আমাদের লিখুন।', 'The vet you consult is responsible for the advice. Check the amount shown in the app before you pay. If there is a problem with a fee, write to us with the TrxID.')],
    [T('কোর্স ও সেমিনার', 'Courses and seminars'), T('নিবন্ধন, ফি, ফেরত ও সার্টিফিকেট Zun Synthesis Academy-র সাইটে তাদের শর্তে হয়। এখানে দেখানো ফি বা তারিখ বদলাতে পারে, একাডেমির সাইটের তথ্যই চূড়ান্ত।', 'Registration, fees, refunds and certificates are handled on the Zun Synthesis Academy site under its own terms. A fee or date shown here can change. The academy site has the final word.')],
    [T('নাম, লোগো ও লেখা', 'Name, logo and content'), T('PraniMedix ও তার অ্যাপগুলোর নাম, লোগো, লেখা ও নকশা অনুমতি ছাড়া ব্যবহার করা যাবে না।', 'The names, logos, text and design of PraniMedix and its apps may not be used without permission.')],
    [T('সেবার সীমা', 'Limits of the service'), T('ইন্টারনেট, সার্ভার বা অন্য প্রতিষ্ঠানের সমস্যায় সেবা কখনো বন্ধ থাকতে পারে। জরুরি অবস্থায় অ্যাপের অপেক্ষায় না থেকে ভেট ডাকুন।', 'The service may stop at times because of internet, server or third-party problems. In an emergency call a vet instead of waiting for the app.')],
    [T('যোগাযোগ', 'Contact'), mail('Terms')],
  ])
  const del = legal('/delete-account/', T('অ্যাকাউন্ট ও তথ্য মোছা', 'Delete your account and data'),
    T('PoultryMedix অ্যাকাউন্ট ও তার তথ্য মুছতে চাইলে আমাদের ইমেইল করুন।', 'To delete your PoultryMedix account and its data, send us an email.'), [
    [T('যেভাবে অনুরোধ করবেন', 'How to ask'), [
      T(`যে ইমেইল দিয়ে অ্যাকাউন্ট খুলেছেন সেখান থেকে ${mail(T('অ্যাকাউন্ট মুছুন', 'Delete my account'))} ঠিকানায় লিখুন`, `Write to ${mail('Delete my account')} from the email address you signed up with`),
      T('বিষয়ের ঘরে লিখুন “অ্যাকাউন্ট মুছুন”', 'Use the subject “Delete my account”'),
      T('ফোন নম্বর দিয়ে অ্যাকাউন্ট খুলে থাকলে নম্বরটি লিখুন, আমরা সেই নম্বরে যোগাযোগ করে নিশ্চিত হব', 'If you signed up with a phone number, include it. We will contact that number to confirm'),
      T('পাসওয়ার্ড, পিন বা OTP কখনো পাঠাবেন না', 'Never send a password, PIN or OTP')]],
    [T('কত দিন লাগবে', 'How long it takes'), T('অনুরোধ নিশ্চিত হওয়ার ৩০ দিনের মধ্যে তথ্য মুছে আপনাকে জানাব।', 'We delete the data within 30 days of confirming your request, and tell you when it is done.')],
    [T('যা মুছে যাবে', 'What is deleted'), [T('প্রোফাইল: নাম, ইমেইল, ফোন, ঠিকানা ও অবস্থান', 'Profile: name, email, phone, address and location'), T('রোগ যাচাই, প্রেসক্রিপশন স্ক্যান ও আপলোড করা ছবি', 'Disease checks, prescription scans and uploaded images'), T('খামারের হিসাব, পোস্ট, মন্তব্য ও পয়েন্ট', 'Farm records, posts, comments and points')]],
    [T('যা রাখা হতে পারে', 'What may be kept'), [T('আইন বা হিসাবের প্রয়োজনে পেমেন্টের রেকর্ড এবং ভেটের দেওয়া প্রেসক্রিপশন', 'Payment records and prescriptions issued by a vet, where the law or accounting requires them'), T('পরিচয় বাদ দেওয়া গবেষণার সংখ্যা, যা থেকে আপনাকে চেনা যায় না', 'Research figures with identities removed, which cannot be traced to you')]],
    [T('পুরো অ্যাকাউন্ট না মুছে', 'Without deleting the whole account'), T('শুধু কিছু তথ্য, যেমন ছবি বা অবস্থান মুছতে চাইলে ইমেইলে সেটুকু লিখুন। ফোনে জমা থাকা তথ্য অ্যাপ আনইনস্টল করলে মুছে যায়।', 'To delete only some data, such as photos or your location, say so in the email. Data stored on your phone is removed when you uninstall the app.')],
  ])
  const missing = { path: '/404.html', title: T('পেজটি পাওয়া যায়নি | PraniMedix', 'Page not found | PraniMedix'), desc: '', hidden: true,
    body: `<section class="wrap top"><h1>${T('পেজটি পাওয়া যায়নি', 'Page not found')}</h1><p class="lead">${T('ঠিকানাটি হয়তো বদলেছে।', 'The address may have changed.')}</p><div class="acts"><a class="btn" href="${u('/')}">${T('হোমে যান', 'Go to the home page')}</a></div></section>` }
  return [home, poultry, ...planned, learn, seminar, activities, updates, safety, faq, join, reviews, results, about, privacy, terms, del, missing]
}
export { APPS, name }
