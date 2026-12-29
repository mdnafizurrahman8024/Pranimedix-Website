// Totals from the apps, without names: the short list on the PoultryMedix page and the cards with their windows on
// /results/. Numbers come straight from the database functions that the apps use too (PoultryMedix repository:
// care_results, dx_outbreak_summary, rx_use_summary). They give nothing for small groups, so nobody can be recognised.
// The form asks for data (submit_data_request); the owner decides in the admin panel.
import { DB, KEY } from '/posts.js'
import { WORDS, WHO } from '/app-names.js'

const bn = typeof document !== 'undefined' && document.documentElement.lang === 'bn'
const T = (b, e) => (bn ? b : e)
const num = (n) => Number(n).toLocaleString(bn ? 'bn-BD' : 'en-GB')
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
const rpc = (name, body = {}) => api(`rpc/${name}`, { method: 'POST', body: JSON.stringify(body) })
async function api(path, options = {}) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { ...options, headers: { apikey: KEY, 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(String(r.status))
  return r.json()
}
const known = (v) => typeof v === 'number' && Number.isFinite(v)

/** What people answered, ready to show: { text, big, count, bar }. Only what has enough answers. */
export function careLines(d) {
  const share = (text, value, count) => (known(value) ? [{ text, big: `${num(value)}%`, count, bar: value }] : [])
  return [
    ...share(T('ভেটের পরামর্শের পরে পাখি ভালো', 'Birds better after a vet consultation'), d.good, d.answered),
    ...share(T('১২ ঘণ্টায় ভেটের সাড়া', 'Vet replied within 12 hours'), d.replied_12h, d.help),
    ...share(T('রোগ যাচাইয়ের পরে পাখি ভালো', 'Birds better after a disease check'), d.checks_good, d.checks_answered),
    ...share(T('ভেট বা ল্যাব একই রোগ পেয়েছে', 'Vet or lab found the same disease'), d.same_disease, d.examined),
    ...(known(d.stars) ? [{ text: T('ভেটের রেটিং', 'Vet rating'), big: T(`৫-এ ${num(d.stars)}`, `${num(d.stars)} of 5`), count: d.ratings, bar: d.stars * 20 }] : []),
  ]
}
/** The same key in several rows becomes one line, the largest first. */
export function totals(rows, key, count = 'count') {
  const sums = new Map()
  for (const r of rows || []) if (r[key]) sums.set(r[key], (sums.get(r[key]) || 0) + Number(r[count] || 0))
  return [...sums].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n)
}

const sum = (rows) => rows.reduce((n, x) => n + x.n, 0)
/** The group of the WHO list a medicine belongs to, or 'none'. */
export const whoGroup = (name) => { const x = String(name).toLowerCase().replace(/sulpha/g, 'sulfa').replace(/amoxycillin/g, 'amoxicillin'); return Object.keys(WHO).find((g) => WHO[g].some((w) => x.includes(w))) || 'none' }
/** The medicine graphs of the app (its rules: src/lib/medicineUse.js there). Shares are unknown when a hidden small group could change them. */
export function medicineFacts(d) {
  const part = (key) => totals(d?.[key], 'key'), drugs = part('antibiotic'), named = drugs.filter((x) => x.name !== 'banned_other'), given = part('prescriber'), all = part('total').find((x) => x.name === 'antibiotic')?.n || 0
  const said = all - (given.find((x) => x.name === 'unknown')?.n || 0), noVet = sum(given.filter((x) => !['registered_vet', 'unknown'].includes(x.name))), atLeast = sum(given) < all
  return {
    all, drugs, given, banned: part('banned'), months: part('month').sort((a, b) => (a.name < b.name ? -1 : 1)), diseases: part('disease'), signs: part('sign'), districts: part('district'), sources: part('source'), birds: part('bird'), kinds: part('kind'), atLeast,
    noVet: said > 0 && given.some((x) => x.name !== 'unknown') && !(noVet === 0 && atLeast) ? Math.round(noVet / said * 100) : null,
    groups: [...Object.keys(WHO), 'none'].map((name) => ({ name, n: sum(named.filter((x) => whoGroup(x.name) === name)) })).filter((x) => x.n),
  }
}

