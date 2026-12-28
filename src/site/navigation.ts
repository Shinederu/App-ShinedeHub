import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { routeSeo, syncMeta } from './meta'

export function pageFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return path === '/core-access' ? '/permissions' : path
}

// The same route table drives pre-rendering and navigation. Only handle links
// we could also serve as HTML if the user opened them in a separate tab.
export function useNavigation(initial: string, closeOverlays: () => void) {
  const page = ref(pageFor(initial))
  const content = useTemplateRef<HTMLElement>('content')

  function show(pathname: string, fromHistory: boolean) {
    const next = pageFor(pathname)
    closeOverlays()
    if (next !== page.value) {
      page.value = next
      syncMeta(next)
    }
    // Leave scroll restoration to the browser on Back and Forward.
    void nextTick(() => {
      content.value?.focus({ preventScroll: true })
      if (!fromHistory) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    })
  }

  function follow(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return
    const link = event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') ||
        link.relList.contains('external')) return
    // Keep fragments, confirmation links with tokens and external destinations native.
    if (link.origin !== location.origin || link.hash || link.search ||
        !Object.hasOwn(routeSeo, pageFor(link.pathname))) return
    event.preventDefault()
    if (link.href !== location.href) history.pushState(null, '', link.href)
    show(link.pathname, false)
  }

  function restore() {
    if (pageFor(location.pathname) !== page.value) show(location.pathname, true)
  }
  onMounted(() => window.addEventListener('popstate', restore))
  onBeforeUnmount(() => window.removeEventListener('popstate', restore))
  return { page, follow }
}
