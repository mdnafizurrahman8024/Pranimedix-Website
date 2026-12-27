// Visitors' ratings and comments: the moving cards on the home page, and the form and the full list on /reviews/.
// The database decides what is shown at once and what waits for the admin: 202701020001 and 202701020002 in the PoultryMedix repository.
import { DB, KEY } from '/posts.js'

const bn = document.documentElement.lang === 'bn'
const T = (b, e) => (bn ? b : e)
const WHO = { farmer: T('খামারি', 'Farmer'), vet: T('ভেটেরিনারিয়ান', 'Veterinarian'), student: T('শিক্ষার্থী', 'Student'), other: '' }
const num = (n) => Number(n).toLocaleString(bn ? 'bn-BD' : 'en-GB')
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>'

function stars(rating) {
  const s = el('span', 'rated')
  s.setAttribute('role', 'img'); s.setAttribute('aria-label', T(`৫-এর মধ্যে ${num(rating)}`, `${rating} out of 5`))
  s.innerHTML = STAR.repeat(5)
  for (const x of [...s.children].slice(rating)) x.classList.add('off')
  return s
}
// ---- Places: the list comes only when a card or the form needs it ----
let places
const loadPlaces = () => (places ||= import('/places.js').then((m) => m.PLACES).catch(() => { places = null; return [] }))
const OUTSIDE = ['Outside', 'বাংলাদেশের বাইরে', []]
const same = (a, b) => a.normalize('NFC').trim().toLowerCase() === b.normalize('NFC').trim().toLowerCase()
const pick = (list, text) => list.find((x) => same(x[0], text) || same(x[1], text))
const label = (x) => (x[0] === 'Outside' ? T(x[1], 'Outside Bangladesh') : T(x[1], x[0]))
function placeName(list, r) {
  const d = pick([...list, OUTSIDE], r.district || ''); if (!d) return ''
  const u = r.upazila && pick(d[2], r.upazila)
  return [u && label(u), label(d)].filter(Boolean).join(', ')
}

// ---- Pictures: each one is fetched when its card comes near the screen ----
const pictures = new Map()
const picture = (id) => { if (!pictures.has(id)) pictures.set(id, api(`site_review_photos?select=data&review_id=eq.${id}`).then((x) => x[0]?.data || '')); return pictures.get(id) }
const fetchInto = (b) => picture(b.dataset.photo).then((data) => { if (!data) throw new Error('no picture'); b.dataset.zoom = data; b.firstChild.src = data }).catch(() => b.replaceWith(face(b.dataset.name)))
const near = new IntersectionObserver((seen) => {
  for (const s of seen) if (s.isIntersecting) { near.unobserve(s.target); for (const b of s.target.matches('[data-photo]') ? [s.target] : s.target.querySelectorAll('[data-photo]')) fetchInto(b) }
}, { rootMargin: '300px' })
const watch = (box) => { for (const b of box.querySelectorAll('[data-photo]:not([data-zoom])')) near.observe(b) }
/** A long comment shows its first lines; a button opens the rest. */
const shorten = (box) => {
  for (const q of box.querySelectorAll('blockquote')) if (q.scrollHeight > q.clientHeight + 2 && !q.nextElementSibling?.matches('.whole')) {
    const b = el('button', 'whole', T('আরও দেখুন', 'See more')); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); q.after(b)
  }
}
document.addEventListener('click', (e) => { // here, because the copies in the moving strip have the button too
  const b = e.target.closest('.whole'); if (!b) return
  document.dispatchEvent(new Event('hold'))
  const on = b.closest('.voice').classList.toggle('open'); b.setAttribute('aria-expanded', String(on)); b.textContent = on ? T('কম দেখুন', 'See less') : T('আরও দেখুন', 'See more')
})
const hasPhoto = (r) => (Array.isArray(r.photo) ? r.photo.length > 0 : !!r.photo)

