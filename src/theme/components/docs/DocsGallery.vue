<script setup>
import {ref} from 'vue'
import MicaModal from '../ui/MicaModal.vue'
import GalleryStage from './GalleryStage.vue'
defineProps({items:Array,title:String})
const active=ref(0),open=ref(false),visited=ref(false)
function expand(){visited.value=true;open.value=true}
</script>
<template>
  <figure class="docs-gallery"><figcaption v-if="title">{{title}}</figcaption>
    <GalleryStage v-model="active" :items="items" @expand="expand"/>
    <MicaModal v-if="visited" v-model="open" class="docs-gallery-modal" :title="title || '图库'">
      <GalleryStage v-if="open" v-model="active" :items="items" expanded/>
    </MicaModal>
  </figure>
</template>
