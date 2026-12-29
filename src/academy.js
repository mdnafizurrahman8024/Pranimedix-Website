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
/** A Google Form, or nothing. */
export function formLink(href) {
  try {
    const url = new URL(href || '')
    if (url.protocol === 'https:' && (url.hostname === 'forms.gle' || (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')))) return url.href
  } catch { /* not an address */ }
  return ''
}
/**
 * Seminars we run ourselves: the page is on this site (seminars.mjs) and they stay listed as a record afterwards.
 * Registration is a Google Form. An address saved for the same slug in the academy's Admin replaces the one here.
 */
export const OWN = [{
  slug: 'advancing-poultry-health', page: '/learn/advancing-poultry-health/', form: 'https://docs.google.com/forms/d/e/1FAIpQLSevHem0cZd2GXZfSi2-9TVZCejYiklSDbgSpW0LvFpB464Oig/viewform', image: '/img/seminar-advancing-poultry-health.webp',
  title: ["পোল্ট্রি স্বাস্থ্য ও আধুনিক খামার ব্যবস্থাপনা", "Advancing Poultry Health"],
  text: ["মাঠপর্যায়ের চ্যালেঞ্জ, অ্যান্টিবায়োটিক-মুক্ত ব্রুডিং ও উদ্যোক্তা বিষয়ক আলোচনা ও পরামর্শ", "Field Challenges, Antibiotic-Free Brooding and Entrepreneurship"],
  when: ['সন্ধ্যা ৭:০০ – ৮:৩০ (BST)', '7:00 – 8:30 PM BST'], format: ['Google Meet, অনলাইন লাইভ', 'Google Meet, live online'],
  starts: '2027-01-08T19:00:00+06:00', ends: '2027-01-08T20:30:00+06:00', closes: '2027-01-07T23:59:59+06:00',
}]
/**
 * What is kept after a seminar or course: how many registered, came and got a certificate, and a note; null while nothing is written.
 * A seminar of the apps has the same form address there, and its numbers (our admin panel) come first; else the academy's own.
 * A number nobody wrote is left out, never shown as 0.
 */
export function recordOf(form, row, events, bn) {
  const read = (r, note) => {
    if (!r) return null
    const counts = [['registered', r.record_registered], ['attended', r.record_attended], ['certificates', r.record_certificates]].filter(([, n]) => Number.isInteger(n) && n >= 0)
    return counts.length || note ? { counts, note: note || '' } : null
  }
  const e = form && events.find((x) => formLink(x.registration_url) === form)
  return read(e, e && ((bn ? e.record_note_bn : e.record_note_en) || e.record_note_bn || e.record_note_en)) || read(row, row?.record_note)
}
/** The card of one of our own seminars; `rows` are the academy's programs and `events` the apps' trainings, or [] when they cannot be read. */
export function ownCard(o, rows, bn, now = Date.now(), events = []) {
  const pick = ([b, e]) => (bn ? b : e)
  const row = rows.find((r) => r.slug === o.slug), form = formLink(row?.external_form_url) || formLink(o.form), over = Date.parse(o.ends) < now
  return {
    own: true, slug: o.slug, title: pick(o.title), text: pick(o.text), paid: false, fee: 0, seminar: true, image: o.image, start: o.starts.slice(0, 10), end: '',
    when: pick(o.when), format: pick(o.format), offer: '', closes: o.closes, state: over ? 'over' : Date.parse(o.closes) < now ? 'closed' : 'open',
    details: (bn ? '' : '/en') + o.page, register: form, order: Date.parse(o.starts), record: over ? recordOf(form, row, events, bn) : null,
  }
}
const byDate = (a, b) => (a.state === 'over') - (b.state === 'over') || (a.state === 'over' ? b.order - a.order : a.order - b.order)
const names = (...parts) => OURS.test(parts.filter(Boolean).join(' '))
const dayEnd = (day) => (day ? Date.parse(`${day}T23:59:59+06:00`) : NaN)

export function readPrograms(rows, now = Date.now(), events = [], bn = false) {
  return rows.filter((p) => !OWN.some((o) => o.slug === p.slug) && names(p.title, p.description, p.short_summary, p.highlights, p.category)).map((p) => {
    const over = dayEnd(p.end_date || p.start_date) < now
    return {
      slug: p.slug, title: p.title, text: p.short_summary || p.description || '',
      paid: p.tier === 'paid', fee: Number(p.fee_bdt) || 0, seminar: /seminar|workshop|webinar/i.test(`${p.category} ${p.title}`),
      image: p.cover_image_url ? academyLink(p.cover_image_url) : '',
      start: p.start_date || '', end: p.end_date || '', when: [p.class_days, p.class_time].filter(Boolean).join(', '), format: p.schedule_text || p.schedule_notes || '',
      offer: p.offer_label && !(Date.parse(p.offer_deadline) < now) ? p.offer_label : '',
      closes: p.enrollment_deadline || '', state: over ? 'over' : Date.parse(p.enrollment_deadline) < now ? 'closed' : 'open',
      details: academyLink(p.cta_url, `/?enroll=${encodeURIComponent(p.slug)}`), register: academyLink(`/?enroll=${encodeURIComponent(p.slug)}`),
      order: Date.parse(p.start_date) || Infinity, record: over ? recordOf(formLink(p.external_form_url), p, events, bn) : null,
    }
  }).sort(byDate)
}
export function readNews(rows, programs, own = []) {
  const mine = (n) => own.find((p) => (n.link_url || '').endsWith(`/seminars/${p.slug}`))
  return rows.filter((n) => names(n.title, n.badge) || programs.some((p) => n.link_url && p.details === academyLink(n.link_url)))
    .map((n) => ({ title: mine(n)?.title || n.title, label: mine(n) ? '' : n.badge, date: n.date_label, link: mine(n)?.details || academyLink(n.link_url), day: mine(n)?.start || '' }))
}

if (typeof document !== 'undefined') {
  const bn = document.documentElement.lang === 'bn'
  const T = (b, e) => (bn ? b : e)
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
  const link = (cls, text, href) => { const a = el('a', cls, text); a.href = href; return a }
  const day = (d) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(d))
  const money = (n) => `৳${new Intl.NumberFormat(bn ? 'bn-BD' : 'en-IN').format(n)}`
  const kind = (p) => (p.seminar ? (p.paid ? T('সেমিনার', 'Seminar') : T('ফ্রি সেমিনার', 'Free seminar')) : (p.paid ? T('পেইড কোর্স', 'Paid course') : T('ফ্রি কোর্স', 'Free course')))

  const ended = (p) => (p.state === 'over' ? T('সেমিনারটি শেষ হয়েছে', 'This seminar has ended') : T('রেজিস্ট্রেশন শেষ', 'Registration has closed'))
  const LABEL = { registered: T('নিবন্ধন', 'Registered'), attended: T('উপস্থিত', 'Attended'), certificates: T('সার্টিফিকেট', 'Certificates') }
  const recordBox = ({ counts, note }) => {
    const box = el('div', 'record'), list = el('ul')
    for (const [k, n] of counts) { const li = el('li'); li.append(el('strong', '', new Intl.NumberFormat(bn ? 'bn-BD' : 'en-GB').format(n)), el('span', '', LABEL[k])); list.append(li) }
    if (counts.length) box.append(list)
    if (note) box.append(el('p', '', note))
    return box
  }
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
    if (p.record) box.append(recordBox(p.record))
    if (p.own) {
      if (p.state !== 'open') box.append(el('p', 'note', ended(p)))
      else if (!p.register) box.append(el('p', 'note', T('রেজিস্ট্রেশন লিংক শিগগিরই আসছে', 'Registration link coming soon')))
      const acts = el('div', 'acts')
      if (p.state === 'open' && p.register) acts.append(link('btn', T('ফ্রি রেজিস্ট্রেশন করুন', 'Register now (FREE)'), p.register))
      acts.append(link('btn alt', T('বিস্তারিত', 'Details'), p.details)); box.append(acts)
    } else if (p.state === 'open') { const acts = el('div', 'acts'); acts.append(link('btn', T('একাডেমিতে নিবন্ধন করুন', 'Register at the academy'), p.register)); if (p.details !== p.register) acts.append(link('btn alt', T('বিস্তারিত', 'Details'), p.details)); box.append(acts) }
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
  // The apps' trainings, for the numbers written after an event. Without them the page is the same, only without the numbers.
  const appEvents = async () => {
    try {
      const { DB, KEY: key } = await import('/posts.js')
      const r = await fetch(`${DB}/rest/v1/rpc/list_training_events`, { headers: { apikey: key }, signal: AbortSignal.timeout(12000) })
      return r.ok ? await r.json() : []
    } catch { return [] }
  }
  const load = async () => {
    const list = document.getElementById('courses'), next = document.getElementById('next'), signup = document.querySelector('[data-seminar]')
    // The seminar's own page: the button follows the dates and the form's address.
    const drawSignup = (rows, events) => {
      const p = ownCard(OWN.find((o) => o.slug === signup.dataset.seminar), rows, bn, Date.now(), events)
      signup.replaceChildren(p.state === 'open' && p.register ? link('btn', T('ফ্রি রেজিস্ট্রেশন করুন', 'Register now (FREE)'), p.register)
        : el('p', 'note', p.state === 'open' ? T('রেজিস্ট্রেশন লিংক শিগগিরই আসছে', 'Registration link coming soon') : ended(p)), ...(p.record ? [recordBox(p.record)] : []))
      return p.state
    }
    if (signup) {
      const over = drawSignup([]) === 'over'
      const [rows, events] = await Promise.all([get('programs?select=*&is_active=eq.true').catch(() => []), over ? appEvents() : []])
      drawSignup(rows, events)
      return
    }
    const showNext = (all) => { const open = all.find((p) => p.state === 'open'); if (next && open) { next.querySelector('ul').replaceChildren(card(open)); next.hidden = false } }
    try {
      const [rows, events, posts] = await Promise.all([get('programs?select=*&is_active=eq.true'), list ? appEvents() : [], list ? get('announcements?select=*&is_active=eq.true&order=display_order.asc,created_at.desc') : []])
      const own = OWN.map((o) => ownCard(o, rows, bn, Date.now(), events)), programs = [...own, ...readPrograms(rows, Date.now(), events, bn)].sort(byDate)
      showNext(programs)
      if (!list) return
      fill('courses', programs.map(card), T('এখন কোনো কোর্স বা সেমিনার খোলা নেই।', 'No course or seminar is open right now.'))
      fill('news', readNews(posts, programs, own).map((n) => { const li = el('li'); const a = link('', '', n.link); a.append(el('span', 'h', n.title), el('span', 'st', [n.day ? day(n.day) : n.date, n.label].filter(Boolean).join(' · '))); li.append(a); return li }), T('এখন নতুন কোনো খবর নেই।', 'No news right now.'))
    } catch {
      const node = () => { const li = el('li', 'note', T('তালিকাটি এখন আনা যাচ্ছে না। ', 'The list cannot be loaded right now. ')); li.append(link('', T('একাডেমির সাইটে দেখুন', 'See it on the academy site'), ACADEMY)); return li }
      const own = OWN.map((o) => ownCard(o, [], bn)).sort(byDate)
      showNext(own)
      if (list) { fill('courses', [...own.map(card), node()]); fill('news', [node()]) }
    }
  }
  load()
}
