<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { auth, busy, failed, message, refresh, run, unwrap, user } from './session'

const props = defineProps<{page:string}>()
const emit = defineEmits<{close:[]}>()
const dialog = ref<HTMLDialogElement>()
const register = ref(false)
const username = ref(user.value?.username ?? '')
const password = ref('')
const confirmPassword = ref('')
const email = ref('')
const emailConfirm = ref('')
const token = ref('')
const action = ref('')
const complete = ref(false)
const mailActions:Record<string,string> = {
  confirmEmailUpdate:'Confirmer la nouvelle adresse',
  verifyEmail:'Vérifier mon adresse',
  revokeRegister:'Annuler mon inscription',
  revokeEmailUpdate:'Annuler le changement d’adresse',
}

onMounted(() => {
  if (dialog.value) {
    message.value = ''
    dialog.value.showModal()
  }
  if (['/newEmail','/newPassword'].includes(props.page)) {
    const query = new URLSearchParams(location.search)
    token.value = query.get('token') ?? ''
    action.value = query.get('action') ?? ''
    history.replaceState(null, '', location.pathname)
  }
})

function submitLogin() {
  void run(async () => {
    if (register.value) {
      unwrap(await auth.register({ username:username.value, email:email.value, password:password.value, password_confirm:confirmPassword.value }))
      register.value = false
      password.value = confirmPassword.value = ''
      return
    }
    unwrap(await auth.login({username:username.value,password:password.value}))
    unwrap(await refresh())
    emit('close')
  }, register.value ? 'Vérifie ta boîte de réception pour confirmer ton inscription.' : '')
}
function updateAvatar(event:Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) void run(async () => { unwrap(await auth.updateAvatar(file)); unwrap(await refresh()) }, 'Avatar mis à jour.')
}
function reset(address:string) {
  void run(async () => { unwrap(await auth.requestPasswordReset(address)) }, 'Si un compte existe, un e-mail a été envoyé.')
}
function signOut(remove=false) {
  if (!window.confirm(remove ? 'Supprimer définitivement ton compte ?' : 'Fermer toutes les sessions ?')) return
  void run(async () => {
    unwrap(await (remove ? auth.deleteAccount(password.value) : auth.logoutAll()))
    location.assign('/')
  })
}
function confirmLink() {
  void run(async () => {
    if (props.page === '/newPassword') {
      unwrap(await auth.resetPassword(token.value, password.value, confirmPassword.value))
      auth.clearSession()
    } else if (Object.hasOwn(mailActions, action.value)) {
      unwrap(await auth.invoke('POST', action.value, {token:token.value}))
      if (user.value) await refresh()
    } else throw new Error('Lien inconnu.')
    complete.value = true
    password.value = confirmPassword.value = token.value = ''
  }, 'Opération terminée.')
}
function updateProfile() {
  void run(async () => { unwrap(await auth.updateProfile(username.value)); unwrap(await refresh()) }, 'Pseudo enregistré.')
}
function updateEmail() {
  void run(async () => {
    unwrap(await auth.requestEmailUpdate(email.value,emailConfirm.value))
    email.value = emailConfirm.value = ''
  }, 'Confirme le changement depuis ta nouvelle adresse.')
}
</script>
<template>
  <dialog v-if="page==='/login'" ref="dialog" aria-labelledby="login-heading" @close="emit('close')">
    <div class="row spread"><h2 id="login-heading">{{ register?'Inscription':'Connexion' }}</h2><button aria-label="Fermer" @click="dialog?.close()">×</button></div>
    <p v-if="message" role="status" :class="{error:failed}">{{ message }}</p>
    <form @submit.prevent="submitLogin">
      <label>{{ register?'Pseudo':'Pseudo ou e-mail' }}<input v-model.trim="username" name="username" required :minlength="register?4:1" :maxlength="register?24:255" autocomplete="username"></label>
      <label v-if="register">E-mail<input v-model.trim="email" type="email" autocomplete="email" required></label>
      <label>Mot de passe<input v-model="password" type="password" name="password" :autocomplete="register?'new-password':'current-password'" required></label>
      <label v-if="register">Confirmer le mot de passe<input v-model="confirmPassword" type="password" autocomplete="new-password" required></label>
      <button class="primary" :disabled="busy">{{ register?'Créer mon compte':'Se connecter' }}</button>
      <button type="button" @click="register=!register;message='';password='';confirmPassword=''">{{ register?'Déjà inscrit':'Créer un compte' }}</button>
      <a href="/resetPassword">Mot de passe oublié ?</a>
    </form>
  </dialog>
  <template v-else-if="page==='/profile' && user">
    <h1>Mon profil</h1>
    <div class="grid">
      <article class="panel">
        <img v-if="user.avatar_url" :src="user.avatar_url" width="72" height="72" alt="Avatar" class="avatar">
        <label>Modifier l’avatar<input type="file" :disabled="busy" accept="image/png,image/webp,image/jpeg" @change="updateAvatar"></label>
        <form @submit.prevent="updateProfile"><label>Pseudo<input v-model.trim="username" minlength="4" maxlength="24" required></label><button :disabled="busy">Enregistrer</button></form>
      </article>
      <article class="panel"><h2>Adresse e-mail</h2><p>{{ user.email }}</p>
        <form @submit.prevent="updateEmail"><label>Nouvelle adresse<input v-model.trim="email" type="email" required></label><label>Confirmer l’adresse<input v-model.trim="emailConfirm" type="email" required></label><button :disabled="busy">Envoyer une confirmation</button></form>
      </article>
      <article class="panel"><h2>Sécurité</h2><div class="row"><button :disabled="busy" @click="reset(user.email || '')">Réinitialiser mon mot de passe</button><button :disabled="busy" @click="signOut()">Déconnecter tous les appareils</button></div></article>
      <details class="panel"><summary>Supprimer mon compte</summary><form @submit.prevent="signOut(true)"><label>Mot de passe actuel<input v-model="password" type="password" required autocomplete="current-password"></label><button class="danger" :disabled="busy">Supprimer définitivement</button></form></details>
    </div>
  </template>
  <form v-else-if="page==='/resetPassword'" class="panel narrow" @submit.prevent="reset(email)">
    <h1>Mot de passe oublié</h1><label>E-mail<input v-model.trim="email" type="email" autocomplete="email" required></label><button :disabled="busy">Envoyer le lien</button>
  </form>
  <form v-else class="panel narrow" @submit.prevent="confirmLink">
    <h1>{{ page==='/newPassword'?'Nouveau mot de passe':'Confirmation par e-mail' }}</h1>
    <a v-if="complete" href="/">Retour à l’accueil</a>
    <p v-else-if="!token || (page==='/newEmail' && !Object.hasOwn(mailActions,action))">Lien incomplet.</p>
    <template v-else>
      <template v-if="page==='/newPassword'"><label>Mot de passe<input v-model="password" type="password" required minlength="8" autocomplete="new-password"></label><label>Confirmer le mot de passe<input v-model="confirmPassword" type="password" required autocomplete="new-password"></label></template>
      <button :disabled="busy">{{ page==='/newPassword'?'Valider':mailActions[action] }}</button>
    </template>
  </form>
</template>
