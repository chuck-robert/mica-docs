<script setup>
import {computed,onMounted,ref} from 'vue'
import {pages,site} from 'virtual:mica-site'
import {brandLogo} from './brand'
const copy=computed(()=>site.regions['404'] || {})
const address=ref(''),query=ref('')
const library=computed(()=>pages.filter(p=>p.locale===site.fallbackLocale && p.edition===site.defaultVersion))
const matches=computed(()=>{
  const term=query.value.trim().toLowerCase()
  return library.value.filter(p=>[p.title,p.description,p.route,...p.tags].join(' ').toLowerCase().includes(term)).slice(0,4)
})
onMounted(()=>{address.value=location.pathname})
</script>
<template>
<div v-region="'404'" class="lost">
<header><RouterLink to="/"><img :src="brandLogo(site)" width="32" height="32" alt="">{{ site.title }}</RouterLink><span>{{copy.label || '文档索引 / 404'}}</span></header>
<main>
<div class="atlas" aria-hidden="true">
  <svg viewBox="0 0 460 350" fill="none">
    <defs><pattern id="grid404" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#91ada2" stroke-opacity=".32"/></pattern></defs>
    <path d="m26 75 132-34 132 43 138-33-16 226-122 39-132-43-138 35z" fill="#e9ecdc" stroke="#83998c"/>
    <path d="m158 41 132 43v232l-132-43z" fill="#d3e1d5"/><path d="m26 75 132-34 132 43 138-33-16 226-122 39-132-43-138 35z" fill="url(#grid404)"/>
    <g stroke="#7a9f89" stroke-width="1.4"><path d="M25 245q55 16 74-38t58-44m-134 97q68 15 88-45t48-39m-137 99q83 14 101-50t35-36M294 114q45-13 66 14t65 0m-131 1q41-12 61 15t68-1m-129 3q34-11 54 14t74 0"/></g>
    <path d="m57 125 79-19 84 77 72-42 67 44" stroke="#327c73" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/><circle cx="57" cy="125" r="7" fill="#327c73"/><circle cx="359" cy="185" r="22" fill="#d66c48" fill-opacity=".2"/><path d="m350 176 18 18m0-18-18 18" stroke="#a34730" stroke-width="4"/>
    <g transform="translate(58 18) rotate(-7)"><rect width="106" height="60" rx="4" fill="#243f44"/><text x="12" y="44" fill="#faf9e9" font-size="43" font-family="monospace">404</text></g>
  </svg>
</div>
<section><h1 id="not-found-heading">{{copy.title || '页面未找到'}}</h1><div v-if="copy.html" v-html="copy.html"></div><p v-else>这个地址没有对应的文档。输入标题或关键词，继续查找你要读的内容。</p><code v-if="address" class="path">{{ address }}</code>
<label><span aria-hidden="true">⌕</span><input v-model="query" type="search" :aria-label="copy.search || '搜索文档目录'" :placeholder="copy.search || '搜索文档目录'"></label>
<nav aria-label="文档结果"><RouterLink v-for="p in matches" :key="p.id" :to="p.path">{{ p.title }} <span>↗</span></RouterLink><p v-if="!matches.length" role="status">{{copy.empty || '没有匹配的文档，请换个关键词。'}}</p></nav>
<RouterLink class="back" to="/">{{copy.back || '← 返回首页'}}</RouterLink></section>
</main></div>
</template>
<style scoped>
 .lost{position:relative;z-index:1;--paper:#f6f6ef;--ink:#223a39;--muted:#546762;--line:#bcc9bf;min-height:100dvh;overflow:auto;background:var(--paper);color:var(--ink);font-family:var(--font-sans)}
header,main{max-width:1100px;margin:auto}header{display:flex;align-items:center;justify-content:space-between;padding:24px clamp(20px,4vw,48px);border-bottom:1px solid var(--line)}header a{display:flex;align-items:center;gap:10px;font-weight:680}header span,.path{font:12px var(--font-mono);color:var(--muted)}a{color:inherit;text-decoration:none}main{display:grid;grid-template-columns:1.12fr 1fr;align-items:center;gap:clamp(20px,4vw,62px);min-height:75vh;padding:44px clamp(20px,4vw,48px)}.atlas svg{width:100%;filter:drop-shadow(0 14px 10px #233d361a)}h1{font-size:clamp(32px,4.5vw,54px);letter-spacing:-.055em;line-height:1.12;margin:0}p{color:var(--muted);line-height:1.7;margin:14px 0}.path{overflow-wrap:anywhere}label{margin-top:24px;display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:8px 12px}label span{font-size:24px}input{background:transparent;color:inherit;font:inherit;width:100%;border:0}nav{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}nav a{padding:13px 0;border-bottom:1px solid var(--line);font-size:14px;display:flex;justify-content:space-between}.back{display:inline-block;margin-top:22px;font-weight:600}a:hover{text-decoration:underline}
@media(max-width:680px){main{grid-template-columns:1fr;gap:8px;padding-top:12px;align-content:start}.atlas{width:min(72%,300px);margin:auto}header{padding-block:14px}}
@media(prefers-color-scheme:dark){.lost{--paper:#192625;--ink:#eef5ee;--muted:#b6c7bf;--line:#415953}}
</style>
