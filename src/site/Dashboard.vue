<script setup lang="ts">
import { computed } from 'vue'
import { admin, announcements, users } from './session'
import Title from './Title.vue'

const entries = computed(() => [
  { path: '/profile', image: 'Profile.gif', title: 'Profil', description: 'Consulte et modifie ton profil.', allowed: true },
  { path: '/users', image: 'Utilisateurs.png', title: 'Utilisateurs', description: 'Consulte les comptes et leurs accès.', allowed: users.value },
  { path: '/announcements', image: 'Annonces.png', title: 'Annonces', description: "Gère les annonces de l'accueil.", allowed: announcements.value },
  { path: '/permissions', image: 'Permission.gif', title: 'Permissions', description: 'Gère les projets et droits centralisés.', allowed: admin.value },
].filter(entry => entry.allowed))
</script>

<template>
  <div class="grid gap-8">
    <div>
      <Title title="Tableau de bord" />
      <p class="text-gray-300">Retrouve ton profil et les outils de gestion auxquels tu as accès.</p>
    </div>
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <a v-for="entry in entries" :key="entry.path" class="block w-full" :href="entry.path">
        <div class="relative isolate aspect-square w-full rounded-lg border-2 border-[#3eda30] bg-[#222222] transition-colors duration-200 hover:border-indigo-300">
          <img class="absolute inset-0 -z-10 h-full w-full rounded-md object-cover" alt=""
            :src="'/img/dashboard/' + entry.image" decoding="async" loading="lazy" width="340" height="340">
          <div class="flex h-full w-full flex-col justify-center rounded-md bg-black/65 px-4 py-5">
            <Title :size="3" :level="2" :title="entry.title" />
            <p>{{ entry.description }}</p>
          </div>
        </div>
      </a>
    </div>
    <div class="flex flex-col items-center justify-center gap-4 rounded-xl border border-[#2f2f2f] bg-[#181818] px-4 py-8">
      <h2 class="text-center text-2xl font-bold sm:text-3xl">Envie de découvrir mes projets ?</h2>
      <p class="text-gray-300">Ils ont maintenant leur propre page, accessible à tout le monde.</p>
      <a href="/projects" class="rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors hover:from-[#7b2bd8] hover:to-[#3d86ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300">
        Découvrir les projets
      </a>
    </div>
  </div>
</template>
