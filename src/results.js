// Totals from the apps, without names: the short list on the PoultryMedix page and the cards with their windows on
// /results/. Numbers come straight from the database functions that the apps use too (PoultryMedix repository:
// public_results brings all of them in one answer, for one month or for all time). They give nothing for small groups, so nobody can be recognised.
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

/** Every month from the first to the last with its count, also the empty ones; at most the last `most`. */
export function everyMonth(rows, last, most = 12) {
  const had = new Map((rows || []).map((x) => [x.key, Number(x.count) || 0])), out = []
  const first = [...had.keys()].sort()[0]
  if (!first) return out
  let [y, m] = last.split('-').map(Number)
  for (;;) {
    const name = `${y}-${String(m).padStart(2, '0')}`
    if (name < first || out.length >= most) return out
    out.unshift({ name, n: had.get(name) || 0 }); m -= 1; if (!m) { m = 12; y -= 1 }
  }
}
/** The four modes of the app in their fixed order, also those without anybody yet. */
export const MODES = ['farmer', 'vet_student', 'intern_vet', 'reg_vet']
export const modeCounts = (rows) => MODES.map((name) => ({ name, n: Number((rows || []).find((x) => x.key === name)?.count) || 0 }))
/** This month in Bangladesh, 'YYYY-MM'. */
export const thisMonth = (now = new Date()) => new Date(now.getTime() + 6 * 3600e3).toISOString().slice(0, 7)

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
  const when = (key, style = 'long') => new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { month: style, ...(style === 'long' ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(`${key}-15T00:00:00Z`))
  const month = (x) => when(x.name)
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
  const say = (text) => el('p', 'told', text)
  /** Columns by month: the number stands above, the month below; the chosen month is filled, the others are pale. */
  const columns = (title, rows, chosen) => {
    const list = everyMonth(rows, thisMonth())
    if (!list.some((x) => x.n)) return []
    const box = el('figure', 'cols'), ul = el('ul'), top = Math.max(...list.map((x) => x.n))
    for (const x of list) {
      const li = el('li', chosen && chosen !== x.name ? 'pale' : ''), i = el('i'); i.style.height = `${x.n / top * 100}%`
      const well = el('span', 'well'); well.append(i); well.setAttribute('aria-hidden', 'true'); li.title = `${month(x)}: ${num(x.n)}`
      li.append(el('b', '', num(x.n)), well, el('small', '', when(x.name, 'short'))); ul.append(li)
    }
    box.append(el('figcaption', '', title), ul); return [box]
  }
  const none = (text) => [el('p', '', text || T('এই সময়ে এখনো যথেষ্ট তথ্য নেই। অন্তত ৩ জনের তথ্য এলে দেখা যাবে।', 'Not enough data for this period yet. It shows once there are data of at least 3 people.'))]
  const MODE = { farmer: T('খামারি', 'Farmers'), vet_student: T('ভেট শিক্ষার্থী', 'Vet students'), intern_vet: T('ইন্টার্ন ভেট', 'Intern vets'), reg_vet: T('রেজিস্টার্ড ভেট', 'Registered vets') }
  const CALL = { video: T('ভিডিও কল', 'Video calls'), audio: T('অডিও কল', 'Audio calls'), other: T('অন্যভাবে', 'Another way') }
  const part = (rows, names, keys) => keys.map((k) => ({ name: k, n: Number((rows || []).find((x) => x.key === k)?.count) || 0 })).filter((x) => x.n || names === MODE)
  /** The months as small columns in the card itself; the numbers are in the window. */
  const mini = (id, rows) => {
    const list = everyMonth(rows, thisMonth()), top = Math.max(...list.map((x) => x.n)); card(id).querySelector('.mini')?.remove()
    if (list.length < 2 || !top) return
    const span = el('span', 'mini'); span.setAttribute('aria-hidden', 'true')
    for (const x of list) { const i = el('i', pick.value && pick.value !== x.name ? 'pale' : ''); i.style.height = `${Math.max(4, x.n / top * 100)}%`; span.append(i) }
    card(id).append(span)
  }
  const both = (a, b) => [...new Set([...(a || []), ...(b || [])].map((x) => x.key))].map((key) => ({ key, count: sum(totals([...(a || []), ...(b || [])].filter((x) => x.key === key), 'key')) }))
  const inWindow = (id) => win(id).querySelector('.in')

  const pick = document.getElementById('when').elements.month
  const asked = new Map()
  /** Each month and source is asked once per visit. */
  const read = (source = 'all') => {
    const key = `${pick.value}|${source}`
    if (!asked.has(key)) asked.set(key, rpc('public_results', { p_month: pick.value || null, p_source: source }).then((d) => { if (!d.ok) throw new Error(d.code); return d }).catch((e) => { asked.delete(key); throw e }))
    return asked.get(key)
  }
  const period = () => (pick.value ? when(pick.value) : T('শুরু থেকে আজ পর্যন্ত', 'from the start until today'))
  const count = (id, n, note, parts) => { card(id).classList.toggle('empty', false); big(id, num(n), note); inWindow(id).replaceChildren(...parts) }

  const draw = {
    users(d) {
      const n = d.totals.users || 0, list = modeCounts(d.parts.users), most = [...list].sort((a, b) => b.n - a.n)[0]
      count('users', n, pick.value ? T('জন নতুন যুক্ত হয়েছেন', 'new people joined') : T('জন অ্যাপে যুক্ত', 'people in the app'), [
        say(n ? T(`${period()}: ${num(n)} জন। সবচেয়ে বেশি ${MODE[most.name]}, ${num(most.n)} জন।`, `${num(n)} people, ${period()}. The largest group: ${MODE[most.name].toLowerCase()}, ${num(most.n)}.`) : T(`${period()}: নতুন কেউ যুক্ত হননি।`, `${period()}: nobody new joined.`)),
        facts(list.map((x) => [MODE[x.name], num(x.n)])),
        ...(n ? graph(T('কোন মোডে কত জন', 'People by mode'), list, (x) => MODE[x.name], { open: true }) : []),
        ...columns(T('কোন মাসে কত জন যুক্ত হয়েছেন', 'People who joined, by month'), d.months.users, pick.value)])
    },
    care_calls(d) {
      const n = d.totals.consults || 0, free = d.totals.free_calls || 0, rx = d.totals.consult_rx || 0
      count('care_calls', n, T('ভেটের পরামর্শ হয়েছে', 'consultations with a vet'), [
        say(T(`${period()}: ভেটের সঙ্গে ${num(n)}টি পরামর্শ, সঙ্গে ${num(free)}টি ফ্রি ফলো-আপ কল।`, `${num(n)} consultations with a vet and ${num(free)} free follow-up calls, ${period()}.`)),
        facts([[T('পরামর্শ', 'Consultations'), num(n)], [T('ফ্রি ফলো-আপ', 'Free follow-ups'), num(free)], [T('কলের পরে প্রেসক্রিপশন', 'Prescriptions after calls'), num(rx)]]),
        ...graph(T('কীভাবে কথা হয়েছে', 'How they talked'), part(d.parts.consults, CALL, ['video', 'audio', 'other']), (x) => CALL[x.name], { open: true }),
        ...columns(T('কোন মাসে কত পরামর্শ', 'Consultations by month'), d.months.consults, pick.value)])
    },
    rx(d) {
      const wrote = d.totals.rx_written || 0, seen = d.totals.rx_checked || 0
      count('rx', wrote + seen, T('লেখা ও যাচাই মিলিয়ে', 'written and checked'), [
        say(T(`${period()}: ভেট লিখেছেন ${num(wrote)}টি, ব্যবহারকারীরা অ্যাপে যাচাই করেছেন ${num(seen)}টি।`, `Vets wrote ${num(wrote)} and users checked ${num(seen)} in the app, ${period()}.`)),
        facts([[T('ভেট লিখেছেন', 'Written by vets'), num(wrote)], [T('অ্যাপে যাচাই', 'Checked in the app'), num(seen)]]),
        ...graph(T('কে লিখেছেন', 'Who wrote them'), modeCounts(d.parts.rx_written).filter((x) => x.n), (x) => MODE[x.name], { open: true }),
        ...columns(T('কোন মাসে কত লেখা', 'Written by month'), d.months.rx_written, pick.value), ...columns(T('কোন মাসে কত যাচাই', 'Checked by month'), d.months.rx_checked, pick.value)])
    },
    care(d) {
      const lines = careLines(d.care || {}); if (!lines.length) return soon('care')
      card('care').classList.remove('empty'); big('care', lines[0].big, lines[0].text)
      const dl = el('dl', 'got'); dl.append(...careList(lines)); inWindow('care').replaceChildren(dl)
    },
    disease(d, first) {
      const checks = d.totals.checks || 0, list = totals(d.disease, 'disease_slug', 'cases'), where = totals(d.disease, 'district', 'cases')
      if (first) { if (list.length) { card('disease').classList.remove('empty'); big('disease', num(sum(list)), T('রোগের খবর এসেছে', 'reports of disease')) } else soon('disease') }
      const tried = T(`${period()}: অ্যাপে ${num(checks)} বার রোগ যাচাই হয়েছে।`, `The disease check was used ${num(checks)} times, ${period()}.`)
      if (!list.length) return [say(tried), ...none()]
      return [say(`${tried} ${T(`সবচেয়ে বেশি ${disease(list[0])}, ${num(list[0].n)}টি।`, `Most reported: ${disease(list[0])}, ${num(list[0].n)}.`)}`),
        facts([[T('রোগের খবর', 'Reports'), num(sum(list))], [T('জেলা', 'Districts'), num(where.length)], [T('সরকারি অফিসে জানানো', 'Told to the livestock office'), num(d.disease.reduce((n, x) => n + Number(x.escalated || 0), 0))]]),
        ...graph(T('কোন রোগ কত', 'Which disease'), list, disease, { open: true }), ...graph(T('কোন জেলায় কত', 'Which district'), where, district, { limit: 12 }),
        ...columns(T('কোন মাসে কত খবর', 'Reports by month'), d.months.disease, pick.value)]
    },
    medicine(d, first) {
      const m = medicineFacts(d.medicine)
      if (first) { if (m.all) { card('medicine').classList.remove('empty'); big('medicine', num(m.all), T('অ্যান্টিবায়োটিক চিকিৎসা', 'antibiotic treatments')) } else soon('medicine') }
      if (!m.all) return none()
      return [say(T(`${period()}: ${num(m.all)}টি চিকিৎসায় অ্যান্টিবায়োটিক।`, `Antibiotics in ${num(m.all)} treatments, ${period()}.`) + (m.drugs.length ? ` ${T(`সবচেয়ে বেশি ${drug(m.drugs[0])}, ${num(m.drugs[0].n)} বার।`, `Most used: ${drug(m.drugs[0])}, ${num(m.drugs[0].n)} times.`)}` : '')),
        facts([[T('চিকিৎসা', 'Treatments'), num(m.all)], [T('ভেট ছাড়া', 'Without a vet'), m.noVet === null ? T('তথ্য কম', 'Too few') : `${num(m.noVet)}%${m.atLeast ? '+' : ''}`], [T('নিষিদ্ধ ওষুধ', 'Banned medicines'), num(sum(m.banned))]]),
        ...graph(T('কোন অ্যান্টিবায়োটিক কতবার', 'Which antibiotic, how often'), m.drugs, drug, { open: true, red: m.banned.map((x) => x.name) }),
        ...graph(T('মানুষের চিকিৎসায় গুরুত্ব (WHO ২০২৪)', 'Importance for treating people (WHO 2024)'), m.groups, word(WORDS.tiers)),
        ...(pick.value ? [] : graph(T('কোন মাসে কতবার', 'By month'), m.months, month, { limit: 12 })),
        ...graph(T('ওষুধ কে দিয়েছেন', 'Who gave the medicine'), m.given, word(WORDS.prescribers)),
        ...graph(T('কোন রোগে', 'For which disease'), m.diseases, disease), ...graph(T('কোন লক্ষণে', 'By clinical sign'), m.signs, word(WORDS.signs)),
        ...graph(T('কোন জেলায়', 'By district'), m.districts, district, { limit: 12 }), ...graph(T('কোন পাখিতে', 'By type of bird'), m.birds, word(WORDS.birds)),
        ...graph(T('কোন উৎস থেকে', 'By source'), m.sources, word(WORDS.sources)), ...graph(T('সব ধরনের ওষুধ', 'All kinds of medicine'), m.kinds, word(WORDS.kinds))]
    },
  }

  let turn = 0
  const away = () => el('p', '', T('এখন আনা যাচ্ছে না। একটু পরে আবার দেখুন।', 'It cannot be loaded right now. Try again a little later.'))
  /** The cards and all windows for the chosen month. */
  async function show() {
    const mine = ++turn; box.setAttribute('aria-busy', 'true')
    try {
      const d = await read(); await words().catch(() => { names = {} }); if (mine !== turn) return
      mini('users', d.months.users); mini('care_calls', d.months.consults); mini('rx', both(d.months.rx_written, d.months.rx_checked)); mini('disease', d.months.disease); if (!pick.value) mini('medicine', d.medicine?.month)
      else card('medicine').querySelector('.mini')?.remove()
      if (pick.length === 1) for (const x of everyMonth([{ key: d.first || thisMonth(), count: 1 }], thisMonth(), 24).reverse()) pick.add(new Option(month(x), x.name))
      for (const id of ['users', 'care_calls', 'rx', 'care']) draw[id](d)
      for (const id of ['disease', 'medicine']) { win(id).querySelector('select').value = 'all'; inWindow(id).replaceChildren(...draw[id](d, true)) }
    } catch { if (mine === turn) for (const b of box.querySelectorAll('[data-card]')) { broken(b.dataset.card); inWindow(b.dataset.card).replaceChildren(away()) } } finally { if (mine === turn) box.removeAttribute('aria-busy') }
  }
  pick.onchange = show; pick.form.onsubmit = (e) => e.preventDefault()
  for (const id of ['disease', 'medicine']) {
    const source = win(id).querySelector('select'), into = inWindow(id); source.form.onsubmit = (e) => e.preventDefault()
    source.onchange = async () => {
      const mine = `${turn}|${source.value}`; into.setAttribute('aria-busy', 'true')
      const parts = await read(source.value).then((d) => draw[id](d), () => [away()])
      if (mine === `${turn}|${source.value}`) { into.replaceChildren(...parts); into.removeAttribute('aria-busy') }
    }
  }
  show()
}