// ---- Languages: a comment stays as it was written; a translation is shown only when a reader asks ----
const ROMAN = /^(ami|amar|amader|apni|apnar|apnader|achhe|nai|hoy|hoi|hoye|hobe|kore|korte|korbo|koren|korechi|valo|bhalo|vhalo|khub|onek|kintu|ebong|jonno|jonne|theke|diye|niye|ekta|eta|egulo|jodi|tahole|parbe|lage|laglo|lagse|shob|dorkar|dhonnobad|sundor|chai|shikhte|bujhte)$/
/** 'bn', 'en', 'roman' (Bangla in English letters), or '' when there is nothing to translate. */
function languageOf(text) {
  const bangla = (text.match(/[ঀ-৿]/g) || []).length, words = text.toLowerCase().match(/[a-z]+/g) || [], latin = words.join('').length
  if (!bangla && latin < 2) return ''
  if (bangla * 2 >= latin) return 'bn'
  const known = words.filter((w) => ROMAN.test(w)).length
  return known > 1 || (known && words.length < 5) ? 'roman' : 'en'
}
const written = new Map() // review id: its own words
const WRITTEN = { bn: T('বাংলায় লেখা', 'Written in Bangla'), en: T('ইংরেজিতে লেখা', 'Written in English'), roman: T('ইংরেজি হরফে বাংলা', 'Bangla in English letters') }
const SEE = { bn: T('বাংলা অনুবাদ দেখুন', 'See Bangla translation'), en: T('ইংরেজি অনুবাদ দেখুন', 'See English translation') }
// The browser translates by itself where it can (Chrome and Edge): free, without a key, and the words stay on the device.
// Safari, Firefox and older phones get a link to Google Translate, as do Bangla words in English letters.
const PAIR = { bn: { sourceLanguage: 'en', targetLanguage: 'bn' }, en: { sourceLanguage: 'bn', targetLanguage: 'en' } }
const inTime = (work, ms) => Promise.race([work, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))])
const can = {}, translators = {}
const checked = Promise.all(['bn', 'en'].map(async (to) => {
  try { can[to] = 'Translator' in window && await inTime(Translator.availability(PAIR[to]), 1500) !== 'unavailable' } catch { can[to] = false }
}))
async function translation(text, to, wait) {
  translators[to] ||= Translator.create({ ...PAIR[to], monitor: (m) => m.addEventListener('downloadprogress', (e) => { if (e.loaded < 1) wait() }) })
  try { return await inTime(translators[to].then((t) => t.translate(text)), 60000) } catch (e) { translators[to] = null; throw e }
}
function googleLink(text, to) {
  const a = el('a', '', T('Google Translate-এ দেখুন', 'Open in Google Translate'))
  a.href = `https://translate.google.com/?${new URLSearchParams({ sl: 'auto', tl: to, text, op: 'translate' })}`; a.target = '_blank'; a.rel = 'noopener'
  return a
}
function languageBar(r) {
  const from = languageOf(r.comment); if (!from) return ''
  const to = from === 'roman' ? T('bn', 'en') : from === 'bn' ? 'en' : 'bn', bar = el('p', 'tongue')
  written.set(r.id, r.comment); bar.append(el('span', '', WRITTEN[from]))
  if (from === 'roman' || !can[to]) { bar.append(googleLink(r.comment, to)); return bar }
  const b = el('button', '', SEE[to]); b.type = 'button'; Object.assign(b.dataset, { id: r.id, from, to }); bar.append(b)
  return bar
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.tongue button'); if (!b || b.disabled) return
  const { id, from, to } = b.dataset, li = b.closest('.voice'), text = li.querySelector('blockquote'), told = b.previousSibling
  const show = (words, lang, on) => { text.textContent = words; text.lang = lang; li.classList.toggle('translated', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? T('মূল লেখা দেখুন', 'See the original') : SEE[to]; told.textContent = on ? T('ব্রাউজারের অনুবাদ', 'Translated by your browser') : WRITTEN[from] }
  document.dispatchEvent(new Event('hold')) // the moving cards wait while someone reads
  if (b.getAttribute('aria-pressed') === 'true') return show(written.get(id), from, false)
  b.disabled = true; b.textContent = T('অনুবাদ হচ্ছে…', 'Translating…'); text.setAttribute('aria-live', 'polite')
  try { const words = await translation(written.get(id), to, () => { b.textContent = T('ভাষাটি নামছে, শুধু প্রথমবার…', 'Getting the language, first time only…') }); b.disabled = false; show(words, to, true) } catch {
    can[to] = false // from now on, links
    for (const x of document.querySelectorAll(`.tongue button[data-to=${to}]:not([aria-pressed=true])`)) { const a = googleLink(written.get(x.dataset.id), to); a.tabIndex = x.tabIndex; x.replaceWith(a); if (x === b && !b.closest('[aria-hidden]')) a.focus({ preventScroll: true }) }
  }
})

