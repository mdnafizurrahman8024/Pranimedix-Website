// Builds the whole site into dist/ (no packages needed). `node build.mjs --serve` also previews it.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import cfg from './site.config.mjs'
import { pages, APPS, name } from './src/pages.mjs'
import { DB } from './src/posts.js'

const root = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(root, 'dist')
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8')
const v = createHash('sha1').update(read('src/styles.css') + read('src/site.js') + read('src/academy.js') + read('src/posts.js') + read('src/reviews.js') + read('src/results.js') + read('src/app-names.js') + read('src/places.js') + read('src/admin.js') + read('src/admin-apps.js') + read('src/admin-payments.js') + read('src/admin-care.js') + read('src/admin-data.js') + read('src/training-rules.js') + read('src/thanas.js') + read('src/admin.css')).digest('hex').slice(0, 8)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const at = (lang, p) => (lang === 'bn' ? p : '/en' + p)

function layout(lang, page) {
  const T = (bn, en) => (lang === 'bn' ? bn : en)
  const other = lang === 'bn' ? 'en' : 'bn'
  const u = (p) => at(lang, p)
  const links = (list) => list.map(([p, l]) => `<a href="${u(p)}"${page.path === p ? ' aria-current="page"' : ''}>${l}</a>`).join('')
  const main = [['/', T('হোম', 'Home')], ['/poultry/', 'PoultryMedix'], ['/learn/', T('কোর্স ও সেমিনার', 'Courses')], ['/activities/', T('খবর ও কার্যক্রম', 'News')], ['/updates/', T('আপডেট', 'Updates')], ['/reviews/', T('মতামত', 'Feedback')], ['/about/', T('আমাদের সম্পর্কে', 'About us')]]
  const extra = [['/results/', T('ফলাফল ও তথ্য', 'Results and data')], ['/safety/', T('AI কতটা নিরাপদ', 'How safe is the AI')], ['/faq/', T('সাধারণ প্রশ্ন', 'Common questions')], ['/join/', T('যুক্ত হোন', 'Join us')], ['/terms/', T('শর্ত ও প্রাইভেসি', 'Terms and privacy')]]
  const switchTo = page.hidden ? at(other, '/') : at(other, page.path)
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.desc)}">
${page.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${cfg.siteUrl}${u(page.path)}">
<link rel="alternate" hreflang="bn" href="${cfg.siteUrl}${page.path}">
<link rel="alternate" hreflang="en" href="${cfg.siteUrl}/en${page.path}">
<link rel="alternate" hreflang="x-default" href="${cfg.siteUrl}${page.path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="PraniMedix">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.desc)}">
<meta property="og:image" content="${cfg.siteUrl}${page.share || `/img/share-${lang}.png`}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#dfeadb">
<link rel="icon" href="/img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;500;600&display=swap">
<script>try{var t=localStorage.getItem('pranimedix-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="/styles.css?v=${v}">
<script src="/site.js?v=${v}" defer></script>${page.path === '/' || page.path.startsWith('/learn/') ? `\n<script type="module" src="/academy.js?v=${v}"></script>` : ''}${page.body.includes('data-posts') ? `\n<script type="module" src="/posts.js?v=${v}"></script>` : ''}${/id="(voices|reviews)"/.test(page.body) ? `\n<script type="module" src="/reviews.js?v=${v}"></script>` : ''}${/id="(results|figures|grown)"/.test(page.body) ? `\n<script type="module" src="/results.js?v=${v}"></script>` : ''}${page.data ? `\n<script type="application/ld+json">${JSON.stringify(page.data).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${T('মূল লেখায় যান', 'Skip to content')}</a>
<header><div class="wrap bar">
  <a class="brand" href="${u('/')}" aria-label="PraniMedix"><img src="/img/emblem.webp" width="480" height="480" alt=""><img class="word on-light" src="/img/word-pranimedix.webp" width="484" height="72" alt=""><img class="word on-dark" src="/img/word-pranimedix-dark.webp" width="484" height="72" alt=""></a>
  <nav class="wide" aria-label="${T('মূল মেনু', 'Main menu')}">${links(main)}<details class="menu more-menu"><summary>${T('আরও', 'More')}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="drop">${links(extra)}</div></details></nav>
  <div class="tools"><a href="${switchTo}" lang="${other}" hreflang="${other}">${T('English', 'বাংলা')}</a>
  <button type="button" id="theme" aria-label="${T('হালকা বা গাঢ় থিম', 'Light or dark theme')}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor"/></svg></button>
  <details class="menu phone-menu"><summary aria-label="${T('মেনু', 'Menu')}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><nav class="drop" aria-label="${T('মোবাইল মেনু', 'Mobile menu')}">${links(main)}${links(extra)}</nav></details></div>
</div></header>
<main id="main">${page.body}
</main>
<footer><div class="wrap foot">
  <div><p class="fb">${name('PraniMedix')}</p><p>${T('বাংলাদেশের প্রাণীদের সুস্থ রাখার কাজে।', 'Working for healthy animals in Bangladesh.')}</p><p><a href="mailto:${cfg.email}">${cfg.email}</a></p><p><a href="${cfg.facebook}">Facebook</a></p></div>
  <nav aria-label="${T('অ্যাপ', 'Apps')}">${APPS.map((a) => `<a href="${u(`/${a.id}/`)}" lang="en">${a.name}</a>`).join('')}</nav>
  <nav aria-label="${T('তথ্য', 'Information')}"><a href="${u('/learn/')}">${T('কোর্স ও সেমিনার', 'Courses and seminars')}</a><a href="${u('/activities/')}">${T('খবর ও কার্যক্রম', 'News and activities')}</a><a href="${u('/updates/')}">${T('অ্যাপের আপডেট', 'App updates')}</a><a href="${u('/safety/')}">${T('AI কতটা নিরাপদ', 'How safe is the AI')}</a><a href="${u('/faq/')}">${T('সাধারণ প্রশ্ন', 'Common questions')}</a></nav>
  <nav aria-label="${T('প্রতিষ্ঠান', 'Organisation')}"><a href="${u('/about/')}">${T('আমাদের সম্পর্কে', 'About us')}</a><a href="${u('/join/')}">${T('যুক্ত হোন', 'Join us')}</a><a href="${u('/reviews/')}">${T('মতামত ও রেটিং', 'Feedback and ratings')}</a><a href="${u('/results/')}">${T('ফলাফল ও তথ্য', 'Results and data')}</a><a href="${u('/about/#contact')}">${T('যোগাযোগ', 'Contact')}</a></nav>
  <nav aria-label="${T('নীতি', 'Policies')}"><a href="${u('/privacy/')}">${T('প্রাইভেসি নীতি', 'Privacy policy')}</a><a href="${u('/terms/')}">${T('ব্যবহারের শর্ত', 'Terms of use')}</a><a href="${u('/delete-account/')}">${T('অ্যাকাউন্ট মোছা', 'Delete account')}</a></nav>
  <p class="fine">${T('PraniMedix-এর অ্যাপ প্রাথমিক যাচাইয়ের সহায়ক, রেজিস্টার্ড ভেটেরিনারিয়ানের বিকল্প নয়।', 'PraniMedix apps help with a first check and do not replace a registered veterinarian.')} © ${T('২০২৬', '2026')} PraniMedix. ${T('Zun Synthesis Academy (ZSA) থেকে। দুটিরই প্রতিষ্ঠাতা ও প্রধান নির্বাহী', 'From Zun Synthesis Academy (ZSA). Founder &amp; CEO of both')}: Md. Nafizur Rahman</p>
</div></footer>
<dialog class="pop" id="pop" aria-label="${T('ভিডিও বা ছবি', 'Film or picture')}"><button type="button" class="shut" aria-label="${T('বন্ধ করুন', 'Close')}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="in"></div><p class="alt">${T('ভিডিও আসতে কয়েক সেকেন্ড লাগতে পারে।', 'The film may take a few seconds to load.')} <a target="_blank" rel="noopener" href="${cfg.siteUrl}">${T('না চললে Google Drive-এ খুলুন', 'If it does not play, open it in Google Drive')}</a></p></dialog>
</body>
</html>
`
}

export function build() {
  fs.rmSync(dist, { recursive: true, force: true })
  fs.cpSync(path.join(root, 'public'), dist, { recursive: true })
  for (const f of ['styles.css', 'site.js', 'posts.js', 'places.js', 'thanas.js', 'training-rules.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(dist, f))
  // The same address as in the page, or the browser would run posts.js twice.
  fs.writeFileSync(path.join(dist, 'academy.js'), read('src/academy.js').replace("'/posts.js'", `'/posts.js?v=${v}'`))
  fs.writeFileSync(path.join(dist, 'reviews.js'), read('src/reviews.js').replace("'/posts.js'", `'/posts.js?v=${v}'`).replace("'/places.js'", `'/places.js?v=${v}'`))
  fs.writeFileSync(path.join(dist, 'results.js'), read('src/results.js').replace("'/posts.js'", `'/posts.js?v=${v}'`).replace("'/places.js'", `'/places.js?v=${v}'`).replace("'/app-names.js'", `'/app-names.js?v=${v}'`))
  fs.copyFileSync(path.join(root, 'src/app-names.js'), path.join(dist, 'app-names.js'))
  fs.mkdirSync(path.join(dist, 'admin'))
  for (const f of ['admin.js', 'admin-apps.js', 'admin-payments.js', 'admin-care.js', 'admin-data.js', 'admin.css']) fs.copyFileSync(path.join(root, 'src', f), path.join(dist, 'admin', f))
  fs.writeFileSync(path.join(dist, 'admin/index.html'), read('src/admin.html').replaceAll('%V%', v).replaceAll('%DB%', DB))
  fs.writeFileSync(path.join(dist, 'admin/manifest.json'), JSON.stringify({
    id: '/admin/', name: 'PraniMedix অ্যাডমিন', short_name: 'PM অ্যাডমিন', description: 'PraniMedix-এর অ্যাপ ও ওয়েবসাইট সামলানোর প্যানেল', lang: 'bn',
    start_url: '/admin/', scope: '/admin/', display: 'standalone', background_color: '#dfeadb', theme_color: '#dfeadb',
    icons: [{ src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/img/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  }))
  const urls = []
  for (const lang of ['bn', 'en']) for (const page of pages(lang)) {
    if (page.hidden && lang === 'en') continue // one 404 page serves both
    const file = path.join(dist, at(lang, page.path), page.path.endsWith('/') ? 'index.html' : '')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, layout(lang, page))
    if (!page.hidden) urls.push(at(lang, page.path))
  }
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `<url><loc>${cfg.siteUrl}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
  fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`)
  return urls
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.xml': 'application/xml', '.json': 'application/json', '.txt': 'text/plain' }
export function serve(port) {
  return http.createServer((req, res) => {
    let p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (/[\\/]$/.test(p)) p += 'index.html'
    let file = path.join(dist, p), code = 200
    if (!file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { file = path.join(dist, '404.html'); code = 404 }
    res.writeHead(code, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
    fs.createReadStream(file).pipe(res)
  }).listen(port, '127.0.0.1')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Built ${build().length} pages into dist/`)
  if (process.argv.includes('--serve')) {
    const port = Number(process.env.PORT) || 5190
    serve(port)
    console.log(`Preview: http://localhost:${port}`)
    let timer
    fs.watch(path.join(root, 'src'), () => { clearTimeout(timer); timer = setTimeout(() => { fs.copyFileSync(path.join(root, 'src/styles.css'), path.join(dist, 'styles.css')); console.log('styles updated; restart for page text') }, 150) })
  }
}
