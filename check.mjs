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
const { readPrograms, readNews, academyLink } = await import('./src/academy.js')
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
const { peopleCsv } = await import(spare)
fs.rmSync(spare)
const csv = peopleCsv([{ name: '=HYPERLINK("x")', phone: '01712345678', role: 'farmer', district: 'Dhaka', upazila: 'Savar', code: 'TRN-1', registered_at: '2026-12-28T10:00:00Z' }])
want(csv.includes(`"'=HYPERLINK(""x"")"`) && csv.includes('"=""01712345678"""') && csv.includes('2026-12-28 16:00'), 'list for Excel: ' + csv)
const ids = new Set([...text['/admin/index.html'].matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
for (const f of ['title_bn', 'title_en', 'details_bn', 'details_en', 'organizer', 'contact_phone', 'date', 'time', 'hours', 'register_date', 'fee_bdt', 'venue', 'join_url', 'registration_url', 'kind', 'district', 'upazila']) want(ids.has('t_' + f), 'admin field t_' + f)
for (const f of ['bkash', 'nagad', 'rocket', 'bank', 'account_name', 'consultation_fee_bdt', 'fee_1000_bdt', 'fee_2000_bdt', 'fee_more_bdt']) want(ids.has('m_' + f), 'admin field m_' + f)
for (const f of ['admin.js', 'admin-apps.js', 'admin-payments.js']) for (const [, id] of fs.readFileSync(near(f), 'utf8').matchAll(/\$\('([\w-]+)'\)/g)) want(ids.has(id), `${f} uses #${id}, which is not in the page`)
const manifest = JSON.parse(fs.readFileSync(new URL('./admin/manifest.json', dist), 'utf8'))
want(manifest.start_url === '/admin/' && manifest.icons.every((i) => files.includes(i.src)), 'admin app manifest')
for (const f of files.filter((x) => /\.(js|css|txt|xml)$/.test(x))) if (/AIza[\w-]{20}|eyJ[\w-]{20}|sb_secret_[\w]/.test(fs.readFileSync(new URL('.' + f, dist), 'utf8'))) bad.push(f + ': looks like a secret')
console.log(bad.length ? bad.join('\n') : `OK: ${html.length} pages, ${links} links and images, both languages match`)
process.exit(bad.length ? 1 : 0)
