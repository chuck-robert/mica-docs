<script setup>
import {computed,ref,watch} from 'vue'
import MicaCarousel from '../ui/MicaCarousel.vue'
import MicaButton from '../ui/MicaButton.vue'
const props=defineProps({items:Array,expanded:Boolean})
const active=defineModel({default:0})
const emit=defineEmits(['expand'])
const scale=ref(1),x=ref(0),y=ref(0)
const points=new Map()
let origin,swipe=false
const transform=computed(()=>({transform:'translate('+x.value+'px,'+y.value+'px) scale('+scale.value+')'}))
function reset(){scale.value=1;x.value=0;y.value=0}
watch(active,()=>{points.clear();reset()})
function zoom(value,px=0,py=0) {
  const next=Math.max(1,Math.min(6,value)),ratio=next/scale.value
  x.value=px+(x.value-px)*ratio;y.value=py+(y.value-py)*ratio;scale.value=next
  if(next===1) reset()
}
function wheel(e) {
  const b=e.currentTarget.getBoundingClientRect()
  zoom(scale.value*Math.exp(-e.deltaY*.002),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)
}
function center() {
  const [a,b]=points.values()
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,d:0}
}
function down(e) {
  if(e.button!==0) return
  e.currentTarget.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  origin=center();swipe=points.size===1 && scale.value===1
}
function move(e) {
  if(!points.has(e.pointerId)) return
  const before=center()
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const after=center()
  if(points.size===2 && before.d>0) {
    const b=e.currentTarget.getBoundingClientRect()
    zoom(scale.value*after.d/before.d,before.x-b.left-b.width/2,before.y-b.top-b.height/2)
    swipe=false
  } else if(e.shiftKey) {
    zoom(scale.value*Math.exp((before.y-after.y)*.012));swipe=false;return
  }
  if(scale.value>1){x.value+=after.x-before.x;y.value+=after.y-before.y}
}
function end(e,cancel=false) {
  if(!points.has(e.pointerId)) return
  if(!cancel && swipe && Math.abs(e.clientX-origin.x)>45) active.value=(active.value+props.items.length+(e.clientX>origin.x?-1:1))%props.items.length
  points.delete(e.pointerId);swipe=false
}
const filename=computed(()=>{
  const file=props.items[active.value]?.src.split(/[?#]/)[0].split('/').pop() || ''
  try{return decodeURIComponent(file).replace(/(\.(?:jpe?g|png|avif|tiff?))\.webp$/i,'$1')}catch{return file}
})
</script>
<template>
  <div class="gallery-stage">
    <header><strong>{{ filename }}</strong><span>{{ active+1 }} / {{ items.length }}</span>
      <MicaButton size="sm" aria-label="缩小" @click="zoom(scale/1.4)">−</MicaButton>
      <MicaButton size="sm" title="重置缩放" @click="reset">{{ Math.round(scale*100) }}%</MicaButton>
      <MicaButton size="sm" aria-label="放大" @click="zoom(scale*1.4)">＋</MicaButton>
      <MicaButton v-if="!expanded" size="sm" @click="emit('expand')">大图</MicaButton>
    </header>
    <MicaCarousel v-model="active" :items="items" :autoplay="false" :loop="false" indicator="thumbnails" :height="expanded?'min(70dvh,760px)':'clamp(250px,36vw,430px)'">
      <template #slide="{item,index}">
        <div class="gallery-pan" @pointerdown.stop="down" @pointermove.stop="move" @pointerup.stop="end($event)" @lostpointercapture="end($event,true)" @pointercancel.stop="end($event,true)" @wheel.prevent="wheel" @dblclick="zoom(scale===1?2:1)">
          <img :src="item.src" :alt="item.alt" draggable="false" :style="index===active?transform:{}">
        </div>
      </template>
    </MicaCarousel>
  </div>
</template>
