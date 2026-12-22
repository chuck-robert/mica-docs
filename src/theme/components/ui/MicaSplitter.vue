<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    direction: {
        type: String,
        default: 'horizontal',
        validator: (value) => ['horizontal', 'vertical'].includes(value)
    },
    min: {
        type: Number,
        default: 10
    },
    max: {
        type: Number,
        default: 90
    },
    disabled: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Number,
    default: 50
});

const emit = defineEmits(['change']);

const root = ref(null);
const dragging = ref(false);
let lastValue = 0;

const clamp = (value) => Math.min(Math.max(Number(props.min) || 0, value), Math.max(Number(props.min) || 0, Number(props.max) || 100));
const value = computed(() => clamp(Number(model.value) || 50));
lastValue = value.value;

const firstStyle = computed(() => ({
    flex: `0 0 ${value.value}%`
}));

function setValue(next, withChange = false) {
    const clamped = clamp(next);
    if (clamped === value.value) return;
    model.value = clamped;
    lastValue = clamped;
    if (withChange) emit('change', clamped);
}

function onPointerMove(event) {
    if (!dragging.value || !root.value) return;
    const rect = root.value.getBoundingClientRect();
    const horizontal = props.direction === 'horizontal';
    const raw = horizontal
        ? ((event.clientX - rect.left) / rect.width) * 100
        : ((event.clientY - rect.top) / rect.height) * 100;
    setValue(raw);
}

function stopDrag() {
    if (!dragging.value) return;
    dragging.value = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', stopDrag);
    window.removeEventListener('pointercancel', stopDrag);
    emit('change', value.value);
}

function onPointerDown(event) {
    if (props.disabled) return;
    event.preventDefault();
    dragging.value = true;
    lastValue = value.value;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
}

function onKeydown(event) {
    if (props.disabled) return;
    const horizontal = props.direction === 'horizontal';
    const keys = horizontal
        ? ['ArrowLeft', 'ArrowRight', 'Home', 'End']
        : ['ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? 5 : 2;
    let next = value.value;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next -= step;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next += step;
    else if (event.key === 'Home') next = props.min;
    else if (event.key === 'End') next = props.max;
    setValue(next, true);
}

onBeforeUnmount(stopDrag);

defineExpose({ setValue });
</script>

<template>
    <div
        ref="root"
        class="mica-splitter"
        :class="[`is-${direction}`, { 'is-disabled': disabled }]"
    >
        <section class="mica-splitter-pane" :style="firstStyle">
            <slot name="first" />
        </section>

        <div
            class="mica-splitter-bar"
            :class="{ 'is-dragging': dragging }"
            role="separator"
            :aria-orientation="direction === 'horizontal' ? 'vertical' : 'horizontal'"
            :aria-valuenow="value"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :aria-label="ariaLabel || t('splitter.label')"
            :aria-disabled="disabled ? 'true' : undefined"
            :tabindex="disabled ? -1 : 0"
            @pointerdown="onPointerDown"
            @keydown="onKeydown"
        >
            <span aria-hidden="true"></span>
        </div>

        <section class="mica-splitter-pane">
            <slot name="second" />
        </section>
    </div>
</template>
