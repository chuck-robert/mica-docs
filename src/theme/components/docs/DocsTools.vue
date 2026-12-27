<script setup>
import {computed,ref,watch} from 'vue'
import {useRouter} from 'vue-router'
import {preferredLocale} from '../../../entry.js'
import {site} from 'virtual:mica-site'
import {counterpart,useLibrary} from '@/data/docsPages'
import {useDocsTheme} from '@/composables/useDocsTheme'
import MicaDropdown from '../ui/MicaDropdown.vue'
import MicaPopover from '../ui/MicaPopover.vue'
import DocsMenu from './DocsMenu.vue'
const props=defineProps({desktop:Boolean})
const {current}=useLibrary(),router=useRouter()
const {preference,choose}=useDocsTheme()
const open=ref(false)
const english=computed(()=>current.value.locale.startsWith('en'))
const themes=computed(()=>english.value?[{id:'system',label:'System'},{id:'light',label:'Light'},{id:'dark',label:'Dark'}]:[{id:'system',label:'跟随系统'},{id:'light',label:'浅色'},{id:'dark',label:'深色'}])
const localeChoices=computed(()=>site.defaultLocale==='auto'
  ? [{id:'__browser__',label:english.value?'Browser language':'跟随浏览器'},...site.locales]
  : site.locales)
function chooseLocale(id) {
  if(id!=='__browser__') return select(id,current.value.edition,true)
  try {localStorage.removeItem('mica-docs-locale')}catch{}
  document.cookie='mica-docs-locale=; Path='+site.base+'; SameSite=Lax; Max-Age=0'
  const languages=navigator.languages?.length?navigator.languages:[navigator.language]
  select(preferredLocale(site,'',languages.join(',')),current.value.edition)
}
function select(locale,edition,remember=false) {
  if(remember) {
    try{localStorage.setItem('mica-docs-locale',locale)}catch{}
    document.cookie='mica-docs-locale='+encodeURIComponent(locale)+'; Path='+site.base+'; SameSite=Lax; Max-Age=31536000'
  }
  open.value=false
  router.push(counterpart(current.value,locale,edition).path)
}
watch(()=>current.value?.id,()=>open.value=false)
</script>
<template>
  <div v-if="(desktop && site.mergeMenus) || site.versions.length>1 || site.locales.length>1 || site.menu.length || site.regions.menu?.html" class="docs-tools" v-region="'menu'">
    <component :is="site.mergeMenus ? MicaPopover : 'div'" v-bind="site.mergeMenus ? {modelValue:open,triggerIcon:'i-menu',triggerLabel:english?'Menu':'菜单',variant:'default'} : {}" @update:model-value="open=$event" class="docs-menu-host">
      <div :class="site.mergeMenus?'menu-options':'menu-options unmerged'">
        <MicaDropdown v-if="site.versions.length>1" :items="site.versions" :label="site.versions.find(v=>v.id===current.edition).label" aria-label="Version / 版本" @select="v=>select(current.locale,v.id)"/>
        <MicaDropdown v-if="site.locales.length>1" :items="localeChoices" :label="site.locales.find(l=>l.id===current.locale).label" aria-label="Language / 语言" @select="l=>chooseLocale(l.id)"/>
        <MicaDropdown v-if="desktop && site.mergeMenus" :items="themes" :model-value="preference" selectable aria-label="明暗主题 / Theme" @select="(v,e)=>{choose(v.id,e);open=false}"/>
        <div v-if="site.regions.menu?.html" v-html="site.regions.menu.html"></div>
        <DocsMenu v-if="site.menu.length && site.mergeMenus" :items="site.menu"/>
        <MicaPopover v-else-if="site.menu.length" :trigger-label="english?'Menu':'菜单'" variant="default"><DocsMenu :items="site.menu"/></MicaPopover>
      </div>
    </component>
  </div>
</template>
