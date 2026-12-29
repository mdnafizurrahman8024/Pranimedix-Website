// Admin panel. Who may write is decided by the database (is_site_editor and row level security), not by this page.
import { DB, KEY, imageUrl, safeLink, readPost } from '/posts.js'
import { appsPanel } from '/admin/admin-apps.js'
import { moneyPanel } from '/admin/admin-payments.js'
import { carePanel } from '/admin/admin-care.js'
import { dataPanel } from '/admin/admin-data.js'

try { const t = localStorage.getItem('pranimedix-theme'); if (t) document.documentElement.dataset.theme = t } catch { /* follow the device */ }
if (top !== self) throw new Error('not inside another page')

const $ = (id) => document.getElementById(id)
const LABELS = { খবর: 'News', সেমিনার: 'Seminar', প্রশিক্ষণ: 'Training', প্রতিযোগিতা: 'Competition', গবেষণা: 'Research', মাঠকর্ম: 'Field work', PoultryMedix: 'PoultryMedix', LivestockMedix: 'LivestockMedix', PetMedix: 'PetMedix', FishMedix: 'FishMedix' }
const TEXTS = ['event_date', 'title_bn', 'title_en', 'body_bn', 'body_en', 'link_url', 'link_bn', 'link_en', 'image_alt']

// ---- Panel language: Bangla is written in the page, English beside it in data-en. Remembered on this device. ----
let bn = true
try { bn = localStorage.getItem('pranimedix-admin-lang') !== 'en' } catch { /* private mode: Bangla */ }
const T = (b, e) => (bn ? b : e)
function speak() {
  document.documentElement.lang = T('bn', 'en'); document.title = T('অ্যাডমিন | PraniMedix', 'Admin | PraniMedix')
  for (const n of document.querySelectorAll('[data-en]')) { n.dataset.bn ??= n.textContent; n.textContent = T(n.dataset.bn, n.dataset.en) }
  for (const n of document.querySelectorAll('[data-en-label]')) { n.dataset.bnLabel ??= n.getAttribute('aria-label'); n.setAttribute('aria-label', T(n.dataset.bnLabel, n.dataset.enLabel)) }
  $('lang').textContent = T('English', 'বাংলা'); $('lang').lang = T('en', 'bn'); $('site').href = T('/activities/', '/en/activities/')
  $('labels').replaceChildren(...Object.entries(LABELS).map(([b, e]) => new Option(T(b, e))))
}
/** The type field holds one language; the other comes from the list above or from the saved post. */
const typed = () => {
  const v = $('label').value.trim(), mine = T('label_bn', 'label_en'), other = T('label_en', 'label_bn')
  const known = bn ? LABELS[v] : Object.keys(LABELS).find((k) => LABELS[k].toLowerCase() === v.toLowerCase())
  return { [mine]: v, [other]: (label?.[mine] === v && label[other]) || known || v }
}
$('lang').onclick = () => {
  if (view === 'edit') label = typed()
  bn = !bn
  try { localStorage.setItem('pranimedix-admin-lang', T('bn', 'en')) } catch { /* the choice lasts for this page */ }
  speak()
  if (view === 'edit') { $('label').value = label[T('label_bn', 'label_en')]; hint(); heading() }
  if (view === 'list') list()
  apps.relabel(view)
  if (view === 'list') money.relabel()
  if (said) say(...said)
}

const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
let label = null // the open post's type in both languages
let session = null, posts = [], reviews = [], tab = 'payment', view = 'login', open = null, picked = null, removed = false, dirty = false
const show = (id) => { view = id; for (const s of ['login', 'list', 'edit', 'training', 'people', 'record', 'notice']) $(s).hidden = s !== id; $('out').hidden = id === 'login'; $('phone').hidden = installed || !['login', 'list'].includes(id) }
let said = null // the message on screen, as [Bangla, English, is it a problem]
const say = (text, english, bad) => {
  said = text ? [text, english, bad] : null
  $('say').hidden = !said; $('say').textContent = said ? T(text, english) : ''; $('say').classList.toggle('bad', !!bad)
  if (said) $('say').scrollIntoView({ block: 'nearest' })
}

