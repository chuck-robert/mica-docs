<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import MicaButton from './MicaButton.vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    triggerLabel: {
        type: String,
        default: ''
    },
    triggerIcon: {
        type: String,
        default: ''
    },
    variant: {
        type: String,
        default: 'solid'
    },
    label: {
        type: String,
        default: ''
    }
});

const resolvedLabel = computed(() => props.label || t('popover.label'));

const open = defineModel({
    type: Boolean,
    default: false
});

const wrapRef = ref(null);
const triggerRef = ref(null);
const popoverId = `mica-popover-${useId()}`;

function toggle() {
    open.value = !open.value;
}

function close(refocus = true) {
    open.value = false;
    if (refocus) {
        triggerRef.value?.$el?.focus({ preventScroll: true });
    }
}

function onDocumentClick(event) {
    if (!open.value || !wrapRef.value) return;
    if (!wrapRef.value.contains(event.target)) close(false);
}

function onKeydown(event) {
    if (event.key === 'Escape' && open.value) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
    }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));
</script>

<template>
    <div
        ref="wrapRef"
        class="popover-wrap"
        :class="{ 'is-open': open }"
        @keydown="onKeydown"
    >
        <MicaButton
            ref="triggerRef"
            :variant="variant"
            aria-haspopup="dialog"
            :aria-expanded="String(open)"
            :aria-controls="popoverId"
            @click="toggle"
        >
            <MicaIcon v-if="triggerIcon" :name="triggerIcon" />
            {{ triggerLabel }}
        </MicaButton>

        <div class="popover" :id="popoverId" role="dialog" :aria-label="resolvedLabel">
            <slot :close="close" />
        </div>
    </div>
</template>
