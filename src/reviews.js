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
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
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
const fetchInto = (b) => picture(b.dataset.photo).then((data) => { if (!data) return b.remove(); b.dataset.zoom = data; b.firstChild.src = data }).catch(() => b.remove())
const near = new IntersectionObserver((seen) => {
  for (const s of seen) if (s.isIntersecting) { near.unobserve(s.target); for (const b of s.target.matches('[data-photo]') ? [s.target] : s.target.querySelectorAll('[data-photo]')) fetchInto(b) }
}, { rootMargin: '300px' })
const watch = (box) => { for (const b of box.querySelectorAll('[data-photo]:not([data-zoom])')) near.observe(b) }
const hasPhoto = (r) => (Array.isArray(r.photo) ? r.photo.length > 0 : !!r.photo)

// ---- Languages: a comment stays as it was written; a translation is shown only when a reader asks ----
const TRANSLATOR = 'https://www.zunsynthesisacademy.me/api/review-translation' // app/services/review_translate.py in the academy's repository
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
function languageBar(r) {
  const from = languageOf(r.comment); if (!from) return ''
  const to = from === 'roman' ? T('bn', 'en') : from === 'bn' ? 'en' : 'bn', bar = el('p', 'tongue'), b = el('button', '', SEE[to])
  written.set(r.id, r.comment)
  b.type = 'button'; Object.assign(b.dataset, { id: r.id, from, to }); bar.append(el('span', '', WRITTEN[from]), b)
  return bar
}
const answers = new Map()
async function translation(id, to) {
  const text = written.get(id), at = `${id} ${to} ${text}`
  if (!answers.has(at)) {
    const v = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('')
    const r = await fetch(`${TRANSLATOR}?site=pranimedix&id=${id}&to=${to}&v=${v}`, { signal: AbortSignal.timeout(25000) })
    if (!r.ok) throw new Error(String(r.status))
    answers.set(at, (await r.json()).text)
  }
  return answers.get(at)
}
/** Our translator is not answering: every button becomes a link that opens Google Translate. */
function useLinks() {
  for (const b of document.querySelectorAll('.tongue button:not([aria-pressed=true])')) {
    const a = el('a', '', T('Google Translate-এ দেখুন', 'Open in Google Translate')), had = b === document.activeElement
    a.href = `https://translate.google.com/?${new URLSearchParams({ sl: 'auto', tl: b.dataset.to, text: written.get(b.dataset.id), op: 'translate' })}`
    a.target = '_blank'; a.rel = 'noopener'; a.tabIndex = b.tabIndex; b.replaceWith(a); if (had) a.focus({ preventScroll: true })
  }
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.tongue button'); if (!b || b.disabled) return
  const { id, from, to } = b.dataset, li = b.closest('.voice'), text = li.querySelector('blockquote'), told = b.previousSibling
  const show = (words, lang, on) => { text.textContent = words; text.lang = lang; li.classList.toggle('translated', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? T('মূল লেখা দেখুন', 'See the original') : SEE[to]; told.textContent = on ? T('Google-এর অনুবাদ', 'Translated by Google') : WRITTEN[from] }
  document.dispatchEvent(new Event('hold')) // the moving cards wait while someone reads
  if (b.getAttribute('aria-pressed') === 'true') return show(written.get(id), from === 'en' ? 'en' : 'bn', false)
  b.disabled = true; b.textContent = T('অনুবাদ হচ্ছে…', 'Translating…'); text.setAttribute('aria-live', 'polite')
  try { const words = await translation(id, to); b.disabled = false; show(words, to, true) } catch { b.disabled = false; useLinks() }
})

function card(r, list) {
  const li = el('li', 'voice'), foot = el('p', 'by'), time = el('time', '', new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(r.created_at)))
  time.dateTime = r.created_at.slice(0, 10)
  if (hasPhoto(r)) {
    const b = el('button', 'pic'); b.type = 'button'; b.dataset.photo = r.id
    b.setAttribute('aria-label', T('ছবি বড় করে দেখুন', 'Enlarge the picture')); b.append(Object.assign(new Image(), { alt: '' })); li.append(b)
  }
  const body = el('div', 'words'), text = el('blockquote', '', r.comment), place = placeName(list, r)
  if (r.rating) body.append(stars(r.rating))
  text.lang = languageOf(r.comment) === 'en' ? 'en' : 'bn'
  foot.append(el('b', '', r.name || T('একজন দর্শনার্থী', 'A visitor')))
  if (WHO[r.who]) foot.append(el('span', '', WHO[r.who]))
  if (place) foot.append(el('span', '', place))
  foot.append(time); if (r.comment) body.append(text, languageBar(r))
  body.append(foot); li.append(body)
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
  const [rows, sum] = await Promise.all([api(`site_reviews?${COLUMNS}&limit=${limit}`), api('rpc/site_review_summary', {})])
  const cards = rows.filter((r) => r.comment || hasPhoto(r))
  return { cards, sum, list: cards.some((r) => r.district) ? await loadPlaces() : [] }
}

function total(box, s) {
  box.replaceChildren()
  if (!s.ratings) return
  box.append(stars(Math.round(s.average)), el('span', '', T(`৫-এর মধ্যে ${num(s.average)}। ${num(s.ratings)} জন রেটিং দিয়েছেন।`, `${s.average} out of 5, from ${s.ratings} ${s.ratings === 1 ? 'rating' : 'ratings'}`)))
}

