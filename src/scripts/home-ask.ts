// The home page's Ask box, its search tool for browser agents and the on-device translation, all from
// @fellowframework/ask. The text they read is /llms-full.txt, generated from the framework documentation.
import '@fellowframework/ask/element'
import { createPageTranslator } from '@fellowframework/ask'

const ask = document.querySelector('fellow-ask')
if (ask) {
  // Preserve @fellowframework/ask's built-in 11-language stop words & cross-lingual synonyms while adding site-specific terms.
  ask.options = {
    extraStopWords: ['fellow'],
    limit: 5,
    synonyms: {
      tenants: 'tenant', tenancy: 'tenant', isolation: 'tenant rls', apart: 'tenant isolation', separate: 'tenant isolation',
      npm: 'npm published', install: 'install clone quickstart', mcp: 'mcp tools', approve: 'approval', approvals: 'approval',
      exit: 'exit code', error: 'exit code diagnostic', agents: 'agent', test: 'tests verify', tests: 'tests verify',
      route: 'routes contract', routes: 'contract', ssr: 'ssr rendering',
    },
  }
  ask.labels = { nothing: "That isn't covered in llms-full.txt, so the Fellows won't guess. Try other words." }
  ask.addEventListener('fellow-ask-navigate', (event) => {
    const { url } = (event as CustomEvent<{ url: string; title: string }>).detail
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

const box = document.querySelector<HTMLElement>('[data-translate]')
const button = box?.querySelector<HTMLButtonElement>('[data-translate-btn]')
if (box && button) {
  const translator = createPageTranslator({
    from: 'en',
    roots: () => [document.querySelector('main'), document.querySelector('.nav-links'), document.querySelector('.footer')].filter((element): element is Element => !!element),
    skip: 'code, pre, .mono, script, style, svg, .lens, fellow-ask, [data-translate]',
  })
  if (await translator.available()) {
    const invite = () => {
      button.textContent = 'Read this page in '
      const name = document.createElement('span')
      name.textContent = translator.languageName
      button.append(name)
    }
    invite()
    box.hidden = false
    button.addEventListener('click', async () => {
      if (translator.translated) {
        translator.restore()
        invite()
        return
      }
      button.disabled = true
      button.textContent = 'Translating on your device…'
      try {
        await translator.translate((loaded) => (button.textContent = `Downloading language pack: ${Math.round(loaded * 100)}%`))
        button.textContent = 'Back to English'
      } catch (cause) {
        console.warn('[fellow] Translator', cause)
        button.textContent = 'Translation unavailable here'
      } finally {
        button.disabled = false
      }
    })
  }
}
