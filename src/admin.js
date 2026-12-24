// Admin panel. Who may write is decided by the database (is_site_editor and row level security), not by this page.
import { DB, KEY, imageUrl, safeLink, readPost } from '/posts.js'

try { const t = localStorage.getItem('pranimedix-theme'); if (t) document.documentElement.dataset.theme = t } catch { /* follow the device */ }
if (top !== self) throw new Error('not inside another page')

const $ = (id) => document.getElementById(id)
const LABELS = { খবর: 'News', সেমিনার: 'Seminar', প্রশিক্ষণ: 'Training', প্রতিযোগিতা: 'Competition', গবেষণা: 'Research', মাঠকর্ম: 'Field work', PoultryMedix: 'PoultryMedix', LivestockMedix: 'LivestockMedix', PetMedix: 'PetMedix', FishMedix: 'FishMedix' }
const TEXTS = ['event_date', 'label_bn', 'title_bn', 'title_en', 'body_bn', 'body_en', 'link_url', 'link_bn', 'link_en', 'image_alt']
$('labels').append(...Object.keys(LABELS).map((k) => new Option(k)))

let session = null, posts = [], tab = 'activity', open = null, picked = null, removed = false, dirty = false
const show = (id) => { for (const s of ['login', 'list', 'edit']) $(s).hidden = s !== id; $('out').hidden = id === 'login' }
const say = (text, bad) => { $('say').hidden = !text; $('say').textContent = text || ''; $('say').classList.toggle('bad', !!bad); if (text) $('say').scrollIntoView({ block: 'nearest' }) }

// ---- Sign in with Google (PKCE). The session lasts until this tab is closed. ----
const box = { get: (k) => sessionStorage.getItem('pm-admin-' + k), set: (k, v) => (v ? sessionStorage.setItem('pm-admin-' + k, v) : sessionStorage.removeItem('pm-admin-' + k)) }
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
  keep(null); posts = []; dirty = false; show('login')
}
$('out').onclick = () => { if (leave()) signOut().then(() => say('সাইন আউট হয়েছে।')) }
const failed = (e, what) => {
  if (e.message === 'signed-out') { dirty = false; show('login'); return say('আবার সাইন ইন করুন।', true) }
  console.warn(e); say(`${what} ইন্টারনেট দেখে আবার চেষ্টা করুন।`, true)
}

// ---- List ----
async function load() {
  posts = await call('/rest/v1/site_posts?select=*&order=event_date.desc,created_at.desc&limit=500')
  list()
}
function list() {
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === tab)
  const rows = posts.filter((p) => p.section === tab)
  $('posts').replaceChildren(...rows.map((p) => {
    const li = document.createElement('li'), b = document.createElement('button'), v = readPost(p, true)
    const part = (cls, text) => { const s = document.createElement('span'); s.className = cls; s.textContent = text; b.append(s) }
    b.type = 'button'; part('d', v.day); part('t', p.title_bn); part(p.published ? 's' : 's draft', p.published ? 'সাইটে আছে' : 'খসড়া')
    b.onclick = () => edit(p); li.append(b); return li
  }))
  if (!rows.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = 'এখানে এখনো কিছু লেখা হয়নি।'; $('posts').append(li) }
  show('list')
}
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => { tab = b.dataset.tab; say(''); list() }

