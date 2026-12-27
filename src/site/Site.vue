<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue'
import { ArrowRight, UserRound, UsersRound, Megaphone, ShieldCheck, LogOut, Menu } from '@lucide/vue'
import { admin, announcements, auth, busy, failed, message, ready, refresh, run, unwrap, user, users } from './session'
import PublicPages from './PublicPages.vue'

const Account = defineAsyncComponent(() => import('./Account.vue'))
const People = defineAsyncComponent(() => import('./People.vue'))
const Permissions = defineAsyncComponent(() => import('./Permissions.vue'))
const Posts = defineAsyncComponent(() => import('./Posts.vue'))
defineProps<{page:string}>()
const routes: Record<string,string> = {'/':'Accueil','/projects':'Projets','/channels':'Chaînes','/community':'Communauté','/aboutme':'À propos'}
const login = ref(false)
const mobile = ref(false)
const year = new Date().getFullYear()
const version = import.meta.env.VITE_SHINEDEHUB_VERSION ?? '0.4.0'
onMounted(refresh)

function logout() {
  void run(async () => {
    unwrap(await auth.logout())
    location.assign('/')
  })
}
</script>
<template>
  <header>
    <nav class="width row" aria-label="Navigation principale">
      <a class="brand" href="/"><img src="/shinede.svg" width="34" height="34" alt=""> Shinederu</a>
      <button class="hamburger" aria-label="Menu" :aria-expanded="mobile" aria-controls="menu" @click="mobile = !mobile"><Menu :size="20"/></button>
      <div id="menu" class="row links" :class="{ open:mobile }">
        <a v-for="(name,path) in routes" :key="path" :href="path" :aria-current="page===path?'page':undefined">{{ name }}</a>
      </div>
      <div v-if="user" class="row account">
        <a class="button" href="/dashboard" aria-label="Tableau de bord"><UserRound :size="17"/><span>{{ user.username }}</span></a>
        <button title="Déconnexion" aria-label="Déconnexion" :disabled="busy" @click="logout"><LogOut :size="18"/></button>
      </div>
      <button v-else class="primary" @click="login=true">Connexion</button>
    </nav>
  </header>
  <main class="width">
    <div v-if="message && !login" :role="failed?'alert':'status'" :class="{error:failed}" class="notice row">{{ message }}<button aria-label="Fermer" @click="message=''">×</button></div>
    <Account v-if="login && !user" page="/login" @close="login=false"/>
    <PublicPages v-if="page in routes" :page="page"/>
    <Account v-else-if="['/newPassword','/newEmail','/resetPassword'].includes(page)" :page="page"/>
    <p v-else-if="!ready" role="status">Vérification de la session…</p>
    <section v-else-if="!user" class="panel">
      <h1>Accès réservé</h1><p>Connecte-toi pour ouvrir cette page.</p><button class="primary" @click="login=true">Se connecter</button>
    </section>
    <template v-else>
      <a v-if="page!=='/dashboard'" class="back" href="/dashboard">← Tableau de bord</a>
      <section v-if="page==='/dashboard'">
        <p class="eyebrow">Espace personnel</p>
        <h1>Bonjour {{ user.username }}</h1>
        <div class="grid dashboard">
          <a href="/profile" class="panel tile"><UserRound/><span>Mon profil<small>Identité, avatar et sécurité</small></span><ArrowRight/></a>
          <a v-if="users" href="/users" class="panel tile"><UsersRound/><span>Utilisateurs<small>Comptes et modération</small></span><ArrowRight/></a>
          <a v-if="announcements" href="/announcements" class="panel tile"><Megaphone/><span>Annonces<small>Publications de l’accueil</small></span><ArrowRight/></a>
          <a v-if="admin" href="/permissions" class="panel tile"><ShieldCheck/><span>Permissions<small>Rôles et historique des accès</small></span><ArrowRight/></a>
        </div>
        <p><a href="/projects">Voir tous les projets →</a></p>
      </section>
      <Account v-else-if="page==='/profile'" :page="page"/>
      <People v-else-if="page==='/users' && users"/>
      <Posts v-else-if="page==='/announcements' && announcements"/>
      <Permissions v-else-if="page==='/permissions' && admin"/>
      <h1 v-else>Accès refusé</h1>
    </template>
  </main>
  <footer class="width row"><span>© {{ year }} Shinederu</span><small>Version {{ version }}</small></footer>
</template>