// ---- Without a picture, the first letter of the name stands in its place; titles such as Md and Dr are left out ----
const TITLES = /^(md|mohd|mohammad|muhammad|mst|mosammat|dr|prof|engr|mr|mrs|ms|মো|মোঃ|মোহাম্মদ|মুহাম্মদ|মোছা|মোছাঃ|মোসাঃ|ডা|ডাঃ|ড|ডঃ)[.:।]?$/i
const PERSON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-4 3.4-6 7-6s6.4 2 7 6"/></svg>'
function face(name) {
  const n = el('span', 'face'), all = name.trim().split(/\s+/).filter(Boolean), words = all.filter((w) => !TITLES.test(w)), use = words.length ? words : all
  const first = (w) => new Intl.Segmenter('bn').segment(w)[Symbol.iterator]().next().value.segment
  n.setAttribute('aria-hidden', 'true')
  if (use.length) n.textContent = first(use[0]).toUpperCase(); else n.innerHTML = PERSON
  return n
}

// ---- The review this browser has sent: its card and the buttons offer to change it ----
let own = null, asked = null
const isOwn = (r) => !!own && ['name', 'who', 'rating', 'comment', 'district', 'upazila'].every((k) => (r[k] ?? '') === (own[k] ?? ''))
function loadOwn() {
  const key = store.get()
  return (asked = (key ? api('rpc/my_site_review', { p_key: key }) : Promise.resolve(null)).then((r) => {
    own = r
    for (const n of document.querySelectorAll('[data-own]')) { n.dataset.first ||= n.textContent; n.textContent = r ? n.dataset.own : n.dataset.first }
    return r
  }))
}

function card(r, list) {
  const li = el('li', 'voice'), foot = el('p'), time = el('time', '', new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(r.created_at)))
  time.dateTime = r.created_at.slice(0, 10)
  if (hasPhoto(r)) {
    const b = el('button', 'pic'); b.type = 'button'; b.dataset.photo = r.id; b.dataset.name = r.name
    b.setAttribute('aria-label', T('ছবি বড় করে দেখুন', 'Enlarge the picture')); b.append(Object.assign(new Image(), { alt: '' })); li.append(b)
  } else li.append(face(r.name))
  const body = el('div', 'words'), text = el('blockquote', '', r.comment), place = placeName(list, r)
  if (r.rating) body.append(stars(r.rating))
  text.lang = languageOf(r.comment) === 'en' ? 'en' : 'bn'
  foot.append(el('b', '', r.name || T('একজন দর্শনার্থী', 'A visitor')))
  if (WHO[r.who]) foot.append(el('span', '', WHO[r.who]))
  if (place) foot.append(el('span', '', place))
  foot.append(time); if (r.comment) body.append(text, languageBar(r))
  let own = ''
  if (isOwn(r)) { own = el('p', 'own'); const a = el('a', '', T('বদলান বা মুছুন', 'Edit or delete')); a.href = T('', '/en') + '/reviews/#review-form'; own.append(el('span', 'yours', T('আপনার মতামত', 'Your feedback')), a) }
  foot.className = 'by'; body.append(foot, own); li.append(body)
  return li
}

