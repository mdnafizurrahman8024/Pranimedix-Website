// Admin panel, the apps' part: trainings, official notices, and the record of changes. The web and Android apps
// read the same database, so what is saved here shows in both. The database checks every permission again.
import { TRAINING_KINDS, TRAINING_AUDIENCES, dhakaParts, readTrainingForm, trainingPhase, trainingRecord, trainingText, trainingWhen } from '/training-rules.js'
import { PLACES } from '/places.js'
import { THANAS } from '/thanas.js'

const $ = (id) => document.getElementById(id)
const KIND = { training: ['প্রশিক্ষণ', 'Training'], workshop: ['ওয়ার্কশপ', 'Workshop'], seminar: ['সেমিনার', 'Seminar'], course: ['কোর্স', 'Course'] }
const ROLE = { farmer: ['খামারি', 'Farmers'], vet_student: ['ভেট শিক্ষার্থী', 'Vet students'], intern_vet: ['ইন্টার্ন ভেট', 'Intern vets'], reg_vet: ['রেজিস্টার্ড ভেট', 'Registered vets'] }
const PHASE = { upcoming: ['আসছে', 'Coming'], running: ['চলছে', 'Running'], ended: ['শেষ', 'Ended'], cancelled: ['বাতিল', 'Cancelled'] }
const SEVERITY = { advisory: ['পরামর্শ', 'Advice'], regulatory: ['নিয়ম ও আইন', 'Rule or law'], critical: ['জরুরি', 'Urgent'] }
const WRONG = {
  trErrKind: ['ধরন বেছে নিন।', 'Choose the type.'], trErrAudience: ['কাদের জন্য, অন্তত একটি বেছে নিন।', 'Choose who it is for.'], trErrTitle: ['বাংলা শিরোনাম ৩ থেকে ১৬০ অক্ষরে লিখুন।', 'Write the Bangla title in 3 to 160 letters.'],
  trErrDetails: ['বাংলা বিস্তারিত অন্তত ১০ অক্ষরে লিখুন।', 'Write the Bangla details in at least 10 letters.'], trErrOrganizer: ['আয়োজকের নাম লিখুন।', 'Write the organiser.'], trErrPhone: ['ফোন নম্বর ০১ দিয়ে ১১ সংখ্যার হবে।', 'The phone number has 11 digits and starts with 01.'],
  trErrVenue: ['জায়গার নাম লিখুন।', 'Write the venue.'], placeRequired: ['জেলা আর উপজেলা বা শহরের থানা বেছে নিন।', 'Choose the district and the upazila or city thana.'], trErrLink: ['লিংক https:// দিয়ে শুরু হতে হবে।', 'The link must start with https://.'],
  trErrDate: ['সামনের একটি তারিখ ও সময় দিন।', 'Give a date and time that are still to come.'], trErrHours: ['সময়কাল ঘণ্টায় লিখুন, যেমন ১.৫।', 'Write the length in hours, such as 1.5.'], trErrDeadline: ['নিবন্ধনের শেষ দিন আজ থেকে শুরুর দিনের মধ্যে হবে।', 'The last day must be between today and the start.'], trErrFee: ['ফি শূন্য থেকে ১,০০,০০০ টাকা।', 'The fee is 0 to 100,000 taka.'],
}
const REFUSED = { too_early: ['উপস্থিতি ও সার্টিফিকেটের সংখ্যা অনুষ্ঠান শুরুর পরে লেখা যাবে।', 'Attendance and certificates can be written once the event has started.'], not_allowed: ['এই অ্যাকাউন্টের অনুমতি নেই।', 'This account has no permission.'], past: WRONG.trErrDate, invalid: ['কোনো একটি ঘরের লেখা ঠিক নেই। দেখে আবার দিন।', 'Something in the form is not right. Please check it.'], not_found: ['লেখাটি আর নেই।', 'It is no longer there.'] }
const ITEM = { data_access_requests: ['তথ্যের আবেদন', 'Data request'], consult_ratings: ['রেটিং', 'Rating'], telemedicine_payments: ['পেমেন্ট', 'Payment'], consult_bookings: ['বুকিং', 'Booking'], payment_settings: ['পেমেন্টের নম্বর ও ফি', 'Payment numbers and fee'], training_events: ['প্রশিক্ষণ', 'Training'], govt_notices: ['বিজ্ঞপ্তি', 'Notice'], site_posts: ['ওয়েবসাইটের লেখা', 'Website post'] }
const STATE = { approved: ['অনুমতি দেওয়া', 'allowed'], rejected: ['না বলা হয়েছে', 'refused'], fulfilled: ['পাঠানো হয়েছে', 'sent'], contacted: ['যোগাযোগ হয়েছে', 'contacted'], file: ['ফাইল নামানো', 'file downloaded'], verified: ['অনুমোদন', 'approved'], failed: ['বাতিল', 'refused'], cancelled: ['বাতিল', 'cancelled'] }
const HID = { true: ['লুকানো', 'hidden'], false: ['আবার দেখানো', 'shown again'] }
const DID = { insert: ['যোগ', 'added'], update: ['বদল', 'changed'], delete: ['মোছা', 'deleted'] }
const FIELD = { record_registered: ['নিবন্ধনের সংখ্যা', 'number registered'], record_attended: ['উপস্থিতির সংখ্যা', 'number attended'], record_certificates: ['সার্টিফিকেটের সংখ্যা', 'number of certificates'], record_note_bn: ['রেকর্ডের মন্তব্য', 'record note'], bkash: ['bKash', 'bKash'], nagad: ['Nagad', 'Nagad'], rocket: ['Rocket', 'Rocket'], bank: ['ব্যাংক', 'bank'], account_name: ['অ্যাকাউন্টের নাম', 'account name'], consultation_fee_bdt: ['ফি', 'fee'], fee_1000_bdt: ['ফি', 'fee'], fee_2000_bdt: ['ফি', 'fee'], fee_more_bdt: ['ফি', 'fee'], title_bn: ['শিরোনাম', 'title'], details_bn: ['বিস্তারিত', 'details'], body_bn: ['লেখা', 'text'], starts_at: ['সময়', 'time'], status: ['অবস্থা', 'status'], is_active: ['দেখানো', 'shown'], published: ['দেখানো', 'shown'], fee_bdt: ['ফি', 'fee'], join_url: ['যোগ দেওয়ার লিংক', 'joining link'], audience: ['কাদের জন্য', 'audience'], severity: ['গুরুত্ব', 'importance'] }
const FIELDS = ['title_bn', 'title_en', 'details_bn', 'details_en', 'organizer', 'contact_phone', 'date', 'time', 'hours', 'register_date', 'fee_bdt', 'venue', 'join_url', 'registration_url']
const NOTICE = ['title_bn', 'title_en', 'body_bn', 'body_en', 'authority', 'circular_url']

