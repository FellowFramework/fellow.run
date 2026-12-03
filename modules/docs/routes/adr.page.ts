import { definePage, errors, z } from '@fellowframework/core'
import { docsHead, renderTopicScreen } from '../services/render'
import { frameworkVersion, markdownPath, renderTopic, topicPath } from '../services/topics'

export default definePage({
  id: 'docs.decisions.show',
  path: '/docs/adr/:decision',
  component: 'docs/Screen',
  summary: 'One architecture decision record, rendered from docs/adr of the installed @fellowframework/core.',
  input: { params: z.object({ decision: z.string().regex(/^\d{4}-[a-z0-9-]+$/) }) },
  props: z.object({ title: z.string(), description: z.string(), slug: z.string(), version: z.string(), screen: z.string() }),
  access: 'public',
  tenant: 'none',
  errors: ['docs.topic_not_found'],
  handler: ({ input }) => {
    const topic = renderTopic(`adr/${input.params.decision}`)
    if (!topic) throw errors.notFound('docs.topic_not_found', 'There is no documentation page with that name.')
    return { title: topic.title, description: topic.description, slug: topic.slug, version: frameworkVersion(), screen: renderTopicScreen(topic) }
  },
  document: ({ props }) => ({
    title: `${props.title} · Fellow Framework docs`,
    head: docsHead(topicPath(props.slug), `${props.title} · Fellow Framework`, props.description || props.title, markdownPath(props.slug)),
    body: `<div>${props.screen}</div>`,
  }),
})
