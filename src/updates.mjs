// App updates and activities. Newest first. Every entry must be something that really happened.
// Text is [Bangla, English]. To add one, copy a block and change it; both pages and the home page follow.
export const UPDATES = [
  { date: '2026-12-26', app: 'PoultryMedix', image: 'app-scan', title: ['এক অ্যাকাউন্টে চার ভূমিকা, স্ক্যান আরও দ্রুত', 'Four roles in one account, and faster scans'], items: [
    ['এক অ্যাকাউন্টে খামারি, শিক্ষার্থী, ইন্টার্ন ও রেজিস্টার্ড ভেট: প্রতিটি পেশাগত ভূমিকার পরিচয় আলাদা করে যাচাই হয়', 'Farmer, student, intern and registered vet in one account, with a separate identity check for each professional role'],
    ['একটি AI মডেল ধীর হলে আরেকটি উত্তর দেয়, তাই প্রেসক্রিপশন স্ক্যান ও চ্যাট আটকে থাকে না', 'When one AI model is slow another one answers, so prescription scans and chat no longer hang'],
    ['নতুন প্রথম পাতা ও সেটিংস', 'A new first page and settings']] },
  { date: '2026-12-26', app: 'PoultryMedix', image: 'app-shed', title: ['আবহাওয়া দেখে চলে 3D শেড, সঙ্গে কবুতরের ঘর', 'A 3D shed that follows the weather, and pigeon houses'], items: [
    ['খামারের এখনকার আবহাওয়া দেখে ফ্যান, কুলিং প্যাড ও পর্দা চলে, কেন চলছে তা-ও লেখা থাকে', 'Fans, cooling pads and curtains follow the current weather at the farm, with the reason written beside them'],
    ['কবুতরের জন্য খোপ, লফট বা খাঁচার মাপ ও 3D নকশা', 'Sizes and 3D plans for pigeon boxes, lofts and cages']] },
  { date: '2026-12-25', app: 'PoultryMedix', image: 'app-map', title: ['পুরো খামার এক নকশায়', 'The whole farm in one plan'], items: [
    ['শেড, গেট, গুদাম, পুকুর ও মরা পাখির গর্ত কোথায় বসবে, নিরাপদ দূরত্বসহ 3D ম্যাপে', 'A 3D map of where the shed, gate, store, pond and dead-bird pit should go, with safe distances'],
    ['আগের চেয়ে বাস্তব 3D শেড, উঠান ও পুকুরসহ', 'A more realistic 3D shed, with yard and pond'],
    ['কয়েক রকম পাখি একসঙ্গে রাখলে কী নিয়ম মানবেন, তার গাইড', 'A guide to the rules when several kinds of birds share one farm']] },
  { date: '2026-12-25', app: 'PoultryMedix', title: ['ইন্টার্ন ভেটের “আমার কেস”', '“My cases” for intern vets'], items: [
    ['নিজের কেস লিখে রাখা ও প্রেসক্রিপশনের খসড়া করা', 'Interns record their cases and draft prescriptions'],
    ['রেজিস্টার্ড ভেট দেখে স্বাক্ষর করলে তবেই প্রেসক্রিপশন চূড়ান্ত হয়', 'A prescription becomes final only when a registered vet reviews and signs it']] },
  { date: '2026-12-24', app: 'PoultryMedix', title: ['রোগ যাচাই চার ধাপে', 'Disease check in four steps'], items: [
    ['ছবি আগে যাচাই হয়: মুরগির ছবি না হলে বা ঝাপসা হলে ব্যবহার করা হয় না', 'Photos are checked first: one that is not poultry or is blurred is not used'],
    ['বাংলা, ইংরেজি, বাংলিশ বা আঞ্চলিক ভাষায় লেখা লক্ষণ বোঝে', 'Understands signs written in Bangla, English, a mix of both or a dialect'],
    ['লক্ষণ যথেষ্ট না হলে রোগের নাম না বলে প্রশ্ন করে', 'Asks questions instead of naming a disease when there are too few signs'],
    ['নিজেদের বইয়ে না পেলে PubMed-এর গবেষণা লিংকসহ দেখায়', 'Shows linked PubMed studies when our own book has no match']] },
  { date: '2026-12-21', app: 'PoultryMedix', title: ['জৈব-নিরাপত্তা ও খামারের নকশা', 'Biosecurity and farm design'], items: [
    ['খামারের নিরাপদ দূরত্ব ও ১৩ দফার জৈব-নিরাপত্তা চেকলিস্ট', 'Safe farm distances and a 13-point biosecurity checklist'],
    ['আশপাশের খামারের ম্যাপ, সঠিক অবস্থান আড়াল রেখে', 'Map of nearby farms with exact locations hidden'],
    ['3D শেডে বাতাস চলাচলের ধরন দেখা যায়', 'The 3D shed shows how air moves through it'],
    ['ওষুধের নাম লেখার সময় যাচাই করা তালিকা থেকে পরামর্শ', 'Medicine names suggested from a verified list while typing']] },
  { date: '2026-12-18', app: 'PoultryMedix', title: ['ভেটের সঙ্গে পরামর্শ', 'Consulting a vet'], items: [
    ['ভেটের তালিকা ও তাঁদের দেওয়া সময় থেকে বুকিং', 'Vet directory with booking from the times they set'],
    ['ভিডিও কল শুরু করেন ভেট, আগে ১৫ ও ৫ মিনিটের রিমাইন্ডার আসে', 'The vet starts the video call, with reminders 15 and 5 minutes before']] },
  { date: '2026-12-17', app: 'PoultryMedix', title: ['সবাই মিলে হ্যান্ডবুক', 'A handbook people can improve'], items: [
    ['হ্যান্ডবুকের যেকোনো অংশে সংশোধনের প্রস্তাব পাঠানো যায়', 'Suggest an edit to any part of the handbook'],
    ['গৃহীত হলে অবদানকারীর নাম দেখায়', 'Accepted edits show the contributor’s name']] },
  { date: '2026-12-15', app: 'PoultryMedix', title: ['ফি ও ডোজের হিসাব', 'Fees and dose calculation'], items: [
    ['bKash, Nagad, Rocket বা ব্যাংকে দেওয়া ফি TrxID দিয়ে যাচাই', 'Fees paid by bKash, Nagad, Rocket or bank are verified by TrxID'],
    ['ডোজ ও উইথড্রয়াল ক্যালকুলেটর: বিক্রির নিরাপদ তারিখসহ', 'Dose and withdrawal calculator with the safe selling date']] },
  { date: '2026-12-14', app: 'PoultryMedix', title: ['প্রেসক্রিপশন স্ক্যান ও রোগের রেফারেন্স', 'Prescription scan and disease reference'], items: [
    ['প্রেসক্রিপশনের ছবি থেকে ওষুধের নাম পড়া ও উইথড্রয়াল সময় দেখানো', 'Reads medicine names from a prescription photo and shows withdrawal times'],
    ['সূত্রসহ রোগের রেফারেন্স, Android-এ ইন্টারনেট ছাড়াও', 'Disease reference with sources, also offline on Android']] },
  { date: '2026-12-01', app: 'PoultryMedix', title: ['কাছের হাসপাতাল ও ঠিকানা', 'Nearby hospitals and addresses'], items: [
    ['কাছের প্রাণী হাসপাতাল ও যাওয়ার পথ', 'Nearest animal hospitals with directions'],
    ['৬৪ জেলার উপজেলা ও ইউনিয়ন বাছাই', 'Upazila and union selection for all 64 districts']] },
  { date: '2026-11-30', app: 'PoultryMedix', title: ['চার ভূমিকা ও Vet Circle', 'Four roles and Vet Circle'], items: [
    ['খামারি, শিক্ষার্থী, ইন্টার্ন ও রেজিস্টার্ড ভেটের আলাদা পর্দা', 'Separate screens for farmers, students, interns and registered vets'],
    ['ভেট ও শিক্ষার্থীদের কেস আলোচনা', 'Case discussions for vets and students']] },
  { date: '2026-11-25', app: 'PoultryMedix', title: ['টিকা, শেড ও গরমের সতর্কতা', 'Vaccines, sheds and heat alerts'], items: [
    ['টিকার সময়সূচি ও আগের দিনের রিমাইন্ডার', 'Vaccine schedule with a reminder the day before'],
    ['একাধিক শেড ও বয়স অনুযায়ী তাপমাত্রার পরামর্শ', 'Several sheds, with temperature advice by age']] },
  { date: '2026-10-10', app: 'PoultryMedix', title: ['প্রথম সংস্করণ', 'First version'], items: [
    ['খামারের স্বাস্থ্য লগ, প্রাদুর্ভাব ম্যাপ ও দূর থেকে ভেটের পরামর্শের শুরু', 'The first health log, outbreak map and remote vet consultations']] },
]
export const NEXT = [
  ['PoultryMedix ওয়েব ও Android সবার জন্য খোলা', 'Opening PoultryMedix on the web and Android to everyone'],
  ['শেডের হিসাব অ্যাকাউন্টে রাখা, যাতে ফোন বদলালেও থাকে', 'Keeping shed records in your account, so they survive a change of phone'],
  ['এক অ্যাকাউন্টে একাধিক খামার', 'Several farms in one account'],
  ['ছবির মডেলকে আরও ছবি দিয়ে শেখানো', 'Training the photo model on more pictures'],
]
export const ACTIVITIES = [
  { date: '2026-12-30', kind: ['সেমিনার', 'Seminar'], title: ['ফ্রি লাইভ সেমিনার: পোল্ট্রি স্বাস্থ্য ও আধুনিক খামার ব্যবস্থাপনা', 'Free live seminar: Advancing Poultry Health'], image: 'seminar-advancing-poultry-health',
    text: ['শুক্রবার, ০৮ জানুয়ারি ২০২৭, সন্ধ্যা ৭:০০ – ৮:৩০, Google Meet-এ। বিষয়: মাঠপর্যায়ের চ্যালেঞ্জ, অ্যান্টিবায়োটিক-মুক্ত ব্রুডিং ও উদ্যোক্তা বিষয়ক আলোচনা। আয়োজনে PraniMedix ও Zun Synthesis Academy।', 'Friday, January 8, 2027, 7:00 – 8:30 PM BST, on Google Meet. Field challenges, antibiotic-free brooding and entrepreneurship. By PraniMedix and Zun Synthesis Academy.'], link: ['/learn/advancing-poultry-health/', ['সেমিনার দেখুন', 'See the seminar']] },
  { date: '2026-12-25', kind: ['ভিডিও', 'Film'], title: ['PoultryMedix-এর প্রামাণ্যচিত্র', 'The PoultryMedix documentary'], image: 'film-documentary',
    text: ['একজন শিক্ষার্থী-খামারির গল্পে দেখানো হয়েছে ভুল অ্যান্টিবায়োটিকের ঝুঁকি আর অ্যাপটি কীভাবে সাহায্য করে। ৩ মিনিট ১২ সেকেন্ড, বাংলা কণ্ঠ, ইংরেজি সাবটাইটেল।', 'The story of a student who keeps a small farm, the risk of the wrong antibiotic and how the app helps. 3 minutes 12 seconds, in Bangla with English subtitles.'], link: ['/poultry/#film', ['ভিডিওটি দেখুন', 'Watch the film']] },
  { date: '2026-11-29', kind: ['প্রশিক্ষণ', 'Training'], title: ['AI Navigator 2026 প্রশিক্ষণ সম্পন্ন', 'AI Navigator 2026 training completed'],
    text: ['প্রতিষ্ঠাতা মো. নাফিজুর রহমান AI Navigator 2026 প্রোগ্রামের সার্টিফিকেট পেয়েছেন। আয়োজক: Send a Little Hope ও AI for ALL। PoultryMedix এই প্রোগ্রামেই গড়ে উঠছে।', 'Our founder, Md. Nafizur Rahman, received the AI Navigator 2026 certificate from Send a Little Hope and AI for ALL. PoultryMedix is being built in this programme.'] },
  { date: '2026-11-20', kind: ['প্রতিযোগিতা', 'Competition'], title: ['AI Battle 2026–2027-এ সেরা ২৫', 'Top 25 in AI Battle 2026–2027'], image: 'activity-ai-battle',
    text: ['১৪৫টি টিমের মধ্যে PoultryMedix (টিম T07) সেরা ২৫-এ জায়গা পেয়ে Build পর্বে উঠেছে। আয়োজক: Send a Little Hope ও AI for ALL।', 'Out of 145 teams, PoultryMedix (team T07) reached the top 25 and moved on to the Build phase. Organised by Send a Little Hope and AI for ALL.'], link: ['https://aibattle.littlehope.org.uk', ['AI Battle-এর সাইট', 'AI Battle site']] },
  { date: '2026-11', kind: ['গবেষণা', 'Research'], title: ['পোষা প্রাণীর স্বাস্থ্যসেবা নিয়ে গবেষণাপত্র গৃহীত', 'Paper on pet healthcare accepted'],
    text: ['বাংলাদেশে পোষা প্রাণীর মালিকেরা কীভাবে চিকিৎসার সিদ্ধান্ত নেন, তা নিয়ে আমাদের প্রতিষ্ঠাতার সহ-লেখা গবেষণাপত্র Journal of Advanced Veterinary and Animal Research (JAVAR) গ্রহণ করেছে।', 'A paper co-authored by our founder, on how pet owners in Bangladesh make healthcare decisions, was accepted by the Journal of Advanced Veterinary and Animal Research (JAVAR).'], link: ['https://scholar.google.com/citations?user=bImpEzMAAAAJ&hl=en', ['Google Scholar', 'Google Scholar']] },
  { date: '2026-07', kind: ['গবেষণা', 'Research'], title: ['জলাতঙ্কের ন্যানো-টিকা নিয়ে গবেষণার প্রোটোকল নিবন্ধন', 'Rabies nanovaccine review registered'],
    text: ['ইঁদুরের ওপর করা পরীক্ষাগুলোতে ন্যানো-কণাভিত্তিক জলাতঙ্ক টিকা কতটা কার্যকর ও নিরাপদ, তা পর্যালোচনার প্রোটোকল Open Science Framework-এ নিবন্ধিত। গবেষণাটি চলছে।', 'The protocol for a review of how well nanoparticle rabies vaccines work in mice, and how safe they are, is registered on the Open Science Framework. The work is in progress.'], link: ['https://doi.org/10.17605/OSF.IO/9AQS3', ['প্রোটোকল দেখুন', 'See the protocol']] },
  { date: '2025-11', kind: ['গবেষণা', 'Research'], title: ['রাজশাহী বিশ্ববিদ্যালয়ের সম্মেলনে উপস্থাপনা', 'Presentation at the University of Rajshahi'],
    text: ['বাংলাদেশে পোষা প্রাণীর যত্ন, নৈতিকতা ও সেবা পাওয়ার সুযোগ নিয়ে সহ-লেখা গবেষণাপত্র ভেটেরিনারি ও অ্যানিমেল সায়েন্সেসের প্রথম বৈজ্ঞানিক সম্মেলনে উপস্থাপন করা হয়।', 'A co-authored paper on pet ownership, ethics and access to services in Bangladesh was presented at the 1st Scientific Conference of Veterinary and Animal Sciences.'] },
]
