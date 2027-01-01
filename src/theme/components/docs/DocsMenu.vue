<script setup>
import { reactive, useId } from 'vue'
import { site } from 'virtual:mica-site'
import {external} from '../../../links.js'
import MicaIcon from '../ui/MicaIcon.vue'

defineProps({
  items: { type: Array, default: () => [] },
  depth: { type: Number, default: 0 }
})
const uid = useId()
const open = reactive(new Set())
const href = value => {
  if (typeof value !== 'string') return '#'
  return /^(?:(?:https?:)?\/\/|mailto:|#)/i.test(value) ? value : site.base+value.replace(/^\//,'')
}
const isExternal = item => external(typeof item.href === 'string' ? item.href : '', site.origin)
function toggle(index) {
  if (open.has(index)) open.delete(index)
  else open.add(index)
}
</script>
<template>
  <ul class="docs-menu-tree" :class="{ 'docs-menu-subtree': depth > 0 }">
    <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="docs-menu-item">
      <template v-if="item.children?.length">
        <button
          class="docs-menu-group"
          type="button"
          :aria-expanded="String(open.has(index))"
          :aria-controls="`${uid}-menu-${index}`"
          @click="toggle(index)"
        >
          <span>{{ item.label }}</span>
          <MicaIcon name="i-chevron-down" class="docs-menu-caret" />
        </button>
        <div v-show="open.has(index)" :id="`${uid}-menu-${index}`" class="docs-menu-children">
          <DocsMenu :items="item.children" :depth="depth + 1"/>
        </div>
      </template>
      <a
        v-else
        :href="href(item.href)"
        :target="isExternal(item) ? '_blank' : undefined"
        :rel="isExternal(item) ? 'noopener noreferrer' : undefined"
      >{{ item.label }}</a>
    </li>
  </ul>
</template>
