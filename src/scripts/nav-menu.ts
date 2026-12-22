// The top links of the home page and the blog on narrow screens: the same <nav> as on wide ones, opened by the
// Menu button.
// It closes when a link is followed, on Escape and on a press outside it.
const menu = document.querySelector<HTMLButtonElement>('[data-nav-menu]')
const links = document.querySelector<HTMLElement>('#nav-links')
if (menu && links) {
  const setOpen = (open: boolean) => {
    links.classList.toggle('is-open', open)
    menu.setAttribute('aria-expanded', String(open))
  }
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true'

  menu.addEventListener('click', () => setOpen(!isOpen()))
  links.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) setOpen(false)
  })
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as Node
    if (isOpen() && !links.contains(target) && !menu.contains(target)) setOpen(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return
    setOpen(false)
    menu.focus()
  })
}
