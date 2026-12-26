// News, activities and app updates, written in the admin panel (/admin/). The page already holds the entries from
// updates.mjs; when the database answers, the current list takes their place.
export const DB = 'https://gilwajqvcbtzfzrcweug.supabase.co'
export const KEY = 'sb_publishable_D4ltzYkfPvhnG8kfQii80g_dr2BZV7A' // the public browser key: the database decides what it may read

/** Screenshots of the app exist in both languages: app-…-bn.webp and app-…-en.webp. */
export const imageUrl = (v, bn = true) => (!v ? '' : v.startsWith('/img/') ? (bn ? v : v.replace(/^(\/img\/app-.+)-bn\.webp$/, '$1-en.webp')) : `${DB}/storage/v1/object/public/site-media/${v}`)
/** Only https addresses and pages of this site. */
export const safeLink = (v, bn = true) => (/^https:\/\//.test(v || '') ? v : /^\/([^/\\]|$)/.test(v || '') ? (bn ? v : '/en' + v) : '')
/** One row in the visitor's language. Without an English text the Bangla one is shown and marked as Bangla. */
export function readPost(r, bn) {
  const pick = (k) => (bn || !r[`${k}_en`] ? r[`${k}_bn`] : r[`${k}_en`]) || ''
  const day = new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { ...(r.month_only ? {} : { day: 'numeric' }), month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${r.event_date}T00:00:00Z`)).replace(',', '')
  return { date: r.month_only ? r.event_date.slice(0, 7) : r.event_date, day, label: pick('label'), title: pick('title'), lines: pick('body').split('\n').map((x) => x.trim()).filter(Boolean),
    link: safeLink(r.link_url, bn), linkText: pick('link') || (bn ? 'বিস্তারিত' : 'Details'), image: imageUrl(r.image, bn), alt: r.image_alt || '', bullets: r.section === 'update' }
}

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) { n.textContent = text; if (document.documentElement.lang === 'en' && /[ঀ-৿]/.test(text)) n.lang = 'bn' } return n }
const time = (p) => { const t = el('time', '', p.day); t.dateTime = p.date; return t }
export function fullPost(p) {
  const li = el('li'), side = el('div'), main = el('div'), text = p.image ? el('div') : main
  side.append(time(p)); if (p.label) side.append(el('span', 'st', p.label))
  text.append(el('h2', '', p.title))
  if (p.bullets) { const ul = el('ul'); ul.append(...p.lines.map((x) => el('li', '', x))); text.append(ul) } else text.append(...p.lines.map((x) => el('p', '', x)))
  if (p.link) { const a = el('a', 'more', p.linkText); a.href = p.link; a.insertAdjacentHTML('beforeend', '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'); text.append(a) }
  const pic = p.image.startsWith('/img/app-') ? 'shot' : p.image === '/img/film-documentary.webp' ? 'play' : ''
  if (pic) {
    // A phone screen opens larger, the film's picture plays the film (site.js handles both).
    const ready = pic === 'play' && document.getElementById('film-link'), box = el(pic === 'shot' ? 'button' : 'a', pic === 'shot' ? 'shot' : 'play small'), i = el('img')
    if (pic === 'shot') { box.type = 'button'; box.dataset.zoom = p.image; box.setAttribute('aria-label', p.title) } else { box.href = ready ? ready.href : p.link; if (ready) box.dataset.film = ready.dataset.id; box.setAttribute('aria-label', p.title); box.insertAdjacentHTML('beforeend', '<span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>') }
    i.src = p.image; i.alt = ''; i.loading = 'lazy'; i.onerror = () => box.remove(); box.prepend(i); main.className = 'withpic'; main.append(text, box)
  } else if (p.image) { const i = el('img'); i.src = p.image; i.alt = p.alt; i.loading = 'lazy'; i.onerror = () => i.remove(); main.className = 'withpic'; main.append(text, i) }
  li.append(side, main)
  return li
}
/** Long lists start short: the first few entries and a button for the rest. */
const SHORT = 4
function fold(list, bn) {
  list.nextElementSibling?.matches('.unfold') && list.nextElementSibling.remove()
  const rest = [...list.children].slice(SHORT)
  if (rest.length < 2) return
  for (const li of rest) li.hidden = true
  const b = el('button', 'btn alt unfold', bn ? `আগের আরও ${rest.length.toLocaleString('bn-BD')}টি দেখুন` : `Show ${rest.length} earlier entries`)
  b.type = 'button'
  b.onclick = () => { for (const li of rest) li.hidden = false; b.remove(); rest[0].tabIndex = -1; rest[0].focus({ preventScroll: true }) }
  list.after(b)
}
const briefPost = (p) => { const li = el('li'); li.append(time(p), el('span', '', p.title)); return li }

if (typeof document !== 'undefined') {
  const boxes = [...document.querySelectorAll('[data-posts]')], bn = document.documentElement.lang === 'bn'
  for (const box of boxes) if (box.matches('.log')) fold(box, bn)
  if (boxes.length) fetch(`${DB}/rest/v1/site_posts?select=*&published=is.true&order=event_date.desc,created_at.desc&limit=200`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(12000) })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((rows) => {
      for (const box of boxes) {
        const brief = box.classList.contains('brief'), posts = rows.filter((r) => r.section === box.dataset.posts).slice(0, brief ? 3 : 200).map((r) => readPost(r, bn))
        if (posts.length) { box.replaceChildren(...posts.map(brief ? briefPost : fullPost)); if (!brief) fold(box, bn) }
      }
    }).catch(() => { /* the entries built into the page stay */ })
}
