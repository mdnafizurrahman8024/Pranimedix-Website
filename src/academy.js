// Courses, seminars and news come live from Zun Synthesis Academy, where people also register and pay.
// An item appears here when its text on the academy names PraniMedix or one of its apps. Nothing is copied or stored.
export const ACADEMY = 'https://www.zunsynthesisacademy.me'
const API = 'https://beqynrzrrmsklldivodc.supabase.co/rest/v1/'
const KEY = 'sb_publishable_boE13aqZoofpEDfJQieSlQ_mPJhJx2H' // the academy's public browser key: reads published rows only
const OURS = /\b(prani|poultry|livestock|pet|fish)medix\b|প্রাণিমেডিক্স|প্রানিমেডিক্স|পোল্ট্রিমেডিক্স/i

/** Only ever link to the academy itself, whatever a row says. */
export function academyLink(href, fallback = '/') {
  try {
    const url = new URL(href || fallback, ACADEMY)
    if (url.protocol === 'https:' && /(^|\.)zunsynthesisacademy\.me$/.test(url.hostname)) return url.href
  } catch { /* not an address */ }
  return new URL(fallback, ACADEMY).href
}
const names = (...parts) => OURS.test(parts.filter(Boolean).join(' '))
const dayEnd = (day) => (day ? Date.parse(`${day}T23:59:59+06:00`) : NaN)

export function readPrograms(rows, now = Date.now()) {
  return rows.filter((p) => names(p.title, p.description, p.short_summary, p.highlights, p.category)).map((p) => {
    const over = dayEnd(p.end_date || p.start_date) < now
    return {
      slug: p.slug, title: p.title, text: p.short_summary || p.description || '',
      paid: p.tier === 'paid', fee: Number(p.fee_bdt) || 0, seminar: /seminar|workshop|webinar/i.test(`${p.category} ${p.title}`),
      image: p.cover_image_url ? academyLink(p.cover_image_url) : '',
      start: p.start_date || '', end: p.end_date || '', when: [p.class_days, p.class_time].filter(Boolean).join(', '), format: p.schedule_text || p.schedule_notes || '',
      offer: p.offer_label && !(Date.parse(p.offer_deadline) < now) ? p.offer_label : '',
      closes: p.enrollment_deadline || '', state: over ? 'over' : Date.parse(p.enrollment_deadline) < now ? 'closed' : 'open',
      details: academyLink(p.cta_url, `/?enroll=${encodeURIComponent(p.slug)}`), register: academyLink(`/?enroll=${encodeURIComponent(p.slug)}`),
      order: Date.parse(p.start_date) || Infinity,
    }
  }).sort((a, b) => (a.state === 'over') - (b.state === 'over') || a.order - b.order)
}
export function readNews(rows, programs) {
  return rows.filter((n) => names(n.title, n.badge) || programs.some((p) => n.link_url && p.details === academyLink(n.link_url)))
    .map((n) => ({ title: n.title, label: n.badge, date: n.date_label, link: academyLink(n.link_url) }))
}

if (typeof document !== 'undefined') {
  const bn = document.documentElement.lang === 'bn'
  const T = (b, e) => (bn ? b : e)
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
  const link = (cls, text, href) => { const a = el('a', cls, text); a.href = href; return a }
  const day = (d) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(d))
  const money = (n) => `৳${new Intl.NumberFormat(bn ? 'bn-BD' : 'en-IN').format(n)}`
  const kind = (p) => (p.seminar ? (p.paid ? T('সেমিনার', 'Seminar') : T('ফ্রি সেমিনার', 'Free seminar')) : (p.paid ? T('পেইড কোর্স', 'Paid course') : T('ফ্রি কোর্স', 'Free course')))

  const card = (p) => {
    const li = el('li', 'course')
    if (p.image) { const i = el('img'); i.src = p.image; i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); li.append(i) }
    const box = el('div')
    box.append(el('p', 'kind', kind(p)))
    const h = el('h3', '', p.title); h.lang = /[ঀ-৿]/.test(p.title) ? 'bn' : 'en'; box.append(h)
    if (p.text) box.append(el('p', 'tx', p.text))
    const facts = el('dl')
    const fact = (k, v) => { if (v) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); facts.append(d) } }
    fact(T('শুরু', 'Starts'), p.start ? day(p.start) + (p.when ? `, ${p.when}` : '') : T('তারিখ শিগগিরই জানানো হবে', 'Date to be announced'))
    fact(T('ধরন', 'Format'), p.format)
    fact(T('ফি', 'Fee'), p.paid ? money(p.fee) + (p.offer ? ` (${p.offer})` : '') : T('ফ্রি', 'Free'))
    if (p.state === 'open' && p.closes) fact(T('নিবন্ধনের শেষ দিন', 'Register by'), day(p.closes))
    box.append(facts)
    if (p.state === 'open') { const acts = el('div', 'acts'); acts.append(link('btn', T('একাডেমিতে নিবন্ধন করুন', 'Register at the academy'), p.register)); if (p.details !== p.register) acts.append(link('btn alt', T('বিস্তারিত', 'Details'), p.details)); box.append(acts) }
    else box.append(el('p', 'note', p.state === 'over' ? T('শেষ হয়েছে', 'This has ended') : T('নিবন্ধন শেষ', 'Registration has closed')))
    li.append(box)
    return li
  }
  const get = async (path) => {
    const r = await fetch(API + path, { headers: { apikey: KEY }, signal: AbortSignal.timeout(12000) })
    if (!r.ok) throw new Error(`academy ${r.status}`)
    return r.json()
  }
  const fill = (id, nodes, empty) => { const box = document.getElementById(id); if (box) { box.removeAttribute('aria-busy'); box.replaceChildren(...(nodes.length ? nodes : [el('li', 'note', empty)])) } }
  const load = async () => {
    const list = document.getElementById('courses'), next = document.getElementById('next')
    try {
      const [rows, posts] = await Promise.all([get('programs?select=*&is_active=eq.true'), list ? get('announcements?select=*&is_active=eq.true&order=display_order.asc,created_at.desc') : []])
      const programs = readPrograms(rows)
      if (next) { const open = programs.find((p) => p.state === 'open'); if (open) { next.querySelector('ul').replaceChildren(card(open)); next.hidden = false } }
      if (!list) return
      fill('courses', programs.map(card), T('এখন কোনো কোর্স বা সেমিনার খোলা নেই।', 'No course or seminar is open right now.'))
      fill('news', readNews(posts, programs).map((n) => { const li = el('li'); const a = link('', '', n.link); a.append(el('span', 'h', n.title), el('span', 'st', [n.date, n.label].filter(Boolean).join(' · '))); li.append(a); return li }), T('এখন নতুন কোনো খবর নেই।', 'No news right now.'))
    } catch {
      const node = () => { const li = el('li', 'note', T('তালিকাটি এখন আনা যাচ্ছে না। ', 'The list cannot be loaded right now. ')); li.append(link('', T('একাডেমির সাইটে দেখুন', 'See it on the academy site'), ACADEMY)); return li }
      if (list) { fill('courses', [node()]); fill('news', [node()]) }
    }
  }
  load()
}
