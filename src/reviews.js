// Visitors' ratings and comments: the moving cards on the home page, and the form and the full list on /reviews/.
// The database decides what is shown at once and what waits for the admin: 202701020001_site_reviews.sql.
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
function card(r) {
  const li = el('li', 'voice'), foot = el('p', 'by'), time = el('time', '', new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(r.created_at)))
  time.dateTime = r.created_at.slice(0, 10)
  if (r.rating) li.append(stars(r.rating))
  const text = el('blockquote', '', r.comment)
  if (/[ঀ-৿]/.test(r.comment)) text.lang = 'bn'
  foot.append(el('b', '', r.name || T('একজন দর্শনার্থী', 'A visitor')))
  if (WHO[r.who]) foot.append(el('span', '', WHO[r.who]))
  foot.append(time); li.append(text, foot)
  return li
}

async function api(path, body) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { apikey: KEY, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) })
  const out = await r.json().catch(() => null)
  if (!r.ok) throw new Error(out?.message || String(r.status))
  return out
}
const COLUMNS = 'select=id,name,who,rating,comment,created_at&status=eq.shown&comment=neq.&order=created_at.desc'

function total(box, s) {
  box.replaceChildren()
  if (!s.ratings) return
  box.append(stars(Math.round(s.average)), el('span', '', T(`৫-এর মধ্যে ${num(s.average)}। ${num(s.ratings)} জন রেটিং দিয়েছেন।`, `${s.average} out of 5, from ${s.ratings} ${s.ratings === 1 ? 'rating' : 'ratings'}`)))
}

// ---- Home: four or more cards move slowly by themselves; fewer stand still ----
async function home(section) {
  const track = section.querySelector('.voices'), pause = section.querySelector('.pause')
  try {
    const [rows, sum] = await Promise.all([api(`site_reviews?${COLUMNS}&limit=12`), api('rpc/site_review_summary', {})])
    total(section.querySelector('.total'), sum)
    if (rows.length) track.replaceChildren(...rows.map(card))
    if (rows.length >= 4) {
      for (const li of [...track.children]) { const twin = li.cloneNode(true); twin.setAttribute('aria-hidden', 'true'); track.append(twin) }
      track.style.setProperty('--time', `${rows.length * 9}s`)
      section.classList.add('moving'); pause.hidden = false
      pause.onclick = () => { const still = section.classList.toggle('still'); pause.textContent = still ? T('আবার চালান', 'Move again') : T('থামান', 'Pause') }
    }
    section.hidden = false
  } catch { /* without the database the section stays away */ }
}

// ---- /reviews/ ----
const STEP = 12
async function list(page) {
  const box = page.querySelector('.voices'), more = page.querySelector('.further')
  try {
    const [rows, sum] = await Promise.all([api(`site_reviews?${COLUMNS}&limit=300`), api('rpc/site_review_summary', {})])
    total(page.querySelector('.total'), sum)
    box.replaceChildren(...rows.slice(0, STEP).map(card))
    if (!rows.length) box.append(el('li', 'note', T('এখনো কেউ মন্তব্য লেখেননি। প্রথমটি আপনার হোক।', 'No comments yet. Yours can be the first.')))
    more.hidden = rows.length <= STEP
    more.onclick = () => { const from = box.children.length; box.append(...rows.slice(from, from + STEP).map(card)); more.hidden = box.children.length >= rows.length; box.children[from].tabIndex = -1; box.children[from].focus({ preventScroll: true }) }
  } catch { box.replaceChildren(el('li', 'note', T('মন্তব্যগুলো এখন আনা যাচ্ছে না। একটু পরে আবার দেখুন।', 'The comments cannot be loaded right now. Please look again later.'))) }
  box.removeAttribute('aria-busy')
}

function form(f, page) {
  const say = f.querySelector('.say'), send = f.querySelector('[type=submit]'), clear = f.querySelector('.clear'), left = f.querySelector('.left'), text = f.elements.comment
  const chosen = () => Number(f.querySelector('[name=rating]:checked')?.value) || null
  const tell = (message, bad) => { say.textContent = message; say.classList.toggle('bad', !!bad); say.hidden = false }
  const sync = () => { clear.hidden = !chosen(); left.textContent = text.value.length > 800 ? T(`আর ${num(1000 - text.value.length)} অক্ষর লেখা যাবে`, `${1000 - text.value.length} characters left`) : '' }
  f.addEventListener('input', sync)
  clear.onclick = () => { const first = f.querySelector('[name=rating]'); f.querySelector('[name=rating]:checked').checked = false; sync(); first.focus() }
  f.onsubmit = async (e) => {
    e.preventDefault()
    const rating = chosen(), comment = text.value.trim()
    if (!rating && !comment) { tell(T('একটি রেটিং দিন, অথবা কিছু লিখুন।', 'Choose a rating or write something.'), true); return text.focus() }
    send.disabled = true
    try {
      const got = await api('rpc/submit_site_review', { p_name: f.elements.name.value, p_who: f.elements.who.value, p_rating: rating, p_comment: comment, p_website: f.elements.website.value })
      f.reset(); sync()
      if (got === 'held') tell(T('ধন্যবাদ, আপনার মতামত পেয়েছি। আমরা একবার দেখে নিয়ে প্রকাশ করব।', 'Thank you, we have it. We will read it once before it appears.'))
      else { tell(comment ? T('ধন্যবাদ! আপনার মন্তব্য নিচে দেখা যাচ্ছে।', 'Thank you! Your comment is shown below.') : T('ধন্যবাদ! আপনার রেটিং যোগ হয়েছে।', 'Thank you! Your rating has been added.')); await list(page) }
    } catch (err) {
      tell(/too_many/.test(err.message) ? T('আজ এখান থেকে আর মতামত নেওয়া যাচ্ছে না। কাল আবার লিখুন।', 'No more can be sent from here today. Please write again tomorrow.') : T('পাঠানো যায়নি। লেখাটি এখানেই আছে, ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'It was not sent. Your text is still here: check the internet and try again.'), true)
    } finally { send.disabled = false }
  }
  sync()
}

const strip = document.getElementById('voices'), page = document.getElementById('reviews')
if (strip) home(strip)
if (page) { form(document.getElementById('review-form'), page); list(page) }
