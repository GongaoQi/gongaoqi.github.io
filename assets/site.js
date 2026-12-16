const root = document.documentElement
const zh = root.lang === 'zh-CN'
const one = selector => document.querySelector(selector)
const menu = one('.menu-toggle')
const theme = one('.theme')
const nav = one('#navigation')
const year = one('#year')
// Both hosts serve the same HTML. Only offer the other site in the sidebar.
for (const link of document.querySelectorAll('.profiles .mirror')) {
  if (link.hostname === location.hostname) link.closest('li').remove()
}
const alternatePages = document.querySelectorAll('a.language, a.mirror')

function menuState(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.addEventListener('click', () => menuState(!nav.classList.contains('open')))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menuState(false)
    menu.focus()
  }
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menuState(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) menuState(false)
})
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'))
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark'
  root.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', String(dark))
  try { localStorage.setItem('qi-theme', root.dataset.theme) } catch {}
})
one('.print')?.addEventListener('click', () => window.print())

if (year) {
  const groups = Array.from(document.querySelectorAll('.paper-year'))
  const filter = () => {
    for (const group of groups) group.hidden = !!year.value && group.dataset.year !== year.value
    for (const link of alternatePages) {
      const next = new URL(link.href)
      if (year.value) next.searchParams.set('year',year.value)
      else next.searchParams.delete('year')
      link.href = next.href
    }
  }
  const requested = new URLSearchParams(location.search).get('year')
  if (groups.some(group => group.dataset.year === requested)) year.value = requested
  filter()
  window.addEventListener('pageshow', filter)
  year.addEventListener('change', filter)
}
function keepAnchor() {
  for (const link of alternatePages) link.hash = location.hash
}
keepAnchor()
window.addEventListener('hashchange', keepAnchor)
for (const button of document.querySelectorAll('article [aria-controls]')) {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'))
    const willOpen = panel.hidden
    for (const control of button.closest('article').querySelectorAll('[aria-controls]')) {
      const expanded = control === button && willOpen
      document.getElementById(control.getAttribute('aria-controls')).hidden = !expanded
      control.setAttribute('aria-expanded', String(expanded))
    }
  })
}
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const pre = button.closest('.bib').querySelector('pre')
    const message = button.parentNode.querySelector('[role=status]')
    try {
      await navigator.clipboard.writeText(pre.textContent)
      message.textContent = zh ? '已复制' : 'Copied'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(pre)
      message.textContent = zh ? '已选中，请手动复制' : 'Citation selected. Copy it manually.'
    }
    setTimeout(() => { message.textContent = '' },3500)
  })
}