async function api(path, body) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { apikey: KEY, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) })
  const out = await r.json().catch(() => null)
  if (!r.ok) throw new Error(out?.message || String(r.status))
  return out
}
const COLUMNS = 'select=id,name,who,rating,comment,district,upazila,created_at,photo:site_review_photos(review_id)&status=eq.shown&order=created_at.desc'
/** Cards need words or a picture; bare ratings are in the total. */
async function load(limit) {
  if (!asked) loadOwn()
  await Promise.all([checked, asked.catch(() => {})])
  const [rows, sum] = await Promise.all([api(`site_reviews?${COLUMNS}&limit=${limit}`), api('rpc/site_review_summary', {})])
  const cards = rows.filter((r) => r.comment || hasPhoto(r))
  return { cards, sum, list: cards.some((r) => r.district) ? await loadPlaces() : [] }
}

function total(box, s) {
  if (!s.ratings) return box.replaceChildren(el('span', '', T('এখনো কেউ রেটিং দেননি।', 'No ratings yet.')))
  const mean = (n) => Number(n).toLocaleString(bn ? 'bn-BD' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  box.replaceChildren(el('b', '', mean(s.average)), stars(Math.round(s.average)), el('span', '', T(`৫-এর মধ্যে গড় রেটিং। ${num(s.ratings)} জন রেটিং দিয়েছেন।`, `average out of 5, from ${num(s.ratings)} ${s.ratings === 1 ? 'person' : 'people'}`)))
}

/** Three or more cards drift by themselves. A finger stops them and can push them along; they go on 8 seconds after it lets go. */
function drift(section, track, pause) {
  const strip = track.parentElement, own = [...track.children], calm = matchMedia('(prefers-reduced-motion: reduce)')
  const ends = new AbortController(), { signal } = ends // everything below stops when the cards are drawn anew
  section.classList.add('moving'); strip.scrollLeft = 0; pause.hidden = false; shorten(track)
  const sets = Math.max(1, Math.ceil(screen.width / track.offsetWidth)), time = own.length * 9 * sets // few cards are repeated until they fill a wide screen
  for (let i = 1; i < sets * 2; i++) for (const li of own) { const twin = li.cloneNode(true); twin.setAttribute('aria-hidden', 'true'); for (const b of twin.querySelectorAll('button, a')) b.tabIndex = -1; track.append(twin) }
  track.style.setProperty('--time', `${time}s`)
  let timer, firm = false // firm: stopped on purpose, so only the button starts it again
  const still = () => section.classList.contains('still')
  const stop = (on) => {
    clearTimeout(timer); firm ||= on
    if (calm.matches || still()) return
    const x = -new DOMMatrixReadOnly(getComputedStyle(track).transform).m41
    section.classList.add('still'); strip.scrollLeft = x; pause.textContent = T('আবার চালান', 'Move again')
  }
  const run = () => {
    clearTimeout(timer); firm = false; const half = track.offsetWidth / 2
    track.style.animationDelay = `${-(strip.scrollLeft % half) / half * time}s`
    section.classList.remove('still'); strip.scrollLeft = 0; pause.textContent = T('থামান', 'Pause')
  }
  const later = () => { if (still() && !firm) { clearTimeout(timer); timer = setTimeout(run, 8000) } }
  pause.onclick = () => (still() ? run() : stop(true))
  document.addEventListener('hold', () => stop(true), { signal })
  strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') stop(false) }, { signal })
  strip.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { stop(false); later() } }, { signal, passive: true })
  strip.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(true) }, { signal })
  for (const name of ['touchend', 'touchcancel', 'scroll']) strip.addEventListener(name, later, { signal, passive: true })
  section.endDrift = () => { ends.abort(); clearTimeout(timer); section.classList.remove('moving', 'still'); track.style.animationDelay = ''; strip.scrollLeft = 0; pause.hidden = true; pause.textContent = T('থামান', 'Pause'); section.endDrift = null }
}

