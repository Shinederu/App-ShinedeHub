<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { auth, admin, busy, envelope, run, user } from './session'
import type { AuthUser } from '@shinederu/auth-core'

type Account = AuthUser & { id: number; username: string; email: string; is_banned: boolean; ban_reason: string; email_verified: boolean }
const people = ref<Account[]>([])
const selected = ref(0)
const name = ref('')
const reason = ref('')
const password = ref('')
const repeat = ref('')
const search = ref('')
const filter = ref('all')
const filtered = computed(() => people.value.filter(item =>
  (item.username+' '+item.email).toLowerCase().includes(search.value.trim().toLowerCase()) &&
  (filter.value==='all' || (filter.value==='verified' && item.email_verified) || (filter.value==='pending' && !item.email_verified)
   || (filter.value==='blocked' && item.is_banned) || (filter.value==='admin' && item.is_admin))))
const target = computed(() => people.value.find(item => item.id===selected.value))
function select(item: Account) {
  selected.value = item.id
  name.value = item.username
  reason.value = item.ban_reason
  password.value = repeat.value = ''
}
function load() {
  void run(async () => { people.value = envelope<{users:Account[]}>(await auth.listUsers()).users })
}
onMounted(load)
function update(payload:Record<string,unknown>|FormData) {
  const id = selected.value
  void run(async () => {
    const result = payload instanceof FormData
      ? await auth.invoke('POST','updateUserAvatarAdmin',payload)
      : await auth.invoke('PUT','updateUserAdmin',{userId:id,...payload})
    const account = envelope<{user: Account}>(result).user
    people.value = people.value.map(item=>item.id===id ? account : item)
    select(account)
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
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const data = new FormData()
  data.set('file',file)
  data.set('user_id',String(selected.value))
  update(data)
}
</script>
<template>
  <h1>Utilisateurs</h1>
  <div class="row spread"><p>{{ filtered.length }} sur {{ people.length }} comptes · {{ people.filter(item=>item.is_banned).length }} bloqués</p><a v-if="admin" href="/permissions">Gérer les permissions →</a></div>
  <div class="grid">
    <section class="panel stack">
      <label>Rechercher<input v-model="search" type="search" placeholder="Pseudo ou e-mail"></label>
      <label>Filtrer<select v-model="filter"><option value="all">Tous</option><option value="verified">Vérifiés</option><option value="pending">En attente</option><option value="blocked">Bloqués</option><option value="admin">Super-admins</option></select></label>
      <button v-for="item in filtered" :key="item.id" :aria-pressed="item.id===selected" :disabled="busy" class="spread" @click="select(item)">{{ item.username }}<small>{{ item.is_banned ? 'Bloqué' : item.is_admin?'Super-admin':item.email_verified?'Vérifié':'En attente' }}</small></button>
      <button :disabled="busy" @click="load">Actualiser</button>
    </section>
    <section v-if="target" :key="target.id" class="panel stack">
      <h2>{{ target.username }}</h2><small>{{ target.email }} · {{ target.created_at?.slice(0,10) }}</small>
      <small v-for="(roles,project) in target.project_access?.roles" :key="project" v-show="roles.length">{{ project }} · {{ roles.join(', ') }}</small>
      <img v-if="target.avatar_url" class="avatar" :src="target.avatar_url" width="60" height="60" alt="Avatar">
      <label>Avatar<input type="file" :disabled="busy" accept="image/png,image/jpeg,image/webp" @change="avatar"></label>
      <form @submit.prevent="update({username:name})"><label>Pseudo<input v-model.trim="name" minlength="4" maxlength="24" required></label><button :disabled="busy">Enregistrer le pseudo</button></form>
      <details><summary>Réinitialiser le mot de passe</summary><form @submit.prevent="changePassword">
        <label>Nouveau mot de passe<input v-model="password" minlength="8" type="password" autocomplete="new-password" required></label>
        <label>Confirmation<input v-model="repeat" type="password" autocomplete="new-password" required></label>
        <button :disabled="busy || password!==repeat">Enregistrer</button>
      </form></details>
      <template v-if="Number(user?.id)!==Number(target.id)">
        <label>Motif du blocage<input v-model.trim="reason" maxlength="255" :disabled="target.is_banned"></label>
        <button :class="{danger:!target.is_banned}" :disabled="busy" @click="toggleBan">{{ target.is_banned?'Débloquer':'Bloquer' }}</button>
      </template>
    </section>
    <p v-else>Sélectionne un compte pour le modifier.</p>
  </div>
</template>
