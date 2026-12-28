<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import Title from './Title.vue'
import { auth, envelope, refresh, run, unwrap, usePageLoader } from './session'

const { read, busy, issue } = usePageLoader()

type Project = { id:number; name:string; code:string; description:string; is_active:boolean }
type Role = { id:number; project_id:number; label:string; role_key:string; sort_order:number; description:string; is_active:boolean; permission_ids:number[] }
type Permission = { id:number; project_id:number; label:string; permission_key:string; description:string; is_active:boolean }
type Member = { id:number; username:string; email:string; is_global_admin?:boolean; project_roles:Record<string,string[]> }
type Overview = { projects:Project[]; roles:Role[]; permissions:Permission[]; users:Member[] }
type Change = { id:number; created_at:string; actor:string|null; actor_id:number; action:string; project_code:string; target_id:number; before_state:unknown; after_state:unknown }
type History = {items:Change[]; next:number|null}

const panel = 'min-w-0 rounded-xl border border-[#2f2f2f] bg-[#181818] p-4 sm:p-5'
const card = 'w-full min-w-0 rounded-lg border border-[#2f2f2f] bg-[#141414] p-4 text-left transition hover:border-indigo-500 disabled:opacity-60'
const primary = 'rounded-md bg-indigo-600 px-3 py-2 transition hover:bg-indigo-500 disabled:opacity-60'
const secondary = 'rounded-md bg-[#252525] px-3 py-2 text-sm transition hover:bg-[#303030] disabled:opacity-60'
const field = 'w-full min-w-0 rounded-md border border-gray-700 bg-[#202020] p-2 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 disabled:opacity-60'
const caption = 'mb-1 block text-sm text-gray-300'
const statusClass = (enabled: boolean) => enabled ? 'rounded-sm bg-green-900 px-2 py-1 text-xs text-green-200' : 'rounded-sm bg-red-900 px-2 py-1 text-xs text-red-200'
const tabs = ['Projets','Rôles','Permissions','Utilisateurs','Historique']
const tab = ref('Projets')
const data = ref<Overview>({ projects:[], roles:[], permissions:[], users:[] })
const selected = ref(0)
const uid = ref(0)
const loaded = ref(false)
const history = ref<History>({items:[],next:null})
const actions:Record<string,string> = {saveProject:'Projet',saveRole:'Rôle',savePermission:'Permission',setRolePermissions:'Permissions du rôle',setUserProjectRoles:'Rôles du compte',firstAdministrator:'Premier administrateur'}
const project = computed(()=>data.value.projects.find(item=>item.id===selected.value))
const roles = computed(()=>data.value.roles.filter(item=>item.project_id===selected.value))
const rights = computed(()=>data.value.permissions.filter(item=>item.project_id===selected.value))
const member = computed(()=>data.value.users.find(item=>item.id===uid.value))
const keys = ref<string[]>([])
const blank = {id:0,description:'',is_active:true}
const newProject = ():Project => ({...blank,code:'',name:''})
const newRole = ():Role => ({...blank,project_id:selected.value,label:'',role_key:'',sort_order:0,permission_ids:[]})
const newRight = ():Permission => ({...blank,project_id:selected.value,label:'',permission_key:''})
const projectForm = ref(newProject())
const role = ref(newRole())
const right = ref(newRight())

watch([project, member],()=>{
  keys.value = [...(member.value?.project_roles[project.value?.code ?? ''] ?? [])]
})
watch(project,()=>{
  role.value = newRole()
  right.value = newRight()
  projectForm.value = project.value ? {...project.value} : newProject()
})
function load() {
  return read(async () => {
    const overview = envelope<Overview>(await auth.invoke('GET', 'listCoreAccess', { compact: 1 }))
    if (![overview.projects, overview.roles, overview.permissions, overview.users].every(Array.isArray)) {
      throw new Error('Catalogue incomplet.')
    }
    return overview
  }, overview => {
    data.value = overview
    selected.value ||= overview.projects.find(item => item.code === 'core')?.id ?? overview.projects[0]?.id ?? 0
    uid.value ||= overview.users[0]?.id ?? 0
    loaded.value = true
  })
}
onMounted(load)

