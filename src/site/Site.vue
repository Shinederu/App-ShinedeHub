<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref, watch } from 'vue'
import { admin, announcements, busy, denied, failed, loading, logout, logoutRetry, message, ready, refresh, resetView, unavailable, user, users } from './session'
import PublicPages from './PublicPages.vue'
import { useNavigation } from './navigation'
import Title from './Title.vue'

const Account = defineAsyncComponent(() => import('./Account.vue'))
const Dashboard = defineAsyncComponent(() => import('./Dashboard.vue'))
const People = defineAsyncComponent(() => import('./People.vue'))
const Permissions = defineAsyncComponent(() => import('./Permissions.vue'))
const Posts = defineAsyncComponent(() => import('./Posts.vue'))
const props = defineProps<{ page: string }>()
const routes = {
  '/': 'Accueil', '/projects': 'Projets', '/channels': 'Les Chaînes',
  '/community': 'Communauté', '/aboutme': 'À Propos',
}
const login = ref(false)
const mobile = ref(false)
const { page, follow } = useNavigation(props.page, () => {
  mobile.value = false
  login.value = false
  resetView()
})
const menuToggle = ref<HTMLButtonElement>()
const year = new Date().getFullYear()
const version = import.meta.env.VITE_SHINEDEHUB_VERSION ?? '0.4.0'
onMounted(refresh)
watch(user, account => { if (account) login.value = false })

