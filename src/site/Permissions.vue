<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { auth, busy, envelope, refresh, run, unwrap } from './session'

type Project = { id:number; name:string; code:string; description:string; is_active:boolean }
type Role = { id:number; project_id:number; label:string; role_key:string; sort_order:number; description:string; is_active:boolean; permission_ids:number[] }
type Permission = { id:number; project_id:number; label:string; permission_key:string; description:string; is_active:boolean }
type Member = { id:number; username:string; email:string; project_roles:Record<string,string[]> }
type Overview = { projects:Project[]; roles:Role[]; permissions:Permission[]; users:Member[] }
type Change = { id:number; created_at:string; actor:string|null; actor_id:number; action:string; project_code:string; target_id:number; before_state:unknown; after_state:unknown }
type History = {items:Change[]; next:number|null}

const tabs = ['Projets','Rôles','Permissions','Utilisateurs','Historique']
const tab = ref('Projets')
const data = ref<Overview>({ projects:[], roles:[], permissions:[], users:[] })
const selected = ref(0)
const uid = ref(0)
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
async function load() {
  data.value = envelope<Overview>(await auth.invoke('GET','listCoreAccess'))
  selected.value ||= data.value.projects.find(item=>item.code==='core')?.id ?? data.value.projects[0]?.id ?? 0
  uid.value ||= data.value.users[0]?.id ?? 0
}
onMounted(()=>run(load))