function historyPage(older=false) {
  return read(async () => envelope<History>(await auth.invoke('GET', 'listCoreAccessHistory',
    older ? {before:history.value.next} : {})), entries => {
    history.value = {items:older ? [...history.value.items,...entries.items] : entries.items,next:entries.next}
  })
}
function go(name:string) {
  tab.value = name
  issue.value = ''
  if (name === 'Historique') void historyPage()
  else if (!loaded.value) void load()
}
function save(action:string,payload:Record<string,unknown>) {
  void run(async ()=>{
    const result = await auth.invoke('PUT',action,payload)
    unwrap(result)
    const changed = (result.data as {data?:{role?:Role; project?:Project; permission?:Permission}})?.data
    if (changed?.project) selected.value = changed.project.id
    if (action.startsWith('setCore')) unwrap(await refresh())
    if (!await load()) return false
    if (changed?.role) chooseRole(changed.role.id)
    if (changed?.permission) chooseRight(changed.permission.id)
  }, 'Modification enregistrée.', true)
}
function saveProject() {
  const { id, code, name, description, is_active } = projectForm.value
  save('saveCoreProject', { id, code, name, description, is_active })
}
function saveRole() {
  const { id, project_id, role_key, label, sort_order, description, is_active } = role.value
  save('saveCoreRole', { id, project_id, role_key, label, sort_order, description, is_active })
}
function savePermission() {
  const { id, project_id, permission_key, label, description, is_active } = right.value
  save('saveCorePermission', { id, project_id, permission_key, label, description, is_active })
}
function chooseRole(id:number) {
  const current = roles.value.find(item=>item.id===id)
  role.value=current ? {...current,permission_ids:[...current.permission_ids]} : newRole()
}
function chooseRight(id:number) {
  const current = rights.value.find(item=>item.id===id)
  right.value=current ? {...current} : newRight()
}
function summarize(value:unknown) {
  if (!value) return 'Aucun'
  if (Array.isArray(value)) return value.join(', ') || 'Aucun'
  return JSON.stringify(value,null,2)
}
</script>
<template>
  <div class="w-full min-w-0 text-left [overflow-wrap:anywhere]">
    <Title :size="1" title="Permissions" />
    <nav class="mt-4 flex flex-wrap gap-2" aria-label="Sections">
      <button v-for="item in tabs" :key="item" :aria-pressed="tab===item" :disabled="busy"
        :class="tab===item ? primary : secondary" class="text-sm" @click="go(item)">{{ item }}</button>
    </nav>

    <p v-if="issue" role="alert" class="mt-6 text-red-200">
      {{ issue }}
      <button :class="secondary" :disabled="busy" @click="tab === 'Historique' ? historyPage() : load()">Réessayer</button>
    </p>
    <section v-else-if="tab==='Historique'" class="mt-6" :class="panel">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Title :size="3" :level="2" title="Historique des accès" />
        <button :class="secondary" :disabled="busy" @click="historyPage()">Actualiser</button>
      </div>
      <p v-if="!history.items.length" role="status">
        {{ busy ? 'Chargement…' : 'Aucun changement enregistré.' }}
      </p>
      <div class="grid grid-cols-1 gap-3">
        <article v-for="change in history.items" :key="change.id"
          class="min-w-0 rounded-lg border border-[#2f2f2f] bg-[#141414] p-4">
          <p class="text-sm text-gray-400">
            {{ change.created_at }} · {{ change.actor || 'Compte '+change.actor_id }} · {{ change.project_code }}
          </p>
          <h3 class="mt-1 font-bold">{{ actions[change.action] || change.action }} #{{ change.target_id }}</h3>
          <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div v-for="(value,label) in {Avant:change.before_state,Après:change.after_state}" :key="label"
              class="min-w-0 rounded-md border border-[#2f2f2f] bg-[#181818] p-3">
              <p :class="caption">{{ label }}</p>
              <pre class="whitespace-pre-wrap text-sm text-gray-200 [overflow-wrap:anywhere]">{{ summarize(value) }}</pre>
            </div>
          </div>
        </article>
      </div>
      <button v-if="history.next" class="mt-4" :class="secondary" :disabled="busy" @click="historyPage(true)">Charger la suite</button>
    </section>

    <section v-else-if="!loaded" class="mt-6" :class="panel" role="status">
      {{ busy ? 'Chargement…' : 'Données indisponibles.' }}
    </section>

    <section v-else-if="tab==='Projets'"
      class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
      <div :class="panel">
        <Title :size="3" :level="2" title="Projets déclarés" />
        <div class="grid grid-cols-1 gap-3">
          <button v-for="item in data.projects" :key="item.id" :aria-pressed="item.id===projectForm.id"
            :class="card" :disabled="busy" @click="selected=item.id; projectForm={...item}">
            <span class="flex flex-wrap items-center gap-2">
              <strong>{{ item.name }}</strong>
              <span :class="statusClass(item.is_active)">{{ item.is_active ? 'actif' : 'inactif' }}</span>
            </span>
            <span class="mt-1 block text-sm text-gray-400">{{ item.description || 'Aucune description' }}</span>
          </button>
        </div>
      </div>
      <div :class="panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <Title :size="3" :level="2" :title="projectForm.id ? 'Modifier' : 'Nouveau projet'" />
          <button :class="secondary" :disabled="busy" aria-label="Nouveau projet" @click="projectForm=newProject()">Nouveau</button>
        </div>
        <form class="grid grid-cols-1 gap-3" @submit.prevent="saveProject">
          <input v-model.trim="projectForm.code" aria-label="Code" placeholder="Code" :class="field" :disabled="!!projectForm.id" required maxlength="64" />
          <input v-model.trim="projectForm.name" aria-label="Nom" placeholder="Nom" :class="field" required maxlength="120" />
          <textarea v-model.trim="projectForm.description" aria-label="Description" placeholder="Description"
            :class="field" class="min-h-24" maxlength="255" />
          <label class="flex items-center gap-2 text-sm">
            <input v-model="projectForm.is_active" type="checkbox" :disabled="['core','arcadia','corelink'].includes(projectForm.code)" /> Actif
          </label>
          <button :class="primary" :disabled="busy">Enregistrer</button>
        </form>
      </div>
    </section>

    <section v-else-if="tab==='Rôles'" class="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div :class="panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <Title :size="3" :level="2" :title="role.id ? 'Rôle' : 'Nouveau rôle'" />
          <button :class="secondary" :disabled="busy" aria-label="Nouveau rôle" @click="chooseRole(0)">Nouveau</button>
        </div>
        <form class="grid grid-cols-1 gap-3" @submit.prevent="saveRole">
          <label class="min-w-0">
            <span :class="caption">Projet</span>
            <select v-model="selected" :class="field" :disabled="busy">
              <option v-for="item in data.projects" :key="item.id" :value="item.id">
                {{ item.name }} · {{ item.code }} {{ item.is_active?'':'(inactif)' }}
              </option>
            </select>
          </label>
          <label class="min-w-0">
            <span :class="caption">Rôle</span>
            <select :value="role.id" :class="field" :disabled="busy" @change="chooseRole(Number(($event.target as HTMLSelectElement).value))">
              <option value="0">Nouveau rôle</option>
              <option v-for="item in roles" :key="item.id" :value="item.id">{{ item.label }} · {{ item.role_key }}</option>
            </select>
          </label>
          <input v-model.trim="role.role_key" :class="field" aria-label="Clé" placeholder="role_key" :disabled="!!role.id" required maxlength="64" />
          <input v-model.trim="role.label" :class="field" aria-label="Libellé" placeholder="Libellé" required maxlength="120" />
          <textarea v-model.trim="role.description" :class="field" aria-label="Description" placeholder="Description" class="min-h-20" maxlength="255" />
          <input v-model.number="role.sort_order" :class="field" aria-label="Ordre" placeholder="Ordre" type="number" required />
          <label class="flex items-center gap-2 text-sm">
            <input v-model="role.is_active" type="checkbox" :disabled="project?.code==='core' && role.role_key==='super_admin'" /> Actif
          </label>
          <button :class="primary" :disabled="busy || !project">Enregistrer le rôle</button>
        </form>
      </div>
      <div :class="panel">
        <Title :size="3" :level="2" title="Permissions du rôle" />
        <p v-if="!role.id" class="text-sm text-gray-300">Sélectionne ou enregistre un rôle pour lui associer des permissions.</p>
        <form v-else class="grid grid-cols-1 gap-3"
          @submit.prevent="save('setCoreRolePermissions',{role_id:role.id,permission_ids:role.permission_ids})">
          <div class="grid gap-2 rounded-lg border border-[#2f2f2f] p-3">
            <p v-if="!rights.length" class="text-sm text-gray-400">Aucune permission pour ce projet.</p>
            <label v-for="item in rights" :key="item.id" class="flex items-start gap-2 text-sm">
              <input v-model="role.permission_ids" type="checkbox" :value="item.id" :disabled="busy" class="mt-1" />
              <span>
                <strong>{{ item.label }}</strong> · {{ item.permission_key }} {{ item.is_active?'':'(inactive)' }}
                <span v-if="item.description" class="block text-gray-400">{{ item.description }}</span>
              </span>
            </label>
          </div>
          <button :class="primary" :disabled="busy">Appliquer les permissions</button>
        </form>
      </div>
    </section>

    <section v-else-if="tab==='Permissions'" class="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div :class="panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <Title :size="3" :level="2" :title="right.id ? 'Permission' : 'Nouvelle permission'" />
          <button :class="secondary" :disabled="busy" aria-label="Nouvelle permission" @click="chooseRight(0)">Nouveau</button>
        </div>
        <form class="grid grid-cols-1 gap-3" @submit.prevent="savePermission">
          <label class="min-w-0">
            <span :class="caption">Projet</span>
            <select v-model="selected" :class="field" :disabled="busy">
              <option v-for="item in data.projects" :key="item.id" :value="item.id">
                {{ item.name }} · {{ item.code }} {{ item.is_active?'':'(inactif)' }}
              </option>
            </select>
          </label>
          <label class="min-w-0">
            <span :class="caption">Permission</span>
            <select :value="right.id" :class="field" :disabled="busy" @change="chooseRight(Number(($event.target as HTMLSelectElement).value))">
              <option value="0">Nouvelle permission</option>
              <option v-for="item in rights" :key="item.id" :value="item.id">{{ item.label }} · {{ item.permission_key }}</option>
            </select>
          </label>
          <input v-model.trim="right.permission_key" :class="field" aria-label="Clé" placeholder="permission.key" required :disabled="!!right.id" maxlength="96" />
          <input v-model.trim="right.label" :class="field" aria-label="Libellé" placeholder="Libellé" required maxlength="120" />
          <textarea v-model.trim="right.description" :class="field" aria-label="Description" placeholder="Description" class="min-h-20" maxlength="255" />
          <label class="flex items-center gap-2 text-sm">
            <input v-model="right.is_active" type="checkbox" /> Active
          </label>
          <button :class="primary" :disabled="busy || !project">Enregistrer la permission</button>
        </form>
      </div>
      <div :class="panel">
        <Title :size="3" :level="2" title="Permissions du projet" />
        <p v-if="!rights.length" class="text-sm text-gray-400">Aucune permission pour ce projet.</p>
        <div class="grid grid-cols-1 gap-3">
          <button v-for="item in rights" :key="item.id" :class="card" :aria-pressed="item.id===right.id" :disabled="busy"
            @click="chooseRight(item.id)">
            <span class="flex flex-wrap items-center gap-2">
              <strong>{{ item.label }}</strong>
              <span :class="statusClass(item.is_active)">{{ item.is_active ? 'active' : 'inactive' }}</span>
            </span>
            <span class="mt-1 block text-sm text-gray-400">{{ item.permission_key }}</span>
            <span v-if="item.description" class="mt-1 block text-sm text-gray-300">{{ item.description }}</span>
          </button>
        </div>
      </div>
    </section>

    <section v-else class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]">
      <div :class="panel">
        <Title :size="3" :level="2" title="Assignations" />
        <p v-if="!data.users.length" class="text-gray-400">Aucun compte disponible.</p>
        <table v-else class="w-full text-left text-sm max-sm:block">
          <thead class="max-sm:sr-only">
            <tr class="border-b border-[#2f2f2f]">
              <th scope="col" class="py-3 pr-4">Utilisateur</th>
              <th scope="col" class="py-3 pr-4">E-mail</th>
              <th scope="col" class="py-3">Rôles</th>
            </tr>
          </thead>
          <tbody class="max-sm:block">
            <tr v-for="item in data.users" :key="item.id"
              class="border-b border-[#252525] align-top max-sm:grid max-sm:grid-cols-1 max-sm:gap-2 max-sm:py-3">
              <td class="sm:py-3 sm:pr-4">
                <button :aria-pressed="uid===item.id" :disabled="busy" class="text-left text-indigo-300 hover:text-indigo-200" @click="uid=item.id">
                  {{ item.username }}
                </button>
                <span v-if="item.is_global_admin" class="ml-2 inline-block rounded-sm bg-green-900 px-2 py-1 text-xs text-green-200">super-admin</span>
              </td>
              <td class="text-gray-300 sm:py-3 sm:pr-4">{{ item.email }}</td>
              <td class="sm:py-3">
                <div class="flex flex-wrap gap-2">
                  <template v-for="(assignments, code) in item.project_roles" :key="code">
                    <span v-for="key in assignments" :key="key" class="rounded-sm bg-[#252525] px-2 py-1 text-xs">{{ code }}.{{ key }}</span>
                  </template>
                  <span v-if="!Object.values(item.project_roles).some(group => group.length)" class="text-xs text-gray-400">Aucun rôle</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div :class="panel">
        <Title :size="3" :level="2" title="Modifier les rôles" />
        <form class="grid grid-cols-1 gap-3"
          @submit.prevent="save('setCoreUserProjectRoles',{user_id:uid,project_code:project?.code,role_keys:keys})">
          <select v-model="uid" aria-label="Utilisateur" :class="field" :disabled="busy">
            <option v-for="item in data.users" :key="item.id" :value="item.id">{{ item.username }} · {{ item.email }}</option>
          </select>
          <select v-model="selected" aria-label="Projet" :class="field" :disabled="busy">
            <option v-for="item in data.projects" :key="item.id" :value="item.id">
              {{ item.name }} · {{ item.code }} {{ item.is_active?'':'(inactif)' }}
            </option>
          </select>
          <div class="rounded-lg border border-[#2f2f2f] p-3">
            <p class="mb-2 text-sm text-gray-300">Rôles disponibles</p>
            <p v-if="!roles.length" class="text-sm text-gray-400">Aucun rôle pour ce projet.</p>
            <div class="grid gap-2">
              <label v-for="item in roles" :key="item.id" class="flex items-start gap-2 text-sm">
                <input v-model="keys" type="checkbox" :value="item.role_key" class="mt-1"
                  :disabled="busy || (!item.is_active && !keys.includes(item.role_key))" />
                <span>
                  <strong>{{ item.label }}</strong> · {{ item.role_key }} {{ item.is_active?'':'(inactif)' }}
                  <span v-if="item.description" class="block text-gray-400">{{ item.description }}</span>
                </span>
              </label>
            </div>
          </div>
          <button :class="primary" :disabled="busy || !member || !project">Appliquer les rôles</button>
        </form>
      </div>
    </section>
  </div>
</template>
