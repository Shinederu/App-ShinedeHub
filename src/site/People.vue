<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { Ban, Camera, KeyRound, RefreshCw, Save, Search, Settings, ShieldCheck, UserCheck, UsersRound } from '@lucide/vue'
import { DateTimeFormatter } from '@/utils/DateTimeFormatter'
import Title from './Title.vue'
import { auth, admin, busy as submitting, envelope, refresh, run, unwrap, user, usePageLoader } from './session'
import type { AuthUser } from '@shinederu/auth-core'

type Account = AuthUser & { id: number; username: string; email: string; is_banned: boolean; banned_at?: string; ban_reason?: string; email_verified: boolean }
type Stats = {total:number; verified:number; blocked:number; admins:number; latest:Pick<Account,'id'|'username'|'created_at'> | null}
type Directory = {users:Account[]; total:number; stats:Stats; limit:number; offset:number}
const { read, cancel, issue, busy } = usePageLoader()
const limit = 50
const total = ref(0)
const offset = ref(0)
const people = ref<Account[]>([])
const stats = ref<Stats>({total:0, verified:0, blocked:0, admins:0, latest:null})
const selected = ref(0)
const name = ref('')
const reason = ref('')
const password = ref('')
const repeat = ref('')
const search = ref('')
const filter = ref('all')
const filters = { all: 'Tous', verified: 'Vérifiés', pending: 'En attente', blocked: 'Bloqués', admin: 'Super-admins' }
const projects: Record<string, string> = {
  core: 'Core', auth: 'Auth', main: 'Main', melodyquest: 'MelodyQuest', box: 'ShinedeBox', wake: 'ShinedeWake',
}
const panel = 'rounded-lg border border-[#2f2f2f] bg-[#181818]'
const control = 'inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition disabled:opacity-60'
const secondary = control + ' bg-[#252525] hover:bg-[#303030]'
const primary = control + ' bg-indigo-600 hover:bg-indigo-500'
const field = 'w-full min-w-0 rounded-md border border-gray-700 bg-[#202020] p-2 text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500'
const editor = 'min-w-0 stack-y-3 rounded-lg border border-[#252525] bg-[#181818] p-4'
const badge = 'inline-block rounded-sm px-2 py-1 text-xs'

