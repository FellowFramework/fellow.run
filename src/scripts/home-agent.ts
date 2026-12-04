// The home page's tools for browser agents (WebMCP) and browser capability probe, both through
// @fellowframework/ask. The tools come from the same module the /mcp server serves. The search reuses the index
// of the page's <fellow-ask>, which therefore registers no tool of its own (tools="off"). The slice planner is
// declared by its form (declarative WebMCP); its plan comes from the same module.
import { capabilities, hasWebMcp, registerTools, type AgentTool, type BrowserCapabilities, type Searchable } from '@fellowframework/ask'
import { PLAN_RESOURCE, planSlice } from '../agent/tools'
import { announceUse, browserTools } from './browser-tools'

export interface AgentState {
  webmcp: boolean
  registered: string[]
  tools: Omit<AgentTool, 'run'>[]
  capabilities: BrowserCapabilities
}

const ask = document.querySelector('fellow-ask') as (HTMLElement & { engine: Searchable }) | null
const search: Searchable | undefined = ask ? { search: (query, limit) => ask.engine.search(query, limit) } : undefined
const tools = browserTools(search)
const plan = tools.find((tool) => tool.name === PLAN_RESOURCE)!
const imperative = tools.filter((tool) => tool !== plan)

const describe = ({ run, ...definition }: AgentTool) => definition
const state: Promise<AgentState> = Promise.all([
  registerTools(imperative, { onUse: announceUse }),
  capabilities({ from: 'en' }),
]).then(([registered, caps]) => ({
  webmcp: hasWebMcp(),
  registered,
  tools: [...imperative.map(describe), { ...describe(plan), declaredOn: 'form#slice (declarative WebMCP)' }],
  capabilities: caps,
}))
// public/assets/landing.js reads it to render the capability probe and the agent view.
;(window as { fellowAgent?: Promise<AgentState> }).fellowAgent = state
document.dispatchEvent(new CustomEvent('fellow-agent-ready'))

const form = document.querySelector<HTMLFormElement>('#slice')
const out = document.querySelector<HTMLElement>('[data-slice-out]')
function render(result: ReturnType<typeof planSlice>) {
  if (!out) return
  const rows = result.ok ? result.commands.map((text) => ['$', text, 't-dim'] as const) : result.errors.map((text) => ['✕', text, 'error'] as const)
  out.replaceChildren(
    ...rows.flatMap(([mark, text, kind], index) => {
      const prefix = document.createElement('span')
      prefix.textContent = mark
      if (kind === 't-dim') prefix.className = 't-dim'
      else prefix.style.color = 'var(--coral)'
      return [...(index ? ['\n'] : []), prefix, ` ${text}`]
    }),
  )
}
const read = () => planSlice(Object.fromEntries(new FormData(form!)) as Record<string, string>)
form?.addEventListener('submit', (event) => {
  event.preventDefault() // no server: the plan is computed here
  const result = read()
  render(result)
  const agent = event as SubmitEvent & { agentInvoked?: boolean; respondWith?: (answer: Promise<string>) => void }
  if (agent.agentInvoked && typeof agent.respondWith === 'function') {
    agent.respondWith(Promise.resolve(JSON.stringify(result, null, 2)))
    announceUse(PLAN_RESOURCE)
  }
})
form?.addEventListener('input', () => {
  const result = read()
  if (result.ok) render(result)
})