// ---- Sign in with Google (PKCE). The session lasts until this tab is closed, or on this device when "stay" is ticked. ----
const staying = () => { try { return localStorage.getItem('pm-admin-stay') === '1' } catch { return false } }
const box = {
  get: (k) => (staying() ? localStorage : sessionStorage).getItem('pm-admin-' + k),
  set: (k, v) => { const s = staying() ? localStorage : sessionStorage; if (v) s.setItem('pm-admin-' + k, v); else for (const x of [sessionStorage, localStorage]) x.removeItem('pm-admin-' + k) },
}
$('stay').checked = staying()
$('stay').onchange = () => { try { if ($('stay').checked) localStorage.setItem('pm-admin-stay', '1'); else for (const k of ['stay', 'session', 'verifier']) localStorage.removeItem('pm-admin-' + k) } catch { $('stay').checked = false } }
const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
$('google').onclick = async () => {
  const secret = b64(crypto.getRandomValues(new Uint8Array(48)))
  box.set('verifier', secret)
  const challenge = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))))
  location.href = `${DB}/auth/v1/authorize?${new URLSearchParams({ provider: 'google', redirect_to: location.origin + '/admin/', code_challenge: challenge, code_challenge_method: 's256', prompt: 'select_account' })}`
}
const keep = (s) => { session = s && { token: s.access_token, refresh: s.refresh_token, until: Date.now() + s.expires_in * 1000 }; box.set('session', session && JSON.stringify(session)) }
async function token(grant, body) {
  const r = await fetch(`${DB}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) })
  if (!r.ok) { keep(null); throw new Error('signed-out') }
  keep(await r.json())
}
let renewing = null
async function call(path, { method = 'GET', body, headers } = {}) {
  if (!session) throw new Error('signed-out')
  if (session.until - Date.now() < 60000) await (renewing ||= token('refresh_token', { refresh_token: session.refresh }).finally(() => { renewing = null }))
  const raw = body instanceof Blob
  const r = await fetch(DB + path, { method, headers: { apikey: KEY, authorization: `Bearer ${session.token}`, ...(body && !raw ? { 'content-type': 'application/json' } : {}), ...headers }, body: body && !raw ? JSON.stringify(body) : body })
  if (r.status === 401) { keep(null); throw new Error('signed-out') }
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`)
  return r.status === 204 ? null : r.json()
}
async function signOut() {
  if (session) await fetch(`${DB}/auth/v1/logout?scope=local`, { method: 'POST', headers: { apikey: KEY, authorization: `Bearer ${session.token}` } }).catch(() => {})
  keep(null); posts = []; reviews = []; apps.clear(); money.clear(); care.clear(); data.clear(); dirty = false; show('login')
}
$('out').onclick = () => { if (leave()) signOut().then(() => say('সাইন আউট হয়েছে।', 'You are signed out.')) }
const failed = (e, what, english) => {
  if (e.message === 'signed-out') { dirty = false; show('login'); return say('আবার সাইন ইন করুন।', 'Please sign in again.', true) }
  console.warn(e); say(`${what} ইন্টারনেট দেখে আবার চেষ্টা করুন।`, `${english} Check the internet and try again.`, true)
}

// ---- List ----
async function load() {
  posts = await call('/rest/v1/site_posts?select=*&order=event_date.desc,created_at.desc&limit=500')
  await money.load('payment')
  if (tab !== 'payment') await panel(tab)?.load(tab)
  if (tab !== 'followup') await countCare()
  if (tab !== 'data') await countData()
  await loadReviews().catch((e) => { if (e.message === 'signed-out') throw e; reviews = []; console.warn('comments', e) })
  list()
}

/** The number beside “How are the birds”. The rest of the panel works without it. */
const countCare = () => care.load('followup').catch((e) => { if (e.message === 'signed-out') throw e; console.warn('followups', e) })
const countData = () => data.load().catch((e) => { if (e.message === 'signed-out') throw e; console.warn('data requests', e) })

