<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { DateTimeFormatter } from '@/utils/DateTimeFormatter'
import Title from './Title.vue'
import { createAnnouncement, deleteAnnouncement, listAnnouncementsAdmin, updateAnnouncement } from '@/shared/mainSite/client'
import type { AnnouncementType } from '@/types/Announcement'
import { run, unwrap, usePageLoader } from './session'
const { read, busy, issue } = usePageLoader()
const empty = () => ({title:'',message:'',buttonLabel:'',buttonLink:'',publishedAt:''})
const form = ref(empty())
const titleField = ref<HTMLInputElement>()
const inputClass = 'min-w-0 rounded-md border border-gray-700 bg-[#202020] p-2 text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500'
const primary = 'rounded-md bg-indigo-600 px-3 py-2 transition hover:bg-indigo-500 disabled:opacity-60'
const id = ref(0)
const entries = ref<AnnouncementType[]>([])
function load() {
  return read(async () => unwrap(await listAnnouncementsAdmin())?.announcements ?? [],
    announcements => { entries.value = announcements })
}
onMounted(load)
function edit(item?:AnnouncementType) {
  id.value = item?.id ?? 0
  form.value = item ? {
    title:item.title, message:item.message, buttonLabel:item.buttonLabel, buttonLink:item.buttonLink,
    publishedAt:item.publishedAt.replace(' ','T').slice(0,16),
  } : empty()
  if (item) void nextTick(() => titleField.value?.focus())
}
function save() {
  void run(async () => {
    unwrap(await (id.value ? updateAnnouncement(id.value, form.value) : createAnnouncement(form.value)))
    edit()
    return load()
  }, 'Annonce enregistrée.', true)
}
function remove(item:AnnouncementType) {
  if (!window.confirm('Supprimer « '+item.title+' » ?')) return
  void run(async () => {
    unwrap(await deleteAnnouncement(item.id))
    if (id.value===item.id) edit()
    return load()
  }, 'Annonce supprimée.', true)
}
</script>
<template>
  <div class="w-full min-w-0 [overflow-wrap:anywhere]">
    <Title :size="1" title="Gestion des annonces" />
    <p class="text-gray-300">Création, édition et suppression des annonces visibles sur l'accueil.</p>

    <section class="mt-6 rounded-xl border border-[#2f2f2f] bg-[#181818] p-5 text-left max-[360px]:p-4">
      <Title :size="3" :title="id ? 'Modifier une annonce' : 'Nouvelle annonce'" />
      <form class="mt-2 grid grid-cols-1 gap-3" @submit.prevent="save">
        <input ref="titleField" v-model.trim="form.title" aria-label="Titre" placeholder="Titre"
          :class="inputClass" maxlength="160" required />
        <textarea v-model="form.message" aria-label="Texte" placeholder="Texte de l'annonce"
          :class="inputClass" class="min-h-36" maxlength="5000" required />
        <div class="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
          <input v-model.trim="form.buttonLabel" aria-label="Libellé du bouton"
            placeholder="Libellé du bouton (optionnel)" :class="inputClass" maxlength="120" />
          <input v-model.trim="form.buttonLink" aria-label="Lien du bouton"
            placeholder="Lien du bouton (optionnel)" :class="inputClass" maxlength="1024" />
        </div>
        <label class="min-w-0">
          <span class="mb-1 block text-sm text-gray-300">Date de publication</span>
          <input v-model="form.publishedAt" type="datetime-local" :class="inputClass" class="max-w-full scheme-dark" />
        </label>
        <div class="flex flex-wrap gap-3">
          <button :disabled="busy" :class="primary">{{ id ? 'Mettre à jour' : 'Créer' }}</button>
          <button type="button" :disabled="busy" class="rounded-md bg-gray-700 px-3 py-2 transition hover:bg-gray-600 disabled:opacity-60"
            @click="edit()">{{ id ? 'Annuler' : 'Réinitialiser' }}</button>
        </div>
      </form>
    </section>

    <section class="mt-8 rounded-xl border border-[#2f2f2f] bg-[#181818] p-5 text-left max-[360px]:p-4">
      <Title :size="3" title="Annonces existantes" />
      <p v-if="issue" role="alert" class="text-red-200">
        {{ issue }} <button class="underline" :disabled="busy" @click="load">Réessayer</button>
      </p>
      <p v-else-if="!entries.length" role="status">{{ busy ? 'Chargement…' : 'Aucune annonce pour le moment.' }}</p>
      <div v-else class="grid grid-cols-1 gap-4">
        <article v-for="entry in entries" :key="entry.id" class="min-w-0 rounded-lg border border-[#2f2f2f] bg-[#141414] p-4">
          <h3 class="text-xl font-bold">{{ entry.title }}</h3>
          <p class="mt-2 whitespace-pre-wrap text-gray-200">{{ entry.message }}</p>
          <p v-if="entry.publishedAt" class="mt-3 text-sm text-gray-400">Publié le {{ DateTimeFormatter(entry.publishedAt) }}</p>
          <p v-if="entry.buttonLabel && entry.buttonLink" class="mt-1 text-sm text-blue-300">
            {{ entry.buttonLabel }} ({{ entry.buttonLink }})
          </p>
          <div class="mt-4 flex flex-wrap gap-3">
            <button :disabled="busy" :class="primary" @click="edit(entry)">Modifier</button>
            <button :disabled="busy" class="rounded-md bg-red-700 px-3 py-2 transition hover:bg-red-600 disabled:opacity-60"
              @click="remove(entry)">Supprimer</button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
