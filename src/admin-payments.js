// Admin panel, money: payments that wait for approval, bookings, and the numbers people pay to. Approving a
// payment confirms its booking in both apps at once. Every rule is checked again in the database
// (202701050001_payment_approval.sql and 202701070001_consult_messages_and_refunds.sql in the PoultryMedix repository).
import { PLACES } from '/places.js'
import { THANAS } from '/thanas.js'

const $ = (id) => document.getElementById(id)
const METHOD = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank: ['ব্যাংক', 'Bank'] }
const PAID = { pending: ['আপনার অপেক্ষায়', 'Waiting for you'], verified: ['অনুমোদিত', 'Approved'], failed: ['বাতিল', 'Refused'] }
const BOOKED = { held: ['পেমেন্টের অপেক্ষায়', 'Waiting for payment'], confirmed: ['নিশ্চিত', 'Confirmed'], completed: ['সম্পন্ন', 'Done'], cancelled: ['বাতিল', 'Cancelled'], expired: ['সময় পার হয়ে গেছে', 'Not paid in time'] }
const REFUSE = [['এই TrxID-এর টাকা আমাদের কাছে আসেনি। TrxID মিলিয়ে আবার দিন।', 'The money did not arrive'], ['টাকার পরিমাণ মেলেনি।', 'The amount is different'], ['যে নম্বর থেকে টাকা এসেছে সেটি মেলেনি।', 'The sender number is different'], ['এই সময়টি আর খালি নেই। আপনার টাকা ফেরত দেওয়া হবে।', 'The time is taken, the money will be returned']]
const CANCEL = [['ভেট এই সময়ে থাকতে পারছেন না।', 'The vet is not available'], ['খামারির অনুরোধে বাতিল।', 'Cancelled at the farmer’s request']]
const RETURN = [['বুকিং বাতিল হয়েছে।', 'The booking was cancelled'], ['এই সময়টি আর খালি ছিল না।', 'The time was no longer free'], ['ভেট কল করতে পারেননি।', 'The vet could not call'], ['দুইবার টাকা এসেছিল।', 'It was paid twice']]
const NO = {
  trx: ['ফেরত পাঠানোর TrxID লিখুন (ইংরেজি অক্ষর ও সংখ্যা, ৪ থেকে ৪০টি)।', 'Write the TrxID of the money you sent back (4 to 40 letters and digits).'],
  not_allowed: ['এই অ্যাকাউন্টের অনুমতি নেই।', 'This account has no permission.'], already_approved: ['এটি আগেই অনুমোদন করা হয়েছে।', 'It is already approved.'], already_refused: ['এটি আগেই বাতিল করা হয়েছে।', 'It is already refused.'],
  slot_taken: ['এই সময়টি এর মধ্যে অন্য কেউ নিয়ে নিয়েছেন। টাকা ফেরত দিয়ে পেমেন্টটি বাতিল করুন।', 'Someone else has taken this time. Return the money and refuse the payment.'], slot_past: ['পরামর্শের সময় পার হয়ে গেছে। টাকা ফেরত দিয়ে পেমেন্টটি বাতিল করুন।', 'The time has passed. Return the money and refuse the payment.'],
  booking_gone: ['বুকিংটি আর চালু নেই।', 'The booking is no longer open.'], note: ['কারণ লিখুন।', 'Write the reason.'], invalid: ['কোনো একটি ঘর ঠিক নেই। নম্বর ০১ দিয়ে ১১ সংখ্যার, ফি ১০ থেকে ২০,০০০ টাকা।', 'Something is not right. Numbers have 11 digits and start with 01; the fee is 10 to 20,000 taka.'], not_found: ['এটি আর পাওয়া যাচ্ছে না।', 'It is no longer there.'],
}
const MONEY = ['bkash', 'nagad', 'rocket', 'bank', 'account_name', 'consultation_fee_bdt', 'fee_1000_bdt', 'fee_2000_bdt', 'fee_more_bdt']
const FEES = [['consultation_fee_bdt', '১ থেকে ৫০০ পাখি', '1 to 500 birds'], ['fee_1000_bdt', '৫০১ থেকে ১,০০০ পাখি', '501 to 1,000 birds'], ['fee_2000_bdt', '১,০০১ থেকে ২,০০০ পাখি', '1,001 to 2,000 birds'], ['fee_more_bdt', '২,০০০-এর বেশি পাখি', 'More than 2,000 birds']]
const latin = (v) => String(v).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
/** "+880 1712-345678" → "01712345678"; other text stays as typed, so the database can refuse it. */
export const cleanNumber = (v) => latin(v).replace(/[\s()+-]/g, '').replace(/^(00)?88(?=01)/, '')

