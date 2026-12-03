import { defineModule } from '@fellowframework/core'

export default defineModule({
  id: 'docs',
  version: '0.1.0',
  core: true,
  name: 'Docs',
  description: 'The documentation shipped inside @fellowframework/core, as pages under /docs.',
  fellow: '^1.0.0-alpha.0',
  dependencies: {},
  permissions: {},
})
