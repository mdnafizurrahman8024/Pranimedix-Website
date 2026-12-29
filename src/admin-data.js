// Admin panel, requests for data: somebody asks on the website or in the app, the owner writes or calls, then allows or
// refuses. The files have totals only, without names, and open only after the request is allowed; opening one goes into the
// record of changes. Every rule is checked again in the database (202701090002_data_requests_in_panel.sql, PoultryMedix repository).
const ROLE = { researcher: ['গবেষক বা শিক্ষক', 'Researcher or teacher'], student: ['শিক্ষার্থী', 'Student'], vet: ['ভেটেরিনারিয়ান', 'Veterinarian'], government: ['সরকারি দপ্তর', 'Government office'], company: ['কোম্পানি বা এনজিও', 'Company or NGO'], other: ['অন্য কেউ', 'Someone else'] }
const PURPOSE = { research: ['গবেষণা', 'Research'], surveillance: ['রোগ নজরদারি', 'Disease surveillance'], reporting: ['প্রতিবেদন', 'Reporting'] }
const STATUS = { pending: ['আপনার অপেক্ষায়', 'Waiting for you'], approved: ['অনুমতি দেওয়া', 'Allowed'], rejected: ['না বলা হয়েছে', 'Refused'], fulfilled: ['পাঠানো হয়েছে', 'Sent'] }
const FILES = [['disease', 'রোগ', 'Diseases'], ['medicine', 'অ্যান্টিবায়োটিক', 'Antibiotics'], ['care', 'সেবার পরে পাখি', 'Birds after care']]
const REFUSE = [['গবেষণার উদ্দেশ্য পরিষ্কার নয়।', 'The purpose is not clear'], ['এই তথ্য আমাদের কাছে যথেষ্ট নেই।', 'We do not have enough of this data'], ['এই কাজে তথ্য দেওয়া হয় না।', 'We do not give data for this use'], ['পরিচয় যাচাই করা যায়নি।', 'Who they are could not be checked']]
const NO = { not_allowed: ['এই অ্যাকাউন্টের অনুমতি নেই।', 'This account has no permission.'], note: ['কারণ লিখুন।', 'Write the reason.'], not_found: ['আবেদনটি এর মধ্যে বদলে গেছে। নতুন তালিকা দেখুন।', 'The request has already been changed. Look at the new list.'] }
const FIRST = ['month_start', 'district', 'source', 'day', 'disease_slug', 'disease', 'state', 'medicine_kind', 'generic']

