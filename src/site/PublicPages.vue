<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowUpRight } from '@lucide/vue'
import { PUBLIC_PROJECTS } from '@/data/projects'
import { listPublicAnnouncements } from '@/shared/mainSite/client'
import type { AnnouncementType } from '@/types/Announcement'
import { DateTimeFormatter } from '@/utils/DateTimeFormatter'
import Title from './Title.vue'
import MorePages from './MorePages.vue'

const props = defineProps<{ page: string }>()
const youtube = import.meta.env.VITE_YOUTUBE_CHANNEL_LINK
const twitch = import.meta.env.VITE_TWITCH_CHANNEL_LINK
const posts = ref<AnnouncementType[]>([])
const error = ref('')
const loaded = ref(false)
const pageIndex = ref(0)
const pageSize = 4
const total = ref(0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const pending = ref(false)
let requestedPage = 0
async function load(page = 0) {
  if (pending.value) return
  requestedPage = page
  pending.value = true
  const response = await listPublicAnnouncements(pageSize, page * pageSize)
  pending.value = false
  if (!response.ok || !response.data) {
    error.value = 'Les annonces sont momentanément indisponibles.'
    return
  }
  if (page && !response.data.announcements.length) return void load(0)
  posts.value = response.data.announcements
  total.value = response.data.total
  pageIndex.value = page
  error.value = ''
  loaded.value = true
}
onMounted(() => { if (props.page === '/') void load() })
</script>

<template>
  <template v-if="page === '/'">
    <section class="mb-8 animate-fade-in-up rounded-xl border border-[#2f2f2f] bg-[#181818] p-5 sm:p-7">
      <Title title="Bienvenue sur Shinederu" />
      <p>Ici tu trouveras mes projets, quelques nouvelles, la communauté, et les outils qui naissent quand une idée part un peu trop vite en prototype.</p>
    </section>

    <div class="mb-6 inline-block w-full border-b-4 border-[#6b6b6b] pb-8">
      <div class="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-2">
        <div class="flex animate-fade-in-up flex-col items-start rounded-lg border-2 border-[#6a11cb] bg-[#10101f] p-5 sm:p-6">
          <div>
            <h2 class="mb-2 flex items-center gap-2 border-b-2 border-[#6a11cb] pb-1 text-xl font-bold">
              Les directs <span class="inline-flex h-3 w-3 animate-pulse rounded-full bg-[#20c70e]" />
            </h2>
            <p class="leading-relaxed text-[#f0f0f0]">Il arrive encore que je lance un stream sur Twitch, sans planning fixe et sans grosse annonce. Ce n'est plus mon activité principale, mais ça peut toujours poper pour une soirée chill.</p>
          </div>
          <div class="flex w-full justify-center">
            <a :href="twitch" target="_blank" rel="noopener noreferrer"
              class="mt-4 rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]">Rejoindre Twitch</a>
          </div>
        </div>
        <div class="flex animate-fade-in-up flex-col items-start rounded-lg border-2 border-[#cb1111] bg-[#10101f] p-5 sm:p-6">
          <div>
            <h2 class="mb-2 border-b-2 border-[#cb1111] pb-1 text-xl font-bold">Les rediffusions</h2>
            <p class="leading-relaxed text-[#f0f0f0]">YouTube garde les rediffusions et quelques traces des moments passés. Parfait pour rattraper un live ou juste retomber sur une session qui avait bien tourné.</p>
          </div>
          <div class="flex w-full justify-center">
            <a :href="youtube" target="_blank" rel="noopener noreferrer"
              class="mt-4 rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]">Voir les rediffusions</a>
          </div>
        </div>
      </div>
    </div>

    <section class="mb-4 inline-block w-full">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Title title="À la une" :size="2" />
        <div v-if="totalPages > 1" class="flex flex-wrap items-center gap-2">
          <button class="rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-1 transition hover:bg-[#1c1c1c]"
            :disabled="pending" @click="load((pageIndex - 1 + totalPages) % totalPages)">Précédent</button>
          <span class="text-sm text-gray-300" aria-live="polite">Page {{ pageIndex + 1 }}/{{ totalPages }}</span>
          <button class="rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-1 transition hover:bg-[#1c1c1c]"
            :disabled="pending" @click="load((pageIndex + 1) % totalPages)">Suivant</button>
        </div>
      </div>
      <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article v-for="(item, index) in posts" :key="item.id"
          class="grid min-h-[19rem] grid-rows-[auto_1fr_auto_auto] rounded-lg border-2 bg-[#10101f] px-5 py-4 transition-colors duration-200 sm:min-h-[22rem] sm:px-6"
          :class="index === 0 ? 'border-[#5f9bff] shadow-[0_0_22px_rgba(37,117,252,0.35)]' : 'border-[#3eda30]'">
          <Title :title="item.title" :size="3" />
          <p class="overflow-auto text-left text-white">{{ item.message }}</p>
          <div class="flex justify-center self-end pb-4">
            <a v-if="item.buttonLabel && /^(https?:\/\/|\/(?!\/))/.test(item.buttonLink)" :href="item.buttonLink" target="_blank" rel="noopener noreferrer"
              class="rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-4 py-2.5 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]">
              {{ item.buttonLabel }}
            </a>
          </div>
          <p class="text-right text-sm text-gray-400">Publié le {{ DateTimeFormatter(item.publishedAt) }}</p>
        </article>
      </div>
      <p v-if="error" class="mt-4 text-gray-300" role="status">
        {{ error }} <button class="text-indigo-300 underline" :disabled="pending" @click="load(requestedPage)">Réessayer</button>
      </p>
      <p v-else-if="loaded && !posts.length" class="mt-4 text-gray-300">Aucune annonce à afficher en ce moment.</p>
    </section>
  </template>

  <div v-else-if="page === '/projects'" class="mx-auto grid w-full max-w-5xl gap-6 sm:gap-8">
    <section class="text-left">
      <Title title="Mes projets" />
      <p class="max-w-3xl leading-relaxed text-gray-300">
        Du jeu entre amis aux outils du quotidien, retrouve ici les projets que je développe.
        Choisis celui qui t’intéresse et découvre ce qu’il propose.
      </p>
    </section>
    <ul class="grid gap-4 sm:gap-5" aria-label="Les projets de Shinederu">
      <li v-for="(project, index) in PUBLIC_PROJECTS" :key="project.id">
        <component :is="project.href ? 'a' : 'article'" :href="project.href"
          :aria-label="project.href ? 'Ouvrir ' + project.name : undefined"
          :aria-labelledby="!project.href ? project.id + '-title' : undefined"
          :aria-describedby="project.href ? project.id + '-description' : undefined"
          class="project-card grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-xl border border-[#383344] bg-[#18171f] p-4 text-left sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-6 sm:p-5"
          :class="project.href ? 'project-card--available' : 'project-card--unavailable'">
          <div class="col-start-1 row-start-1 size-18 overflow-hidden rounded-lg border border-[#3b3549] bg-[#222222] sm:row-span-3 sm:size-36">
            <img :src="project.image" alt="" width="144" height="144" :loading="index === 0 ? 'eager' : 'lazy'" decoding="async" class="project-card__image h-full w-full object-cover">
          </div>
          <div class="col-start-2 row-start-1 flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <h2 :id="project.id + '-title'" class="text-xl font-extrabold tracking-tight text-[#f0f0f0] sm:text-2xl">{{ project.name }}</h2>
            <span class="rounded-full border px-2.5 py-1 text-xs font-medium"
              :class="project.access === 'Sans compte' ? 'border-[#3eda30]/30 bg-[#3eda30]/10 text-green-200' :
                project.href ? 'border-[#8f6bff]/30 bg-[#8f6bff]/10 text-indigo-200' : 'border-amber-300/30 bg-amber-300/10 text-amber-200'">
              {{ project.access }}
            </span>
          </div>
          <p :id="project.id + '-description'" class="col-span-2 text-sm leading-relaxed text-gray-300 sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:text-base">{{ project.description }}</p>
          <span class="col-span-2 flex items-center gap-1.5 text-sm font-semibold text-indigo-200 sm:col-span-1 sm:col-start-2 sm:row-start-3">
            <template v-if="project.href">Ouvrir le projet <ArrowUpRight :size="18" aria-hidden="true" /></template>
            <template v-else>À suivre</template>
          </span>
        </component>
      </li>
    </ul>
    <p class="text-left text-sm leading-relaxed text-gray-400">Tu peux découvrir tous les projets ici sans te connecter. Certains outils restent réservés aux comptes autorisés.</p>
  </div>
  <MorePages v-else :page="page" />
</template>
