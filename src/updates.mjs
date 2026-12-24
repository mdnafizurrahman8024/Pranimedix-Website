// App updates and activities. Newest first. Every entry must be something that really happened.
// Text is [Bangla, English]. To add one, copy a block and change it; both pages and the home page follow.
export const UPDATES = [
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
  { date: '2026-12-24', kind: ['সেমিনার', 'Seminar'], title: ['লেয়ার খামার নিয়ে ফ্রি সেমিনারের ঘোষণা', 'Free layer farming seminar announced'],
    text: ['Zun Synthesis Academy-র সঙ্গে "Layer Farming Excellence" সেমিনারের প্রথম পর্ব। বিষয়: মাঠের প্রধান রোগ, অ্যান্টিবায়োটিক ছাড়া ব্রুডিং ও PoultryMedix-এর সরাসরি প্রদর্শনী।', 'Part 1 of “Layer Farming Excellence”, with Zun Synthesis Academy. Topics: key field diseases, brooding without antibiotics and a live PoultryMedix demo.'], link: ['/learn/', ['সেমিনার দেখুন', 'See the seminar']] },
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
