// Admin panel, care: how people rated a consultation, and how their birds were in the days after it. The vet answers
// first; what they left unanswered for 12 hours stands on top here. Hiding a rating
// needs a reason and goes into the record of changes. Every rule is checked again in the database
// (202701090001_ratings_followups_history.sql in the PoultryMedix repository).
import { PLACES } from '/places.js'
import { THANAS } from '/thanas.js'

const YES = ['হ্যাঁ', 'Yes'], NOT = ['না', 'No']
const ON_TIME = { yes: YES, late: ['একটু দেরি', 'A little late'], no: NOT }
const TICKS = [['on_time', 'সময়মতো কল', 'Called on time'], ['listened', 'মন দিয়ে শুনেছেন', 'Listened carefully'], ['clear', 'সহজ ভাষায় বুঝিয়েছেন', 'Easy to understand'], ['again', 'আবার এই ভেটের পরামর্শ নেবেন', 'Would ask this vet again']]
const STATE = { worse: ['খারাপ', 'Worse'], same: ['একই', 'The same'], better: ['ভালো', 'Good'], recovered: ['সেরে গেছে', 'Recovered'] }
const FEED = { normal: ['ঠিকমতো', 'Normal'], less: ['কম', 'Less'], none: ['একদম না', 'Not at all'] }
const DEATHS = { none: ['একটিও না', 'None'], few: ['কয়েকটি', 'A few'], many: ['অনেক', 'Many'] }
const CHECKED = { same: ['হ্যাঁ, একই', 'Yes, the same'], other: ['না, অন্য রোগ', 'No, another disease'], no: ['দেখানো হয়নি', 'Not examined'] }
const SOURCE = { consult: ['ভেটের পরামর্শ', 'Consultation'], diagnosis: ['রোগ যাচাই', 'Disease check'] }
const HIDE = [['গালি বা অশোভন কথা আছে।', 'It has abusive words'], ['পরামর্শটি আসলে হয়নি।', 'The consultation did not take place'], ['ভুল ভেটকে দেওয়া হয়েছে।', 'It was meant for another vet'], ['পরীক্ষার জন্য দেওয়া রেটিং।', 'It was only a test']]
const NO = {
  not_allowed: ['এই অ্যাকাউন্টের অনুমতি নেই।', 'This account has no permission.'], note: ['কারণ লিখুন।', 'Write the reason.'],
  not_found: ['এটি এর মধ্যে বদলে গেছে, বা আর নেই। নতুন তালিকা দেখুন।', 'It has already been changed, or is no longer there. Look at the new list.'],
}
const LIMIT = 500 // the database sends the newest ones only
const PUBLIC_FROM = 5
/** The stars of one vet: hidden ratings are counted apart, and a question nobody answered has no total. */
export function vetTotals(ratings) {
  const vets = new Map()
  for (const r of ratings) {
    if (!vets.has(r.vet_id)) vets.set(r.vet_id, { vet_id: r.vet_id, doctor: r.doctor, doctor_bn: r.doctor_bn, count: 0, hidden: 0, sum: 0, ticks: Object.fromEntries(TICKS.map(([k]) => [k, { yes: 0, all: 0 }])) })
    const v = vets.get(r.vet_id)
    if (r.hidden) { v.hidden++; continue }
    v.count++; v.sum += r.stars
    for (const [k] of TICKS) if (r[k] !== null && r[k] !== undefined) { v.ticks[k].all++; if (r[k] === true || r[k] === 'yes') v.ticks[k].yes++ }
  }
  return [...vets.values()].map(({ sum, ...v }) => ({ ...v, stars: v.count ? Math.round(sum / v.count * 10) / 10 : null })).sort((a, b) => b.count - a.count)
}

