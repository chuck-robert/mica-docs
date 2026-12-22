import {defineComponent,h,ref,watch} from 'vue'
import MicaList from '../ui/MicaList.vue'
import MicaTodoList from '../ui/MicaTodoList.vue'
export default defineComponent({
  props:{block:Object,renderItem:Function},
  setup(props) {
    const items=ref(props.block.items)
    watch(()=>props.block.items,value=>items.value=value)
    const slot=({item})=>props.renderItem(item.body)
    return ()=>props.block.todo
      ? h(MicaTodoList,{modelValue:items.value,'onUpdate:modelValue':v=>items.value=v,removable:false},{default:slot})
      : h(MicaList,{items:items.value,ordered:props.block.ordered,start:props.block.ordered?props.block.start:undefined},{default:slot})
  }
})