/** Rows as a table for a spreadsheet; text that it would run as a formula is made harmless. */
export function dataCsv(rows) {
  const all = [...new Set(rows.flatMap(Object.keys))], keys = [...FIRST.filter((k) => all.includes(k)), ...all.filter((k) => !FIRST.includes(k))]
  const cell = (v) => { const s = String(v ?? '').replace(/^([=+@\t\r]|-(?!\d))/, "'$&"); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
  return [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\r\n')
}

/** What goes with the files: the same conditions as the apps' own export (src/lib/dataAccess.js). */
export function conditions(r, now = new Date()) {
  return [
    'PoultryMedix anonymized research data', '',
    'How to cite', 'The final citation is being prepared. Until then name "PoultryMedix, PraniMedix (pranimedix.app)" as the source, with the date below.', '',
    'Conditions',
    '- Cite PoultryMedix as the data source in every output that uses these data.',
    '- Do not try to identify any farm, farmer or user, and do not link these data with other data for that purpose.',
    '- Do not pass the files on to others.',
    '- Diseases are suspected or clinical diagnoses, not laboratory-confirmed cases or prevalence estimates. Column "source": app = result in the app, vet = approved prescription, contribute = report checked by a reviewer.',
    '- Medicine file: app = the user said the medicine was given, vet = prescribed (giving it is not confirmed), contribute = reported use. One treatment with several medicines is counted once for each.',
    '- After-care file: what users said themselves after a consultation or a disease check. It is not proof that a treatment works.',
    '- Only people who agreed to research are counted. Groups with fewer than 3 people are left out.',
    '- Research with these data needs the approval of an ethics committee where the institution or journal asks for it.', '',
    'Request', `Request id: ${r.id}`, `Organisation: ${r.organization || '-'}`, `Purpose: ${r.purpose || '-'}`, `Ethics approval: ${r.ethics || 'not given'}`,
    `Period: last ${r.days} days`, `Districts: ${r.districts?.length ? r.districts.join(', ') : 'all'}`, `Made (UTC): ${now.toISOString()}`, '',
  ].join('\r\n')
}

export function dataPanel({ call, T, bangla, say, failed, back }) {
  let rows = [], missing = false
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }
  const num = (n) => Number(n).toLocaleString(T('bn-BD', 'en-GB'))
  const when = (iso) => (iso ? new Intl.DateTimeFormat(T('bn-BD', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(iso)) : '')
  const word = (list, key) => (list[key] ? T(...list[key]) : key || '')
  const rpc = (name, body) => call(`/rest/v1/rpc/${name}`, { method: 'POST', body })
  const button = (to, cls, text, onclick) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = onclick; to.append(b); return b }

  async function load() {
    try { rows = await rpc('list_admin_data_requests', {}) || []; missing = false } catch (e) { if (!/PGRST202/.test(e.message)) throw e; rows = []; missing = true }
  }
  async function decide(box, r, action, note, text, english) {
    for (const b of box.querySelectorAll('button')) b.disabled = true
    try {
      const res = await rpc('decide_data_request', { p_id: r.id, p_action: action, p_note: note })
      await load(); back(); if (!res?.ok) say(...(NO[res?.code] || NO.not_found), true); else say(text, english)
    } catch (e) { failed(e, 'বদলানো যায়নি।', 'Not changed.'); for (const b of box.querySelectorAll('button')) b.disabled = false }
  }
  function save(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function file(r, kind, b) {
    b.disabled = true
    try {
      const res = await rpc('data_request_file', { p_id: r.id, p_file: kind })
      if (!res?.ok) say(...(NO[res?.code] || NO.not_found), true)
      else if (!res.rows.length) say('এই সময়ের জন্য যথেষ্ট তথ্য নেই। ফাইল নামেনি।', 'Not enough data for this period. No file was made.', true)
      else { save(`poultrymedix-${kind}-${r.id.slice(0, 8)}.csv`, dataCsv(res.rows), 'text/csv'); say(`${num(res.rows.length)} সারির ফাইল নামানো হয়েছে।`, `A file with ${res.rows.length} rows was downloaded.`) }
    } catch (e) { failed(e, 'ফাইল নামেনি।', 'The file was not downloaded.') } finally { b.disabled = false }
  }
  function refuse(li, r) {
    li.querySelector('.why')?.remove()
    const box = el('div', 'why'), title = el('label', '', T('কারণ (আবেদনকারী অ্যাপে দেখতে পারেন)', 'Reason (the person may see it in the app)')), pick = el('select'), text = el('textarea'), acts = el('div', 'acts')
    pick.id = `data-${r.id}`; title.htmlFor = pick.id; text.rows = 2; text.maxLength = 300; text.hidden = true; text.setAttribute('aria-label', T('অন্য কারণ', 'Another reason'))
    pick.append(new Option(T('কারণ বেছে নিন', 'Choose a reason'), '-'), ...REFUSE.map(([b, e]) => new Option(T(b, e), b)), new Option(T('অন্য কারণ লিখুন', 'Write another reason'), ''))
    pick.onchange = () => { text.hidden = pick.value !== ''; if (!text.hidden) text.focus() }
    button(acts, 'btn', T('না বলে দিন', 'Refuse'), () => {
      const note = pick.value === '-' ? '' : pick.value || text.value.trim()
      if (!note) { say(...NO.note, true); return (text.hidden ? pick : text).focus() }
      decide(box, r, 'reject', note, 'না বলা হয়েছে। দরকার হলে ইমেইলে জানিয়ে দিন।', 'Refused. Tell them by email if needed.')
    })
    button(acts, 'btn alt', T('থাক', 'Never mind'), () => box.remove()); box.append(title, pick, text, acts); li.append(box); pick.focus()
  }

  function row(r) {
    const li = el('li', 'rev'), p = el('p', 't', r.name || T('নাম নেই', 'No name')), live = ['pending', 'approved'].includes(r.status)
    p.append(' ', el('span', r.status === 'pending' ? 'tag wait' : r.status === 'rejected' ? 'tag' : 'tag good', word(STATUS, r.status)))
    if (r.contacted_at && live) p.append(' ', el('span', 'tag', T('যোগাযোগ হয়েছে', 'Contacted')))
    li.append(el('p', 'd', [when(r.at), r.source === 'site' ? T('ওয়েবসাইট থেকে', 'From the website') : T('অ্যাপ থেকে', 'From the app')].join(' · ')), p, el('p', 'txt', r.details || ''))
    const dl = el('dl', 'facts')
    for (const [k, v] of [[T('প্রতিষ্ঠান', 'Organisation'), [r.organization, word(ROLE, r.role)].filter(Boolean).join(' · ')], [T('কাজ', 'Purpose'), word(PURPOSE, r.purpose)], [T('কোন তথ্য', 'Which data'), [T(`গত ${num(r.days)} দিন`, `last ${r.days} days`), r.districts?.length ? r.districts.join(', ') : T('সব জেলা', 'all districts')].join(' · ')],
      [T('এথিক্স অনুমোদন', 'Ethics approval'), r.ethics], [T('ইমেইল', 'Email'), r.email], [T('ফোন', 'Phone'), r.phone], [T('আপনার মন্তব্য', 'Your note'), r.note], [T('পাঠানো হয়েছে', 'Sent'), when(r.sent_at)]]) if (v) dl.append(el('dt', '', k), el('dd', '', v))
    li.append(dl)
    const acts = el('div', 'acts')
    if (r.status === 'pending') button(acts, 'btn', T('অনুমতি দিন', 'Allow'), () => { if (confirm(T('অনুমতি দিলে নাম ছাড়া ফাইলগুলো নামাতে পারবেন। দেবেন?', 'After this you can download the files without names. Allow it?'))) decide(acts, r, 'approve', '', 'অনুমতি দেওয়া হয়েছে। এবার ফাইল নামিয়ে ইমেইলে পাঠান।', 'Allowed. Now download the files and email them.') })
    if (r.status === 'approved' || r.status === 'fulfilled') {
      li.append(el('p', 's', T('ফাইল নামিয়ে ইমেইলে জুড়ে দিন, “শর্ত” ফাইলটিও দিন।', 'Download the files and attach them to an email, with the conditions.')))
      const files = el('div', 'acts')
      for (const [kind, b, e] of FILES) { const x = button(files, 'btn alt', T(b, e), () => file(r, kind, x)) }
      button(files, 'btn alt', T('শর্ত', 'Conditions'), () => save('CONDITIONS.txt', conditions(r), 'text/plain')); li.append(files)
    }
    if (live && r.email) {
      const a = el('a', 'btn alt', T('ইমেইল লিখুন', 'Write an email')); a.href = `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent('Your data request, PraniMedix')}`; acts.append(a)
    }
    if (live && !r.contacted_at) button(acts, 'btn alt', T('যোগাযোগ করেছি', 'I contacted them'), () => decide(acts, r, 'contacted', '', 'লেখা থাকল যে যোগাযোগ হয়েছে।', 'Saved that you contacted them.'))
    if (r.status === 'approved') button(acts, 'btn', T('পাঠিয়েছি', 'I sent it'), () => decide(acts, r, 'sent', '', 'পাঠানো হয়েছে বলে সেভ হলো।', 'Saved as sent.'))
    if (live) button(acts, 'btn alt danger', T('না বলুন', 'Refuse'), () => refuse(li, r))
    if (acts.children.length) li.append(acts)
    return li
  }

  return {
    has: (tab) => tab === 'data',
    load,
    note: () => (missing ? '' : T('গবেষণা বা রিপোর্টের জন্য যাঁরা তথ্য চেয়েছেন। আগে কথা বলুন, তারপর অনুমতি দিন। ফাইলে নাম, ফোন বা ছবি থাকে না।', 'People who ask for data for research or reports. Talk to them first, then allow it. The files have no names, phones or pictures.')),
    rows: () => (missing ? [el('li', 'note', T('এই অংশটি ডাটাবেসে এখনো চালু হয়নি। চালু হলে এখানে তালিকা দেখা যাবে।', 'This part is not switched on in the database yet. The list will appear here once it is.'))] : rows.length ? rows.map(row) : [el('li', 'note', T('এখনো কেউ আবেদন করেননি।', 'No requests yet.'))]),
    waiting: () => rows.filter((r) => r.status === 'pending').length,
    clear: () => { rows = []; missing = false },
  }
}
