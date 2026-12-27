<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { ArrowUpRight, Headphones, Monitor, Box, UsersRound } from '@lucide/vue'
import { PUBLIC_PROJECTS } from '@/data/projects'
import { listPublicAnnouncements } from '@/shared/mainSite/client'
import type { AnnouncementType } from '@/types/Announcement'

const props = defineProps<{ page:string }>()
const youtube = import.meta.env.VITE_YOUTUBE_CHANNEL_LINK
const twitch = import.meta.env.VITE_TWITCH_CHANNEL_LINK
const discord = import.meta.env.VITE_DISCORD_INVITE
const player = ref('')
const widget = ref(false)
const posts = ref<AnnouncementType[]>([])
const error = ref('')
const loaded = ref(false)
const pageIndex = ref(0)
const visible = computed(() => posts.value.slice(pageIndex.value*4, pageIndex.value*4+4))
const icons = [Headphones, Box, Monitor, UsersRound]
function openPlayer() { player.value = 'https://player.twitch.tv/?channel=shinederu&parent=' + location.hostname }
async function load() {
  const response = await listPublicAnnouncements()
  posts.value = response.data?.announcements ?? []
  error.value = response.ok ? '' : 'Les annonces sont momentanément indisponibles.'
  loaded.value = true
}
onMounted(() => { if (props.page === '/') void load() })
</script>

<template>
  <template v-if="page==='/'">
    <section class="hero">
      <p class="eyebrow">Le site de Shinederu</p>
      <h1>On joue ce soir ?</h1>
      <p>Mes jeux entre amis, mes outils web et les nouvelles des streams, réunis au même endroit.</p>
      <div class="row"><a class="primary button" href="/projects">Explorer les projets <ArrowUpRight :size="17"/></a><a class="button" href="/community">Rejoindre la communauté</a></div>
    </section>
    <div class="grid">
      <article class="panel"><h2>En direct</h2><p>Je lance parfois un stream pour jouer ou discuter. Les prochains directs sont annoncés sur Discord.</p><a :href="twitch">Rejoindre Twitch ↗</a></article>
      <article class="panel"><h2>Rediffusions</h2><p>Tu as manqué une soirée ? Les rediffusions et les vidéos restent disponibles sur YouTube.</p><a :href="youtube">Voir les vidéos ↗</a></article>
    </div>
    <div class="row spread"><h2>À la une</h2><div v-if="posts.length>4" class="row"><button :disabled="!pageIndex" @click="pageIndex--">Précédent</button><button :disabled="(pageIndex+1)*4>=posts.length" @click="pageIndex++">Suivant</button></div></div>
    <div class="grid">
      <article v-for="item in visible" :key="item.id" class="panel">
        <small>{{ item.publishedAt.slice(0,10).split('-').reverse().join('.') }}</small>
        <h3>{{ item.title }}</h3><p class="lines">{{ item.message }}</p>
        <a v-if="item.buttonLabel && /^(https?:\/\/|\/(?!\/))/.test(item.buttonLink)" :href="item.buttonLink">{{ item.buttonLabel }} ↗</a>
      </article>
      <p v-if="error" role="status">{{ error }} <button @click="load">Réessayer</button></p>
      <p v-else-if="loaded && !posts.length">Aucune annonce pour le moment.</p>
    </div>
  </template>
  <template v-else-if="page==='/projects'">
    <p class="eyebrow">Shinede</p><h1>Mes projets</h1>
    <p>Du jeu entre amis aux outils du quotidien, voici les projets que je développe.</p>
    <div class="grid">
      <component :is="project.href ? 'a' : 'article'" v-for="(project,index) in PUBLIC_PROJECTS" :key="project.id" :href="project.href" class="panel project">
        <div class="row spread"><component :is="icons[index]" :size="34"/><small>{{ project.access }}</small></div>
        <h2>{{ project.name }}</h2><p>{{ project.description }}</p>
        <span v-if="project.href">Ouvrir le projet ↗</span>
      </component>
    </div>
  </template>
  <template v-else-if="page==='/channels'">
    <h1>Les chaînes</h1>
    <article class="panel"><h2>Twitch</h2><p>Pas de planning fixe. Un live peut encore apparaître sans prévenir pour une soirée entre amis.</p>
      <iframe v-if="player" class="stream" title="Lecteur Twitch" :src="player" allowfullscreen/>
      <div class="row"><button v-if="!player" @click="openPlayer">Charger le lecteur Twitch</button><a :href="twitch">Voir la chaîne Twitch ↗</a></div>
    </article>
    <article class="panel"><h2>YouTube</h2><p>Retrouve les rediffusions et quelques souvenirs des soirées passées.</p><a :href="youtube">Voir la chaîne YouTube ↗</a></article>
  </template>
  <template v-else-if="page==='/community'">
    <h1>La communauté</h1>
    <article class="panel"><h2>Rejoins le Discord</h2><p>Suis les annonces des lives et des projets, partage tes idées ou passe simplement dire coucou.</p>
      <div class="row"><a :href="discord" class="primary button">Rejoindre le Discord ↗</a><button v-if="!widget" @click="widget=true">Charger le widget Discord</button></div>
      <iframe v-if="widget" title="Widget Discord" width="340" height="500" src="https://discord.com/widget?id=539000723023724545&amp;theme=dark"/>
    </article>
  </template>
  <template v-else>
    <p class="eyebrow">À propos</p><h1>Salut, moi c’est Shinederu</h1>
    <p>Ou Théo pour les amis. Je suis Suisse, avec un CFC d’informaticien en poche, un humour parfois discutable et une tendance à transformer un délire en mini-projet.</p>
    <div class="grid">
      <article class="panel"><h2>Le pseudo</h2><p>Tout est parti d’une réponse entendue pendant le Quiz du Grenier au ZEvent 2020, autour de Splinter en japonais. Le son était moche mais stylé, alors c’est resté, avec une petite retouche.</p></article>
      <article class="panel"><h2>Les projets</h2><p>En première année d’apprentissage, MelodyQuest tournait dans un terminal avec Java, des fichiers .wav et un start.bat. Aujourd’hui, on y joue dans le navigateur.</p><a href="/projects">Découvrir les projets →</a></article>
      <article class="panel"><h2>Les soirées</h2><p>Je streame moins souvent, mais j’aime toujours ces soirées sans planning, entre blagues nulles et discussions tranquilles. Côté jeux, Genshin Impact, Honkai, Minecraft et Vampire Survivors reviennent souvent.</p><a href="/channels">Voir mes chaînes →</a></article>
      <article class="panel"><h2>Les références</h2><p>Kaamelott, Kaeloo, Guzz Prod, Wankil à l’ancienne, les sagas MP3, les films d’animation et les petites découvertes sur YouTube.</p></article>
    </div>
  </template>
</template>