// ---- Visitors' comments: waiting ones first ----
const WHY = { edited: ['আপনি সরানোর পর লেখক বদলেছেন', 'changed by its writer after you took it down'], words: ['গালি থাকতে পারে', 'may contain abuse'], contact: ['লিংক, ইমেইল বা ফোন নম্বর আছে', 'has a link, email or phone number'], advert: ['বিজ্ঞাপন মনে হচ্ছে', 'looks like an advert'], repeat: ['একই লেখা আগেও এসেছে', 'the same text came before'], nonsense: ['অর্থহীন লেখা', 'meaningless text'] }
const WHO = { farmer: ['খামারি', 'Farmer'], vet: ['ভেটেরিনারিয়ান', 'Veterinarian'], student: ['শিক্ষার্থী', 'Student'] }
const STATE = { shown: ['সাইটে আছে', 'On the site'], held: ['আপনার অপেক্ষায়', 'Waiting for you'], hidden: ['সরানো', 'Taken down'] }
const waits = (r) => r.status === 'held'
async function loadReviews() {
  reviews = await call('/rest/v1/site_reviews?select=id,name,who,rating,comment,district,upazila,status,held_for,created_at,photo:site_review_photos(review_id)&order=created_at.desc&limit=500')
  for (const r of reviews) r.photo = [r.photo].flat()[0] || null
  reviews.sort((a, b) => waits(b) - waits(a))
}
async function decide(r, status, button) {
  if (!status && !confirm(T('মন্তব্যটি একেবারে মুছে যাবে, ফেরত আনা যাবে না। মুছবেন?', 'This comment will be deleted for good and cannot be brought back. Delete it?'))) return
  for (const b of button.parentNode.children) b.disabled = true
  try {
    const done = await call(`/rest/v1/site_reviews?id=eq.${r.id}&select=id`, { method: status ? 'PATCH' : 'DELETE', ...(status && { body: { status } }), headers: { prefer: 'return=representation' } })
    if (!done?.length) throw new Error('nothing changed')
    await loadReviews(); list()
    if (!status) say('মুছে ফেলা হয়েছে।', 'Deleted.'); else if (status === 'shown') say('মন্তব্যটি এখন সাইটে দেখা যাচ্ছে।', 'The comment is on the site now.'); else say('মন্তব্যটি সাইট থেকে সরানো হয়েছে।', 'The comment has been taken off the site.')
  } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.'); for (const b of button.parentNode.children) b.disabled = false }
}
async function deletePhoto(r, button) {
  if (!confirm(T('ছবিটি একেবারে মুছে যাবে, মন্তব্য থাকবে। মুছবেন?', 'The picture will be deleted for good; the comment stays. Delete it?'))) return
  for (const b of button.parentNode.children) b.disabled = true
  try {
    const done = await call(`/rest/v1/site_review_photos?review_id=eq.${r.id}&select=review_id`, { method: 'DELETE', headers: { prefer: 'return=representation' } })
    if (!done?.length) throw new Error('nothing changed')
    await loadReviews(); list()
    say('ছবিটি মুছে ফেলা হয়েছে।', 'The picture has been deleted.')
  } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.'); for (const b of button.parentNode.children) b.disabled = false }
}
function reviewRow(r) {
  const li = document.createElement('li'); li.className = 'rev'
  const part = (tag, cls, text, to = li) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; to.append(n); return n }
  const day = new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(r.created_at))
  part('p', 'd', [day, r.rating && T(`রেটিং ${r.rating.toLocaleString('bn-BD')}/৫`, `Rating ${r.rating}/5`), r.name || T('নাম দেননি', 'No name'), WHO[r.who] && T(...WHO[r.who]), [r.upazila, r.district].filter(Boolean).join(', ')].filter(Boolean).join(' · '))
  part('p', 'txt', r.comment || T('শুধু রেটিং দিয়েছেন', 'Rating only'))
  part('p', r.status === 'held' ? 's draft' : 's', T(...STATE[r.status]) + (r.status !== 'shown' && WHY[r.held_for] ? `: ${T(...WHY[r.held_for])}` : ''))
  if (r.photo) {
    const row = part('div', 'photo', ''), img = Object.assign(new Image(), { alt: T('মন্তব্যের সঙ্গে দেওয়া ছবি', 'The picture sent with the comment') }), side = part('div', '', '', row)
    row.prepend(img)
    call(`/rest/v1/site_review_photos?review_id=eq.${r.id}&select=data`).then((x) => { if (x[0]) img.src = x[0].data }).catch(() => { img.alt = T('ছবিটি আনা যায়নি', 'The picture could not be loaded') })
    const b = part('button', 'btn alt danger', T('শুধু ছবি মুছুন', 'Delete picture only'), part('div', 'acts', '', side)); b.type = 'button'; b.onclick = () => deletePhoto(r, b)
  }
  const acts = part('div', 'acts', '')
  const button = (cls, text, status) => { const b = part('button', cls, text, acts); b.type = 'button'; b.onclick = () => decide(r, status, b) }
  if (r.status !== 'shown') button('btn', T('সাইটে দেখান', 'Show on the site'), 'shown')
  if (r.status !== 'hidden') button('btn alt', T('সাইট থেকে সরান', 'Keep off the site'), 'hidden')
  button('btn alt danger', T('মুছে ফেলুন', 'Delete'), '')
  return li
}
function list() {
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === tab)
  const waiting = reviews.filter(waits).length
  $('waiting').textContent = waiting.toLocaleString(T('bn-BD', 'en-GB')); $('waiting').hidden = !waiting
  const unpaid = money.waiting(); $('unpaid').textContent = unpaid.toLocaleString(T('bn-BD', 'en-GB')); $('unpaid').hidden = !unpaid
  const owed = money.owed(); $('owed').textContent = owed.toLocaleString(T('bn-BD', 'en-GB')); $('owed').hidden = !owed
  const unwell = care.waiting(); $('unwell').textContent = unwell.toLocaleString(T('bn-BD', 'en-GB')); $('unwell').hidden = !unwell
  const asked = data.waiting(); $('asked').textContent = asked.toLocaleString(T('bn-BD', 'en-GB')); $('asked').hidden = !asked
  $('add').hidden = ['review', 'log', 'payment', 'booking', 'refund', 'money', 'rating', 'followup', 'data'].includes(tab); $('money').hidden = true; $('tip').hidden = true; $('rule').hidden = tab !== 'review'
  $('tab-title').textContent = document.querySelector(`[data-tab=${tab}]`).firstChild.textContent
  if (panel(tab)) {
    $('posts').replaceChildren(...panel(tab).rows(tab)); $('posts').hidden = tab === 'money'
    const tip = panel(tab).note?.(tab); $('tip').textContent = tip || ''; $('tip').hidden = !tip
    show('list'); return money.shown()
  }
  $('posts').hidden = false
  if (tab === 'review') {
    $('posts').replaceChildren(...reviews.map(reviewRow))
    if (!reviews.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = T('এখনো কোনো মতামত আসেনি।', 'No feedback yet.'); $('posts').append(li) }
    return show('list')
  }
  const rows = posts.filter((p) => p.section === tab)
  $('posts').replaceChildren(...rows.map((p) => {
    const li = document.createElement('li'), b = document.createElement('button'), v = readPost(p, bn)
    const part = (cls, text) => { const s = document.createElement('span'); s.className = cls; s.textContent = text; b.append(s) }
    b.type = 'button'; part('d', v.day); part('t', v.title); part(p.published ? 's' : 's draft', p.published ? T('সাইটে আছে', 'On the site') : T('খসড়া', 'Draft'))
    b.onclick = () => edit(p); li.append(b); return li
  }))
  if (!rows.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = T('এখানে এখনো কিছু লেখা হয়নি।', 'Nothing has been written here yet.'); $('posts').append(li) }
  show('list')
}
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = async () => {
  if (!leave()) return
  dirty = false; tab = b.dataset.tab; box.set('tab', ''); say(); list()
  if (!panel(tab)) return
  const mine = tab
  try { await panel(mine).load(mine); if (tab === mine && view === 'list') list() } catch (e) { failed(e, 'তালিকা আনা যায়নি।', 'The list could not be loaded.') }
}

