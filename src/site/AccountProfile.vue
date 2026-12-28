<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { X } from '@lucide/vue'
import { AuthField, AuthForm } from '@shinederu/auth-vue'
import { USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from '@/shared/auth/constraints'
import { DateTimeFormatter } from '@/utils/DateTimeFormatter'
import { auth, busy, failed, logout, message, refresh, run, session, unwrap, user } from './session'

const editing = ref(false)
const username = ref('')
const email = ref('')
const emailConfirm = ref('')
const currentPassword = ref('')
const password = ref('')
const dialog = ref<HTMLDialogElement>()
const confirmation = ref<'logout' | 'password' | 'delete'>('logout')
const created = computed(() => {
  const value = user.value?.created_at
  return value && !Number.isNaN(Date.parse(value)) ? DateTimeFormatter(value) : '—'
})
const heading = 'pt-2 pb-3 text-xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-2xl'
const field = 'max-w-full rounded-md border border-gray-700 bg-[#202020] p-2 text-white focus:outline-hidden focus:ring-2'
const button = 'rounded-md px-3 py-2 transition disabled:opacity-60'

function edit() {
  username.value = user.value?.username ?? ''
  editing.value = true
}

function updateAvatar(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  input.value = ''
  void run(async () => {
    unwrap(await auth.updateAvatar(file))
    unwrap(await refresh())
  }, 'Avatar mis à jour.')
}

function updateProfile() {
  void run(async () => {
    unwrap(await auth.updateProfile(username.value))
    unwrap(await refresh())
    editing.value = false
  }, 'Pseudo enregistré.')
}

function updateEmail() {
  void run(async () => {
    try {
      if (email.value !== emailConfirm.value) throw new Error('Les adresses e-mail doivent correspondre.')
      unwrap(await auth.requestEmailUpdate(email.value, emailConfirm.value, currentPassword.value))
      email.value = emailConfirm.value = ''
    } finally {
      currentPassword.value = ''
    }
  }, 'Confirme le changement depuis ta nouvelle adresse.')
}

function reset() {
  void run(async () => {
    unwrap(await auth.requestPasswordReset(user.value?.email ?? ''))
  }, 'Si un compte existe, un e-mail a été envoyé.')
}

async function ask(mode: 'password' | 'logout') {
  message.value = password.value = ''
  confirmation.value = mode
  await nextTick()
  dialog.value?.showModal()
}

async function confirm() {
  if (confirmation.value === 'password') {
    if (!password.value) return
    confirmation.value = 'delete'
    await nextTick()
    dialog.value?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus()
    return
  }
  if (confirmation.value === 'logout') return logout(true)
  void run(async () => {
    if (!password.value) throw new Error('Le mot de passe est requis.')
    unwrap(await session.removeAccount(password.value))
    password.value = ''
    location.assign('/')
  })
}
</script>

<template>
  <div v-if="user" class="mx-auto flex w-5/6 flex-col items-center justify-center text-center text-white wrap-anywhere max-[360px]:w-full">
    <h1 class="pt-2 pb-3 text-3xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-4xl">
      Profil de {{ user.username }}
    </h1>
    <section class="mt-8 w-full max-w-2xl">
      <div class="mt-4 flex flex-col items-center gap-4">
        <img
          :key="user.avatar_url" :src="user.avatar_url || '/img/favicon/chibi.png'" alt="Avatar"
          width="160" height="160" class="size-40 rounded-full border border-gray-700 object-cover"
        >
        <div v-if="editing">
          <input
            id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp"
            class="peer sr-only" :disabled="busy" aria-describedby="avatar-help" @change="updateAvatar"
          >
          <label
            for="avatar-file" :class="button"
            class="inline-block cursor-pointer bg-indigo-600 hover:bg-indigo-500 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-disabled:opacity-60"
          >Choisir une image</label>
          <p id="avatar-help" class="mt-2 text-xs text-gray-400">PNG, JPEG ou WebP - max 5 Mo.</p>
        </div>
      </div>
    </section>

    <div class="mt-6 max-w-full">
      <form v-if="editing" method="post" class="stack-y-4" @submit.prevent="updateProfile">
        <div class="text-gray-400">Identifiant unique: #{{ user.id }}</div>
        <div>
          <label for="username" class="mb-1 block text-sm text-gray-300">Nom d'utilisateur</label>
          <input
            id="username" v-model.trim="username" name="username" type="text" required autocomplete="username"
            :minlength="USERNAME_MIN_LENGTH" :maxlength="USERNAME_MAX_LENGTH"
            :class="field" class="focus:ring-indigo-500"
          >
          <p class="mt-1 text-xs text-gray-400">{{ username.length }}/{{ USERNAME_MAX_LENGTH }} caractères</p>
        </div>
        <div>Email: {{ user.email }}</div>
        <div>Créé le: {{ created }}</div>
        <div class="flex flex-wrap justify-center gap-3">
          <button type="button" :disabled="busy" :class="button" class="bg-gray-700 hover:bg-gray-600" @click="editing = false">Annuler</button>
          <button type="submit" :disabled="busy" :class="button" class="bg-indigo-600 hover:bg-indigo-500">Enregistrer</button>
        </div>
      </form>
      <div v-else class="stack-y-2">
        <div>Identifiant unique: #{{ user.id }}</div>
        <div>Nom d'utilisateur: {{ user.username }}</div>
        <div>Email: {{ user.email }}</div>
        <div>Créé le: {{ created }}</div>
        <button type="button" :disabled="busy" :class="button" class="mt-3 bg-indigo-600 hover:bg-indigo-500" @click="edit">
          Modifier mon profil
        </button>
      </div>
    </div>

    <section class="mt-10 max-w-full border-t border-gray-700 pt-6">
      <h2 class="pt-2 pb-3 text-2xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-3xl">Zone dangereuse</h2>
      <div class="mt-6 grid gap-8 md:grid-cols-2">
        <div class="min-w-0">
          <h3 :class="heading">Modifier l'email</h3>
          <AuthForm :pending="busy" class="mt-4 stack-y-4" @submit="updateEmail">
            <div>
              <label for="change-email" class="mb-1 block text-sm text-gray-300">Nouvelle adresse email</label>
              <input
                id="change-email" v-model.trim="email" name="email" type="email" autocomplete="email" required
                :class="field" class="w-full max-w-sm focus:ring-red-500"
              >
            </div>
            <div>
              <label for="confirm-email" class="mb-1 block text-sm text-gray-300">Confirmer l'adresse</label>
              <input
                id="confirm-email" v-model.trim="emailConfirm" name="emailConfirm" type="email" required
                :class="field" class="w-full max-w-sm focus:ring-red-500"
              >
            </div>
            <div>
              <label for="email-password" class="mb-1 block text-sm text-gray-300">Mot de passe actuel</label>
              <AuthField id="email-password" kind="password" v-model="currentPassword"
                name="password" :class="field" class="w-full max-w-sm focus:ring-red-500" />
            </div>
            <button type="submit" :disabled="busy" :class="button" class="bg-red-600 hover:bg-red-500">Demander le changement</button>
          </AuthForm>
        </div>
        <div class="mt-4 flex min-w-0 flex-col items-center stack-y-3">
          <h3 :class="heading">Actions</h3>
          <button type="button" :disabled="busy || !user.email" :class="button" class="bg-gray-700 hover:bg-gray-600" @click="reset">
            Modifier votre mot de passe
          </button>
          <button type="button" :disabled="busy" :class="button" class="bg-orange-600 hover:bg-orange-500" @click="ask('logout')">
            Se déconnecter de tous les appareils
          </button>
          <button type="button" :disabled="busy" :class="button" class="bg-red-700 hover:bg-red-600" @click="ask('password')">
            Supprimer mon compte
          </button>
        </div>
      </div>
    </section>

    <dialog
      ref="dialog" aria-labelledby="account-confirmation" aria-describedby="account-question"
      class="m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-2xl overflow-auto rounded-lg border bg-[#10101f] p-5 text-center text-white shadow-lg backdrop:bg-black/50 sm:p-6"
      :class="confirmation === 'password' ? 'border-[#3a7bd5]' : 'border-[#ffe342]'"
      @close="password = ''"
    >
      <div
        class="mb-3 flex items-center justify-between gap-6 border-b pb-2"
        :class="confirmation === 'password' ? 'border-[#3a7bd5]' : 'border-[#ffe342]'"
      >
        <h2 id="account-confirmation" class="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {{ confirmation === 'password' ? 'Saisie requise' : 'Confirmation' }}
        </h2>
        <button type="button" aria-label="Fermer la fenêtre" class="rounded-md p-1 text-gray-400 transition hover:bg-white/10 hover:text-white" @click="dialog?.close()">
          <X :size="20" aria-hidden="true" />
        </button>
      </div>
      <form method="post" @submit.prevent="confirm">
        <div class="py-4 text-gray-300 stack-y-2">
          <p v-if="confirmation === 'logout'" id="account-question">Souhaitez-vous réellement vous déconnecter de tous les appareils ?</p>
          <template v-else-if="confirmation === 'password'">
            <label id="account-question" for="delete-password">Entrez votre mot de passe pour confirmer la suppression de votre compte.</label>
            <input
              id="delete-password" v-model="password" type="password" autocomplete="current-password" required
              class="w-full rounded-md border border-gray-600 bg-[#181828] px-3 py-2 text-white focus:border-blue-500 focus:ring-2"
            >
          </template>
          <p v-else id="account-question">Supprimer définitivement ton compte ? Cette action est irréversible.</p>
          <p v-if="failed && message" role="alert" class="text-red-300">{{ message }}</p>
        </div>
        <div class="mt-4 flex flex-wrap justify-end gap-4">
          <button type="button" data-cancel class="rounded-md bg-gray-500 px-4 py-2 text-white transition hover:bg-gray-600" @click="dialog?.close()">
            {{ confirmation === 'logout' ? 'Non' : 'Annuler' }}
          </button>
          <button
            type="submit" :disabled="busy"
            class="rounded-md px-4 py-2 font-semibold shadow-md transition-opacity hover:opacity-90 disabled:opacity-60"
            :class="confirmation === 'password' ? 'bg-[#3a7bd5]' : confirmation === 'delete' ? 'bg-red-700' : 'bg-[#ffe342] text-black'"
          >{{ confirmation === 'password' ? 'Continuer' : confirmation === 'delete' ? 'Supprimer définitivement' : 'Oui' }}</button>
        </div>
      </form>
    </dialog>
  </div>
</template>