// ---- Home: four or more cards move slowly by themselves; fewer stand still ----
async function home(section) {
  const track = section.querySelector('.voices'), pause = section.querySelector('.pause')
  try {
    const { cards, sum, list } = await load(40), rows = cards.slice(0, 12)
    total(section.querySelector('.total'), sum)
    if (rows.length) track.replaceChildren(...rows.map((r) => card(r, list)))
    if (rows.length >= 4) {
      for (const li of [...track.children]) { const twin = li.cloneNode(true); twin.setAttribute('aria-hidden', 'true'); for (const b of twin.querySelectorAll('button')) b.tabIndex = -1; track.append(twin) }
      track.style.setProperty('--time', `${rows.length * 9}s`)
      section.classList.add('moving'); pause.hidden = false
      const hold = (still) => { section.classList.toggle('still', still); pause.textContent = still ? T('আবার চালান', 'Move again') : T('থামান', 'Pause') }
      pause.onclick = () => hold(!section.classList.contains('still')); document.addEventListener('hold', () => hold(true))
    }
    section.hidden = false; near.observe(section) // the moving cards get their pictures together
  } catch { /* without the database the section stays away */ }
}

// ---- /reviews/ ----
const STEP = 12
async function showAll(page) {
  const box = page.querySelector('.voices'), more = page.querySelector('.further')
  try {
    const { cards: rows, sum, list } = await load(400), make = (r) => card(r, list)
    total(page.querySelector('.total'), sum)
    box.replaceChildren(...rows.slice(0, STEP).map(make)); watch(box)
    if (!rows.length) box.append(el('li', 'note', T('এখনো কেউ মন্তব্য লেখেননি। প্রথমটি আপনার হোক।', 'No comments yet. Yours can be the first.')))
    more.hidden = rows.length <= STEP
    more.onclick = () => { const from = box.children.length; box.append(...rows.slice(from, from + STEP).map(make)); watch(box); more.hidden = box.children.length >= rows.length; box.children[from].tabIndex = -1; box.children[from].focus({ preventScroll: true }) }
  } catch { box.replaceChildren(el('li', 'note', T('মন্তব্যগুলো এখন আনা যাচ্ছে না। একটু পরে আবার দেখুন।', 'The comments cannot be loaded right now. Please look again later.'))) }
  box.removeAttribute('aria-busy')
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
  const options = (box, rows) => box.replaceChildren(...rows.map((x) => Object.assign(new Option(x[1] === label(x) ? x[0] : x[1]), { value: label(x) })))
  const found = () => pick([...list, OUTSIDE], district.value) || (same(district.value, label(OUTSIDE)) ? OUTSIDE : null)
  const areas = () => { const d = found(); options(q('#r-upazilas'), d?.[2] || []); upazila.disabled = !d?.[2].length; if (upazila.disabled) upazila.value = '' }
  const need = () => loadPlaces().then((l) => { if (list.length || !l.length) return; list = l; options(q('#r-districts'), [...l, OUTSIDE]); areas() })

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
  const open = async () => { const key = store.get(); await need(); fill(key ? await api('rpc/my_site_review', { p_key: key }) : null) }

  f.addEventListener('input', sync)
  district.addEventListener('focus', need); district.addEventListener('input', () => { upazila.value = ''; areas() })
  clear.onclick = () => { const first = q('[name=rating]'); q('[name=rating]:checked').checked = false; sync(); first.focus() }
  file.onchange = async () => {
    if (!file.files[0]) return
    try { photo = await shrink(file.files[0]); show(photo); say.hidden = true } catch { file.value = ''; tell(T('এই ছবিটি খোলা যাচ্ছে না। JPG, PNG বা WebP দিন।', 'This picture cannot be opened. Use a JPG, PNG or WebP.'), true) }
  }
  drop.onclick = () => { photo = saved?.photo ? '' : null; file.value = ''; show(''); file.focus() }
  remove.onclick = async () => {
    if (!confirm(T('আপনার মতামত ও ছবি একেবারে মুছে যাবে। মুছবেন?', 'Your feedback and picture will be deleted for good. Delete them?'))) return
    remove.disabled = true
    try { await api('rpc/delete_my_site_review', { p_key: store.get() }); store.set(''); fill(null); tell(T('আপনার মতামত মুছে ফেলা হয়েছে।', 'Your feedback has been deleted.')); await showAll(page) } catch { tell(T('মোছা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'It was not deleted. Check the internet and try again.'), true) } finally { remove.disabled = false }
  }
  f.onsubmit = async (e) => {
    e.preventDefault()
    const rating = chosen(), comment = text.value.trim()
    if (!rating && !comment) { tell(T('একটি রেটিং দিন, অথবা কিছু লিখুন।', 'Choose a rating or write something.'), true); return text.focus() }
    await need()
    const d = found(), u = upazila.value.trim() && pick(d?.[2] || [], upazila.value)
    if (!d) { tell(T('কোন জেলা থেকে লিখছেন, তালিকা থেকে বেছে নিন।', 'Choose the district you are writing from.'), true); return district.focus() }
    if (upazila.value.trim() && !u) { tell(T('উপজেলাটি তালিকায় নেই। তালিকা থেকে বেছে নিন, অথবা খালি রাখুন।', 'That upazila is not in the list. Choose one from the list or leave it empty.'), true); return upazila.focus() }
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