const granted = (v: unknown) => v === true || v === 1 || v === '1'
const isAdmin = (item: Account) => granted(item.is_admin) || granted(item.project_access?.is_global_admin)
function permissions(item: Account) {
  const chips = new Set<string>()
  if (isAdmin(item)) chips.add('Core.super_admin')
  for (const [project, roles] of Object.entries(item.project_access?.roles ?? {})) {
    for (const role of roles) chips.add((projects[project] ?? project) + '.' + role)
  }
  return [...chips].sort((a,b) => a.localeCompare(b))
}
const rows = computed(() => people.value.map(item => ({ item, chips: permissions(item) })))
const target = computed(() => people.value.find(item => item.id===selected.value))
function select(item: Account) {
  selected.value = item.id
  name.value = item.username
  reason.value = item.ban_reason ?? ''
  password.value = repeat.value = ''
}
async function fetchPage(start: number): Promise<Directory> {
  const result = envelope<Directory>(await auth.invoke('POST', 'listUsers', {
    limit, offset: start, search: search.value.trim(), filter: filter.value,
  }))
  if (!Array.isArray(result.users) || !result.stats || !Number.isInteger(result.total)) {
    throw new Error('Annuaire incomplet.')
  }
  return result
}
function load(start = offset.value) {
  return read(() => fetchPage(start), page => {
    if (start > 0 && start >= page.total) {
      void load(Math.max(0, Math.floor((page.total - 1) / limit) * limit))
      return
    }
    offset.value = page.offset
    total.value = page.total
    stats.value = page.stats
    people.value = page.users
    if (target.value) select(target.value)
    else selected.value = 0
  })
}
onMounted(() => load())
watch([search, filter], ([, kind], [, oldKind], cleanup) => {
  cancel()
  selected.value = 0
  password.value = repeat.value = ''
  offset.value = 0
  people.value = []
  total.value = 0
  const timer = window.setTimeout(() => void load(0), kind === oldKind ? 250 : 0)
  cleanup(() => window.clearTimeout(timer))
})
function update(payload:Record<string,unknown>|FormData) {
  const id = selected.value
  void run(async () => {
    const result = payload instanceof FormData
      ? await auth.invoke('POST','updateUserAvatarAdmin',payload)
      : await auth.invoke('PUT','updateUserAdmin',{userId:id,...payload})
    const account = envelope<{user: Account}>(result).user
    if (Number(user.value?.id) === id && (payload instanceof FormData || 'username' in payload)) {
      unwrap(await refresh())
    }
    if (payload instanceof FormData || 'password' in payload) {
      people.value = people.value.map(item => item.id === id ? account : item)
      select(account)
    } else {
      // A rename or a block can change the result set and the global totals.
      return load()
    }
  }, 'Compte mis à jour.')
}
function toggleBan() {
  if (!target.value || (!target.value.is_banned && !window.confirm('Bloquer ce compte ?'))) return
  update({is_banned:!target.value.is_banned,ban_reason:target.value.is_banned?'':reason.value})
}
function changePassword() {
  if (window.confirm('Modifier le mot de passe de ce compte ?')) update({password:password.value,passwordConfirm:repeat.value})
}
function avatar(event:Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const data = new FormData()
  data.set('file',file)
  data.set('user_id',String(selected.value))
  update(data)
}
</script>
<template>
  <div class="w-full min-w-0 text-left [overflow-wrap:anywhere]">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <Title :size="1" title="Utilisateurs" />
        <p class="mt-2 text-gray-300">Annuaire des comptes, état email et accès projet.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button :class="secondary" :disabled="busy" @click="load()"><RefreshCw :size="16" /> Recharger</button>
        <a v-if="admin" href="/permissions" :class="primary"><ShieldCheck :size="16" /> Permissions</a>
      </div>
    </div>

    <section aria-label="Statistiques" class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div :class="panel" class="p-4">
        <p class="text-sm text-gray-400">Comptes</p>
        <p class="mt-2 flex items-center gap-2 text-3xl font-bold"><UsersRound :size="24" /> {{ stats.total }}</p>
      </div>
      <div :class="panel" class="p-4">
        <p class="text-sm text-gray-400">Emails vérifiés</p>
        <p class="mt-2 flex items-center gap-2 text-3xl font-bold text-green-300"><UserCheck :size="24" /> {{ stats.verified }}</p>
      </div>
      <div :class="panel" class="p-4">
        <p class="text-sm text-gray-400">Comptes bloqués</p>
        <p class="mt-2 flex items-center gap-2 text-3xl font-bold text-red-300"><Ban :size="24" /> {{ stats.blocked }}</p>
      </div>
      <div :class="panel" class="p-4">
        <p class="text-sm text-gray-400">Super-admins</p>
        <p class="mt-2 text-3xl font-bold text-indigo-300">{{ stats.admins }}</p>
      </div>
    </section>

    <section :class="panel" class="mt-6 p-4 sm:p-5">
      <div class="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <label class="relative block min-w-0">
          <Search class="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" :size="18" />
          <input v-model="search" type="search" maxlength="255" :disabled="submitting" aria-label="Rechercher" placeholder="Rechercher par pseudo, email, ID ou rôle"
            class="w-full min-w-0 rounded-md border border-gray-700 bg-[#202020] py-2 pr-3 pl-10 text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
        </label>
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrer">
          <button v-for="(label,key) in filters" :key="key" :aria-pressed="filter===key" :disabled="submitting"
            :class="filter===key ? primary : secondary" @click="filter=key">{{ label }}</button>
        </div>
      </div>
      <p v-if="search || filter !== 'all'" class="mt-3 text-sm text-gray-400" role="status">
        {{ total }} sur {{ stats.total }} comptes
      </p>
      <p v-else-if="stats.latest" class="mt-3 text-sm text-gray-400">
        Dernier compte : <span class="text-gray-200">{{ stats.latest.username }}</span>
        <span v-if="stats.latest.created_at">, créé le {{ DateTimeFormatter(stats.latest.created_at) }}</span>
      </p>
    </section>

    <section :class="panel" class="mt-6 p-4 sm:p-6">
      <nav v-if="total > limit" class="mb-4 flex flex-wrap items-center gap-3" aria-label="Pages de l’annuaire">
        <button :class="secondary" :disabled="busy || offset === 0" @click="load(offset - limit)">Précédent</button>
        <span aria-live="polite">{{ offset + 1 }}–{{ offset + people.length }} sur {{ total }}</span>
        <button :class="secondary" :disabled="busy || offset + limit >= total" @click="load(offset + limit)">Suivant</button>
      </nav>
      <p v-if="issue" role="alert" class="text-red-200">
        {{ issue }} <button :class="secondary" :disabled="busy" @click="load()">Réessayer</button>
      </p>
      <p v-else-if="!rows.length" role="status">{{ busy ? 'Chargement…' : 'Aucun compte trouvé.' }}</p>
      <div v-else class="@container overflow-x-auto">
        <table class="w-full text-left text-sm [overflow-wrap:normal]">
          <thead>
            <tr class="border-b border-[#2f2f2f] text-gray-300">
              <th v-for="title in ['Utilisateur', 'Email', 'Statut', 'Accès', 'Créé le', 'Action']"
                :key="title" scope="col" class="py-3 pr-4">{{ title }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="{item, chips} in rows" :key="item.id">
              <tr class="border-b border-[#252525] align-top">
                <td class="py-3 pr-4">
                  <div class="flex items-center gap-3">
                    <img v-if="item.avatar_url" :src="item.avatar_url" alt="" loading="lazy"
                      class="h-10 w-10 shrink-0 rounded-full border border-[#343434] object-cover" />
                    <div v-else class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#343434] bg-[#252525] font-bold">
                      {{ item.username.charAt(0).toUpperCase() || '#' }}
                    </div>
                    <div class="min-w-0">
                      <p class="font-semibold text-white">{{ item.username }}</p>
                      <p class="text-xs text-gray-400">#{{ item.id }}</p>
                    </div>
                  </div>
                </td>
                <td class="py-3 pr-4">
                  <p class="text-gray-200">{{ item.email }}</p>
                  <span class="mt-1" :class="[badge,item.email_verified ? 'bg-green-950 text-green-200' : 'bg-amber-950 text-amber-200']">
                    {{ item.email_verified ? 'vérifié' : 'en attente' }}
                  </span>
                </td>
                <td class="py-3 pr-4">
                  <span :class="[badge,item.is_banned ? 'bg-red-950 text-red-200' : 'bg-green-950 text-green-200']">
                    {{ item.is_banned ? 'bloqué' : 'actif' }}
                  </span>
                  <p v-if="item.is_banned && item.banned_at" class="mt-1 text-xs text-gray-400">{{ DateTimeFormatter(item.banned_at) }}</p>
                </td>
                <td class="py-3 pr-4">
                  <div class="flex max-w-xl flex-wrap gap-2">
                    <span v-for="chip in chips" :key="chip" :class="badge" class="bg-[#252525] text-gray-200">{{ chip }}</span>
                    <span v-if="!chips.length" :class="badge" class="bg-[#252525] text-gray-400">Aucun rôle projet</span>
                  </div>
                </td>
                <td class="text-gray-300 py-3 pr-4">
                  <template v-if="item.created_at">{{ DateTimeFormatter(item.created_at) }}</template>
                </td>
                <td class="py-3 pr-4">
                  <button :class="secondary" :disabled="busy" :aria-expanded="selected===item.id"
                    @click="selected===item.id ? selected=0 : select(item)">
                    <Settings :size="16" /> {{ selected===item.id ? 'Fermer' : 'Gérer' }}
                  </button>
                </td>
              </tr>
              <tr v-if="selected===item.id" class="border-b border-[#252525]">
                <td colspan="6" class="bg-[#141414] py-5">
                  <div class="sticky left-0 grid w-[100cqw] grid-cols-1 gap-4 [overflow-wrap:anywhere] sm:px-4 lg:grid-cols-2">
                    <form :class="editor" @submit.prevent="update({username:name})">
                      <label class="block">
                        <span class="mb-1 block text-sm text-gray-300">Pseudo</span>
                        <input v-model.trim="name" :class="field" minlength="4" maxlength="24" required />
                      </label>
                      <div class="flex flex-wrap items-center gap-2">
                        <button :class="primary" :disabled="busy || name===item.username || name.length<4">
                          <Save :size="16" /> Enregistrer le pseudo
                        </button>
                        <span class="text-xs text-gray-400">{{ name.length }}/24</span>
                      </div>
                    </form>
                    <div :class="editor">
                      <p class="text-sm text-gray-300">Photo de profil</p>
                      <label :class="secondary" class="cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500">
                        <Camera :size="16" /> Changer l’avatar
                        <input type="file" class="sr-only" :disabled="busy" accept="image/png,image/jpeg,image/webp" @change="avatar" />
                      </label>
                      <p class="text-xs text-gray-400">PNG, JPEG ou WebP.</p>
                    </div>
                    <form :class="editor" @submit.prevent="changePassword">
                      <p class="text-sm text-gray-300">Mot de passe</p>
                      <label class="block">
                        <span class="mb-1 block text-sm text-gray-300">Nouveau mot de passe</span>
                        <input v-model="password" :class="field" minlength="8" type="password" autocomplete="new-password" required />
                      </label>
                      <label class="block">
                        <span class="mb-1 block text-sm text-gray-300">Confirmation</span>
                        <input v-model="repeat" :class="field" type="password" autocomplete="new-password" required />
                      </label>
                      <button :class="primary" :disabled="busy || password.length<8 || password!==repeat">
                        <KeyRound :size="16" /> Modifier le mot de passe
                      </button>
                      <p class="text-xs text-gray-400">Minimum 8 caractères.</p>
                    </form>
                    <div v-if="Number(user?.id)!==Number(item.id)" :class="editor">
                      <label class="block">
                        <span class="mb-1 block text-sm text-gray-300">Motif du blocage</span>
                        <textarea v-model.trim="reason" :class="field" class="min-h-20" maxlength="255"
                          :disabled="item.is_banned" placeholder="Visible uniquement dans l’administration" />
                      </label>
                      <button :class="[control,item.is_banned ? 'bg-green-700 hover:bg-green-600' : 'bg-red-700 hover:bg-red-600']"
                        :disabled="busy" @click="toggleBan"><Ban :size="16" />
                        {{ item.is_banned ? 'Débloquer le compte' : 'Bloquer le compte' }}
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
