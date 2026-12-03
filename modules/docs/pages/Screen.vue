<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

// The screen arrives rendered from the server (the same HTML that is inside <div id="app"> on a first visit).
// This component shows it and adds what needs a browser: the filter, the menu, copy buttons, the current section.
const props = defineProps<{ title: string; screen: string; version: string; slug?: string; description?: string }>()
const root = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | undefined
const cleanups: (() => void)[] = []

function on<K extends keyof HTMLElementEventMap>(target: Element, type: K, listener: (event: HTMLElementEventMap[K]) => void): void {
  target.addEventListener(type, listener as EventListener)
  cleanups.push(() => target.removeEventListener(type, listener as EventListener))
}

function enhance(): void {
  const el = root.value
  if (!el) return
  cleanups.splice(0).forEach((cleanup) => cleanup())
  observer?.disconnect()

  const nav = el.querySelector<HTMLElement>('.docs-nav')
  const filter = el.querySelector<HTMLInputElement>('[data-docs-filter]')
  const empty = el.querySelector<HTMLElement>('.docs-empty')
  if (nav && filter) {
    on(filter, 'input', () => {
      const terms = filter.value.toLowerCase().split(/\s+/).filter(Boolean)
      let shown = 0
      for (const group of nav.querySelectorAll<HTMLElement>('.docs-group')) {
        let inGroup = 0
        for (const item of group.querySelectorAll<HTMLElement>('li')) {
          const match = terms.every((term) => item.textContent!.toLowerCase().includes(term))
          item.hidden = !match
          if (match) inGroup++
        }
        group.hidden = inGroup === 0
        shown += inGroup
      }
      if (empty) empty.hidden = shown > 0
    })
  }

  const menu = el.querySelector<HTMLButtonElement>('[data-docs-menu]')
  if (menu && nav) {
    on(menu, 'click', () => {
      const open = nav.classList.toggle('is-open')
      menu.setAttribute('aria-expanded', String(open))
    })
  }

  for (const block of el.querySelectorAll<HTMLElement>('[data-docs-article] pre')) {
    if (block.querySelector('.docs-copy')) continue
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'docs-copy'
    button.textContent = 'Copy'
    on(button, 'click', async () => {
      await navigator.clipboard.writeText(block.querySelector('code')?.textContent ?? '')
      button.textContent = 'Copied'
      setTimeout(() => (button.textContent = 'Copy'), 1600)
    })
    block.append(button)
  }

  const links = new Map([...el.querySelectorAll<HTMLAnchorElement>('.docs-toc a')].map((link) => [decodeURIComponent(link.hash.slice(1)), link]))
  if (links.size) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          links.forEach((link) => link.classList.remove('is-active'))
          links.get(entry.target.id)?.classList.add('is-active')
        }
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    for (const id of links.keys()) {
      const heading = document.getElementById(id)
      if (heading) observer.observe(heading)
    }
  }
  nav?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
}

onMounted(enhance)
watch(() => props.screen, () => nextTick(enhance))
onBeforeUnmount(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup())
  observer?.disconnect()
})
</script>

<template>
  <div ref="root" v-html="screen"></div>
</template>