export function appsPanel({ call, T, bangla, say, failed, show, setDirty, leave, back }) {
  let trainings = [], notices = [], log = [], people = [], open = null
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }
  const num = (n) => Number(n).toLocaleString(T('bn-BD', 'en-GB'))
  const day = (iso) => new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(iso))
  const rpc = (name, body) => call(`/rest/v1/rpc/${name}`, { method: 'POST', body })
  const empty = (text) => { const li = el('li', 'note', text); return [li] }

  // ---- Lists ----
  function row(date, title, state, quiet, onclick) {
    const li = el('li'), b = el('button'); b.type = 'button'
    b.append(el('span', 'd', date), el('span', 't', title), el('span', quiet ? 's draft' : 's', state)); b.onclick = onclick; li.append(b); return li
  }
  // After an event: the numbers written down; before it, how many registered in the app.
  const summary = (e) => {
    const r = trainingRecord(e, bangla())
    if (r && [r.attended, r.certificates].some((n) => n !== null)) return [r.registered !== null && T(`নিবন্ধন ${num(r.registered)}`, `${num(r.registered)} registered`), r.attended !== null && T(`উপস্থিত ${num(r.attended)}`, `${num(r.attended)} attended`), r.certificates !== null && T(`সার্টিফিকেট ${num(r.certificates)}`, `${num(r.certificates)} certificates`)].filter(Boolean).join(', ')
    if (trainingPhase(e) === 'ended') return T('রেকর্ড লেখা বাকি', 'record not written yet')
    const n = r?.registered ?? e.record_registered ?? e.registered
    return T(`${num(n)} জন`, `${num(n)} registered`)
  }
  const views = {
    training: () => {
      const over = (e) => ['ended', 'cancelled'].includes(trainingPhase(e))
      const rows = [...trainings].sort((a, b) => over(a) - over(b) || (over(a) ? -1 : 1) * (Date.parse(a.starts_at) - Date.parse(b.starts_at)))
      return rows.length ? rows.map((e) => row(trainingWhen(e.starts_at, bangla()), trainingText(e, 'title', bangla()), `${T(...PHASE[trainingPhase(e)])} · ${summary(e)}`, over(e), () => editTraining(e)))
        : empty(T('এখনো কোনো প্রশিক্ষণ যোগ করা হয়নি। “নতুন যোগ করুন” চাপুন।', 'No trainings yet. Press “Add new”.'))
    },
    notice: () => (notices.length ? notices.map((n) => row(day(n.created_at), (bangla() ? n.title_bn : n.title_en) || n.title_en, n.is_active ? T(`অ্যাপে আছে · ${T(...SEVERITY[n.severity])}`, `In the apps · ${T(...SEVERITY[n.severity])}`) : T('খসড়া', 'Draft'), !n.is_active, () => editNotice(n)))
      : empty(T('এখনো কোনো বিজ্ঞপ্তি নেই।', 'No notices yet.'))),
    log: () => (log.length ? log.map((x) => {
      const li = el('li', 'rev'), changed = Object.keys(x.after || {}).filter((k) => FIELD[k] && JSON.stringify(x.before?.[k]) !== JSON.stringify(x.after[k])).map((k) => T(...FIELD[k]))
      li.append(el('p', 'd', [day(x.at), x.who || T('সরাসরি ডাটাবেস থেকে', 'straight from the database')].join(' · ')), el('p', 't', [T(...ITEM[x.item] || [x.item, x.item]), x.title].filter(Boolean).join(': ')), el('p', 's', T(...(HID[x.after?.hidden] || (x.item === 'data_access_requests' && (x.after?.file ? STATE.file : x.after?.contacted && !x.before?.contacted && STATE.contacted)) || (STATE[x.after?.status] && x.item !== 'training_events' ? STATE[x.after.status] : DID[x.action]))) + (x.after?.note ? `: ${x.after.note}` : changed.length ? ` (${[...new Set(changed)].join(', ')})` : '')))
      return li
    }) : empty(T('এখনো কোনো বদলের রেকর্ড নেই।', 'No changes have been recorded yet.'))),
  }
  async function load(tab) {
    if (tab === 'training') trainings = await rpc('list_training_events', {})
    if (tab === 'notice') notices = await call('/rest/v1/govt_notices?select=*&order=created_at.desc&limit=300')
    if (tab === 'log') log = await rpc('list_admin_log', { p_limit: 200 })
  }

  // ---- Shared by both forms ----
  const busy = (form, on) => { for (const b of form.querySelectorAll('button')) b.disabled = on }
  function complain(form, pairs) {
    for (const n of form.querySelectorAll('[aria-invalid]')) n.removeAttribute('aria-invalid')
    if (!pairs.length) return false
    for (const [id] of pairs) $(id)?.setAttribute('aria-invalid', 'true')
    $(pairs[0][0])?.focus(); say(...pairs[0][1], true); return true
  }
  async function saved(tab, text, english) { setDirty(false); await load(tab); back(); say(text, english) }

  // ---- Trainings ----
  const form = $('training')
  const options = (select, list, empty) => select.replaceChildren(new Option(empty, ''), ...list.map(([en, bn]) => new Option(T(bn, en), en)))
  function places(district, upazila) {
    options($('t_district'), PLACES, T('জেলা বেছে নিন', 'Choose the district')); $('t_district').value = district
    const rows = [...(THANAS[district] || []), ...(PLACES.find((p) => p[0] === district)?.[2] || []).filter(([en]) => en !== 'City Corporation')]
    options($('t_upazila'), rows, T('উপজেলা বা শহরের থানা', 'Upazila or city thana')); $('t_upazila').value = upazila; $('t_upazila').disabled = !district
  }
  const mode = () => form.querySelector('[name=mode]:checked').value
  const where = () => { $('t_offline').hidden = mode() !== 'offline'; $('t_online').hidden = mode() === 'offline' }
  const words = () => {
    $('training-title').textContent = open ? T('প্রশিক্ষণ বদলান', 'Edit training') : T('নতুন প্রশিক্ষণ', 'New training')
    if (open) { $('t_people').textContent = T(`কারা নিবন্ধন করেছেন (${num(open.registered)})`, `Who registered (${num(open.registered)})`); $('t_cancel').textContent = open.status === 'cancelled' ? T('আবার চালু করুন', 'Bring it back') : T('প্রশিক্ষণ বাতিল করুন', 'Cancel the training') }
    $('t_kind').querySelectorAll('option').forEach((o) => { o.textContent = T(...KIND[o.value]) })
  }
  function editTraining(e) {
    open = e; say()
    const start = dhakaParts(e?.starts_at), by = dhakaParts(e?.register_by)
    const v = { organizer: 'PraniMedix', time: '19:00', hours: '1.5', ...e, ...(e && { date: start.date, time: start.time, hours: String(+(e.duration_minutes / 60).toFixed(2)), register_date: by.date, fee_bdt: e.fee_bdt || '' }) }
    for (const k of FIELDS) $('t_' + k).value = v[k] ?? ''
    $('t_kind').replaceChildren(...TRAINING_KINDS.map((k) => new Option(T(...KIND[k]), k))); $('t_kind').value = v.kind || 'training'
    for (const r of TRAINING_AUDIENCES) $('t_for_' + r).checked = (e?.audience || ['farmer']).includes(r)
    form.querySelector(`[name=mode][value=${v.mode || 'online'}]`).checked = true
    places(v.district || '', v.upazila || ''); where(); words(); complain(form, [])
    for (const id of ['t_people', 't_record', 't_cancel']) $(id).hidden = !e
    setDirty(false); show('training'); scrollTo(0, 0); $('t_title_bn').focus({ preventScroll: true })
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    const values = Object.fromEntries(FIELDS.map((k) => [k, $('t_' + k).value]))
    const read = readTrainingForm({ ...values, kind: $('t_kind').value, audience: TRAINING_AUDIENCES.filter((r) => $('t_for_' + r).checked), mode: mode(), district: $('t_district').value, upazila: $('t_upazila').value })
    if (open && read.errors?.date && values.date === dhakaParts(open.starts_at).date && values.time === dhakaParts(open.starts_at).time) return say('শুরু হয়ে গেছে বলে এটি আর বদলানো যায় না।', 'It has started, so it can no longer be changed.', true)
    const at = { audience: 't_for_farmer', place: $('t_district').value ? 't_upazila' : 't_district' }
    if (complain(form, Object.entries(read.errors || {}).map(([k, w]) => [at[k] || 't_' + k, WRONG[w] || REFUSED.invalid]))) return
    busy(form, true)
    try {
      const res = await rpc('save_training_event', { p_id: open?.id || null, p_event: read.event })
      if (!res.ok) return say(...(REFUSED[res.code] || REFUSED.invalid), true)
      await saved('training', 'সেভ হয়েছে। ওয়েব আর ফোনের অ্যাপে এখনই দেখা যাচ্ছে।', 'Saved. It shows in the web and phone apps now.')
    } catch (e) { failed(e, 'সেভ হয়নি।', 'Not saved.') } finally { busy(form, false) }
  }
  form.oninput = () => { setDirty(true); where() }
  $('t_district').onchange = () => places($('t_district').value, '')
  $('t_back').onclick = () => { if (leave()) { setDirty(false); say(); back() } }
  $('t_cancel').onclick = async () => {
    const off = open.status !== 'cancelled'
    if (off && !confirm(T(`"${open.title_bn}" বাতিল হবে, আর যাঁরা নিবন্ধন করেছেন তাঁরা অ্যাপে জানতে পারবেন। বাতিল করবেন?`, `"${trainingText(open, 'title', false)}" will be cancelled and everyone who registered will be told in the app. Cancel it?`))) return
    busy(form, true)
    try {
      const res = await rpc('set_training_status', { p_id: open.id, p_status: off ? 'cancelled' : 'published' })
      if (!res.ok) return say(...REFUSED.not_allowed, true)
      await saved('training', off ? 'প্রশিক্ষণটি বাতিল হয়েছে।' : 'প্রশিক্ষণটি আবার চালু হয়েছে।', off ? 'The training is cancelled.' : 'The training is back.')
    } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.') } finally { busy(form, false) }
  }

  // ---- The record: how many registered, came and got a certificate ----
  const rec = $('record'), COUNTS = ['registered', 'attended', 'certificates']
  const recordWords = () => { $('record-title').textContent = `${T('রেকর্ড', 'Record')}: ${trainingText(open, 'title', bangla())}` }
  $('t_record').onclick = () => {
    if (!leave()) return
    say(); recordWords(); complain(rec, [])
    for (const k of COUNTS) $('r_' + k).value = open['record_' + k] ?? ''
    if (open.record_registered == null && open.registered) $('r_registered').value = open.registered
    for (const k of ['note_bn', 'note_en']) $('r_' + k).value = open['record_' + k] || ''
    setDirty(false); show('record'); scrollTo(0, 0); $('r_registered').focus({ preventScroll: true })
  }
  rec.oninput = () => setDirty(true)
  $('r_back').onclick = () => { if (leave()) editTraining(open) }
  rec.onsubmit = async (event) => {
    event.preventDefault()
    const { record, wrong } = readRecord(Object.fromEntries([...COUNTS, 'note_bn', 'note_en'].map((k) => [k, $('r_' + k).value])), Date.parse(open.starts_at) > Date.now())
    if (complain(rec, wrong)) return
    busy(rec, true)
    try {
      const res = await rpc('save_training_record', { p_id: open.id, p_record: record })
      if (!res.ok) return say(...(REFUSED[res.code] || REFUSED.invalid), true)
      const over = trainingPhase(open) === 'ended'
      await saved('training', over ? 'রেকর্ড সেভ হয়েছে। অ্যাপে ও ওয়েবসাইটে দেখা যাচ্ছে।' : 'রেকর্ড সেভ হয়েছে। আয়োজন শেষ হলে সবাই দেখবেন।', over ? 'The record is saved. It shows in the apps and on the website.' : 'The record is saved. Everyone sees it once the event is over.')
    } catch (e) { failed(e, 'সেভ হয়নি।', 'Not saved.') } finally { busy(rec, false) }
  }

  // ---- Who registered ----
  const bn = (list, name) => list?.find(([en]) => en === name)?.[1]
  const place = (p) => (bangla() ? [bn(THANAS[p.district], p.upazila) || bn(PLACES.find((x) => x[0] === p.district)?.[2], p.upazila) || p.upazila, bn(PLACES, p.district) || p.district] : [p.upazila, p.district]).filter(Boolean).join(', ')
  function drawPeople() {
    $('people-title').textContent = trainingText(open, 'title', bangla())
    $('people-count').textContent = people.length ? T(`${num(people.length)} জন নিবন্ধন করেছেন। নাম ও নম্বর শুধু এই প্রশিক্ষণের কাজে ব্যবহার করুন।`, `${num(people.length)} registered. Use the names and numbers for this training only.`) : T('এখনো কেউ নিবন্ধন করেননি।', 'Nobody has registered yet.')
    $('csv').hidden = !people.length
    $('people-list').replaceChildren(...people.map((p) => {
      const li = el('li', 'rev'), call = el('a', '', p.phone); call.href = `tel:${p.phone}`
      const line = el('p', 'd', `${T(...(ROLE[p.role] || [p.role, p.role]))} · ${place(p)} · ${day(p.registered_at)}`), contact = el('p', 's', `${p.code} · `); contact.append(call)
      li.append(el('p', 't', p.name), line, contact); return li
    }))
  }
  $('t_people').onclick = async () => {
    if (!leave()) return
    setDirty(false)
    try { people = await rpc('training_attendees', { p_event: open.id }); say(); drawPeople(); show('people'); scrollTo(0, 0) } catch (e) { failed(e, 'তালিকা আনা যায়নি।', 'The list could not be loaded.') }
  }
  $('people-back').onclick = () => editTraining(open)
  $('csv').onclick = () => {
    const url = URL.createObjectURL(new Blob([peopleCsv(people)], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(el('a'), { href: url, download: `registrations-${dhakaParts(open.starts_at).date}.csv` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  // ---- Notices ----
  const note = $('notice')
  const noticeWords = () => { $('notice-title').textContent = open ? T('বিজ্ঞপ্তি বদলান', 'Edit notice') : T('নতুন বিজ্ঞপ্তি', 'New notice'); $('n_severity').querySelectorAll('option').forEach((o) => { o.textContent = T(...SEVERITY[o.value]) }) }
  function editNotice(n) {
    open = n; say()
    const v = { authority: 'PraniMedix', severity: 'advisory', is_active: false, ...n }
    for (const k of NOTICE) $('n_' + k).value = v[k] || ''
    if (n && n.title_en === n.title_bn) $('n_title_en').value = ''
    if (n && n.body_en === n.body_bn) $('n_body_en').value = ''
    $('n_severity').replaceChildren(...Object.keys(SEVERITY).map((k) => new Option(T(...SEVERITY[k]), k))); $('n_severity').value = v.severity
    $('n_active').checked = v.is_active; $('n_del').hidden = !n; noticeWords(); complain(note, [])
    setDirty(false); show('notice'); scrollTo(0, 0); $('n_title_bn').focus({ preventScroll: true })
  }
  note.oninput = () => setDirty(true)
  $('n_back').onclick = () => { if (leave()) { setDirty(false); say(); back() } }
  note.onsubmit = async (event) => {
    event.preventDefault()
    const v = Object.fromEntries(NOTICE.map((k) => [k, $('n_' + k).value.trim()])), wrong = []
    if (v.title_bn.length < 4) wrong.push(['n_title_bn', ['বাংলা শিরোনাম অন্তত ৪ অক্ষরে লিখুন।', 'Write the Bangla title in at least 4 letters.']])
    if (v.body_bn.length < 8) wrong.push(['n_body_bn', ['বাংলা লেখা অন্তত ৮ অক্ষরে দিন।', 'Write the Bangla text in at least 8 letters.']])
    if (v.circular_url && !/^https:\/\/[^\s/.]+\.[^\s]+$/i.test(v.circular_url)) wrong.push(['n_circular_url', WRONG.trErrLink])
    if (complain(note, wrong)) return
    const body = { ...v, title_en: v.title_en || v.title_bn, body_en: v.body_en || v.body_bn, authority: v.authority || 'PraniMedix', severity: $('n_severity').value, is_active: $('n_active').checked }
    busy(note, true)
    try {
      const done = await call('/rest/v1/govt_notices' + (open ? `?id=eq.${open.id}` : ''), { method: open ? 'PATCH' : 'POST', body, headers: { prefer: 'return=representation' } })
      if (!done?.length) throw new Error('nothing was saved')
      if (body.is_active) await saved('notice', 'সেভ হয়েছে। ওয়েব আর ফোনের অ্যাপে এখনই দেখা যাচ্ছে।', 'Saved. It shows in the web and phone apps now.'); else await saved('notice', 'খসড়া হিসেবে সেভ হয়েছে।', 'Saved as a draft.')
    } catch (e) { failed(e, 'সেভ হয়নি।', 'Not saved.') } finally { busy(note, false) }
  }
  $('n_del').onclick = async () => {
    if (!confirm(T(`"${open.title_bn || open.title_en}" একেবারে মুছে যাবে, ফেরত আনা যাবে না। মুছবেন?`, `"${open.title_en}" will be deleted for good and cannot be brought back. Delete it?`))) return
    busy(note, true)
    try {
      const gone = await call(`/rest/v1/govt_notices?id=eq.${open.id}`, { method: 'DELETE', headers: { prefer: 'return=representation' } })
      if (!gone?.length) throw new Error('nothing was deleted')
      await saved('notice', 'মুছে ফেলা হয়েছে।', 'Deleted.')
    } catch (e) { failed(e, 'মোছা যায়নি।', 'Not deleted.') } finally { busy(note, false) }
  }

  return {
    has: (tab) => tab in views,
    note: () => '',
    load,
    rows: (tab) => views[tab](),
    add: (tab) => (tab === 'training' ? editTraining(null) : editNotice(null)),
    clear: () => { trainings = []; notices = []; log = []; people = []; open = null },
    /** The language was switched while one of these screens was open. */
    relabel: (view) => { if (view === 'training') { words(); places($('t_district').value, $('t_upazila').value) } if (view === 'record') recordWords(); if (view === 'notice') noticeWords(); if (view === 'people') drawPeople() },
  }
}

/** The record form → { record } for the database and what is wrong, as [field id, [Bangla, English]]. Bangla digits are fine; empty means not known. */
export function readRecord(form, early) {
  const wrong = [], record = { record_note_bn: form.note_bn.trim(), record_note_en: form.note_en.trim() }
  for (const k of ['registered', 'attended', 'certificates']) {
    const text = form[k].trim().replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    if (text && (!/^\d+$/.test(text) || Number(text) > 1000000)) wrong.push(['r_' + k, ['শুধু সংখ্যা লিখুন, যেমন ৮৫।', 'Write a number only, such as 85.']])
    else if (text && early && k !== 'registered') wrong.push(['r_' + k, REFUSED.too_early])
    record['record_' + k] = text ? Number(text) : null
  }
  if (!wrong.length && record.record_attended !== null && record.record_certificates > record.record_attended) wrong.push(['r_certificates', ['সার্টিফিকেট উপস্থিতির চেয়ে বেশি হতে পারে না।', 'There cannot be more certificates than people who attended.']])
  return { record, wrong }
}

/** For Excel and Google Sheets. Text that would run as a formula is made harmless, and 01… keeps its zero. */
export function peopleCsv(people) {
  const cell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"` }
  const lines = [['Name', 'Phone', 'Role', 'District', 'Upazila', 'Code', 'Registered'], ...people.map((p) => [p.name, p.phone, ROLE[p.role]?.[1] || p.role, p.district, p.upazila, p.code, new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(p.registered_at))])]
  return '\ufeff' + lines.map((l, i) => l.map((v, k) => (i && k === 1 && /^\d+$/.test(v) ? `"=""${v}"""` : cell(v))).join(',')).join('\r\n')
}
