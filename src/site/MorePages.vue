<script setup lang="ts">
import { ref, watch } from 'vue'
import { Code2, Gamepad2, HeartHandshake, Lightbulb, Music2, Sparkles } from '@lucide/vue'
import Title from './Title.vue'

const props = defineProps<{ page: string }>()

function socialLink(value: unknown, hosts: string[]) {
  if (typeof value !== 'string') return
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && hosts.includes(url.host)) {
      return url.href
    }
  } catch {
    return
  }
}

const twitch = socialLink(import.meta.env.VITE_TWITCH_CHANNEL_LINK, ['www.twitch.tv', 'twitch.tv'])
const youtube = socialLink(import.meta.env.VITE_YOUTUBE_CHANNEL_LINK, ['www.youtube.com', 'youtube.com'])
const discord = socialLink(import.meta.env.VITE_DISCORD_INVITE, ['discord.com', 'discord.gg'])

const player = ref('')
const discordLoaded = ref(false)

function loadTwitch() {
  const url = new URL('https://player.twitch.tv/')
  url.searchParams.set('channel', 'shinederu')
  url.searchParams.set('parent', window.location.hostname)
  player.value = url.href
}

watch(() => props.page, () => {
  player.value = ''
  discordLoaded.value = false
})

const twitchHints = [
  "Pas de planning fixe, donc les notifications restent le meilleur réflexe.",
  "Le Discord reste le meilleur canal pour les annonces.",
  "Un live peut encore poper sans prévenir, juste pour passer une bonne soirée.",
]

const communityTips = [
  "Suivre les annonces de lives et de projets.",
  "Partager des idées pas trop raisonnables, donc forcément intéressantes.",
  "Passer pour une soirée chill, un clip, une discussion ou juste dire coucou.",
]

const highlights = [
  "CFC d'informaticien en poche",
  "Suisse, pseudo Shinederu depuis le ZEvent 2020",
  "Laboratoire perso toujours ouvert",
  "Streams rares, mais jamais totalement disparus",
]

const games = ["Genshin Impact", "Honkai", "Minecraft", "Vampire Survivors", "Vampire Crawler", "et les jeux qui passent par là"]
const references = ["Kaamelott", "Kaeloo", "Guzz Prod", "Wankil à l'ancienne", "sagas MP3", "YouTube, films d'animation et autres conneries"]
</script>

