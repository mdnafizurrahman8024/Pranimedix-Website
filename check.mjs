// Checks the built site: every internal link, anchor and image exists, both languages match, one h1 per page, no secrets.
import fs from 'node:fs'
import path from 'node:path'
const dist = new URL('./dist/', import.meta.url)
const files = fs.readdirSync(dist, { recursive: true }).map((f) => '/' + f.replaceAll('\\', '/'))
const html = files.filter((f) => f.endsWith('.html')), bad = []
const text = Object.fromEntries(html.map((f) => [f, fs.readFileSync(new URL('.' + f, dist), 'utf8')]))
let links = 0
for (const [f, s] of Object.entries(text)) {
  const no = (m) => bad.push(`${f}: ${m}`)
  if ((s.match(/<h1/g) || []).length !== 1) no('needs exactly one h1')
  if (/undefined|\[object|NaN/.test(s)) no('broken value in the text')
  if (/AIza[\w-]{20}|eyJ[\w-]{20}|sb_secret_|service_role/.test(s)) no('looks like a secret')
  for (const m of s.matchAll(/<img (?![^>]*alt=)[^>]*>/g)) no('image without alt: ' + m[0])
  for (const [, ref] of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    links++
    const [p, hash] = ref.replace(/\?[^#]*/, '').split('#')
    const target = p.endsWith('/') ? p + 'index.html' : p
    if (!files.includes(target)) no('missing ' + ref)
    else if (hash && !text[target].includes(`id="${hash}"`)) no('missing anchor ' + ref)
  }
  if (!f.startsWith('/en/') && !['/404.html', '/admin/index.html'].includes(f) && !text['/en' + f]) no('no English page')
  if (f.startsWith('/en/')) {
    const body = s.replace(/<head>[\s\S]*?<\/head>|<a [^>]*lang="bn"[\s\S]*?<\/a>/g, '')
    const bn = body.match(/[\u0980-\u09ff]+/); if (bn) no('Bangla left in the English page: ' + bn[0])
    const twin = text[f.slice(3)]; for (const tag of ['<li', '<h2', '<h3', '<p']) if (s.split(tag).length !== twin.split(tag).length) no(`${tag} count differs from the Bangla page`)
  }
}
// The rules that decide which academy items appear here, and where their links go.
const { readPrograms, readNews, academyLink, formLink, ownCard, OWN } = await import('./src/academy.js')
const now = Date.parse('2026-12-24T12:00:00+06:00'), row = { tier: 'free', fee_bdt: 0, category: 'course', cta_url: '' }
const got = readPrograms([
  { ...row, slug: 'ielts', title: 'IELTS Preparation' },
  { ...row, slug: 'old', title: 'Old one', highlights: 'PoultryMedix demo', start_date: '2026-12-01' },
  { ...row, slug: 'today', title: 'PraniMedix seminar', start_date: '2026-12-24', category: 'Free Seminar', cta_url: 'https://evil.example/x' },
  { ...row, slug: 'paid', title: 'Broiler course', description: 'with PraniMedix', tier: 'paid', fee_bdt: '1500', start_date: '2027-01-10', enrollment_deadline: '2026-12-20T00:00:00Z', offer_label: '50% off', offer_deadline: '2026-12-01T00:00:00Z' },
], now)
const want = (ok, what) => ok || bad.push('academy rules: ' + what)
want(got.map((p) => p.slug + ':' + p.state).join() === 'today:open,paid:closed,old:over', 'wrong items, order or state: ' + got.map((p) => p.slug + ':' + p.state))
want(got[0].seminar && !got[0].details.includes('evil') && got[0].register.endsWith('/?enroll=today'), 'seminar or link')
want(got[1].paid && got[1].fee === 1500 && got[1].offer === '', 'fee or an expired offer')
want(academyLink('javascript:alert(1)').startsWith('https://www.zunsynthesisacademy.me/') && academyLink('https://zunsynthesisacademy.me.evil.com') === 'https://www.zunsynthesisacademy.me/', 'unsafe link')
want(readNews([{ title: 'IELTS batch', link_url: '/x' }, { title: 'New PoultryMedix update' }, { title: 'Join', link_url: '/?enroll=today' }], got).length === 2, 'news filter')
// Our own seminar: its page exists, the button follows the dates, only a Google Form is linked, and it stays as a record.
const form = 'https://docs.google.com/forms/d/e/x/viewform', at = (when, rows = [], bn = true) => ownCard(OWN[0], rows, bn, Date.parse(when))
for (const o of OWN) want(files.includes(o.page + 'index.html') && files.includes(o.image), 'seminar page or picture of ' + o.slug)
want(['2027-01-07T23:59:00+06:00', '2027-01-08T00:01:00+06:00', '2027-01-08T20:31:00+06:00'].map((d) => at(d).state).join() === 'open,closed,over', 'seminar dates')
want(at('2027-01-01', [{ slug: OWN[0].slug, external_form_url: form }]).register === form && at('2027-01-01', [{ slug: OWN[0].slug, external_form_url: 'https://evil.example/forms/' }]).register === formLink(OWN[0].form), 'seminar form')
want(formLink('https://forms.gle/a') && !formLink('http://forms.gle/a') && !formLink('https://docs.google.com/document/x') && !formLink('javascript:1'), 'form address')
want(at('2027-01-01', [], false).details === '/en' + OWN[0].page && readPrograms([{ ...row, slug: OWN[0].slug, title: 'PraniMedix' }], now).length === 0, 'seminar listed twice or wrong language')
want(readNews([{ title: 'PraniMedix x', link_url: '/seminars/' + OWN[0].slug }], [], [at('2027-01-01')])[0].link === OWN[0].page, 'seminar news link')
// The record after an event: the apps' numbers first (same form), then the academy's; nothing before the end, and unknown is never 0.
const ran = { registration_url: OWN[0].form, record_registered: 120, record_attended: 85, record_certificates: null, record_note_bn: 'ভালো', record_note_en: '' }
const own = (when, events, rows = []) => ownCard(OWN[0], rows, false, Date.parse(when), events).record
want(JSON.stringify(own('2027-01-09', [ran])) === '{"counts":[["registered",120],["attended",85]],"note":"ভালো"}' && own('2027-01-08', [ran]) === null && own('2027-01-09', []) === null, 'record of our seminar: ' + JSON.stringify(own('2027-01-09', [ran])))
want(own('2027-01-09', [{ ...ran, registration_url: 'https://forms.gle/other' }], [{ slug: OWN[0].slug, record_attended: 40 }]).counts.join() === 'attended,40' && own('2027-01-09', [{ registration_url: OWN[0].form }], [{ slug: OWN[0].slug, record_attended: 40 }]).counts.join() === 'attended,40', 'record of the academy')
want(readPrograms([{ ...row, slug: 'old', title: 'PraniMedix one', start_date: '2026-12-01', record_attended: 0 }], now)[0].record.counts.join() === 'attended,0' && got.every((p) => p.record === null), 'record of an academy program')
// Posts from the admin panel: language fallback, month-only dates, and no unsafe link or picture address.
const { readPost, safeLink, imageUrl, KEY } = await import('./src/posts.js')
const post = { section: 'activity', event_date: '2026-12-24', month_only: false, label_bn: 'খবর', label_en: 'News', title_bn: 'শিরোনাম', title_en: '', body_bn: 'এক\n\n দুই ', body_en: '', link_url: '/learn/', image: '' }
want(readPost(post, true).day === '২৪ ডিসেম্বর ২০২৬' && readPost({ ...post, month_only: true }, false).day === 'December 2026', 'post date')
want(readPost(post, false).title === 'শিরোনাম' && readPost(post, false).label === 'News' && readPost(post, true).lines.join('|') === 'এক|দুই', 'post language or lines')
want(readPost(post, false).link === '/en/learn/' && ['javascript:alert(1)', '//evil.example', 'http://x.example', '/\\evil.example', ''].every((x) => safeLink(x) === ''), 'post link')
want(imageUrl('/img/a.webp') === '/img/a.webp' && KEY.startsWith('sb_publishable_'), 'picture address or key type')
// The admin panel's apps part: every id it uses is in the page, and the list for Excel is safe to open.
const near = (f) => new URL('./src/' + f, import.meta.url)
const spare = new URL('./dist/admin-check.mjs', import.meta.url)
fs.writeFileSync(spare, ['training-rules.js', 'places.js', 'thanas.js'].reduce((x, f) => x.replace(`'/${f}'`, `'${near(f)}'`), fs.readFileSync(near('admin-apps.js'), 'utf8')))
const { peopleCsv, readRecord } = await import(spare)
fs.rmSync(spare)
const kept = (form, early) => readRecord({ registered: '', attended: '', certificates: '', note_bn: '', note_en: '', ...form }, early)
want(JSON.stringify(kept({ registered: '১২০', attended: ' 85 ' }).record) === '{"record_note_bn":"","record_note_en":"","record_registered":120,"record_attended":85,"record_certificates":null}' && !kept({}).wrong.length, 'record form')
want([[{ attended: '-1' }], [{ attended: '8.5' }], [{ registered: 'many' }], [{ attended: '5', certificates: '6' }], [{ attended: '5' }, true]].every((x) => kept(...x).wrong.length === 1) && !kept({ registered: '9' }, true).wrong.length, 'record form: wrong numbers')
const csv = peopleCsv([{ name: '=HYPERLINK("x")', phone: '01712345678', role: 'farmer', district: 'Dhaka', upazila: 'Savar', code: 'TRN-1', registered_at: '2026-12-28T10:00:00Z' }])
want(csv.includes(`"'=HYPERLINK(""x"")"`) && csv.includes('"=""01712345678"""') && csv.includes('2026-12-28 16:00'), 'list for Excel: ' + csv)
const ids = new Set([...text['/admin/index.html'].matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
for (const f of ['title_bn', 'title_en', 'details_bn', 'details_en', 'organizer', 'contact_phone', 'date', 'time', 'hours', 'register_date', 'fee_bdt', 'venue', 'join_url', 'registration_url', 'kind', 'district', 'upazila']) want(ids.has('t_' + f), 'admin field t_' + f)
for (const f of ['bkash', 'nagad', 'rocket', 'bank', 'account_name', 'consultation_fee_bdt', 'fee_1000_bdt', 'fee_2000_bdt', 'fee_more_bdt']) want(ids.has('m_' + f), 'admin field m_' + f)
for (const f of ['admin.js', 'admin-apps.js', 'admin-payments.js', 'admin-care.js', 'admin-data.js']) for (const [, id] of fs.readFileSync(near(f), 'utf8').matchAll(/\$\('([\w-]+)'\)/g)) want(ids.has(id), `${f} uses #${id}, which is not in the page`)
// Ratings: hidden ones do not count, "a little late" is not a yes, and an unanswered question has no total.
fs.writeFileSync(spare, ['places.js', 'thanas.js'].reduce((x, f) => x.replace(`'/${f}'`, `'${near(f)}'`), fs.readFileSync(near('admin-care.js'), 'utf8')))
const { vetTotals, careCsv } = await import(spare + '?care')
fs.rmSync(spare)
const [vet] = vetTotals([{ vet_id: 'a', stars: 5, on_time: 'yes', again: true, clear: null }, { vet_id: 'a', stars: 4, on_time: 'late', again: false, clear: null }, { vet_id: 'a', stars: 1, on_time: 'no', hidden: true }])
want(vet.stars === 4.5 && vet.count === 2 && vet.hidden === 1 && vet.ticks.on_time.yes === 1 && vet.ticks.on_time.all === 2 && vet.ticks.again.yes === 1 && vet.ticks.clear.all === 0, 'rating totals: ' + JSON.stringify(vet))
want(careCsv([{ date: '2027-01-01', day: 3, state: 'better', disease: '=1+1', species: 'a "b", c' }]).split('\r\n')[1] === `2027-01-01,,3,better,,,,,'=1+1,"a ""b"", c",,,,,`, 'research file')
// Data requests: the files are safe to open, the conditions go with them; and the public totals add up.
const { dataCsv, conditions } = await import('./src/admin-data.js')
want(dataCsv([{ cases: 4, district: '=cmd()', month_start: '2027-01-01' }, { cases: -1, district: 'a, "b"', month_start: '2027-02-01' }]) === `month_start,district,cases\r\n2027-01-01,'=cmd(),4\r\n2027-02-01,"a, ""b""",-1`, 'data file')
want(/Do not try to identify/.test(conditions({ id: 'x', days: 90 })) && conditions({ id: 'x', days: 90 }).includes('Districts: all'), 'conditions file')
fs.writeFileSync(spare, fs.readFileSync(near('results.js'), 'utf8').replace("'/posts.js'", `'${near('posts.js')}'`).replace("'/app-names.js'", `'${near('app-names.js')}'`))
const { careLines, totals, medicineFacts, whoGroup, everyMonth, modeCounts, thisMonth, strip } = await import(spare + '?results')
fs.rmSync(spare)
want(careLines({}).length === 0 && careLines({ good: 80, answered: 20, stars: null, same_disease: null }).length === 1, 'nothing is shown for few answers')
want(JSON.stringify(totals([{ k: 'a', n: 2 }, { k: 'b', n: 5 }, { k: 'a', n: 4 }, { k: null, n: 9 }], 'k', 'n')) === '[{"name":"a","n":6},{"name":"b","n":5}]', 'totals')
want(everyMonth([{ key: '2026-11', count: 3 }, { key: '2027-01', count: 5 }], '2027-02').map((x) => x.name + x.n).join() === '2026-113,2026-120,2027-015,2027-020' && everyMonth([], '2027-01').length === 0 && everyMonth([{ key: '2025-01', count: 1 }], '2027-02').length === 12, 'months')
want(modeCounts([{ key: 'reg_vet', count: 2 }]).map((x) => x.n).join() === '0,0,0,2' && thisMonth(new Date('2026-12-31T18:30:00Z')) === '2027-01', 'modes and Dhaka month')
want(strip({ totals: { users: 9, consults: 12 } }).length === 1 && strip({}).length === 0, 'small numbers stay off the other pages')
want(whoGroup('Enrofloxacin') === 'HPCIA' && whoGroup('Sulphadiazine + Trimethoprim') === 'HIA' && whoGroup('Vitamin C') === 'none', 'WHO groups')
const use = medicineFacts({ total: [{ key: 'antibiotic', count: 10 }], antibiotic: [{ key: 'Colistin', count: 6 }, { key: 'banned_other', count: 3 }], banned: [{ key: 'Colistin', count: 6 }], prescriber: [{ key: 'registered_vet', count: 5 }, { key: 'self_medicated', count: 3 }] })
want(use.noVet === 30 && use.atLeast && use.groups.length === 1 && use.groups[0].n === 6 && medicineFacts({}).all === 0 && medicineFacts({ total: [{ key: 'antibiotic', count: 9 }], prescriber: [{ key: 'registered_vet', count: 5 }] }).noVet === null, 'medicine figures: ' + JSON.stringify(use))
const manifest = JSON.parse(fs.readFileSync(new URL('./admin/manifest.json', dist), 'utf8'))
want(manifest.start_url === '/admin/' && manifest.icons.every((i) => files.includes(i.src)), 'admin app manifest')
for (const f of files.filter((x) => /\.(js|css|txt|xml)$/.test(x))) if (/AIza[\w-]{20}|eyJ[\w-]{20}|sb_secret_[\w]/.test(fs.readFileSync(new URL('.' + f, dist), 'utf8'))) bad.push(f + ': looks like a secret')
console.log(bad.length ? bad.join('\n') : `OK: ${html.length} pages, ${links} links and images, both languages match`)
process.exit(bad.length ? 1 : 0)