// ---- Editor ----
const section = () => document.querySelector('[name=section]:checked').value
const hint = () => {
  $('hint').textContent = (section() === 'update' ? T('প্রতিটি লাইন আলাদা পয়েন্ট হিসেবে দেখাবে।', 'Each line becomes its own bullet point.') : T('প্রতিটি লাইন আলাদা অনুচ্ছেদ হবে।', 'Each line becomes its own paragraph.'))
    + T(' ইংরেজি খালি রাখলে ইংরেজি পেজে বাংলা লেখাটিই দেখাবে।', ' If the English is left empty, the English page shows the Bangla text.')
}
const heading = () => { $('edit-title').textContent = open ? T('লেখা বদলান', 'Edit post') : T('নতুন লেখা', 'New post') }
function picture(src) { if (src) $('pic').src = src; else $('pic').removeAttribute('src'); $('pic').hidden = !src; $('nopic').hidden = !src }
function edit(p) {
  open = p; picked = null; removed = false; say()
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())
  const v = p || { section: tab, event_date: now, ...(tab === 'update' ? { label_bn: 'PoultryMedix', label_en: 'PoultryMedix' } : { label_bn: 'খবর', label_en: 'News' }), published: false }
  for (const k of TEXTS) { $(k).value = v[k] || ''; $(k).removeAttribute('aria-invalid') }
  label = { label_bn: v.label_bn || '', label_en: v.label_en || LABELS[v.label_bn] || v.label_bn || '' }; $('label').value = label[T('label_bn', 'label_en')]
  document.querySelector(`[name=section][value=${v.section}]`).checked = true
  $('month_only').checked = !!v.month_only; $('published').checked = !!v.published; $('file').value = ''
  picture(imageUrl(v.image)); hint()
  heading(); $('del').hidden = !p
  dirty = false; show('edit'); scrollTo(0, 0); $('title_bn').focus({ preventScroll: true })
}
const leave = () => !dirty || confirm(T('যা লিখেছেন তা সেভ হয়নি। তবু বের হবেন?', 'What you wrote is not saved. Leave anyway?'))
$('add').onclick = () => (apps.has(tab) ? apps.add(tab) : edit(null))
$('cancel').onclick = () => { if (leave()) { dirty = false; say(); list() } }
$('edit').oninput = () => { dirty = true; hint() }
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault() })

