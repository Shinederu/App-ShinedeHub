import { createApp } from 'vue'
import Site from './Site.vue'
import { syncMeta } from './meta'
import '../index.css'
import './site.css'

const path = location.pathname.replace(/\/+$/, '') || '/'
const page = path === '/core-access' ? '/permissions' : path
syncMeta(page)
createApp(Site, { page }).mount('#app')
