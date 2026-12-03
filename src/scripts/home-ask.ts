// The home page's Ask box, its search tool for browser agents and the on-device translation, all from
// @fellowframework/ask. The text they read is /llms-full.txt, generated from the framework documentation.
import '@fellowframework/ask/element'
import { createPageTranslator } from '@fellowframework/ask'

const ask = document.querySelector('fellow-ask')
if (ask) {
  // Words people use that the documentation writes differently.
  ask.options = {
    stopWords: 'a an and are as at be by can do does for from how i if in is it its of on or so that the this to what when where which who why with you your fellow'.split(' '),
    synonyms: {
      tenants: 'tenant', tenancy: 'tenant', isolation: 'tenant rls', apart: 'tenant isolation', separate: 'tenant isolation',
      npm: 'npm published', install: 'install clone quickstart', mcp: 'mcp tools', approve: 'approval', approvals: 'approval',
      exit: 'exit code', error: 'exit code diagnostic', agents: 'agent', test: 'tests verify', tests: 'tests verify',
      route: 'routes contract', routes: 'contract', ssr: 'ssr rendering',
    },
  }
  ask.labels = { nothing: "That isn't covered in llms-full.txt, so the Fellows won't guess. Try other words." }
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
