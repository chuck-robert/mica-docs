<script setup>
import {ref} from 'vue'
import MicaDropdown from '../ui/MicaDropdown.vue'
import {useToast} from '@/composables/useToast'
import MicaButton from '../ui/MicaButton.vue'
import MicaIcon from '../ui/MicaIcon.vue'
const props=defineProps({page:Object})
const bar=ref(null), busy=ref(false), status=ref('')
const {toast}=useToast()
function top(){bar.value.closest('.docs-card').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
const english=()=>props.page.locale.startsWith('en')
async function copy() {
  const address=location.href
  try {
    try {await navigator.clipboard.writeText(address)}
    catch {
      const field=document.createElement('textarea')
      field.value=address
      bar.value.appendChild(field)
      field.select()
      try {if(!document.execCommand('copy')) throw Error()} finally {field.remove()}
    }
    toast(english()?'Link copied':'已复制链接','success')
  } catch {status.value=english()?'Copy the URL from your address bar':'请从地址栏复制链接'}
}
async function download(format) {
  if(import.meta.env.SSR || busy.value) return
  busy.value=true
  status.value=english()?'Preparing download…':'正在生成文件…'
  try {
    const node=bar.value.closest('.docs-layout').querySelector('.docs-content')
    const {exportArticle}=await import('../../export.js')
    await exportArticle(node,props.page.title,format)
    status.value=english()?'Download ready':'文件已生成'
  } catch {status.value=english()?'Export failed. Please try again.':'导出失败，请重试'}
  finally {busy.value=false}
}
</script>
<template>
  <div class="toc-tools" ref="bar" data-export-ignore role="group" :aria-label="english()?'Page tools':'文章工具'">
    <MicaButton size="sm" icon-only aria-label="回到顶部" title="回到顶部" @click="top"><template #icon><MicaIcon class="up-icon" name="i-arrow-right"/></template></MicaButton>
    <MicaButton size="sm" icon-only aria-label="分享 · 复制链接" title="分享 · 复制链接" @click="copy"><template #icon><MicaIcon name="i-link"/></template></MicaButton>
    <MicaDropdown class="save-menu" icon="i-download" aria-label="保存" :items="[{id:'png',label:english()?'Save image':'保存为图片',disabled:busy},{id:'pdf',label:english()?'Save PDF':'保存为 PDF',disabled:busy}]" @select="item=>download(item.id)"/>
    <span v-if="status" role="status">{{ status }}</span>
  </div>
</template>
