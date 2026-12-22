<script setup>
import {computed} from 'vue'
import {site} from 'virtual:mica-site'
import {brandLogo} from '../../brand'
import {useLibrary} from '@/data/docsPages'
const {current}=useLibrary()
const b=computed(()=>site.sidebarBrand)
const version=computed(()=>b.value.version ?? (current.value.version?'v'+current.value.version:''))
</script>
<template>
  <RouterLink v-if="b && b.enabled!==false && (b.showIcon!==false || b.showName!==false || (b.showSubtitle!==false && b.subtitle) || (b.showVersion!==false && version))" class="docs-brand" to="/" :aria-label="site.title">
    <img v-if="b.showIcon!==false" :src="brandLogo(site,b.icon)" width="36" height="36" alt="">
    <span><strong v-if="b.showName!==false">{{ b.name ?? site.title }}</strong><small v-if="b.showSubtitle!==false && b.subtitle">{{ b.subtitle }}</small></span>
    <code v-if="b.showVersion!==false && version">{{ version }}</code>
  </RouterLink>
</template>
<style scoped>
.docs-brand{display:flex;align-items:center;gap:9px;padding:5px 6px 16px;text-decoration:none;color:inherit;min-width:0}.docs-brand span{display:grid;min-width:0;gap:3px}.docs-brand strong,.docs-brand small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.docs-brand strong{font-size:15px}.docs-brand small{font-size:11px;opacity:.69}.docs-brand code{margin-left:auto;font:11px var(--font-mono);opacity:.72}
</style>