async function home(section) {
  const track = section.querySelector('.voices'), pause = section.querySelector('.pause')
  try {
    const { cards, sum, list } = await load(40), rows = cards.slice(0, 12)
    total(section.querySelector('.total'), sum)
    if (rows.length) track.replaceChildren(...rows.map((r) => card(r, list)))
    section.hidden = false; section.querySelector('.every').hidden = rows.length < 3
    if (rows.length > 2) drift(section, track, pause); else shorten(track)
    near.observe(section) // the moving cards get their pictures together
  } catch { /* without the database the section stays away */ }
}

// ---- /reviews/ ----
const STEP = 12
let whole = location.hash === '#all' // the feedback page: every comment in a list, or the newest in the moving strip
async function showAll(page) {
  const section = page.querySelector('#all'), box = section.querySelector('.voices'), more = section.querySelector('.further'), every = section.querySelector('.every')
  try {
    const { cards: rows, sum, list } = await load(400), make = (r) => card(r, list)
    total(page.querySelector('.total'), sum)
    const draw = () => {
      section.endDrift?.()
      const moves = !whole && rows.length > 2
      box.replaceChildren(...rows.slice(0, STEP).map(make))
      if (!rows.length) box.append(el('li', 'note', T('এখনো কেউ মন্তব্য লেখেননি। প্রথমটি আপনার হোক।', 'No comments yet. Yours can be the first.')))
      if (moves) { drift(section, box, section.querySelector('.pause')); near.observe(section) } else { shorten(box); watch(box) }
      every.hidden = rows.length < 3; every.textContent = whole ? T('কম দেখুন', 'Show fewer') : T('সব দেখুন', 'See all')
      more.hidden = moves || rows.length <= STEP
    }
    draw()
    every.onclick = () => { whole = !whole; draw() }
    more.onclick = () => { const from = box.children.length; box.append(...rows.slice(from, from + STEP).map(make)); shorten(box); watch(box); more.hidden = box.children.length >= rows.length; box.children[from].tabIndex = -1; box.children[from].focus({ preventScroll: true }) }
  } catch { box.replaceChildren(el('li', 'note', T('মন্তব্যগুলো এখন আনা যাচ্ছে না। একটু পরে আবার দেখুন।', 'The comments cannot be loaded right now. Please look again later.'))) }
  box.removeAttribute('aria-busy')
}

