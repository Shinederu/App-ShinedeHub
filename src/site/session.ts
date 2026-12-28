import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { createAuthSession } from '@shinederu/auth-vue'
import { authClient as auth } from '@/shared/auth/client'
import type { AuthApiResponse } from '@shinederu/auth-core'

export { auth }
export const session = createAuthSession(auth, {
  async onResume(): Promise<void> {
    if (!loggingOut && !logoutRetry.value) await refresh()
  },
})
export const { user, unavailable, loading } = session
export const ready = ref(false)
export const busy = ref(false)
export const message = ref('')
export const failed = ref(false)
export const denied = ref(false)
export const logoutRetry = ref<'current' | 'all' | null>(null)
let loggingOut = false
let viewRevision = 0

export function resetView() {
  viewRevision++
  denied.value = false
  failed.value = false
  message.value = ''
}

const granted = (value: unknown) => value === true || value === 1 || value === '1'
export const admin = computed(() => granted(user.value?.is_admin) || granted(user.value?.project_access?.is_global_admin))
export const users = computed(() => admin.value || granted(user.value?.project_access?.permissions?.auth?.users_manage))
export const announcements = computed(() => admin.value || granted(user.value?.project_access?.permissions?.main?.announcements_manage))

watch(() => user.value?.id, () => {
  denied.value = false
  logoutRetry.value = null
  message.value = ''
  failed.value = false
}, { flush: 'sync' })

export async function refresh() {
  const result = await session.refresh()
  ready.value = true
  if (result.status === 403) denied.value = true
  if (result.ok || result.status === 401) denied.value = false
  return result
}

type Result<T> = { ok: boolean; data: T | null; error: string | null; status?: number }
class RequestError extends Error {
  constructor(readonly status: number | undefined, text: string) { super(text) }
}

export function unwrap<T>(result: Result<T>) {
  if (!result.ok) throw new RequestError(result.status, result.error || 'Le service est indisponible.')
  return result.data
}
export function envelope<T>(result: AuthApiResponse) {
  const response = unwrap(result) as { data?: T } | null
  if (!response?.data) throw new Error('Réponse du service incomplète.')
  return response.data
}

// Prevent double submissions. Reads on a newly mounted page must not wait for
// the login form to finish closing.
export async function run(action: () => Promise<void | boolean>, success = '', denyOnForbidden = false) {
  if (busy.value) return
  const owner = user.value?.id
  const revision = viewRevision
  message.value = ''
  failed.value = false
  busy.value = true
  try {
    const completed = await action()
    if (completed !== false && owner === user.value?.id && revision === viewRevision) message.value = success
  } catch (error) {
    if (owner && user.value && owner !== user.value.id) return
    if (error instanceof RequestError && error.status === 401 && owner) {
      if (user.value) auth.clearSession()
      return
    }
    // A prior page's feedback must not cover the current view. A 401 above still ends the session.
    if (revision !== viewRevision) return
    if (denyOnForbidden && owner && user.value && error instanceof RequestError && error.status === 403) {
      denied.value = true
      return
    }
    failed.value = true
    message.value = error instanceof Error ? error.message : 'Impossible de terminer cette action.'
  } finally {
    busy.value = false
  }
}

export function logout(all = false) {
  void run(async () => {
    loggingOut = true
    try {
      const response = await session.logout(all)
      if (user.value) return
      if (!response.ok && response.status !== 401) {
        logoutRetry.value = all ? 'all' : 'current'
        return false
      }
      logoutRetry.value = null
      location.assign('/')
    } finally {
      loggingOut = false
    }
  })
}

// A fresh component owns its own reads. Ignore obsolete responses after
// filtering, unmounting or changing accounts, including late 401s from Hub.
export function usePageLoader() {
  const reading = ref(false)
  const issue = ref('')
  let sequence = 0
  let disposed = false
  function cancel() {
    sequence++
    reading.value = false
  }
  onBeforeUnmount(() => { disposed = true; cancel() })

  async function read<T>(request: () => Promise<T>, apply: (data: T) => void) {
    if (disposed || !user.value) return false
    const ticket = ++sequence
    const owner = user.value?.id
    const current = () => ticket === sequence && !!owner && owner === user.value?.id
    reading.value = true
    issue.value = ''
    try {
      const data = await request()
      if (!current()) return false
      apply(data)
      return true
    } catch (error) {
      if (!current()) return false
      if (error instanceof RequestError && error.status === 401) auth.clearSession()
      else if (error instanceof RequestError && error.status === 403) denied.value = true
      else issue.value = 'Les données sont momentanément indisponibles.'
      return false
    } finally {
      if (ticket === sequence) reading.value = false
    }
  }
  return { read, cancel, issue, busy: computed(() => busy.value || reading.value) }
}
