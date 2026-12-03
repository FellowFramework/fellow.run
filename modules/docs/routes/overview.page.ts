import { definePage, z } from '@fellowframework/core'
import { docsHead, renderOverviewScreen } from '../services/render'
import { frameworkVersion } from '../services/topics'

const DESCRIPTION = 'Guides, references and architecture decisions of Fellow Framework, built from the docs shipped inside @fellowframework/core.'

export default definePage({
  id: 'docs.overview.show',
  path: '/docs',
  component: 'docs/Screen',
  summary: 'Documentation overview: every guide and decision of the installed @fellowframework/core.',
  props: z.object({ title: z.string(), version: z.string(), screen: z.string() }),
  access: 'public',
  tenant: 'none',
  handler: () => ({ title: 'Documentation', version: frameworkVersion(), screen: renderOverviewScreen() }),
  document: ({ props }) => ({
    title: 'Documentation · Fellow Framework',
    head: docsHead('/docs', 'Fellow Framework documentation', DESCRIPTION),
    body: `<div>${props.screen}</div>`,
  }),
})
