<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { createAnnouncement, deleteAnnouncement, listAnnouncementsAdmin, updateAnnouncement } from '@/shared/mainSite/client'
import type { AnnouncementType } from '@/types/Announcement'
import { busy, run, unwrap } from './session'
const empty = () => ({title:'',message:'',buttonLabel:'',buttonLink:'',publishedAt:''})
const form = ref(empty())
const id = ref(0)
const entries = ref<AnnouncementType[]>([])
async function load() { entries.value = unwrap(await listAnnouncementsAdmin())?.announcements ?? [] }
onMounted(() => run(load))
function edit(item?:AnnouncementType) {
  id.value = item?.id ?? 0
  form.value = item ? {
    title:item.title, message:item.message, buttonLabel:item.buttonLabel, buttonLink:item.buttonLink,
    publishedAt:item.publishedAt.replace(' ','T').slice(0,16),
  } : empty()
}
function save() {
  void run(async () => {
    unwrap(await (id.value ? updateAnnouncement(id.value, form.value) : createAnnouncement(form.value)))
    edit()
    await load()
  }, 'Annonce enregistrée.')
}
function remove(item:AnnouncementType) {
  if (!window.confirm('Supprimer « '+item.title+' » ?')) return
  void run(async () => {
    unwrap(await deleteAnnouncement(item.id))
    if (id.value===item.id) edit()
    await load()
  }, 'Annonce supprimée.')
}
</script>
<template>
  <h1>Annonces</h1>
  <div class="grid">
    <form class="panel" @submit.prevent="save">
      <h2>{{ id?'Modifier la publication':'Nouvelle publication' }}</h2>
      <label>Titre<input v-model.trim="form.title" required maxlength="160"></label>
      <label>Texte<textarea v-model="form.message" rows="6" required maxlength="5000"/></label>
      <label>Libellé du bouton<input v-model.trim="form.buttonLabel" maxlength="120"></label>
      <label>Lien du bouton<input v-model.trim="form.buttonLink" maxlength="1024"></label>
      <label>Publication<input v-model="form.publishedAt" type="datetime-local"></label>
      <div class="row"><button class="primary" :disabled="busy">Enregistrer</button><button v-if="id" type="button" @click="edit()">Annuler</button></div>
    </form>
    <section class="stack">
      <article v-for="entry in entries" :key="entry.id" class="panel">
        <small>{{ entry.publishedAt }}</small><h3>{{ entry.title }}</h3><p>{{ entry.message }}</p>
        <div class="row"><button :disabled="busy" @click="edit(entry)">Modifier</button><button class="danger" :disabled="busy" @click="remove(entry)">Supprimer</button></div>
      </article>
    </section>
  </div>
</template>