// ---- Choosing a place. The academy's zsa-reviews.js has the same picker() and placeRows() ----
/** A box to type in, with a button that opens the whole list. items(): rows of [name, the same name in the other language, old spelling]. */
function picker(input, items, words) {
  const wrap = document.createElement('div'), open = document.createElement('button'), list = document.createElement('ul')
  const plain = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/[\s.'’()-]/g, '')
  let rows = [], shown = [], at = -1, silent = false
  wrap.className = 'picker'; input.before(wrap); wrap.append(input, open, list)
  open.type = 'button'; open.tabIndex = -1; open.setAttribute('aria-label', words.open)
  open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  list.id = `${input.id}-list`; list.hidden = true; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', words.name); list.setAttribute('data-no-i18n', '')
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id, autocomplete: 'off' })) input.setAttribute(k, v)
  const exact = () => rows.find((r) => r.some((x) => x && plain(x) === plain(input.value)))
  const matches = () => {
    const want = plain(input.value), start = rows.filter((r) => r.some((x) => plain(x).startsWith(want)))
    return [...start, ...rows.filter((r) => !start.includes(r) && r.some((x) => plain(x).includes(want)))]
  }
  function mark(i) {
    at = i
    ;[...list.children].forEach((li, n) => li.classList.toggle('on', n === i))
    const li = list.children[i]
    if (!li) return input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-activedescendant', li.id)
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight
  }
  function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); mark(-1) }
  async function show(all) {
    rows = await items()
    if (input.disabled) return
    const now = exact()
    shown = all || now || !plain(input.value) ? rows : matches()
    list.replaceChildren(...shown.map((r, i) => {
      const li = document.createElement('li'), other = document.createElement('small')
      li.id = `${list.id}-${i}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(r === now)); other.textContent = r[1]
      li.append(r[0], other); li.onclick = () => choose(r)
      return li
    }))
    if (!shown.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = words.none; list.append(li) }
    const fresh = list.hidden
    list.hidden = false; input.setAttribute('aria-expanded', 'true'); list.scrollTop = 0
    mark(now ? shown.indexOf(now) : plain(input.value) && shown.length ? 0 : -1)
    if (fresh) (matchMedia('(pointer: coarse)').matches ? wrap : list).scrollIntoView({ block: matchMedia('(pointer: coarse)').matches ? 'start' : 'nearest' }) // the phone's keyboard covers the lower half
  }
  function choose(r) {
    const changed = input.value !== r[0]
    input.value = r[0]; close()
    if (changed) { silent = true; input.dispatchEvent(new Event('input', { bubbles: true })); silent = false }
  }
  /** Leaving the box: a name typed in the other language, or the only one that fits, becomes the choice. */
  function leave() {
    close()
    if (!plain(input.value) || !rows.length) return
    const fits = matches(), r = exact() || (fits.length === 1 && fits[0])
    if (r) choose(r)
  }
  input.addEventListener('focus', () => show())
  input.addEventListener('click', () => { if (list.hidden) show() })
  input.addEventListener('input', () => { if (!silent) show() })
  input.addEventListener('blur', leave)
  input.addEventListener('keydown', (e) => {
    const down = e.key === 'ArrowDown'
    if (down || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) show(); else if (shown.length) mark(at < 0 ? (down ? 0 : shown.length - 1) : (at + (down ? 1 : -1) + shown.length) % shown.length) }
    else if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); if (shown[at]) choose(shown[at]) }
    else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); close() }
  })
  list.addEventListener('mousedown', (e) => e.preventDefault()) // the box keeps the focus while the list is used
  open.addEventListener('mousedown', (e) => e.preventDefault())
  open.onclick = () => { if (list.hidden) show(true); else close() }
  document.addEventListener('pointerdown', (e) => { if (!list.hidden && !wrap.contains(e.target)) leave() })
}
const OLD = { Barishal: 'Barisal', Bogura: 'Bogra', Chattogram: 'Chittagong', Cumilla: 'Comilla', Jashore: 'Jessore' }
/** Names in the reader's alphabet; the city corporation comes first and "outside Bangladesh" last. */
function placeRows(list, name, lang) {
  const rank = (x) => (x[0] === 'City Corporation' ? 0 : x[0] === 'Outside' ? 2 : 1)
  return [...list].sort((a, b) => rank(a) - rank(b) || name(a).localeCompare(name(b), lang)).map((x) => [name(x), x[1] === name(x) ? x[0].replace(/^Outside$/, 'Outside Bangladesh') : x[1], OLD[x[0]] || ''])
}

// One review for each browser: a random key stays here, and only this key opens the review for changing.
const store = { get: () => { try { return localStorage.getItem('pm-review') } catch { return null } }, set: (v) => { try { v ? localStorage.setItem('pm-review', v) : localStorage.removeItem('pm-review') } catch { /* private mode: it can be sent, not changed later */ } } }

/** A small copy, redrawn so that the place and camera details inside the photo are gone. */
async function shrink(file) {
  const img = await createImageBitmap(file)
  for (let side = 1000; side >= 400; side -= 200) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * k)), height: Math.max(1, Math.round(img.height * k)) })
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
    let data = c.toDataURL('image/webp', 0.78)
    if (!data.startsWith('data:image/webp')) data = c.toDataURL('image/jpeg', 0.78)
    if (data.length <= 270000) return data
  }
  throw new Error('too big')
}

const ERRORS = {
  review_too_many: ['আজ এখান থেকে আর পাঠানো বা বদলানো যাচ্ছে না। কাল আবার চেষ্টা করুন।', 'No more can be sent or changed from here today. Please try again tomorrow.'],
  review_photo_full: ['আজ আর নতুন ছবি নেওয়া যাচ্ছে না। ছবি বাদ দিয়ে পাঠান, অথবা কাল দিন।', 'No more pictures can be taken today. Send it without the picture, or try tomorrow.'],
  review_place: ['তালিকা থেকে জেলা ও উপজেলা বেছে নিন।', 'Choose the district and upazila from the list.'],
}
async function form(f, page) {
  const q = (s) => f.querySelector(s), say = q('.say'), send = q('[type=submit]'), clear = q('.clear'), left = q('.left'), text = f.elements.comment
  const district = f.elements.district, upazila = f.elements.upazila, file = f.elements.photo, shot = q('.shot-in'), drop = q('.unpic'), mine = q('.mine'), remove = q('.remove')
  let photo = null, saved = null, list = [] // photo: null keeps what is there, '' takes it away, anything else is new
  const chosen = () => Number(q('[name=rating]:checked')?.value) || null
  const tell = (message, bad) => { say.textContent = message; say.classList.toggle('bad', !!bad); say.hidden = false; say.scrollIntoView({ block: 'nearest' }) }
  const sync = () => { clear.hidden = !chosen(); left.textContent = text.value.length > 800 ? T(`আর ${num(1000 - text.value.length)} অক্ষর লেখা যাবে`, `${1000 - text.value.length} characters left`) : '' }
  const show = (src) => { shot.hidden = drop.hidden = !src; if (src) shot.src = src; else shot.removeAttribute('src') }
  const found = () => pick([...list, OUTSIDE], district.value) || (same(district.value, label(OUTSIDE)) ? OUTSIDE : null)
  const lang = T('bn', 'en'), words = (name) => ({ name, open: T('তালিকা দেখুন', 'Show the list'), none: T('তালিকায় এই নাম নেই', 'No such name in the list') })
  const areas = () => {
    const d = found()
    upazila.disabled = upazila.nextElementSibling.disabled = !d?.[2].length; if (upazila.disabled) upazila.value = ''; upazila.placeholder = upazila.disabled ? T('আগে জেলা দিন', 'District first') : T('লিখুন বা বেছে নিন', 'Type or choose')
    upazila.closest('.area').hidden = d === OUTSIDE // no upazila outside Bangladesh
  }
  const need = () => loadPlaces().then((l) => { if (list.length || !l.length) return; list = l; areas() })
  picker(district, async () => { await need(); return list.length ? placeRows([...list, OUTSIDE], label, lang) : [] }, words(T('জেলা', 'District')))
  picker(upazila, async () => placeRows(found()?.[2] || [], label, lang), words(T('উপজেলা', 'Upazila')))

  /** Shows the review this browser has sent, ready to change; or an empty form. */
  function fill(r) {
    saved = r; photo = null; file.value = ''; f.reset()
    if (r) {
      f.elements.name.value = r.name; f.elements.who.value = r.who; text.value = r.comment
      if (r.rating) q(`[name=rating][value="${r.rating}"]`).checked = true
      const d = pick([...list, OUTSIDE], r.district); district.value = d ? label(d) : ''; areas()
      const u = d && r.upazila && pick(d[2], r.upazila); upazila.value = u ? label(u) : ''
      mine.textContent = r.status !== 'shown' ? T('এটি আপনার আগের মতামত। আমরা দেখে নেওয়ার পর সাইটে আসবে।', 'This is your earlier feedback. It appears on the site after we have read it.')
        : T('এটি আপনার আগের মতামত। এখানেই বদলাতে বা মুছতে পারেন।', 'This is your earlier feedback. You can change or delete it here.')
    } else areas()
    show(r?.photo); mine.hidden = remove.hidden = !r
    send.textContent = r ? T('বদল সেভ করুন', 'Save changes') : T('পাঠান', 'Send'); sync()
  }
  const open = async () => { const r = loadOwn(); await need(); fill(await r) }

  f.addEventListener('input', sync)
  district.addEventListener('input', () => { upazila.value = ''; areas() })
  clear.onclick = () => { const first = q('[name=rating]'); q('[name=rating]:checked').checked = false; sync(); first.focus() }
  file.onchange = async () => {
    if (!file.files[0]) return
    try { photo = await shrink(file.files[0]); show(photo); say.hidden = true } catch { file.value = ''; tell(T('এই ছবিটি খোলা যাচ্ছে না। JPG, PNG বা WebP দিন।', 'This picture cannot be opened. Use a JPG, PNG or WebP.'), true) }
  }
  drop.onclick = () => { photo = saved?.photo ? '' : null; file.value = ''; show(''); file.focus() }
  remove.onclick = async () => {
    if (!confirm(T('আপনার মতামত ও ছবি একেবারে মুছে যাবে। মুছবেন?', 'Your feedback and picture will be deleted for good. Delete them?'))) return
    remove.disabled = true
    try { await api('rpc/delete_my_site_review', { p_key: store.get() }); store.set(''); await loadOwn(); fill(null); tell(T('আপনার মতামত মুছে ফেলা হয়েছে। চাইলে নতুন করে আবার দিতে পারেন।', 'Your feedback has been deleted. You can write a new one whenever you like.')); await showAll(page) } catch { tell(T('মোছা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'It was not deleted. Check the internet and try again.'), true) } finally { remove.disabled = false }
  }
  f.onsubmit = async (e) => {
    e.preventDefault()
    const rating = chosen(), comment = text.value.trim()
    if (!rating && !comment) { tell(T('একটি রেটিং দিন, অথবা কিছু লিখুন।', 'Choose a rating or write something.'), true); return text.focus() }
    await need()
    const d = found(), u = upazila.value.trim() && pick(d?.[2] || [], upazila.value)
    if (!d) { tell(T('কোন জেলা থেকে লিখছেন, তালিকা থেকে বেছে নিন।', 'Choose the district you are writing from.'), true); return district.focus() }
    if (d[2].length && !u) { tell(T('তালিকা থেকে আপনার উপজেলা বেছে নিন।', 'Choose your upazila from the list.'), true); return upazila.focus() }
    send.disabled = true
    const key = store.get() || crypto.randomUUID(), before = saved
    store.set(key) // kept first: if the answer gets lost, sending again changes the same review
    try {
      const got = await api('rpc/save_site_review', { p_key: key, p_name: f.elements.name.value, p_who: f.elements.who.value, p_rating: rating, p_comment: comment, p_district: d[0], p_upazila: u ? u[0] : '', p_photo: photo, p_website: f.elements.website.value })
      pictures.clear()
      await open().catch(() => {})
      if (got.status === 'held') tell(T('ধন্যবাদ, আপনার মতামত পেয়েছি। আমরা একবার দেখে নিয়ে প্রকাশ করব।', 'Thank you, we have it. We will read it once before it appears.'))
      else { tell(before ? T('বদল সেভ হয়েছে।', 'Your changes are saved.') : comment ? T('ধন্যবাদ! আপনার মন্তব্য নিচে দেখা যাচ্ছে।', 'Thank you! Your comment is shown below.') : T('ধন্যবাদ! আপনার রেটিং যোগ হয়েছে।', 'Thank you! Your rating has been added.')); await showAll(page) }
    } catch (err) {
      const known = Object.keys(ERRORS).find((k) => err.message.includes(k))
      tell(known ? T(...ERRORS[known]) : T('পাঠানো যায়নি। লেখাটি এখানেই আছে, ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'It was not sent. Your text is still here: check the internet and try again.'), true)
    } finally { send.disabled = false }
  }
  sync(); areas()
  if (store.get()) open().catch(() => {})
}

const strip = document.getElementById('voices'), page = document.getElementById('reviews')
if (strip) home(strip)
if (page) { form(document.getElementById('review-form'), page); showAll(page) }