export function moneyPanel({ call, T, bangla, say, failed, show, setDirty, leave, back }) {
  let payments = [], bookings = [], settings = null, focus = ''
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }
  const rpc = (name, body = {}) => call(`/rest/v1/rpc/${name}`, { method: 'POST', body })
  const taka = (n) => '৳' + Number(n).toLocaleString(T('bn-BD', 'en-GB'))
  const when = (iso) => (iso ? new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' }).format(new Date(iso)) : '')
  const method = (m) => (Array.isArray(METHOD[m]) ? T(...METHOD[m]) : METHOD[m] || m)
  const bn = (list, name) => list?.find(([en]) => en === name)?.[1]
  const place = (r) => (bangla() ? [bn(THANAS[r.district], r.upazila) || bn(PLACES.find((x) => x[0] === r.district)?.[2], r.upazila) || r.upazila, bn(PLACES, r.district) || r.district] : [r.upazila, r.district]).filter(Boolean).join(', ')
  const doctor = (r) => (bangla() && r.doctor_bn) || r.doctor || ''
  const waiting = () => payments.filter((p) => p.status === 'pending').length
  const owed = () => payments.filter((p) => p.refund === 'due').length
  const day = (d) => (d ? new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z')) : '')
  const today = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10)

  async function load(tab) {
    if (tab === 'payment' || tab === 'refund') payments = await rpc('list_admin_payments')
    if (tab === 'booking') bookings = await rpc('list_admin_bookings')
    if (tab === 'money') settings = await rpc('admin_payment_settings')
  }
  function facts(li, rows) {
    const dl = el('dl', 'facts')
    for (const [k, v] of rows) if (v) { const dd = el('dd', '', ''); if (v instanceof Node) dd.append(v); else dd.textContent = v; dl.append(el('dt', '', k), dd) }
    li.append(dl)
  }
  function copy(text) {
    const b = el('button', 'copy', text); b.type = 'button'; b.setAttribute('aria-label', T(`${text} কপি করুন`, `Copy ${text}`))
    b.onclick = () => navigator.clipboard?.writeText(text).then(() => say(`${text} কপি হয়েছে।`, `${text} copied.`)).catch(() => {})
    return b
  }
  async function act(box, name, body, tab, text, english) {
    for (const b of box.querySelectorAll('button')) b.disabled = true
    try {
      const res = await rpc(name, body)
      await load(tab); back(); if (!res.ok) say(...(NO[res.code] || NO.not_found), true); else say(text, english)
    } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.'); for (const b of box.querySelectorAll('button')) b.disabled = false }
  }
  /** The reason is shown to the payer, so it is asked for before anything happens. */
  function reason(li, list, label, done) {
    li.querySelector('.why')?.remove()
    const box = el('div', 'why'), pick = el('select'), other = el('textarea'), id = `why-${Math.random().toString(36).slice(2)}`
    const title = el('label', '', T('কারণ (অ্যাপে তিনি এটি দেখবেন)', 'Reason (shown to the person in the app)')); title.htmlFor = id; pick.id = id
    pick.append(...list.map(([b, e]) => new Option(T(b, e), b)), new Option(T('অন্য কারণ লিখুন', 'Write another reason'), ''))
    other.rows = 2; other.maxLength = 300; other.hidden = true; other.setAttribute('aria-label', T('অন্য কারণ', 'Another reason'))
    pick.onchange = () => { other.hidden = !!pick.value; if (!pick.value) other.focus() }
    const go = el('button', 'btn', label), no = el('button', 'btn alt', T('থাক', 'Never mind')), acts = el('div', 'acts'); go.type = no.type = 'button'
    go.onclick = () => { const text = pick.value || other.value.trim(); if (!text) return say(...NO.note, true); done(text, box) }
    no.onclick = () => box.remove(); acts.append(go, no); box.append(title, pick, other, acts); li.append(box); pick.focus()
  }
  const button = (acts, cls, text, onclick) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = onclick; acts.append(b); return b }

  function paymentRow(p) {
    const li = el('li', 'rev'); li.id = 'pay-' + p.id
    const head = el('p', 't', `${taka(p.amount)} · ${method(p.method)}`); head.append(' ', el('span', p.status === 'pending' ? 'tag wait' : p.status === 'verified' ? 'tag good' : 'tag', T(...PAID[p.status]))); li.append(head)
    facts(li, [['TrxID', copy(p.trx)], [T('কোথা থেকে', 'Sent from'), p.sender && copy(p.sender)], [T('নাম', 'Name'), p.caller || p.email], [T('ভেট', 'Vet'), doctor(p)], [T('পরামর্শের সময়', 'Time'), when(p.slot)], [T('কোর্স', 'Course'), p.course], [T('বুকিং', 'Booking'), p.course ? '' : `${p.booking_ref}${p.booking_status ? ` · ${T(...BOOKED[p.booking_status])}` : ''}`], [T('জমা দিয়েছেন', 'Sent in'), when(p.created_at)], [T('আপনার লেখা কারণ', 'Your reason'), p.note]])
    const giveBack = (acts, text) => button(acts, 'btn alt danger', text, () => reason(li, RETURN, T('টাকা ফেরতের তালিকায় দিন', 'Put it on the money-back list'), (why) => act(li, 'refund_payment', { p_id: p.id, p_reason: why }, 'payment', '“টাকা ফেরত” তালিকায় গেছে। টাকা পাঠিয়ে সেখানে TrxID লিখুন।', 'It is on the “Money back” list. Send the money and write the TrxID there.')))
    if (p.refund) { li.append(el('p', 'note', p.refund === 'due' ? T(`টাকা ফেরত দিতে হবে: ${day(p.refund_due_on)}-এর মধ্যে। “টাকা ফেরত” তালিকা দেখুন।`, `To be returned by ${day(p.refund_due_on)}. See the “Money back” list.`) : T('টাকা ফেরত দেওয়া হয়েছে।', 'The money was returned.'))); return li }
    if (p.status === 'verified') { giveBack(li.appendChild(el('div', 'acts')), T('টাকা ফেরত দিতে হবে', 'This must be returned')); return li }
    if (p.status === 'pending' && p.booking_status === 'cancelled') {
      li.append(el('p', 'note', T('তিনি বুকিংটি বাতিল করেছেন। টাকা এসে থাকলে ফেরতের তালিকায় দিন, না এসে থাকলে পেমেন্ট বাতিল করুন।', 'They cancelled the booking. If the money arrived, put it on the money-back list; if not, refuse the payment.')))
      const two = li.appendChild(el('div', 'acts')); giveBack(two, T('টাকা এসেছে, ফেরত দেব', 'It arrived, I will return it'))
      button(two, 'btn alt danger', T('টাকা আসেনি', 'It did not arrive'), () => act(li, 'decide_payment', { p_id: p.id, p_approve: false, p_note: REFUSE[0][0] }, 'payment', 'পেমেন্ট বাতিল হয়েছে।', 'The payment is refused.'))
      return li
    }
    const acts = el('div', 'acts'); li.append(acts)
    button(acts, 'btn', T('অনুমোদন করুন', 'Approve'), () => {
      if (confirm(T(`${taka(p.amount)}, TrxID ${p.trx}: টাকাটি আপনার ${method(p.method)} অ্যাকাউন্টে এসেছে, মিলিয়ে দেখেছেন?`, `${taka(p.amount)}, TrxID ${p.trx}: have you checked that the money is in your ${method(p.method)} account?`))) act(li, 'decide_payment', { p_id: p.id, p_approve: true, p_note: '' }, 'payment', p.course ? 'অনুমোদন হয়েছে, কোর্সটি খুলে গেছে।' : 'অনুমোদন হয়েছে, বুকিং নিশ্চিত।', p.course ? 'Approved. The course is open for them.' : 'Approved. The booking is confirmed.')
    })
    if (p.status === 'pending') button(acts, 'btn alt danger', T('বাতিল করুন', 'Refuse'), () => reason(li, REFUSE, T('পেমেন্ট বাতিল করুন', 'Refuse the payment'), (text) => act(li, 'decide_payment', { p_id: p.id, p_approve: false, p_note: text }, 'payment', 'পেমেন্ট বাতিল হয়েছে। কারণটি তিনি অ্যাপে দেখবেন।', 'The payment is refused. They will see the reason in the app.')))
    return li
  }
  /** Money that goes back to somebody: where to, until when, and the TrxID once it was sent. */
  function refundRow(p) {
    const li = el('li', 'rev'), due = p.refund === 'due', late = due && p.refund_due_on < today()
    const head = el('p', 't', `${taka(p.amount)} · ${p.caller || p.email || ''}`); head.append(' ', el('span', due ? 'tag wait' : 'tag good', due ? late ? T('সময় পার হয়ে গেছে', 'Overdue') : T('ফেরত দিতে হবে', 'To be returned') : T('ফেরত দেওয়া হয়েছে', 'Returned'))); li.append(head)
    facts(li, [[T('কবের মধ্যে', 'By'), due && day(p.refund_due_on)], [T('কোথায় পাঠাবেন', 'Send to'), p.refund_to && copy(p.refund_to)], [T('কোথা থেকে এসেছিল', 'It came from'), [method(p.method), p.sender].filter(Boolean).join(' · ')], [T('আসা টাকার TrxID', 'TrxID received'), copy(p.trx)], [T('কারণ', 'Reason'), p.refund_reason], [T('বুকিং', 'Booking'), p.booking_ref], ['Email', p.email], [T('ফেরতের TrxID', 'TrxID returned'), p.refund_trx], [T('পাঠানো হয়েছে', 'Sent'), when(p.refund_sent_at)]])
    if (!due) return li
    const id = 'back-' + p.id, title = el('label', '', T('টাকা পাঠানোর পর তার TrxID লিখুন', 'After sending the money, write its TrxID')), input = el('input'), acts = el('div', 'acts'); title.htmlFor = input.id = id; input.maxLength = 40; input.autocomplete = 'off'; li.append(title, input, acts)
    button(acts, 'btn', T('ফেরত পাঠিয়েছি', 'I have returned it'), () => {
      const trx = latin(input.value).trim().toUpperCase()
      if (!/^[A-Z0-9-]{4,40}$/.test(trx)) { input.setAttribute('aria-invalid', 'true'); input.focus(); return say(...NO.trx, true) }
      if (confirm(T(`${taka(p.amount)} ফেরত পাঠিয়েছেন, TrxID ${trx}? তিনি অ্যাপে এটি দেখবেন, পরে আর বদলানো যাবে না।`, `You returned ${taka(p.amount)}, TrxID ${trx}? They see it in the app and it cannot be changed later.`))) act(li, 'mark_refund_sent', { p_id: p.id, p_trx: trx }, 'refund', 'লেখা হয়েছে। তিনি অ্যাপে TrxID দেখতে পাবেন।', 'Recorded. They can see the TrxID in the app.')
    })
    return li
  }
  function bookingRow(b) {
    const li = el('li', 'rev'), head = el('p', 't', `${when(b.slot)} · ${doctor(b)}`); head.append(' ', el('span', b.status === 'confirmed' || b.status === 'completed' ? 'tag good' : b.status === 'held' ? 'tag wait' : 'tag', T(...BOOKED[b.status]))); if (b.followup_of) head.append(' ', el('span', 'tag', T('ফ্রি ফলো-আপ কল', 'Free follow-up call'))); li.append(head)
    facts(li, [[T('নাম', 'Name'), b.caller], [T('পাখি', 'Birds'), [b.species, b.birds && Number(b.birds).toLocaleString(T('bn-BD', 'en-GB'))].filter(Boolean).join(' · ')], [T('জায়গা', 'Place'), place(b)], [T('সমস্যা', 'Problem'), b.concern], [T('পেমেন্ট', 'Payment'), b.followup_of ? T('লাগে না', 'Not needed') : b.payment ? T(...PAID[b.payment]) : T('এখনো দেননি', 'Not yet')], [T('বুকিং', 'Booking'), b.ref], ['Email', b.email]])
    if (['held', 'confirmed'].includes(b.status) && Date.parse(b.slot) > Date.now()) button(li.appendChild(el('div', 'acts')), 'btn alt danger', T('বুকিং বাতিল করুন', 'Cancel the booking'), () => reason(li, CANCEL, T('বুকিং বাতিল করুন', 'Cancel the booking'), (text) => act(li, 'cancel_booking_by_admin', { p_ref: b.ref, p_note: text }, 'booking', 'বুকিং বাতিল হয়েছে। টাকা নেওয়া থাকলে সেটি “টাকা ফেরত” তালিকায় গেছে।', 'The booking is cancelled. If it was paid, it is now on the “Money back” list.')))
    return li
  }

  // ---- The numbers people pay to ----
  const form = $('money')
  const fill = () => { for (const k of MONEY) { $('m_' + k).value = settings?.[k] ?? ''; $('m_' + k).removeAttribute('aria-invalid') } setDirty(false) }
  form.oninput = () => setDirty(true)
  $('m_back').onclick = () => { if (leave()) { say(); fill() } }
  form.onsubmit = async (event) => {
    event.preventDefault()
    const v = Object.fromEntries(MONEY.map((k) => [k, $('m_' + k).value.trim().replace(/\s+/g, ' ')]))
    for (const k of ['bkash', 'nagad', 'rocket', ...FEES.map((f) => f[0])]) v[k] = cleanNumber(v[k])
    const wrong = [...['bkash', 'nagad'].filter((k) => v[k] && !/^01[3-9]\d{8}$/.test(v[k])), ...(v.rocket && !/^01[3-9]\d{8,9}$/.test(v.rocket) ? ['rocket'] : []), ...FEES.map((f) => f[0]).filter((k) => !(Number(v[k]) >= 10 && Number(v[k]) <= 20000))]
    for (const k of MONEY) $('m_' + k).toggleAttribute('aria-invalid', false)
    if (wrong.length) { for (const k of wrong) $('m_' + k).setAttribute('aria-invalid', 'true'); $('m_' + wrong[0]).focus(); return say(...NO.invalid, true) }
    const lines = [v.bkash && `bKash: ${v.bkash}`, v.nagad && `Nagad: ${v.nagad}`, v.rocket && `Rocket: ${v.rocket}`, v.bank && `Bank: ${v.bank}`, ...FEES.map(([k, b, e]) => `${T(b, e)}: ৳${v[k]}`)].filter(Boolean).join('\n')
    if (!confirm(T(`সবাই এখন থেকে এখানে টাকা পাঠাবেন। প্রতিটি সংখ্যা মিলিয়ে দেখুন:\n\n${lines}\n\nঠিক আছে?`, `Everyone will send money here from now on. Check every digit:\n\n${lines}\n\nIs this right?`))) return
    for (const b of form.querySelectorAll('button')) b.disabled = true
    try {
      const res = await rpc('save_payment_settings', { p: { ...v, ...Object.fromEntries(FEES.map(([k]) => [k, Number(v[k])])) } })
      if (!res.ok) return say(...(NO[res.code] || NO.invalid), true)
      await load('money'); fill(); say('সেভ হয়েছে। দুই অ্যাপেই এখন থেকে এগুলো দেখাবে।', 'Saved. Both apps show these from now on.')
    } catch (e) { failed(e, 'সেভ হয়নি।', 'Not saved.') } finally { for (const b of form.querySelectorAll('button')) b.disabled = false }
  }

  const views = {
    payment: () => payments.map(paymentRow),
    booking: () => bookings.map(bookingRow),
    // What must go back first: the nearest date on top, what was sent at the end.
    refund: () => payments.filter((p) => p.refund).sort((a, b) => (a.refund === 'sent') - (b.refund === 'sent') || String(a.refund_due_on).localeCompare(String(b.refund_due_on))).map(refundRow),
    money: () => [],
  }
  return {
    has: (tab) => tab in views,
    load,
    canAdd: () => false,
    note: (tab) => ({ payment: T('আগে নিজের bKash, Nagad, Rocket বা ব্যাংকে টাকা এসেছে কি না দেখুন, তারপর অনুমোদন করুন। অনুমোদন করলেই বুকিং নিশ্চিত হয়।', 'First look in your own bKash, Nagad, Rocket or bank that the money has arrived, then approve. Approving confirms the booking.'), refund: T('বাতিল হওয়া বুকিংয়ের টাকা এখানে আসে। ৭ কর্মদিবসের মধ্যে (শুক্র ও শনিবার বাদে) নিজের bKash, Nagad, Rocket বা ব্যাংক থেকে পাঠিয়ে TrxID লিখুন।', 'Money of cancelled bookings comes here. Send it from your own bKash, Nagad, Rocket or bank within 7 working days (not counting Friday and Saturday), then write the TrxID.'), booking: '', money: '' })[tab],
    rows: (tab) => {
      const rows = views[tab]()
      $('money').hidden = tab !== 'money'
      if (tab === 'money') { if (form.dataset.lang !== T('bn', 'en') || !form.contains(document.activeElement)) { form.dataset.lang = T('bn', 'en'); fill() } return [] }
      return rows.length ? rows : [el('li', 'note', tab === 'payment' ? T('এখনো কোনো পেমেন্ট আসেনি।', 'No payments yet.') : tab === 'refund' ? T('কোনো টাকা ফেরত দেওয়ার নেই।', 'There is no money to return.') : T('এখনো কোনো বুকিং নেই।', 'No bookings yet.'))]
    },
    waiting,
    owed,
    /** The email links straight to one payment. */
    open: (id) => { focus = id },
    shown: () => { const li = focus && $('pay-' + focus); if (!li) return; focus = ''; li.classList.add('found'); li.scrollIntoView({ block: 'center' }) },
    clear: () => { payments = []; bookings = []; settings = null; focus = '' },
    relabel: () => {},
  }
}