function historyPage(older=false) {
  void run(async ()=>{
    const entries = envelope<History>(await auth.invoke('GET','listCoreAccessHistory',older ? {before:history.value.next} : {}))
    history.value = {items:older ? [...history.value.items,...entries.items] : entries.items,next:entries.next}
  })
}
function go(name:string) {
  tab.value = name
  if (name==='Historique') historyPage()
}
function save(action:string,payload:Record<string,unknown>) {
  void run(async ()=>{
    const result = await auth.invoke('PUT',action,payload)
    unwrap(result)
    const changed = (result.data as {data?:{role?:Role; project?:Project; permission?:Permission}})?.data
    if (changed?.project) selected.value = changed.project.id
    await load()
    if (changed?.role) chooseRole(changed.role.id)
    if (changed?.permission) chooseRight(changed.permission.id)
    if (action.startsWith('setCore')) unwrap(await refresh())
  }, 'Modification enregistrée.')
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
  <h1>Permissions</h1>
  <nav class="row tabs" aria-label="Sections"><button v-for="item in tabs" :key="item" :aria-pressed="tab===item" :disabled="busy" @click="go(item)">{{ item }}</button></nav>
  <section v-if="tab==='Historique'" class="stack">
    <div class="row spread"><h2>Historique des accès</h2><button :disabled="busy" @click="historyPage()">Actualiser</button></div>
    <p v-if="!history.items.length && !busy">Aucun changement enregistré.</p>
    <article v-for="change in history.items" :key="change.id" class="panel">
      <small>{{ change.created_at }} · {{ change.actor || 'Compte '+change.actor_id }} · {{ change.project_code }}</small>
      <h3>{{ actions[change.action] || change.action }} #{{ change.target_id }}</h3>
      <div class="grid"><div><small>Avant</small><pre>{{ summarize(change.before_state) }}</pre></div><div><small>Après</small><pre>{{ summarize(change.after_state) }}</pre></div></div>
    </article>
    <button v-if="history.next" :disabled="busy" @click="historyPage(true)">Charger la suite</button>
  </section>
  <template v-else>
    <label class="scope">Projet<select v-model="selected" :disabled="busy"><option v-for="item in data.projects" :key="item.id" :value="item.id">{{ item.name }} · {{ item.code }} {{ item.is_active?'':'(inactif)' }}</option></select></label>
    <div v-if="tab==='Projets'" class="grid">
      <section class="panel stack"><h2>Projets déclarés</h2>
        <button v-for="item in data.projects" :key="item.id" :aria-pressed="item.id===projectForm.id" class="spread" @click="selected=item.id;projectForm={...item}">{{ item.name }} <small>{{ item.is_active?'Actif':'Inactif' }}</small></button>
        <button @click="projectForm=newProject()">Nouveau projet</button>
      </section>
      <form class="panel" @submit.prevent="save('saveCoreProject',projectForm)">
        <h2>{{ projectForm.id?'Modifier le projet':'Nouveau projet' }}</h2>
        <label>Code<input v-model.trim="projectForm.code" :disabled="!!projectForm.id" required maxlength="64"></label>
        <label>Nom<input v-model.trim="projectForm.name" required maxlength="120"></label>
        <label>Description<textarea v-model.trim="projectForm.description" maxlength="255"/></label>
        <label class="check"><input v-model="projectForm.is_active" type="checkbox" :disabled="['core','arcadia','corelink'].includes(projectForm.code)">Actif</label>
        <button class="primary" :disabled="busy">Enregistrer</button>
      </form>
    </div>
    <div v-else-if="tab==='Rôles'" class="grid">
      <form class="panel" @submit.prevent="save('saveCoreRole',role)">
        <label>Rôle<select :value="role.id" @change="chooseRole(Number(($event.target as HTMLSelectElement).value))"><option value="0">Nouveau rôle</option><option v-for="item in roles" :key="item.id" :value="item.id">{{ item.label }} · {{ item.role_key }}</option></select></label>
        <label>Clé<input v-model.trim="role.role_key" :disabled="!!role.id" required maxlength="64"></label>
        <label>Libellé<input v-model.trim="role.label" required maxlength="120"></label>
        <label>Description<textarea v-model.trim="role.description" maxlength="255"/></label>
        <label>Ordre<input v-model.number="role.sort_order" type="number" required></label>
        <label class="check"><input v-model="role.is_active" type="checkbox" :disabled="project?.code==='core' && role.role_key==='super_admin'">Actif</label>
        <button class="primary" :disabled="busy">Enregistrer le rôle</button>
      </form>
      <form class="panel" @submit.prevent="save('setCoreRolePermissions',{role_id:role.id,permission_ids:role.permission_ids})">
        <h2>Permissions du rôle</h2>
        <p v-if="!role.id">Sélectionne ou enregistre un rôle pour lui associer des permissions.</p>
        <template v-else>
          <label v-for="item in rights" :key="item.id" class="check"><input v-model="role.permission_ids" type="checkbox" :value="item.id">{{ item.label }} · {{ item.permission_key }} {{ item.is_active?'':'(inactive)' }}</label>
          <button class="primary" :disabled="busy">Appliquer les permissions</button>
        </template>
      </form>
    </div>
    <form v-else-if="tab==='Permissions'" class="panel" @submit.prevent="save('saveCorePermission',right)">
      <label>Permission<select :value="right.id" @change="chooseRight(Number(($event.target as HTMLSelectElement).value))"><option value="0">Nouvelle permission</option><option v-for="item in rights" :key="item.id" :value="item.id">{{ item.label }} · {{ item.permission_key }}</option></select></label>
      <label>Clé<input v-model.trim="right.permission_key" required :disabled="!!right.id" maxlength="96"></label>
      <label>Libellé<input v-model.trim="right.label" required maxlength="120"></label>
      <label>Description<textarea v-model.trim="right.description" maxlength="255"/></label>
      <label class="check"><input v-model="right.is_active" type="checkbox">Active</label>
      <button class="primary" :disabled="busy">Enregistrer la permission</button>
    </form>
    <div v-else class="grid">
      <section class="panel stack"><h2>Comptes</h2>
        <button v-for="item in data.users" :key="item.id" :aria-pressed="uid===item.id" class="spread" @click="uid=item.id">{{ item.username }} <small>{{ item.project_roles[project?.code || '']?.join(', ') || 'Aucun rôle' }}</small></button>
      </section>
      <form class="panel" @submit.prevent="save('setCoreUserProjectRoles',{user_id:uid,project_code:project?.code,role_keys:keys})">
        <h2>{{ member?.username }}</h2><small>{{ member?.email }}</small>
        <label v-for="item in roles" :key="item.id" class="check"><input v-model="keys" type="checkbox" :value="item.role_key" :disabled="!item.is_active && !keys.includes(item.role_key)">{{ item.label }} · {{ item.role_key }} {{ item.is_active?'':'(inactif)' }}</label>
        <button class="primary" :disabled="busy || !member || !project">Appliquer les rôles</button>
      </form>
    </div>
  </template>
</template>