const bar = (percent) => { const line = el('span', 'bar'), fill = el('i'); fill.style.width = `${Math.min(100, Math.max(0, percent))}%`; line.append(fill); line.setAttribute('aria-hidden', 'true'); return line }
const careList = (lines) => lines.map((x) => {
  const div = el('div'), dd = el('dd')
  dd.append(el('strong', '', x.big), el('small', '', T(`${num(x.count)}টি উত্তর থেকে`, `from ${num(x.count)} answers`)), bar(x.bar)); div.append(el('dt', '', x.text), dd); return div
})

function shortList(box) {
  rpc('care_results').then((d) => { const lines = careLines(d); if (!lines.length) return; box.querySelector('dl').replaceChildren(...careList(lines)); box.hidden = false }).catch(() => {}) // the page is complete without it
}

function cards(box) {
  const card = (id) => box.querySelector(`[data-card=${id}]`), win = (id) => document.getElementById(`w-${id}`)
  for (const b of box.querySelectorAll('[data-card]')) b.onclick = () => win(b.dataset.card).showModal()
  const big = (id, text, note) => { const b = card(id); b.querySelector('strong').textContent = text; if (note) b.querySelector('small').textContent = note }
  const soon = (id) => { card(id).classList.add('empty'); big(id, T('তথ্য জমছে', 'Collecting')) }
  const broken = (id) => { card(id).classList.add('empty'); big(id, T('এখন আনা যায়নি', 'Not available now')) }
  const word = (list) => (x) => (list[x.name] ? T(...list[x.name]) : x.name.replaceAll('_', ' '))
  let names = null, places = []
  const words = async () => {
    if (!names) names = Object.fromEntries((await api('diseases?select=slug,name_bn,name_en')).map((x) => [x.slug, [x.name_bn, x.name_en]]))
    if (bn && !places.length) places = await import('/places.js').then((m) => m.PLACES).catch(() => [])
  }
  const disease = (x) => word({ ...WORDS.diseases, ...names })(x)
  const district = (x) => places.find((p) => p[0].toLowerCase() === x.name.toLowerCase())?.[1] || x.name
  const month = (x) => new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${x.name}-15T00:00:00Z`))
  const drug = (x) => (x.name === 'banned_other' ? T('অন্য নিষিদ্ধ ওষুধ', 'Other banned medicine') : (bn && WORDS.medicines[x.name.toLowerCase()]) || x.name)

  /** One graph that folds; the first of a window stands open. */
  const graph = (title, list, name, { open = false, limit = 8, red = [] } = {}) => {
    if (!list.length) return []
    const box = el('details', 'graph'), ul = el('ul', 'bars'), top = Math.max(...list.map((x) => x.n)), rest = list.length > limit + 1 ? sum(list.slice(limit)) : 0
    for (const x of rest ? list.slice(0, limit) : list) { const li = el('li', red.includes(x.name) ? 'red' : ''), line = el('p'); line.append(el('span', '', name(x) + (red.includes(x.name) ? T(' (নিষিদ্ধ)', ' (banned)') : '')), el('b', '', num(x.n))); li.append(line, bar(x.n / top * 100)); ul.append(li) }
    if (rest) { const li = el('li'), line = el('p'); line.append(el('span', '', T('বাকি সব', 'All others')), el('b', '', num(rest))); li.append(line); ul.append(li) }
    box.open = open; box.append(el('summary', '', title), ul); return [box]
  }
  const facts = (list) => { const dl = el('dl', 'nums'); for (const [k, v] of list) { const div = el('div'); div.append(el('dt', '', k), el('dd', '', v)); dl.append(div) } return dl }
  const none = () => [el('p', '', T('এই উৎসে এখনো যথেষ্ট তথ্য নেই। অন্তত ৩ জনের তথ্য এলে দেখা যাবে।', 'Not enough data from this source yet. It shows once there are data of at least 3 people.'))]
  /** A window whose totals can be chosen by source and period, as in the app. */
  function live(id, read, draw) {
    const w = win(id), into = w.querySelector('.in'), pick = w.querySelector('.picks'), source = pick.elements.source, days = pick.elements.days
    let turn = 0
    const fill = async (first) => {
      const mine = ++turn; into.setAttribute('aria-busy', 'true')
      try {
        await words(); const got = await read(source.value, Number(days.value)); if (mine !== turn) return
        const parts = draw(got, first)
        if (first && !parts) { pick.hidden = true; return soon(id) }
        into.replaceChildren(...(parts || none()))
      } catch { if (first) { pick.hidden = true; broken(id) } if (mine === turn) into.replaceChildren(el('p', '', T('এখন আনা যাচ্ছে না। একটু পরে আবার দেখুন।', 'It cannot be loaded right now. Try again a little later.'))) } finally { if (mine === turn) into.removeAttribute('aria-busy') }
    }
    pick.onchange = () => fill(false); pick.onsubmit = (e) => e.preventDefault(); fill(true)
  }

  rpc('care_results').then((d) => {
    const lines = careLines(d); if (!lines.length) return soon('care')
    big('care', lines[0].big, lines[0].text)
    const dl = el('dl', 'got'); dl.append(...careList(lines)); win('care').querySelector('.in').replaceChildren(dl)
  }).catch(() => broken('care'))

  live('disease', (source, days) => rpc('dx_outbreak_summary', { p_days: days, p_source: source }), (found, first) => {
    if (!found.length) return null
    const list = totals(found, 'disease_slug', 'cases'), where = totals(found, 'district', 'cases')
    if (first) big('disease', num(sum(list)), T('রোগের খবর, গত ৬ মাসে', 'reports of disease in the last 6 months'))
    return [facts([[T('রোগের খবর', 'Reports'), num(sum(list))], [T('জেলা', 'Districts'), num(where.length)], [T('সরকারি অফিসে জানানো', 'Told to the livestock office'), num(found.reduce((n, r) => n + Number(r.escalated || 0), 0))]]),
      ...graph(T('কোন রোগ কত', 'Which disease'), list, disease, { open: true }), ...graph(T('কোন জেলায় কত', 'Which district'), where, district, { limit: 12 })]
  })

  live('medicine', (source, days) => rpc('rx_use_summary', { p_days: days, p_source: source }), (d, first) => {
    const m = medicineFacts(d); if (!m.all) return null
    if (first) big('medicine', num(m.all), T('অ্যান্টিবায়োটিক চিকিৎসা, গত ১ বছরে', 'antibiotic treatments in the last year'))
    return [facts([[T('চিকিৎসা', 'Treatments'), num(m.all)], [T('ভেট ছাড়া', 'Without a vet'), m.noVet === null ? T('তথ্য কম', 'Too few') : `${num(m.noVet)}%${m.atLeast ? '+' : ''}`], [T('নিষিদ্ধ ওষুধ', 'Banned medicines'), num(sum(m.banned))]]),
      ...graph(T('কোন অ্যান্টিবায়োটিক কতবার', 'Which antibiotic, how often'), m.drugs, drug, { open: true, red: m.banned.map((x) => x.name) }),
      ...graph(T('মানুষের চিকিৎসায় গুরুত্ব (WHO ২০২৪)', 'Importance for treating people (WHO 2024)'), m.groups, word(WORDS.tiers)),
      ...graph(T('কোন মাসে কতবার', 'By month'), m.months, month, { limit: 12 }),
      ...graph(T('ওষুধ কে দিয়েছেন', 'Who gave the medicine'), m.given, word(WORDS.prescribers)),
      ...graph(T('কোন রোগে', 'For which disease'), m.diseases, disease), ...graph(T('কোন লক্ষণে', 'By clinical sign'), m.signs, word(WORDS.signs)),
      ...graph(T('কোন জেলায়', 'By district'), m.districts, district, { limit: 12 }), ...graph(T('কোন পাখিতে', 'By type of bird'), m.birds, word(WORDS.birds)),
      ...graph(T('কোন উৎস থেকে', 'By source'), m.sources, word(WORDS.sources)), ...graph(T('সব ধরনের ওষুধ', 'All kinds of medicine'), m.kinds, word(WORDS.kinds))]
  })
}

function form(f) {
  const say = f.querySelector('.say'), send = f.querySelector('[type=submit]')
  const tell = (text, bad) => { say.textContent = text; say.classList.toggle('bad', !!bad); say.hidden = false }
  const WRONG = {
    name: T('আপনার নাম লিখুন।', 'Write your name.'), email: T('ইমেইল ঠিক নেই।', 'The email address is not right.'), phone: T('ফোন নম্বর ঠিক নেই।', 'The phone number is not right.'), role: T('আপনি কে, বেছে নিন।', 'Choose who you are.'),
    organization: T('প্রতিষ্ঠানের নাম লিখুন।', 'Write the name of your organisation.'), purpose: T('কী কাজে লাগবে, বেছে নিন।', 'Choose what it is for.'), details: T('অন্তত ২০ অক্ষরে লিখুন কী করবেন।', 'Write what you will do, in at least 20 characters.'),
    ethics: T('এথিক্স কমিটির নাম ও নম্বর লিখুন। না লাগলে কেন লাগবে না, লিখুন।', 'Write the ethics committee and number, or why it is not needed.'),
    days: T('কত দিনের তথ্য, বেছে নিন।', 'Choose the period.'), agreed: T('শর্তে টিক দিন।', 'Tick the conditions.'),
  }
  f.oninput = (e) => { e.target.removeAttribute('aria-invalid') }
  const wrong = (field) => { const x = f.elements[field]; tell(WRONG[field] || WRONG.name, true); x?.setAttribute('aria-invalid', 'true'); x?.focus() }
  f.onsubmit = async (e) => {
    e.preventDefault(); say.hidden = true
    const p = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()])); p.agreed = f.elements.agreed.checked
    const missing = ['name', 'role', 'email', 'organization', 'details', 'ethics'].find((k) => !p[k] || (k === 'details' && p[k].length < 20) || (k === 'ethics' && p[k].length < 3)) || (p.agreed ? '' : 'agreed')
    if (missing) return wrong(missing)
    send.disabled = true
    try {
      const got = await rpc('submit_data_request', { p })
      if (got.ok) {
        const done = el('p', 'done', T('আবেদন পৌঁছেছে। দেখে আপনাকে ইমেইলে জানাব।', 'Your request has arrived. We will answer by email.'))
        done.tabIndex = -1; done.setAttribute('role', 'status'); f.replaceChildren(done); done.focus()
      } else if (got.code === 'too_many') tell(T('আপনার আগের আবেদনগুলো এখনো দেখা হচ্ছে। একটু অপেক্ষা করুন।', 'Your earlier requests are still being read. Please wait a little.'), true)
      else wrong(got.field)
    } catch { tell(T('পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'Not sent. Check the internet and try again.'), true) } finally { send.disabled = false }
  }
}

if (typeof document !== 'undefined') {
  const list = document.getElementById('results'), figures = document.getElementById('figures'), ask = document.getElementById('data-form')
  if (list) shortList(list)
  if (figures) cards(figures)
  if (ask) form(ask)
  // The form keeps what was written; only its own cross closes it.
  for (const w of document.querySelectorAll('dialog.win')) w.onclick = (e) => { if (e.target.closest('.shut') || (e.target === w && !w.contains(ask))) w.close() }
  for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => document.getElementById(`w-${b.dataset.open}`).showModal()
  if (location.hash === '#request') document.getElementById('w-request')?.showModal()
}
