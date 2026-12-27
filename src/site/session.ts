import { computed, ref, shallowRef } from 'vue'
import { authClient as auth } from '@/shared/auth/client'
import type { AuthApiResponse, AuthUser } from '@shinederu/auth-core'

export { auth }
export const user = shallowRef<AuthUser | null>(null)
export const ready = ref(false)
export const busy = ref(false)
export const message = ref('')
export const failed = ref(false)

const granted = (value: unknown) => value === true || value === 1 || value === '1'
export const admin = computed(() => granted(user.value?.is_admin) || granted(user.value?.project_access?.is_global_admin))
export const users = computed(() => admin.value || granted(user.value?.project_access?.permissions?.auth?.users_manage))
export const announcements = computed(() => admin.value || granted(user.value?.project_access?.permissions?.main?.announcements_manage))

auth.subscribe(state => { user.value = state.session.user })
export async function refresh() {
  const result = await auth.me()
  ready.value = true
  return result
}

type Result<T> = { ok: boolean; data: T | null; error: string | null }
export function unwrap<T>(result: Result<T>) {
  if (!result.ok) throw new Error(result.error || 'Le service est indisponible.')
  return result.data
}
export function envelope<T>(result: AuthApiResponse) {
  const response = unwrap(result) as { data?: T } | null
  if (!response?.data) throw new Error('Réponse du service incomplète.')
  return response.data
}

export async function run(action: () => Promise<void>, success = '') {
  if (busy.value) return
  message.value = ''
  failed.value = false
  busy.value = true
  try {
    await action()
    message.value = success
  } catch (error) {
    failed.value = true
    message.value = error instanceof Error ? error.message : 'Impossible de terminer cette action.'
  } finally {
    busy.value = false
  }
}