/** One line per answer for research; text that a spreadsheet would run as a formula is made harmless. */
export function careCsv(rows) {
  const keys = ['date', 'source', 'day', 'state', 'deaths', 'dead', 'feed', 'checked', 'disease', 'species', 'birds', 'age_days', 'district', 'vet_reply_hours', 'free_calls']
  const cell = (v) => { const s = String(v ?? '').replace(/^([=+@]|-(?!\d))/, "'$&"); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
  return [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\r\n')
}

export function carePanel({ call, T, bangla, say, failed, back }) {
  let ratings = [], followups = [], missing = {} // missing: the database part is not switched on yet
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }
  const num = (n) => Number(n).toLocaleString(T('bn-BD', 'en-GB'))
  const when = (iso) => (iso ? new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(iso)) : '')
  const bn = (list, name) => list?.find(([en]) => en === name)?.[1]
  const place = (r) => (bangla() ? [bn(THANAS[r.district], r.upazila) || bn(PLACES.find((x) => x[0] === r.district)?.[2], r.upazila) || r.upazila, bn(PLACES, r.district) || r.district] : [r.upazila, r.district]).filter(Boolean).join(', ')
  const doctor = (r) => (bangla() && r.doctor_bn) || r.doctor || ''
  const word = (list, key) => (list[key] ? T(...list[key]) : '')
  const open = (f) => f.help && !f.handled_at
  const late = (f) => f.late === true && open(f) // the vet neither wrote nor called within 12 hours, or it has no vet
  const waiting = () => followups.filter(late).length

  async function read(tab, name) {
    try { const rows = await call(`/rest/v1/rpc/${name}`, { method: 'POST', body: {} }); missing[tab] = false; return rows || [] } catch (e) {
      if (!/PGRST202/.test(e.message)) throw e
      missing[tab] = true; return []
    }
  }
  async function load(tab) {
    if (tab === 'rating') ratings = await read(tab, 'list_admin_ratings')
    if (tab === 'followup') followups = await read(tab, 'list_admin_followups')
  }

  function facts(li, rows) {
    const dl = el('dl', 'facts')
    for (const [k, v] of rows) if (v) { const dd = el('dd'); if (v instanceof Node) dd.append(v); else dd.textContent = v; dl.append(el('dt', '', k), dd) }
    if (dl.children.length) li.append(dl)
  }
  function copy(text) {
    const b = el('button', 'copy', text); b.type = 'button'; b.setAttribute('aria-label', T(`${text} কপি করুন`, `Copy ${text}`))
    b.onclick = () => navigator.clipboard?.writeText(text).then(() => say(`${text} কপি হয়েছে।`, `${text} copied.`)).catch(() => {})
    return b
  }
  const button = (acts, cls, text, onclick) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = onclick; acts.append(b); return b }
  const tag = (to, cls, text) => { if (text) to.append(' ', el('span', cls, text)) }
  const starry = (n) => { const s = el('span', 'given', '★'.repeat(n) + '☆'.repeat(5 - n)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', T(`৫-এর মধ্যে ${num(n)} তারা`, `${n} out of 5 stars`)); return s }
  async function act(box, name, body, tab, text, english) {
    for (const b of box.querySelectorAll('button')) b.disabled = true
    try {
      const res = await call(`/rest/v1/rpc/${name}`, { method: 'POST', body })
      await load(tab); back(); if (!res?.ok) say(...(NO[res?.code] || NO.not_found), true); else say(text, english)
    } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.'); for (const b of box.querySelectorAll('button')) b.disabled = false }
  }
  /** A small form under one row: with a list the text is a required reason, without a list it is an optional note. */
  function ask(li, list, label, action, done) {
    li.querySelector('.why')?.remove()
    const box = el('div', 'why'), title = el('label', '', label), pick = list && el('select'), text = el('textarea'), first = pick || text, acts = el('div', 'acts')
    first.id = `care-${Math.random().toString(36).slice(2)}`; title.htmlFor = first.id; text.rows = 2; text.maxLength = 300; box.append(title)
    if (pick) {
      pick.append(new Option(T('কারণ বেছে নিন', 'Choose a reason'), '-'), ...list.map(([b, e]) => new Option(T(b, e), b)), new Option(T('অন্য কারণ লিখুন', 'Write another reason'), ''))
      text.hidden = true; text.setAttribute('aria-label', T('অন্য কারণ', 'Another reason')); pick.onchange = () => { text.hidden = pick.value !== ''; if (!text.hidden) text.focus() }; box.append(pick)
    }
    button(acts, 'btn', action, () => {
      const note = pick?.value === '-' ? '' : pick?.value || text.value.trim()
      if (pick && !note) { say(...NO.note, true); return (text.hidden ? pick : text).focus() }
      done(note, box)
    })
    button(acts, 'btn alt', T('থাক', 'Never mind'), () => box.remove()); box.append(text, acts); li.append(box); first.focus()
  }

  // ---- Ratings ----
  function totalRow(v) {
    const li = el('li', 'rev'), p = el('p', 't', doctor(v))
    if (v.vet_id === 'demo_vet') tag(p, 'tag wait', T('ডেমো ভেট', 'Demo vet'))
    li.append(p, el('p', 'd', [v.count ? T(`৫-এ ${num(v.stars)}`, `${num(v.stars)} out of 5`) : '', T(`${num(v.count)}টি রেটিং`, v.count === 1 ? '1 rating' : `${num(v.count)} ratings`), v.hidden && T(`আরও ${num(v.hidden)}টি লুকানো, হিসাবে ধরা হয়নি`, `${num(v.hidden)} more hidden, not counted`)].filter(Boolean).join(' · ')))
    facts(li, TICKS.map(([k, b, e]) => [T(b, e), v.ticks[k].all ? T(`${num(v.ticks[k].all)} জনের মধ্যে ${num(v.ticks[k].yes)} জন “হ্যাঁ” বলেছেন`, `${num(v.ticks[k].yes)} of ${num(v.ticks[k].all)} said yes`) : '']))
    if (v.count < PUBLIC_FROM) li.append(el('p', 's', T(`সবাই এখনো তারা দেখছেন না। ${num(PUBLIC_FROM)}টি রেটিং হলে দেখা যাবে।`, `The public does not see the stars yet. They appear from ${PUBLIC_FROM} ratings on.`)))
    return li
  }
  function ratingRow(r) {
    const li = el('li', 'rev'), p = el('p', 't'), acts = el('div', 'acts')
    p.append(starry(r.stars), ' ', doctor(r))
    if (r.vet_id === 'demo_vet') tag(p, 'tag wait', T('ডেমো ভেট', 'Demo vet'))
    if (r.hidden) tag(p, 'tag', T('লুকানো', 'Hidden'))
    li.append(el('p', 'd', when(r.at)), p)
    const tick = (k) => (k === 'on_time' ? word(ON_TIME, r[k]) : r[k] === true ? T(...YES) : r[k] === false ? T(...NOT) : '')
    facts(li, [...TICKS.map(([k, b, e]) => [T(b, e), tick(k)]), [T('আমাদের টিমকে লিখেছেন', 'Written to our team'), r.note], [T('রেটিং দিয়েছেন', 'Rated by'), r.caller], [T('বুকিং নম্বর', 'Booking number'), r.ref && copy(r.ref)], [T('পরামর্শের সময়', 'Consultation time'), when(r.slot)], [T('লুকানোর কারণ', 'Why it is hidden'), r.hidden && r.hidden_note]])
    if (r.hidden) button(acts, 'btn', T('আবার দেখান', 'Show again'), () => act(acts, 'hide_consult_rating', { p_ref: r.ref, p_hide: false, p_note: '' }, 'rating', 'রেটিংটি আবার হিসাবে ধরা হচ্ছে।', 'The rating counts again.'))
    else button(acts, 'btn alt danger', T('লুকান', 'Hide'), () => ask(li, HIDE, T('লুকানোর কারণ (বদলের রেকর্ডে থাকবে)', 'Why hide it (kept in the record of changes)'), T('রেটিংটি লুকান', 'Hide the rating'), (note, box) => act(box, 'hide_consult_rating', { p_ref: r.ref, p_hide: true, p_note: note }, 'rating', 'রেটিংটি লুকানো হয়েছে। ভেটের হিসাবেও আর ধরা হবে না।', 'The rating is hidden and no longer counts for the vet.')))
    li.append(acts); return li
  }

  // ---- How are the birds now ----
  function countRow() {
    const li = el('li', 'rev'), by = (k) => followups.filter((f) => f.state === k).length
    li.append(el('p', 't', T(`আপনার সাড়া দরকার: ${num(waiting())} জনের`, `Waiting for you: ${num(waiting())}`)))
    facts(li, Object.keys(STATE).map((k) => [word(STATE, k), num(by(k))]))
    const acts = el('div', 'acts'); button(acts, 'btn alt', T('গবেষণার জন্য ডাউনলোড (CSV)', 'Download for research (CSV)'), download)
    li.append(acts, el('p', 's', T('নাম, ফোন বা বুকিং নম্বর ছাড়া, শুধু যাঁরা গবেষণায় তথ্য দিতে রাজি।', 'Without names, phones or booking numbers, only of people who agreed to share data for research.'))); return li
  }
  async function download() {
    try {
      const rows = await call('/rest/v1/rpc/export_care_outcomes', { method: 'POST', body: {} })
      if (!rows?.length) return say('গবেষণায় রাজি এমন কারও উত্তর এখনো নেই।', 'No answers yet from people who agreed to research.', true)
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + careCsv(rows)], { type: 'text/csv' })); a.download = `care-outcomes-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    } catch (e) { failed(e, 'ডাউনলোড হয়নি।', 'Not downloaded.') }
  }
  function followRow(f) {
    const li = el('li', 'rev'), p = el('p', 't', f.name || T('নাম দেননি', 'No name')), disease = (bangla() ? f.disease_bn : f.disease_en) || f.disease_en || f.disease_bn || f.disease
    tag(p, open(f) ? 'tag wait' : 'tag', word(STATE, f.state))
    if (late(f)) tag(p, 'tag wait', f.source === 'consult' ? T('১২ ঘণ্টায় ভেট সাড়া দেননি', 'No answer from the vet in 12 hours') : T('সাহায্য দরকার', 'Needs help'))
    else if (open(f) && !f.replied_at) tag(p, 'tag', T('ভেটকে জানানো হয়েছে', 'The vet was told'))
    if (f.help && f.replied_at) tag(p, 'tag good', T('ভেট সাড়া দিয়েছেন', 'The vet answered'))
    if (f.vet_id === 'demo_vet') tag(p, 'tag wait', T('ডেমো ভেট', 'Demo vet'))
    if (f.handled_at) tag(p, 'tag good', T('সামলানো হয়েছে', 'Handled'))
    li.append(el('p', 'd', [when(f.at), T(`${num(f.day)} দিন পরে`, `${f.day} days later`), word(SOURCE, f.source)].filter(Boolean).join(' · ')), p)
    facts(li, [[T('ফোন', 'Phone'), f.phone && copy(f.phone)], [T('ইমেইল', 'Email'), f.email && copy(f.email)], [T('জায়গা', 'Place'), place(f)], [T('ভেট', 'Vet'), doctor(f)], [T('রোগ', 'Disease'), disease], [T('পাখি মারা গেছে', 'Birds died'), [word(DEATHS, f.deaths), f.dead && num(f.dead)].filter(Boolean).join(', ')], [T('খাবার ও পানি', 'Food and water'), word(FEED, f.feed)], [T('ভেট বা ল্যাবে একই রোগ?', 'Same disease at a vet or lab?'), word(CHECKED, f.checked)],
      [T('বুকিং নম্বর', 'Booking number'), f.source === 'consult' && f.ref && copy(f.ref)], [T('ভেটের সাড়া', 'Vet answered'), when(f.replied_at)], [T('সামলানো হয়েছে', 'Handled'), f.handled_at && [when(f.handled_at), f.handled_note].filter(Boolean).join(': ')]])
    if (open(f) && !f.replied_at) {
      const acts = el('div', 'acts')
      button(acts, 'btn', T('সামলানো হয়েছে', 'Handled'), () => ask(li, null, T('কী করলেন (না লিখলেও চলবে)', 'What you did (optional)'), T('সেভ করুন', 'Save'), (note, box) => act(box, 'handle_followup', { p_id: f.id, p_note: note }, 'followup', 'সামলানো হয়েছে বলে সেভ হলো।', 'Saved as handled.')))
      li.append(acts)
    }
    return li
  }

  const views = { rating: () => (ratings.length ? [...vetTotals(ratings).map(totalRow), el('li', 'part', T('সব রেটিং, নতুন আগে', 'All ratings, newest first')), ...ratings.map(ratingRow)] : []), followup: () => (followups.length ? [countRow(), ...followups.map(followRow)] : []) }
  const full = (rows) => (rows.length >= LIMIT ? T(` এখানে সবচেয়ে নতুন ${num(LIMIT)}টি আছে, হিসাবও সেগুলোর।`, ` These are the newest ${LIMIT}; the totals are of these only.`) : '')
  return {
    has: (tab) => tab in views,
    load,
    note: (tab) => (missing[tab] ? '' : tab === 'rating' ? T('পরামর্শ শেষে যাঁরা বুক করেছিলেন তাঁরা এগুলো দেন। টিমকে লেখা কথা শুধু এখানে দেখা যায়, ভেট বা অন্য কেউ দেখেন না।', 'People who booked give these after the consultation. What they write to the team is seen only here, not by the vet or anyone else.') + full(ratings) : T('পাখি একই বা খারাপ হলে আগে ভেটকে জানানো হয়। ১২ ঘণ্টায় ভেট না লিখলে বা কল না দিলে নামটি ওপরে আসে। তখন ফোন করে খোঁজ নিন, তারপর “সামলানো হয়েছে” চাপুন।', 'When the birds are the same or worse, the vet is told first. If the vet neither writes nor calls within 12 hours, the name comes to the top. Then call them and press “Handled”.') + full(followups)),
    rows: (tab) => {
      if (missing[tab]) return [el('li', 'note', T('এই অংশটি ডাটাবেসে এখনো চালু হয়নি। চালু হলে এখানে তালিকা দেখা যাবে।', 'This part is not switched on in the database yet. The list will appear here once it is.'))]
      const rows = views[tab]()
      return rows.length ? rows : [el('li', 'note', tab === 'rating' ? T('এখনো কোনো রেটিং আসেনি।', 'No ratings yet.') : T('এখনো কেউ উত্তর দেননি।', 'No answers yet.'))]
    },
    waiting,
    clear: () => { ratings = []; followups = []; missing = {} },
  }
}
