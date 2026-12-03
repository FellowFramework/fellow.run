import { defineModule } from '@fellowframework/core'

export default defineModule({
  id: 'site',
  version: '0.1.0',
  core: true,
  name: 'Site',
  description: 'The fellow.run home page.',
  fellow: '^1.0.0-alpha.0',
  dependencies: { docs: '^0.1.0' },
  permissions: {},
})
