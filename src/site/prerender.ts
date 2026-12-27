import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Site from './Site.vue'
export { routeSeo } from './meta'

export const render = (page: string) => renderToString(createSSRApp(Site, { page }))
