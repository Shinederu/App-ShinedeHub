import { createApp } from 'vue'
import Site from './Site.vue'
import { syncMeta } from './meta'
import { auth } from './session'
import '../index.css'
import './site.css'

const path = location.pathname.replace(/\/+$/, '') || '/'
const page = path === '/core-access' ? '/permissions' : path
syncMeta(page)
const app = createApp(Site, { page })
app.onUnmount(auth.trackActivity())
app.mount('#app')
