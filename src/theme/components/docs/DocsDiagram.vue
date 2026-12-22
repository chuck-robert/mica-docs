<script setup>
import {ref,onMounted,onBeforeUnmount,watch,useId} from 'vue'
import DocsCode from './DocsCode.vue'
import MicaCollapse from '../ui/MicaCollapse.vue'
import {loadVendor} from '../../vendor.js'
import {useDocsTheme} from '@/composables/useDocsTheme'
const props=defineProps({code:String})
const {isDark}=useDocsTheme()
const codeOpen=ref(false)
const diagram=ref(''),error=ref(''),id='mica-diagram-'+useId().replace(/[^\w-]/g,'')
let revision=0,unwatch
async function draw(){
  if(import.meta.env.SSR) return
  const run=++revision
  try{
    const mermaid=await loadVendor('mermaid.min.js','mermaid')
    if(run!==revision) return
    mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:isDark.value?'dark':'default',suppressErrorRendering:true})
    const result=await mermaid.render(id+'-'+run,props.code)
    if(run===revision){diagram.value=result.svg;error.value=''}
  }catch(e){if(run===revision){diagram.value='';error.value=String(e.message || e)}}
}
onMounted(()=>{unwatch=watch([()=>props.code,isDark],draw,{immediate:true})})
onBeforeUnmount(()=>{revision++;unwatch?.()})
</script>
<template>
  <figure class="docs-diagram">
    <div v-if="diagram" class="diagram-svg" v-html="diagram"></div>
    <p v-if="error" role="status">Mermaid · {{ error }}</p>
    <pre v-if="!diagram"><code>{{ code }}</code></pre>
    <MicaCollapse @change="ids=>codeOpen=!!ids.length" :items="[{id:'source',title:'Mermaid 源码'}]"><DocsCode v-if="codeOpen" language="mermaid" :code="code"/></MicaCollapse>
  </figure>
</template>
