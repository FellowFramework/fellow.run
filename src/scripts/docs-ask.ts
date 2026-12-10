// Configures <fellow-ask> on /docs pages using @fellowframework/ask/element (zero third-party libraries).
import '@fellowframework/ask/element'

const dialog = document.querySelector<HTMLDialogElement>('[data-docs-ask-dialog]')
const ask = dialog?.querySelector('fellow-ask')

if (ask) {
  ask.options = {
    extraStopWords: ['fellow'],
    limit: 5,
    synonyms: {
      tenants: 'tenant',
      tenancy: 'tenant',
      isolation: 'tenant rls',
      npm: 'npm published',
      install: 'install clone quickstart',
      mcp: 'mcp tools',
      approve: 'approval',
      approvals: 'approval',
      exit: 'exit code',
      route: 'routes contract',
      routes: 'contract',
      ssr: 'ssr rendering',
    },
  }
  ask.labels = { nothing: "That isn't covered in llms-full.txt, so the Fellows won't guess. Try other words." }
  ask.addEventListener('fellow-ask-navigate', (event) => {
    const { url } = (event as CustomEvent<{ url: string; title: string }>).detail
    dialog?.close()
    try {
      const target = new URL(url, location.href)
      if (target.origin === 'https://fellow.run' && location.origin !== 'https://fellow.run') {
        event.preventDefault()
        location.assign(`${target.pathname}${target.search}${target.hash}`)
      }
    } catch {
      // Fall back to default link navigation.
    }
  })
}

function openAsk(prefill?: string) {
  if (!dialog) return
  if (!dialog.open) dialog.showModal()
  const q = prefill?.trim()
  if (q && ask) {
    void ask.ask(q)
  } else {
    setTimeout(() => ask?.shadowRoot?.querySelector<HTMLInputElement>('input')?.focus(), 20)
  }
}

for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-docs-ask-open]')) {
  trigger.addEventListener('click', () => {
    const filter = document.querySelector<HTMLInputElement>('[data-docs-filter]')
    openAsk(trigger.hasAttribute('data-docs-ask-from-filter') ? filter?.value : undefined)
  })
}

dialog?.querySelector<HTMLButtonElement>('[data-docs-ask-close]')?.addEventListener('click', () => dialog.close())
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close()
})

window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (dialog?.open) dialog.close()
    else openAsk()
  }
})