function closeMenu() {
  if (mobile.value) {
    mobile.value = false
    menuToggle.value?.focus()
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#0d0d0d] font-poppins text-white" @click="follow">
    <header>
      <div class="bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] p-4 text-center text-2xl font-semibold tracking-wider sm:p-5 sm:text-3xl">
        <span v-if="!ready" class="invisible" aria-hidden="true">Shinederu</span>
        <a v-else-if="user" href="/dashboard">Salutation <b>{{ user.username }}</b>&nbsp;!</a>
        <a v-else href="/" class="font-bold">Shinederu</a>
      </div>
      <nav class="border-b border-[#262626] bg-[#1a1a1a] px-3 py-4 sm:px-6" aria-label="Navigation principale" @keydown.esc="closeMenu">
        <div class="mx-auto flex min-h-10 max-w-6xl items-center gap-3 sm:gap-6">
          <button ref="menuToggle" type="button" aria-controls="mobile-navigation" :aria-expanded="mobile"
            :aria-label="mobile ? 'Fermer le menu' : 'Ouvrir le menu'" @click="mobile = !mobile"
            class="rounded-md bg-[#252525] px-3 py-2 text-sm font-semibold lg:hidden">
            {{ mobile ? 'Fermer' : 'Menu' }}
          </button>
          <div class="hidden items-center gap-5 lg:flex xl:gap-8">
            <a v-for="(label, path) in routes" :key="path" :href="path" :aria-current="page === path ? 'page' : undefined"
              class="text-base transition-colors duration-300 sm:text-lg" :class="page === path ? 'text-indigo-300' : 'text-white hover:text-[#8f6bff]'">{{ label }}</a>
          </div>
          <div class="ml-auto">
            <div v-if="user" class="flex flex-wrap items-center justify-end gap-3 text-sm sm:gap-6 sm:text-lg">
              <a href="/dashboard" class="whitespace-nowrap transition-colors duration-300 hover:text-[#6a11cb]">Dashboard</a>
              <button type="button" class="whitespace-nowrap transition hover:text-[#cb1111]" :disabled="busy" @click="logout()">Se déconnecter</button>
            </div>
            <button v-else-if="ready && !unavailable && !logoutRetry" type="button" :disabled="loading" @click="login = true"
              class="rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-4 py-2 font-bold text-white transition-transform hover:scale-105 max-[360px]:text-sm">
              Connexion/Inscription
            </button>
          </div>
        </div>
        <div id="mobile-navigation" :inert="!mobile" :class="mobile ? 'mt-3 max-h-96 opacity-100' : 'max-h-0 opacity-0'"
          class="overflow-hidden transition-all duration-300 lg:hidden">
          <div class="flex flex-col items-start gap-3 rounded-md bg-[#202020] p-4">
            <a v-for="(label, path) in routes" :key="path" :href="path" :aria-current="page === path ? 'page' : undefined"
              class="text-base transition-colors duration-300 sm:text-lg" :class="page === path ? 'text-indigo-300' : 'text-white hover:text-[#8f6bff]'"
              @click="mobile = false">{{ label }}</a>
          </div>
        </div>
      </nav>
    </header>
    <main ref="content" tabindex="-1" class="mx-auto my-5 w-[94%] max-w-6xl grow rounded-lg border border-[#2b2b2b] bg-[#1e1e1e] p-4 text-center shadow-[0_0_30px_rgba(37,117,252,0.12)] focus:outline-none sm:my-8 sm:w-11/12 sm:p-6 lg:my-10 lg:p-8">
      <div v-if="message && !login" :role="failed ? 'alert' : 'status'" class="mb-4 flex items-center justify-between gap-3 rounded-lg border p-3 text-left"
        :class="failed ? 'border-red-500 bg-red-950 text-red-200' : 'border-[#3eda30] bg-green-950 text-green-200'">
        {{ message }}
        <button aria-label="Fermer" class="px-3 text-xl" @click="message = ''">×</button>
      </div>
      <div v-if="logoutRetry && !login" role="alert" class="mb-4 rounded-lg border border-red-500 bg-red-950 p-3 text-red-200">
        Déconnexion non confirmée. La session peut rester ouverte.
        <button type="button" :disabled="busy" class="ml-2 underline" @click="logout(logoutRetry === 'all')">
          {{ logoutRetry === 'all' ? 'Réessayer sur tous les appareils' : 'Réessayer la déconnexion' }}
        </button>
      </div>
      <div v-if="unavailable && !login" role="alert" class="mb-4 rounded-lg border border-red-500 bg-red-950 p-3 text-red-200">
        Impossible de vérifier ta session pour le moment.
        <button type="button" :disabled="loading" class="ml-2 underline" @click="refresh">Réessayer</button>
      </div>
      <Account v-if="login && !user" page="/login" @close="login = false" />
      <PublicPages v-if="page in routes" :key="page" :page="page" />
      <Account v-else-if="['/newPassword', '/newEmail', '/resetPassword'].includes(page)" :key="page" :page="page" />
      <p v-else-if="!ready || (loading && !user)" role="status">Vérification de la session…</p>
      <Title v-else-if="unavailable" title="Service indisponible" />
      <section v-else-if="denied">
        <Title title="Accès refusé" />
        <button type="button" :disabled="loading" class="mt-4 text-indigo-300 underline" @click="refresh">Vérifier mes droits</button>
      </section>
      <section v-else-if="!user" class="rounded-xl border border-[#2f2f2f] bg-[#181818] p-5 sm:p-7">
        <Title title="Accès réservé" />
        <p>Connecte-toi pour ouvrir cette page.</p>
        <button type="button" @click="login = true" class="mt-4 rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-4 py-2 font-bold">Se connecter</button>
      </section>
      <Dashboard v-else-if="page === '/dashboard'" />
      <Account v-else-if="page === '/profile'" :key="'profile-' + user.id" :page="page" />
      <People v-else-if="page === '/users' && users" :key="'users-' + user.id" />
      <Posts v-else-if="page === '/announcements' && announcements" :key="'posts-' + user.id" />
      <Permissions v-else-if="page === '/permissions' && admin" :key="'access-' + user.id" />
      <Title v-else title="Accès refusé" />
    </main>
    <footer class="mt-8 bg-[#1a1a1a] py-5 text-center text-xs text-gray-400 sm:text-sm">
      <div>Version : {{ version }}</div>
      <p>© {{ year }} <a href="https://shinederu.ch" class="hover:underline">Shinederu</a> - Tous droits réservés</p>
    </footer>
  </div>
</template>