/** Smaller copy, redrawn so that place and camera details in the photo are gone. */
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
  const to = (type) => new Promise((r) => c.toBlob(r, type, 0.82))
  const webp = await to('image/webp')
  return webp?.type === 'image/webp' ? webp : to('image/jpeg')
}
$('file').onchange = async () => {
  const f = $('file').files[0]; if (!f) return
  try { picked = await shrink(f); removed = false; picture(URL.createObjectURL(picked)); say() } catch { picked = null; $('file').value = ''; say('এই ছবিটি খোলা যাচ্ছে না। JPG, PNG বা WebP দিন।', 'This picture cannot be opened. Use a JPG, PNG or WebP.', true) }
}
$('nopic').onclick = () => { picked = null; removed = true; dirty = true; $('file').value = ''; picture('') }
const drop = (name) => (name && !name.startsWith('/') ? call('/storage/v1/object/site-media', { method: 'DELETE', body: { prefixes: [name] } }).catch((e) => console.warn('old picture stays', e)) : null)

const busy = (on) => { for (const b of $('edit').querySelectorAll('button')) b.disabled = on }
$('edit').onsubmit = async (e) => {
  e.preventDefault()
  const row = { section: section(), month_only: $('month_only').checked, published: $('published').checked }
  for (const k of TEXTS) row[k] = $(k).value.trim()
  Object.assign(row, typed())
  const wrong = [[!row.event_date, 'event_date', 'তারিখ দিন।', 'Choose a date.'], [!row.title_bn, 'title_bn', 'বাংলা শিরোনাম লিখুন।', 'Write the Bangla title.'], [row.link_url && !safeLink(row.link_url), 'link_url', 'লিংক https:// দিয়ে শুরু হতে হবে।', 'The link must start with https://.']]
  for (const [, k] of wrong) $(k).removeAttribute('aria-invalid')
  const first = wrong.find(([bad]) => bad)
  if (first) { $(first[1]).setAttribute('aria-invalid', 'true'); $(first[1]).focus(); return say(first[2], first[3], true) }
  busy(true); let fresh = ''
  try {
    const old = open?.image || ''
    if (picked) {
      fresh = `${crypto.randomUUID()}.${picked.type === 'image/webp' ? 'webp' : 'jpg'}`
      await call(`/storage/v1/object/site-media/${fresh}`, { method: 'POST', body: picked, headers: { 'content-type': picked.type, 'cache-control': 'max-age=31536000' } })
    }
    row.image = fresh || (removed ? '' : old)
    const saved = await call('/rest/v1/site_posts' + (open ? `?id=eq.${open.id}` : ''), { method: open ? 'PATCH' : 'POST', body: row, headers: { prefer: 'return=representation' } })
    if (!saved?.length) throw new Error('nothing was saved')
    fresh = ''; dirty = false; tab = row.section
    if (old && old !== row.image) drop(old)
    await load(); row.published ? say('সেভ হয়েছে, সাইটে এখনই দেখা যাচ্ছে।', 'Saved. It is on the site now.') : say('খসড়া হিসেবে সেভ হয়েছে।', 'Saved as a draft.')
  } catch (err) { if (fresh) drop(fresh); failed(err, 'সেভ হয়নি।', 'Not saved.') } finally { busy(false) }
}
$('del').onclick = async () => {
  if (!confirm(T(`"${open.title_bn}" একেবারে মুছে যাবে, ফেরত আনা যাবে না। মুছবেন?`, `"${readPost(open, false).title}" will be deleted for good and cannot be brought back. Delete it?`))) return
  busy(true)
  try {
    const gone = await call(`/rest/v1/site_posts?id=eq.${open.id}`, { method: 'DELETE', headers: { prefer: 'return=representation' } })
    if (!gone?.length) throw new Error('nothing was deleted')
    drop(open.image); dirty = false; await load(); say('মুছে ফেলা হয়েছে।', 'Deleted.')
  } catch (err) { failed(err, 'মোছা যায়নি।', 'Not deleted.') } finally { busy(false) }
}

