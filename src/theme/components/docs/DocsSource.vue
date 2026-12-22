<script setup>
import {ref,onMounted,onBeforeUnmount} from 'vue'
import {site} from 'virtual:mica-site'
import MicaCollapse from '../ui/MicaCollapse.vue'
import DocsCode from './DocsCode.vue'
const props=defineProps({path:String,english:Boolean})
const source=ref(null),error=ref(''),loading=ref(false)
let expanded=false
function refresh(){source.value=null;if(expanded)toggle(['md'])}
onMounted(()=>window.addEventListener('mica:content',refresh))
onBeforeUnmount(()=>window.removeEventListener('mica:content',refresh))
async function toggle(open) {
  expanded=!!open.length
  if (!open.length || source.value!==null || loading.value) return
  loading.value=true
  try {
    const response=await fetch(site.base+'_mica/source/'+props.path+'.txt')
    if (!response.ok) throw Error(String(response.status))
    source.value=await response.text()
    error.value=''
  } catch(e){error.value=e.message}
  finally{loading.value=false}
}
</script>
<template>
  <MicaCollapse class="md-source" data-export-ignore :items="[{id:'md',title:english?'View Markdown source':'查看 Markdown 源码'}]" @change="toggle">
    <DocsCode v-if="source!==null" :code="source" language="markdown"/>
    <p v-else role="status">{{ error || (english?'Loading…':'正在读取…') }}</p>
  </MicaCollapse>
</template>
