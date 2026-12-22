<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    variant: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'success', 'warning', 'danger', 'neutral'].includes(value)
    },
    mode: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'message', 'dot'].includes(value)
    },
    count: {
        type: [Number, String],
        default: null
    },
    max: {
        type: Number,
        default: 99
    },
    dot: Boolean,
    label: {
        type: String,
        default: ''
    },
    draggable: Boolean
});

const emit = defineEmits(['dismiss']);

const dotLabel = computed(() => props.label || t('badge.unread'));
const dragging = ref(false);
const removing = ref(false);
const dismissed = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
let dragStart = { x: 0, y: 0 };
let dragPointerId = null;
let removeTimer = 0;

const badgeStyle = computed(() => {
    const scale = removing.value ? ' scale(0)' : '';
    return {
        transform: `translate(${dragOffset.value.x}px, ${dragOffset.value.y}px)${scale}`,
        opacity: removing.value ? '0' : '1'
    };
});

function reset() {
    if (removeTimer) {
        window.clearTimeout(removeTimer);
        removeTimer = 0;
    }
    dragging.value = false;
    removing.value = false;
    dismissed.value = false;
    dragPointerId = null;
    dragOffset.value = { x: 0, y: 0 };
}

watch(
    () => [props.count, props.dot, props.mode],
    () => reset()
);

function onPointerDown(event) {
    if (!props.draggable || props.mode !== 'message' || props.dot) return;
    if (event.button !== undefined && event.button !== 0) return;
    dragStart = { x: event.clientX, y: event.clientY };
    dragPointerId = event.pointerId;
    dragging.value = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
}

function onPointerMove(event) {
    if (!dragging.value || event.pointerId !== dragPointerId) return;
    dragOffset.value = {
        x: event.clientX - dragStart.x,
        y: event.clientY - dragStart.y
    };
}

function finishDrag(event) {
    if (!dragging.value) return;
    const distance = Math.hypot(dragOffset.value.x, dragOffset.value.y);
    const shouldDismiss = distance >= 64;
    dragging.value = false;
    dragPointerId = null;
    if (shouldDismiss) {
        removing.value = true;
        removeTimer = window.setTimeout(() => {
            removeTimer = 0;
            removing.value = false;
            dismissed.value = true;
            dragOffset.value = { x: 0, y: 0 };
            emit('dismiss', event);
        }, 180);
        return;
    }
    dragOffset.value = { x: 0, y: 0 };
}

function cancelDrag() {
    dragging.value = false;
    dragPointerId = null;
    dragOffset.value = { x: 0, y: 0 };
}

onBeforeUnmount(() => {
    if (removeTimer) window.clearTimeout(removeTimer);
});

defineExpose({ reset });

const variantClass = computed(() => (
    props.variant !== 'default' ? `badge--${props.variant}` : ''
));

const displayCount = computed(() => {
    if (props.count === null || props.count === undefined || props.count === '') return '';
    if (typeof props.count === 'number') {
        if (props.count <= 0) return '';
        return props.count > props.max ? `${props.max}+` : String(props.count);
    }
    return String(props.count);
});
</script>

<template>
    <span
        v-if="mode === 'message'"
        class="badge-message"
    >
        <span class="badge-message-icon" :class="variantClass" aria-hidden="true">
            <slot name="icon" />
        </span>
        <span class="badge-message-label"><slot /></span>
        <span v-if="dot" class="badge-message-dot" role="status" :aria-label="dotLabel"></span>
        <span
            v-else-if="displayCount && !dismissed"
            class="badge-message-count"
            :class="{
                'is-draggable': draggable,
                'is-dragging': dragging,
                'is-removing': removing
            }"
            :style="draggable || removing ? badgeStyle : undefined"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="finishDrag"
            @pointercancel="cancelDrag"
        >{{ displayCount }}</span>
    </span>
    <span
        v-else-if="mode === 'dot' || dot"
        class="badge-dot"
        :class="variantClass"
        role="status"
        :aria-label="dotLabel"
    ></span>
    <span v-else class="badge" :class="variantClass">
        <slot />
    </span>
</template>
