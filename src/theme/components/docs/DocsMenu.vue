<script setup>
import { site } from 'virtual:mica-site'
import {external} from '../../../links.js'
import MicaCollapse from '../ui/MicaCollapse.vue'
defineProps({items:Array})
const href = value => /^(?:(?:https?:)?\/\/|mailto:|#)/i.test(value) ? value : site.base+value.replace(/^\//,'')
</script>
<template>
  <ul class="docs-menu-tree">
    <li v-for="item in items" :key="item.label">
      <MicaCollapse v-if="item.children?.length" :items="[{id:item.label,title:item.label}]"><DocsMenu :items="item.children"/></MicaCollapse>
      <a v-else :href="href(item.href)" :target="external(item.href,site.origin) ? '_blank' : undefined" :rel="external(item.href,site.origin) ? 'noopener noreferrer' : undefined">{{ item.label }}</a>
    </li>
  </ul>
</template>