<template>
  <template v-if="page === '/channels'">
    <section class="mb-6 inline-block w-full border-b-4 border-[#6b6b6b] pb-10">
      <Title title="Twitch" :size="2" :level="1" />
      <p>Les streams sont plus rares, mais s'il y en a un, tout se passe sur Twitch.</p>
      <div class="flex items-center justify-center">
        <div class="mt-5 mb-6 flex aspect-video w-full max-w-5xl items-center justify-center overflow-hidden rounded-lg border-4 border-[#6a11cb] bg-[#10101f]">
          <iframe v-if="player" id="twitch-embed" class="h-full w-full" title="Lecteur Twitch" :src="player" allowfullscreen />
          <button
            v-else
            type="button"
            class="rounded-md bg-[#6a11cb] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#7b2bd8]"
            @click="loadTwitch"
          >Charger le lecteur Twitch</button>
        </div>
      </div>
      <div class="flex flex-col items-center rounded-lg border-2 border-[#6a11cb] bg-[#10101f] p-5 animate-fade-in-up sm:p-6">
        <p>Pas de planning fixe, pas de promesse compliquée: si un live apparaît, c'est surtout pour jouer, discuter et passer un moment tranquille.</p>
        <ul class="mt-3 grid gap-2 text-left text-sm text-[#bbbbbb]">
          <li v-for="hint in twitchHints" :key="hint">- {{ hint }}</li>
        </ul>
        <div v-if="twitch" class="mt-4 text-center">
          <a
            :href="twitch"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4 rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]"
          >Voir la chaîne Twitch</a>
        </div>
      </div>
    </section>

    <section class="mb-4 inline-block w-full pb-6">
      <Title title="YouTube" :size="2" />
      <p>Si tu as loupé un live ou une vidéo, YouTube garde les rediffusions disponibles.</p>
      <div class="flex justify-center items-center">
        <div class="mt-5 mb-6 aspect-video w-full max-w-5xl overflow-hidden rounded-lg border-4 border-[#cb1111]">
          <img
            src="/img/channels/YouTube.png"
            alt="Aperçu de la chaîne YouTube Shinederu"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover"
          />
        </div>
      </div>
      <div class="flex flex-col items-center rounded-lg border-2 border-[#cb1111] bg-[#10101f] p-5 animate-fade-in-up sm:p-6">
        <p>L'intégration affiche une prévisualisation légère ici. Le bouton ouvre directement la chaîne pour voir ce qui est disponible.</p>
        <div v-if="youtube" class="mt-4 text-center">
          <a
            :href="youtube"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4 rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]"
          >Voir la chaîne YouTube</a>
        </div>
      </div>
    </section>
  </template>

  <template v-else-if="page === '/community'">
    <section class="mb-8 flex w-full justify-center border-b-4 border-[#6b6b6b] pb-8">
      <div class="grid w-full max-w-5xl grid-cols-1 items-center gap-5 lg:grid-cols-2">
        <div class="flex justify-center">
          <div class="flex h-[500px] w-full max-w-[340px] items-center justify-center rounded-lg border-2 border-[#6a11cb] bg-[#10101f] p-4">
            <iframe
              v-if="discordLoaded"
              src="https://discord.com/widget?id=539000723023724545&amp;theme=dark"
              width="340"
              height="500"
              class="h-full w-full rounded-md"
              title="Widget Discord"
            />
            <button
              v-else
              type="button"
              class="rounded-md bg-[#5865f2] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#6b76f5]"
              @click="discordLoaded = true"
            >Charger le widget Discord</button>
          </div>
        </div>

        <div class="rounded-lg border-2 border-[#6a11cb] bg-[#10101f] p-5 text-white animate-fade-in-up sm:p-6">
          <Title :size="2" title="Rejoins la Communauté" :level="1" />
          <p class="mb-4">Le serveur Discord reste le meilleur endroit pour suivre les nouvelles, discuter de jeux, de tech, de projets, ou simplement passer
            quand l'ambiance est tranquille.</p>
          <ul class="mb-4 grid gap-2 text-left text-sm text-[#bbbbbb]">
            <li v-for="tip in communityTips" :key="tip">- {{ tip }}</li>
          </ul>
          <div v-if="discord" class="flex justify-center">
            <a
              :href="discord"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-md bg-linear-to-r/srgb from-[#6a11cb] to-[#2575fc] px-5 py-3 font-bold transition-colors duration-200 hover:from-[#7b2bd8] hover:to-[#3d86ff]"
            >Rejoindre le Discord</a>
          </div>
        </div>
      </div>
    </section>

    <section class="flex flex-col items-center">
      <div class="w-full max-w-5xl rounded-lg border-2 border-[#ffed46a6] bg-[#10101f] p-5 animate-fade-in-up sm:p-6">
        <Title title="Et après ?" :size="2" />
        <p>Cette page peut devenir un petit point d'entrée pour la communauté: projets en cours, idées à tester, liens utiles et moments à ne pas
          rater quand quelque chose bouge.</p>
        <p class="mt-4 text-sm text-gray-400">Pour l'instant, Discord reste le plus simple. Et si une bonne idée arrive, elle aura sûrement sa place ici plus tard.</p>
      </div>
    </section>
  </template>

  <div v-else-if="page === '/aboutme'" class="mx-auto grid w-full max-w-5xl gap-6 text-left">
    <section class="overflow-hidden rounded-lg border border-[#303030] bg-[#151515]">
      <div class="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)] lg:items-center">
        <div class="min-w-0">
          <p class="text-sm font-semibold uppercase tracking-wide text-indigo-300">À propos</p>
          <Title :size="1" title="Salut, moi c'est Shinederu" />
          <div class="stack-y-4 text-base leading-7 text-gray-200">
            <p>Moi c'est Shinederu, ou Théo pour les amis. Je suis un Suisse avec un CFC d'informaticien en poche, un humour parfois discutable,
              et une tendance assez nette à transformer un délire en mini-projet avant même d'avoir fini d'y réfléchir.</p>
            <p>Je stream beaucoup moins qu'avant, mais l'envie n'est pas morte. Il y aura peut-être encore un live qui popera de nulle part un soir,
              sans planning, sans grande annonce, juste pour passer un moment tranquille.</p>
          </div>
        </div>

        <div class="grid gap-3 rounded-lg border border-[#2f2f2f] bg-[#101010] p-4">
          <div v-for="item in highlights" :key="item" class="flex items-start gap-3 rounded-md bg-[#1d1d1d] px-3 py-2 text-sm text-gray-200">
            <Sparkles class="mt-0.5 shrink-0 text-cyan-300" :size="16" />
            <span>{{ item }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="grid gap-4 lg:grid-cols-3">
      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-green-300">
          <Lightbulb :size="20" />
          <Title :size="4" title="Le pseudo" />
        </div>
        <p class="leading-7 text-gray-200">Shinederu vient d'une réponse foireuse entendue pendant le Quiz du Grenier au ZEvent 2020, autour de Splinter en japonais. Le son
          était moche mais stylé, alors c'est resté, avec une petite retouche.</p>
      </article>

      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-amber-300">
          <HeartHandshake :size="20" />
          <Title :size="4" title="La vibe" />
        </div>
        <p class="leading-7 text-gray-200">Pas prise de tête. Des soirées chill, des blagues nulles, parfois un peu de timidité selon le contexte, et ce petit côté
          "on teste et on verra bien" qui résume beaucoup de choses.</p>
      </article>

      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-rose-300">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7" />
          </svg>
          <Title :size="4" title="Les lives" />
        </div>
        <p class="leading-7 text-gray-200">Le stream n'est plus le centre de tout. S'il revient, ce sera probablement comme avant: un live qui apparaît sans prévenir, pour jouer,
          discuter, et garder un souvenir d'une bonne session.</p>
      </article>
    </section>

    <section class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-sky-300">
          <Code2 :size="20" />
          <Title :size="3" title="Les projets" />
        </div>
        <div class="stack-y-4 leading-7 text-gray-200">
          <p>Le vibe coding n'a rien arrangé: les envies de build arrivent vite, parfois trop vite, et finissent par remplir l'écosystème Shinede
            de petits outils, de tests et de services qui vivent leur meilleure vie.</p>
          <p>MelodyQuest a une place spéciale. L'idée date de ma première année d'apprentissage: une version Java dans un CMD, des fichiers
            en <span class="rounded-sm bg-[#252525] px-1.5 py-0.5 text-sm text-gray-100">.wav</span>, et un<span class="rounded-sm bg-[#252525] px-1.5 py-0.5 text-sm text-gray-100"> start.bat </span>pour lancer le bazar. Aujourd'hui c'est devenu un vrai projet web, mais l'ADN est resté le même.</p>
        </div>
      </article>

      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-violet-300">
          <Gamepad2 :size="20" />
          <Title :size="3" title="Jeux du moment" />
        </div>
        <div class="flex flex-wrap gap-2">
          <span v-for="game in games" :key="game" class="rounded-md border border-[#333] bg-[#202020] px-3 py-2 text-sm text-gray-100">{{ game }}</span>
        </div>
        <p class="mt-4 leading-7 text-gray-200">Genshin reste tout en haut de la pile, Honkai n'est pas loin, Minecraft revient de temps en temps, et il y a toujours un jeu random
          qui s'invite dans la rotation.</p>
      </article>
    </section>

    <section class="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <div class="mb-3 flex items-center gap-2 text-teal-300">
          <Music2 :size="20" />
          <Title :size="3" title="Références" />
        </div>
        <div class="flex flex-wrap gap-2">
          <span v-for="item in references" :key="item" class="rounded-md bg-[#202020] px-3 py-2 text-sm text-gray-100">{{ item }}</span>
        </div>
      </article>

      <article class="rounded-lg border border-[#303030] bg-[#151515] p-5">
        <Title :size="3" title="Pourquoi rester ?" />
        <p class="leading-7 text-gray-200">Pour les soirées chill, les discussions sans pression, les tests de jeux, les prototypes qui apparaissent au détour d'une conversation,
          et cette ambiance où on peut juste passer un bon moment sans faire semblant d'être plus sérieux que nécessaire.</p>
        <p class="mt-4 leading-7 text-gray-400">En gros: rien de révolutionnaire, mais c'est assumé. Et parfois, c'est exactement ce qu'il faut.</p>
      </article>
    </section>
  </div>
</template>
