<script setup>
import { computed } from 'vue'
import { RouterView,useRoute } from 'vue-router'
import { useLibrary } from '@/data/docsPages'
import { site } from 'virtual:mica-site'
import DocsShell from './components/docs/DocsShell.vue'
import MicaIconSprite from './components/ui/MicaIconSprite.vue'
import MicaToastHost from './components/ui/MicaToastHost.vue'
const route=useRoute()
const {current,ordered} = useLibrary()
const breadcrumb = computed(()=> {
  const page = current.value
  const home = ordered.value.find(p=>p.home)
  const group = ordered.value.filter(p=>p.group===page.group)
  const landing = group.find(p=>p.category) || group[0]
  const href = p=>site.base+p.route
  return [{label:page.locale.startsWith('en')?'Home':'首页',href:site.base},{label:page.locale.startsWith('en')?'Docs':'文档',href:href(home)},...(page.group?[{label:page.group,href:href(landing)}]:[]),{label:page.title}]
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

