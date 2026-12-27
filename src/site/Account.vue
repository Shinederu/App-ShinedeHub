<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { X } from '@lucide/vue'
import { USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from '@/shared/auth/constraints'
import { auth, busy, failed, message, refresh, run, unwrap, user } from './session'
import AccountProfile from './AccountProfile.vue'

const props = defineProps<{ page: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
const login = reactive({ username: '', password: '' })
const registration = reactive({ username: '', email: '', password: '', password_confirm: '' })
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const token = ref('')
const action = ref('')
const complete = ref(false)
const mailActions: Record<string, string> = {
  confirmEmailUpdate: 'Confirmer la nouvelle adresse',
  verifyEmail: 'Vérifier mon adresse',
  revokeRegister: 'Annuler mon inscription',
  revokeEmailUpdate: 'Annuler le changement d’adresse',
}

const heading = 'pt-2 pb-3 text-3xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-4xl'
const dialogHeading = 'pt-2 pb-3 text-2xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-3xl'
const dialogInput = 'w-full rounded-sm border border-gray-700 bg-[#202020] p-3 text-white focus:ring-2 focus:ring-indigo-500'
const input = 'w-full rounded-md border border-gray-700 bg-[#202020] p-2 text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500'
const submit = 'w-full rounded-md bg-indigo-600 px-4 py-2 transition hover:bg-indigo-500 disabled:opacity-60'

onMounted(() => {
  if (dialog.value) {
    message.value = ''
    dialog.value.showModal()
  }
  if (['/newEmail', '/newPassword'].includes(props.page)) {
    const query = new URLSearchParams(location.search)
    token.value = query.get('token') ?? ''
    action.value = query.get('action') ?? ''
    history.replaceState(null, '', location.pathname)
  }
})

function submitLogin() {
  void run(async () => {
    unwrap(await auth.login({ ...login }))
    login.password = ''
    unwrap(await refresh())
    emit('close')
  })
}

function submitRegistration() {
  void run(async () => {
    unwrap(await auth.register({ ...registration }))
    registration.password = registration.password_confirm = ''
  }, 'Vérifie ta boîte de réception pour confirmer ton inscription.')
}

function reset() {
  void run(async () => {
    unwrap(await auth.requestPasswordReset(email.value))
    email.value = ''
  }, 'Si un compte existe, un e-mail a été envoyé.')
}

function confirmLink() {
  void run(async () => {
    if (!token.value || complete.value) throw new Error('Lien incomplet.')
    if (props.page === '/newPassword') {
      unwrap(await auth.resetPassword(token.value, password.value, confirmPassword.value))
      auth.clearSession()
    } else if (props.page === '/newEmail' && Object.hasOwn(mailActions, action.value)) {
      unwrap(await auth.invoke('POST', action.value, { token: token.value }))
      if (user.value) await refresh()
    } else {
      throw new Error('Lien inconnu.')
    }
    complete.value = true
    password.value = confirmPassword.value = token.value = ''
  }, 'Opération terminée.')
}
</script>

<template>
  <dialog
    v-if="page === '/login'"
    ref="dialog"
    aria-label="Connexion et inscription"
    class="m-auto max-h-[90vh] w-[calc(100%_-_2rem)] max-w-4xl overflow-auto rounded-lg bg-[#10101f] p-5 text-left text-white shadow-lg backdrop:bg-black/50 sm:p-6"
    @close="emit('close')"
  >
    <div class="flex justify-end border-b border-gray-700 pb-4">
      <button
        type="button"
        aria-label="Fermer la fenêtre de connexion"
        class="rounded-md p-1 text-gray-400 transition hover:bg-white/10 hover:text-white"
        @click="dialog?.close()"
      >
        <X :size="20" aria-hidden="true" />
      </button>
    </div>
    <p
      v-if="message"
      :role="failed ? 'alert' : 'status'"
      class="mt-3 wrap-break-word"
      :class="failed ? 'text-red-300' : 'text-green-300'"
    >{{ message }}</p>

    <div class="grid grid-cols-1 gap-6 py-4 md:grid-cols-2">
      <section class="min-w-0 rounded-xl border-2 border-[#5120c2] p-8 max-[360px]:p-5">
        <h2 id="login-heading" :class="dialogHeading">Connexion</h2>
        <form aria-labelledby="login-heading" method="post" @submit.prevent="submitLogin">
          <input
            v-model.trim="login.username" aria-label="Pseudo ou e-mail" placeholder="Pseudo ou Email"
            type="text" name="username" autocomplete="username" maxlength="255" required
            class="mb-2" :class="dialogInput"
          >
          <input
            v-model="login.password" aria-label="Mot de passe" placeholder="Mot de passe"
            type="password" name="password" autocomplete="current-password" required
            class="mb-4" :class="dialogInput"
          >
          <button
            type="submit" :disabled="busy"
            class="mt-2 w-full rounded-md bg-[#6a11cb] px-4 py-2 font-bold text-white transition-colors hover:bg-[#7b2bd8] disabled:opacity-60"
          >Se connecter</button>
        </form>
        <a href="/resetPassword" class="text-gray-500 hover:underline">Mot de passe oublié ?</a>
      </section>

      <section class="min-w-0 rounded-xl border-2 border-[#20c228] p-8 max-[360px]:p-5">
        <h2 id="registration-heading" :class="dialogHeading">Inscription</h2>
        <form aria-labelledby="registration-heading" method="post" @submit.prevent="submitRegistration">
          <input
            v-model.trim="registration.username" aria-label="Pseudo" placeholder="Pseudo"
            type="text" name="registerUsername" autocomplete="username"
            :minlength="USERNAME_MIN_LENGTH" :maxlength="USERNAME_MAX_LENGTH" required
            class="mb-2" :class="dialogInput"
          >
          <input
            v-model.trim="registration.email" aria-label="E-mail" placeholder="Email"
            type="email" name="registerMail" autocomplete="email" required
            class="mb-2" :class="dialogInput"
          >
          <input
            v-model="registration.password" aria-label="Mot de passe d’inscription" placeholder="Mot de passe"
            type="password" name="registerPassword" autocomplete="new-password" required
            class="mb-2" :class="dialogInput"
          >
          <input
            v-model="registration.password_confirm" aria-label="Confirmer le mot de passe" placeholder="Confirmer le mot de passe"
            type="password" name="registerConfirmPassword" autocomplete="new-password" required
            class="mb-4" :class="dialogInput"
          >
          <button
            type="submit" :disabled="busy"
            class="w-full rounded-md bg-[#11cb5f] px-4 py-2 font-bold text-white transition-colors hover:bg-[#20d96e] disabled:opacity-60"
          >S'inscrire</button>
        </form>
      </section>
    </div>
  </dialog>

  <AccountProfile v-else-if="page === '/profile' && user" />

  <section v-else-if="page === '/resetPassword'" class="mx-auto mt-10 max-w-md text-center text-white">
    <h1 :class="heading">Demander une réinitialisation du mot de passe</h1>
    <form class="mt-6 stack-y-4" method="post" @submit.prevent="reset">
      <div>
        <label for="reset-address" class="mb-1 block text-sm text-gray-300">Adresse Email</label>
        <input
          id="reset-address" v-model.trim="email" name="email" type="email" required autocomplete="email"
          placeholder="Entrez votre adresse email" :class="input"
        >
      </div>
      <div class="pt-2">
        <button type="submit" :class="submit" :disabled="busy">Envoyer</button>
      </div>
    </form>
  </section>

  <section
    v-else
    class="mx-auto text-center text-white"
    :class="page === '/newPassword' ? 'mt-10 max-w-md' : ''"
  >
    <h1 :class="heading">{{ page === '/newPassword' ? 'Réinitialisation du mot de passe' : 'Confirmation par e-mail' }}</h1>
    <a v-if="complete" href="/" class="text-indigo-300 hover:underline">Retour à l’accueil</a>
    <p v-else-if="!token || (page === '/newEmail' && !Object.hasOwn(mailActions, action))" class="text-gray-300">
      Lien incomplet.
    </p>
    <form v-else class="mx-auto mt-6 max-w-md stack-y-4" method="post" @submit.prevent="confirmLink">
      <template v-if="page === '/newPassword'">
        <div>
          <label for="new-password" class="mb-1 block text-sm text-gray-300">Nouveau mot de passe</label>
          <input id="new-password" v-model="password" name="newPassword" type="password" required minlength="8" autocomplete="new-password" :class="input">
        </div>
        <div>
          <label for="confirm-password" class="mb-1 block text-sm text-gray-300">Confirmer le mot de passe</label>
          <input id="confirm-password" v-model="confirmPassword" name="confirmPassword" type="password" required autocomplete="new-password" :class="input">
        </div>
      </template>
      <div class="pt-2">
        <button type="submit" :disabled="busy" :class="submit">
          {{ page === '/newPassword' ? 'Valider' : mailActions[action] }}
        </button>
      </div>
    </form>
  </section>
</template>
