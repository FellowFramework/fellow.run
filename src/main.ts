import { createFellowApp } from '@fellowframework/vue'
import { pages } from './fellow.gen'
import './docs.css'

// Each page sets its own <title> on the server (`document` in its contract); the client keeps it.
createFellowApp({ pages, progress: { color: '#7c9cff' } })
