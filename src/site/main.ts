import { createApp } from 'vue'
import Site from './Site.vue'
import { syncMeta } from './meta'
import { pageFor } from './navigation'
import { session } from './session'
import '../index.css'
import './site.css'

const page = pageFor(location.pathname)
syncMeta(page)
const app = createApp(Site, { page })
app.onUnmount(session.start())
app.mount('#app')
