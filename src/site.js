// Theme button. The page follows the device until the visitor chooses.
const root = document.documentElement
document.getElementById('theme')?.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.theme = dark ? 'light' : 'dark'
  try { localStorage.setItem('pranimedix-theme', root.dataset.theme) } catch { /* private mode: the choice lasts for this page */ }
})
// Menus: close on Escape, on an outside tap, or after choosing a link.
const menus = document.querySelectorAll('.menu')
addEventListener('keydown', (e) => { if (e.key === 'Escape') for (const m of menus) if (m.open) { m.open = false; m.querySelector('summary').focus() } })
addEventListener('click', (e) => { for (const m of menus) if (m.open && (!m.contains(e.target) || e.target.closest('a'))) m.open = false })
// The film and enlarged screenshots open in one window on this page. Without JavaScript the film link opens Google Drive.
const pop = document.getElementById('pop')
if (pop?.showModal) {
  const inner = pop.querySelector('.in'), alt = pop.querySelector('.alt'), shut = pop.querySelector('.shut')
  document.addEventListener('click', (e) => {
    const film = e.target.closest('[data-film]'), zoom = e.target.closest('[data-zoom]')
    if (film && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault()
      const f = document.createElement('iframe')
      f.src = `https://drive.google.com/file/d/${film.dataset.film}/preview`; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'PoultryMedix'
      alt.querySelector('a').href = film.href; alt.hidden = false; pop.dataset.kind = 'film'; inner.replaceChildren(f); pop.showModal()
    } else if (zoom) {
      const i = document.createElement('img')
      i.src = zoom.dataset.zoom; i.alt = zoom.getAttribute('aria-label') || ''
      alt.hidden = true; pop.dataset.kind = 'shot'; inner.replaceChildren(i); pop.showModal()
    }
  })
  shut.addEventListener('click', () => pop.close())
  pop.addEventListener('click', (e) => { if (e.target === pop) pop.close() })
  pop.addEventListener('close', () => inner.replaceChildren()) // stops the film
}