// ---- The apps' part ----
const apps = appsPanel({ call, T, bangla: () => bn, say, failed, show, leave, setDirty: (on) => { dirty = on }, back: () => list() })

/** A reason or a TrxID is being written in the list: do not draw it again now. */
const busyTyping = () => !!$('posts').querySelector('.why') || [...$('posts').querySelectorAll('input')].some((x) => x.value)
// ---- Payments, bookings, and the numbers people pay to ----
const money = moneyPanel({ call, T, bangla: () => bn, say, failed, show, leave, setDirty: (on) => { dirty = on }, back: () => list() })
// ---- Ratings of consultations, and how the birds are some days later ----
const care = carePanel({ call, T, bangla: () => bn, say, failed, back: () => list() })
// ---- People who ask for research data ----
const data = dataPanel({ call, T, bangla: () => bn, say, failed, back: () => list() })
const panel = (t) => [apps, money, care, data].find((x) => x.has(t))
// Coming back to the panel shows what has arrived in the meantime.
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !session || view !== 'list' || dirty || document.querySelector('.why')) return
  try { await Promise.all([money.load('payment'), countCare(), countData()]); if (view === 'list' && !dirty && tab !== 'money' && !busyTyping()) list() } catch (e) { if (e.message === 'signed-out') failed(e) }
})

// ---- As an app on the phone ----
let offer = null
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; $('install').hidden = false; $('phone').open = true })
addEventListener('appinstalled', () => { offer = null; $('install').hidden = true; say('ফোনে নামানো হয়েছে। হোম স্ক্রিন থেকে খুলুন।', 'Installed. Open it from the home screen.') })
$('install').onclick = async () => { if (!offer) return; offer.prompt(); await offer.userChoice; offer = null; $('install').hidden = true }

// ---- Start ----
speak()
async function start() {
  // The link in the email opens the comments, also after signing in.
  if (location.hash === '#reviews') box.set('tab', 'review')
  if (location.hash === '#refunds') box.set('tab', 'refund')
  if (location.hash === '#data') box.set('tab', 'data')
  if (location.hash.startsWith('#payment')) { box.set('tab', 'payment'); box.set('pay', /^#payment=([0-9a-f-]{36})$/.exec(location.hash)?.[1] || '') }
  money.open(box.get('pay') || '')
  if (box.get('tab')) tab = box.get('tab')
  const q = new URLSearchParams(location.search), code = q.get('code'), error = q.get('error')
  if (code || error) history.replaceState(null, '', '/admin/')
  try {
    if (code && box.get('verifier')) { const secret = box.get('verifier'); box.set('verifier', ''); await token('pkce', { auth_code: code, code_verifier: secret }) } else session = JSON.parse(box.get('session') || 'null')
    if (!session) { show('login'); return error ? say('সাইন ইন হয়নি। আবার চেষ্টা করুন।', 'The sign-in did not finish. Please try again.', true) : undefined }
    if (!(await call('/rest/v1/rpc/is_site_editor', { method: 'POST', body: {} }))) { await signOut(); return say('এই অ্যাকাউন্টের অনুমতি নেই। pranimedix@gmail.com দিয়ে সাইন ইন করুন।', 'This account has no permission. Sign in with pranimedix@gmail.com.', true) }
    box.set('pay', '')
    await load()
  } catch (e) { show('login'); failed(e, 'প্যানেল খোলা যায়নি।', 'The panel could not be opened.') }
}
start()