/** The short row of numbers on the other pages: only what has grown enough to tell something. */
export const ENOUGH = 10
export function strip(d) {
  const t = d?.totals || {}, reports = sum(totals(d?.disease, 'disease_slug', 'cases'))
  return [[T('অ্যাপ ব্যবহারকারী', 'App users'), t.users], [T('ভেটের পরামর্শ', 'Vet consultations'), t.consults], [T('প্রেসক্রিপশন', 'Prescriptions'), (t.rx_written || 0) + (t.rx_checked || 0)], [T('রোগের খবর', 'Disease reports'), reports]].filter(([, n]) => n >= ENOUGH)
}
function shortRow(box) {
  rpc('public_results', {}).then((d) => { const list = strip(d); if (!d.ok || !list.length) return; const dl = box.querySelector('dl'); for (const [text, n] of list) { const div = el('div'); div.append(el('dt', '', text), el('dd', '', num(n))); dl.append(div) } box.hidden = false }).catch(() => {}) // the page is complete without it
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
  const row = document.getElementById('grown'); if (row) shortRow(row)
  if (ask) form(ask)
  // The form keeps what was written; only its own cross closes it.
  for (const w of document.querySelectorAll('dialog.win')) w.onclick = (e) => { if (e.target.closest('.shut') || (e.target === w && !w.contains(ask))) w.close() }
  for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => document.getElementById(`w-${b.dataset.open}`).showModal()
  if (location.hash === '#request') document.getElementById('w-request')?.showModal()
}
