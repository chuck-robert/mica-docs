<script setup>
import { computed, ref } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    max: {
        type: Number,
        default: 5
    },
    disabled: Boolean,
    allowClear: {
        type: Boolean,
        default: true
    },
    allowHalf: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Number,
    default: 0
});

const emit = defineEmits(['change', 'hover']);

const hoverValue = ref(0);
const stars = computed(() => Array.from({ length: Math.max(1, Number(props.max) || 5) }, (_, index) => index + 1));
const displayValue = computed(() => hoverValue.value || Number(model.value) || 0);

function valueFromEvent(star, event) {
    if (!props.allowHalf || !event) return star;
    const rect = event.currentTarget.getBoundingClientRect();
    const leftHalf = event.clientX - rect.left < rect.width / 2;
    return star - (leftHalf ? 0.5 : 0);
}

function select(star, event) {
    if (props.disabled) return;
    const value = event?.detail === 0 ? star : valueFromEvent(star, event);
    const next = props.allowClear && Number(model.value) === value ? 0 : value;
    model.value = next;
    emit('change', next);
}

function onHover(star, event) {
    if (props.disabled) return;
    const value = valueFromEvent(star, event);
    if (hoverValue.value === value) return;
    hoverValue.value = value;
    emit('hover', value);
}

function resetHover() {
    if (!hoverValue.value) return;
    hoverValue.value = 0;
    emit('hover', 0);
}

function fillPercent(star) {
    const value = displayValue.value;
    if (value >= star) return 100;
    if (value <= star - 1) return 0;
    return Math.round((value - (star - 1)) * 100);
}
</script>

<template>
    <div
        class="mica-rating"
        role="group"
        :aria-label="ariaLabel || t('rating.label')"
        @mouseleave="resetHover"
    >
        <button
            v-for="star in stars"
            :key="star"
            class="mica-rating-star"
            type="button"
            :disabled="disabled"
            :aria-label="t('rating.star', { value: star })"
            :aria-pressed="String(Number(model) === star)"
            @click="select(star, $event)"
            @mousemove="onHover(star, $event)"
            @focus="onHover(star)"
            @blur="resetHover"
        >
            <span class="mica-rating-star-base">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="m12 3 2.7 5.6 6.2.9-4.5 4.4 1 6.1L12 17.1 6.6 20l1-6.1L3.1 9.5l6.2-.9L12 3Z" />
                </svg>
            </span>
            <span
                class="mica-rating-star-fill"
                :style="{ width: `${(fillPercent(star) / 100) * 22}px` }"
                aria-hidden="true"
            >
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="m12 3 2.7 5.6 6.2.9-4.5 4.4 1 6.1L12 17.1 6.6 20l1-6.1L3.1 9.5l6.2-.9L12 3Z" />
                </svg>
            </span>
        </button>
    </div>
</template>
