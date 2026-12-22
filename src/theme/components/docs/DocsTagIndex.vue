<script setup>
import {useLibrary} from '@/data/docsPages'
const {ordered,current}=useLibrary()
</script>
<template>
  <section class="docs-section" v-for="tag in current.sections" :id="tag.id" :key="tag.id"><h2 class="docs-section-title">{{tag.label}}</h2>
    <nav class="docs-category-list"><RouterLink v-for="item in ordered.filter(p=>p.tags?.includes(tag.label))" :key="item.id" :to="item.path">{{item.title}}</RouterLink></nav>
  </section>
</template>
