<script setup>
import { computed } from 'vue'
import { RouterView,useRoute } from 'vue-router'
import { useLibrary } from '@/data/docsPages'
import { site } from 'virtual:mica-site'
import DocsShell from './components/docs/DocsShell.vue'
import MicaIconSprite from './components/ui/MicaIconSprite.vue'
import MicaToastHost from './components/ui/MicaToastHost.vue'
const route=useRoute()
const {current,groups} = useLibrary()
const breadcrumb = computed(()=> {
  const page = current.value
  const category=groups.value.find(group=>group.label===page.group)?.landing
  const crumbs=[]
  if(category && category.id!==page.id) crumbs.push({label:page.group,href:site.base+category.route})
  crumbs.push({label:page.title})
  return crumbs
})
</script>
<template>
  <MicaIconSprite />
  <div class="ambient" aria-hidden="true"></div>
  <RouterView v-if="route.name==='site-home' || route.name==='missing-page'"/>
  <DocsShell v-else :breadcrumb="breadcrumb">
    <RouterView v-slot="{ Component, route: currentRoute }">
      <component :is="Component" :key="currentRoute.path"/>
    </RouterView>
  </DocsShell>
  <MicaToastHost />
</template>

