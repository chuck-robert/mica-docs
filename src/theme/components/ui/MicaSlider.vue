<script setup>
import { computed, useId, watch } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    label: {
        type: String,
        default: ''
    },
    min: {
        type: Number,
        default: 0
    },
    max: {
        type: Number,
        default: 100
    },
    step: {
        type: Number,
        default: 1
    },
    unit: {
        type: String,
        default: ''
    },
    continuous: {
        type: Boolean,
        default: true
    },
    rangeStartLabel: {
        type: String,
        default: ''
    },
    rangeEndLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: [Number, Array],
    default: 0
});

const emit = defineEmits(['click', 'change']);

const controlId = `mica-slider-${useId()}`;
const isRange = computed(() => Array.isArray(model.value));
const effectiveStep = computed(() => {
    if (props.continuous) return 1;
    const step = Number(props.step);
    return Number.isFinite(step) && step > 0 ? step : 1;
});

function clamp(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return props.min;
    return Math.min(props.max, Math.max(props.min, number));
}

const singleValue = computed(() => clamp(model.value));
const rangeValue = computed(() => {
    const values = Array.isArray(model.value) ? model.value : [props.min, props.max];
    const start = clamp(values[0] ?? props.min);
    const end = clamp(values[1] ?? props.max);
    return [Math.min(start, end), Math.max(start, end)];
});
const low = computed(() => (isRange.value ? rangeValue.value[0] : singleValue.value));
const high = computed(() => (isRange.value ? rangeValue.value[1] : singleValue.value));

function snap(value) {
    const step = effectiveStep.value;
    const base = props.min;
    const stepped = base + Math.round((clamp(value) - base) / step) * step;
    return Math.min(props.max, Math.max(props.min, Number(stepped.toFixed(10))));
}

watch(
    effectiveStep,
    () => {
        if (isRange.value) {
            const next = [snap(low.value), snap(high.value)];
            const current = Array.isArray(model.value) ? model.value : [];
            if (next[0] !== current[0] || next[1] !== current[1]) model.value = next;
            return;
        }
        const next = snap(singleValue.value);
        if (next !== model.value) model.value = next;
    },
    { immediate: true }
);

function percentOf(value) {
    const span = props.max - props.min;
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, ((Number(value) || 0) - props.min) / span * 100));
}

const fillStyle = computed(() => {
    if (!isRange.value) {
        return { left: '0%', width: `${percentOf(singleValue.value)}%` };
    }
    const start = Math.min(percentOf(low.value), percentOf(high.value));
    const end = Math.max(percentOf(low.value), percentOf(high.value));
    return { left: `${start}%`, width: `${Math.max(0, end - start)}%` };
});

const displayValue = computed(() => (
    isRange.value
        ? `${low.value}${props.unit} – ${high.value}${props.unit}`
        : `${singleValue.value}${props.unit}`
));

const startAriaLabel = computed(() => {
    const suffix = props.rangeStartLabel || t('slider.start');
    return props.label ? `${props.label} ${suffix}` : suffix;
});
const endAriaLabel = computed(() => {
    const suffix = props.rangeEndLabel || t('slider.end');
    return props.label ? `${props.label} ${suffix}` : suffix;
});

const marks = computed(() => Array.from({ length: 5 }, (_, index) => (
    Math.round(props.min + ((props.max - props.min) * index) / 4)
)));

function onStartInput(event) {
    model.value = [Math.min(clamp(event.target.value), high.value), high.value];
}

function onEndInput(event) {
    model.value = [low.value, Math.max(clamp(event.target.value), low.value)];
}

function onClick(event) {
    emit('click', event);
}

function onChange(event) {
    emit('change', isRange.value ? [low.value, high.value] : singleValue.value, event);
}
</script>

<template>
    <div class="slider-item">
        <div class="slider-head">
            <label :for="isRange ? `${controlId}-start` : controlId">{{ label }}</label>
            <output :for="isRange ? `${controlId}-start ${controlId}-end` : controlId">
                {{ displayValue }}
            </output>
        </div>

        <div class="slider-control" :class="{ 'slider-control--range': isRange }">
            <span class="slider-rail" aria-hidden="true">
                <span class="slider-fill" :style="fillStyle"></span>
            </span>

            <input
                v-if="!isRange"
                :id="controlId"
                v-model.number="model"
                class="slider"
                type="range"
                :min="min"
                :max="max"
                :step="effectiveStep"
                :aria-valuetext="`${singleValue}${unit}`"
                @click="onClick"
                @change="onChange"
            >
            <template v-else>
                <input
                    :id="`${controlId}-start`"
                    class="slider slider--range slider--range-start"
                    type="range"
                    :min="min"
                    :max="max"
                    :step="effectiveStep"
                    :value="low"
                    :aria-label="startAriaLabel"
                    :aria-valuetext="`${low}${unit}`"
                    @input="onStartInput"
                    @click="onClick"
                    @change="onChange"
                >
                <input
                    :id="`${controlId}-end`"
                    class="slider slider--range slider--range-end"
                    type="range"
                    :min="min"
                    :max="max"
                    :step="effectiveStep"
                    :value="high"
                    :aria-label="endAriaLabel"
                    :aria-valuetext="`${high}${unit}`"
                    @input="onEndInput"
                    @click="onClick"
                    @change="onChange"
                >
            </template>
        </div>

        <div class="slider-scale" aria-hidden="true">
            <span v-for="mark in marks" :key="mark">{{ mark }}</span>
        </div>
    </div>
</template>