// ---- Editor ----
const section = () => document.querySelector('[name=section]:checked').value
const hint = () => { $('hint').textContent = (section() === 'update' ? 'প্রতিটি লাইন আলাদা পয়েন্ট হিসেবে দেখাবে।' : 'প্রতিটি লাইন আলাদা অনুচ্ছেদ হবে।') + ' ইংরেজি খালি রাখলে ইংরেজি পেজে বাংলা লেখাটিই দেখাবে।' }
function picture(src) { if (src) $('pic').src = src; else $('pic').removeAttribute('src'); $('pic').hidden = !src; $('nopic').hidden = !src }
function edit(p) {
  open = p; picked = null; removed = false; say('')
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())
  const v = p || { section: tab, event_date: now, label_bn: tab === 'update' ? 'PoultryMedix' : 'খবর', published: false }
  for (const k of TEXTS) { $(k).value = v[k] || ''; $(k).removeAttribute('aria-invalid') }
  document.querySelector(`[name=section][value=${v.section}]`).checked = true
  $('month_only').checked = !!v.month_only; $('published').checked = !!v.published; $('file').value = ''
  picture(imageUrl(v.image)); hint()
  $('edit-title').textContent = p ? 'লেখা বদলান' : 'নতুন লেখা'; $('del').hidden = !p
  dirty = false; show('edit'); scrollTo(0, 0); $('title_bn').focus({ preventScroll: true })
}
const leave = () => !dirty || confirm('যা লিখেছেন তা সেভ হয়নি। তবু বের হবেন?')
$('add').onclick = () => edit(null)
$('cancel').onclick = () => { if (leave()) { dirty = false; say(''); list() } }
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
  try { picked = await shrink(f); removed = false; picture(URL.createObjectURL(picked)); say('') } catch { picked = null; $('file').value = ''; say('এই ছবিটি খোলা যাচ্ছে না। JPG, PNG বা WebP দিন।', true) }
}
$('nopic').onclick = () => { picked = null; removed = true; dirty = true; $('file').value = ''; picture('') }
const drop = (name) => (name && !name.startsWith('/') ? call('/storage/v1/object/site-media', { method: 'DELETE', body: { prefixes: [name] } }).catch((e) => console.warn('old picture stays', e)) : null)

const busy = (on) => { for (const b of $('edit').querySelectorAll('button')) b.disabled = on }
$('edit').onsubmit = async (e) => {
  e.preventDefault()
  const row = { section: section(), month_only: $('month_only').checked, published: $('published').checked }
  for (const k of TEXTS) row[k] = $(k).value.trim()
  const known = open && open.label_bn === row.label_bn ? open.label_en : ''
  row.label_en = known || LABELS[row.label_bn] || row.label_bn
  const wrong = [[!row.event_date, 'event_date', 'তারিখ দিন।'], [!row.title_bn, 'title_bn', 'বাংলা শিরোনাম লিখুন।'], [row.link_url && !safeLink(row.link_url), 'link_url', 'লিংক https:// দিয়ে শুরু হতে হবে।']]
  for (const [, k] of wrong) $(k).removeAttribute('aria-invalid')
  const first = wrong.find(([bad]) => bad)
  if (first) { $(first[1]).setAttribute('aria-invalid', 'true'); $(first[1]).focus(); return say(first[2], true) }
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
    await load(); say(row.published ? 'সেভ হয়েছে, সাইটে এখনই দেখা যাচ্ছে।' : 'খসড়া হিসেবে সেভ হয়েছে।')
  } catch (err) { if (fresh) drop(fresh); failed(err, 'সেভ হয়নি।') } finally { busy(false) }
}
$('del').onclick = async () => {
  if (!confirm(`"${open.title_bn}" একেবারে মুছে যাবে, ফেরত আনা যাবে না। মুছবেন?`)) return
  busy(true)
  try {
    const gone = await call(`/rest/v1/site_posts?id=eq.${open.id}`, { method: 'DELETE', headers: { prefer: 'return=representation' } })
    if (!gone?.length) throw new Error('nothing was deleted')
    drop(open.image); dirty = false; await load(); say('মুছে ফেলা হয়েছে।')
  } catch (err) { failed(err, 'মোছা যায়নি।') } finally { busy(false) }
}

// ---- Start ----
async function start() {
  const q = new URLSearchParams(location.search), code = q.get('code'), error = q.get('error')
  if (code || error) history.replaceState(null, '', '/admin/')
  try {
    if (code && box.get('verifier')) { const secret = box.get('verifier'); box.set('verifier', ''); await token('pkce', { auth_code: code, code_verifier: secret }) } else session = JSON.parse(box.get('session') || 'null')
    if (!session) { show('login'); return error ? say('সাইন ইন হয়নি। আবার চেষ্টা করুন।', true) : undefined }
    if (!(await call('/rest/v1/rpc/is_site_editor', { method: 'POST', body: {} }))) { await signOut(); return say('এই অ্যাকাউন্টের অনুমতি নেই। pranimedix@gmail.com দিয়ে সাইন ইন করুন।', true) }
    await load()
  } catch (e) { show('login'); failed(e, 'প্যানেল খোলা যায়নি।') }
}
start()
