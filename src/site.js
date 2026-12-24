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
