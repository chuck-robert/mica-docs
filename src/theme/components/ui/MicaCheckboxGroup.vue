<script setup>
import { computed } from 'vue';
import MicaIcon from './MicaIcon.vue';

const props = defineProps({
    options: {
        type: Array,
        default: () => []
    },
    label: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    disabled: Boolean
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['click', 'change']);

const selected = computed(() => (Array.isArray(model.value) ? model.value : []));

function onClick(option, event) {
    if (props.disabled || option.disabled) return;
    emit('click', option, event);
    const next = selected.value.includes(option.value)
        ? selected.value.filter((value) => value !== option.value)
        : [...selected.value, option.value];
    model.value = next;
    emit('change', next, option);
}
</script>

<template>
    <div class="mica-choice-field">
        <span v-if="label" class="field-label">{{ label }}</span>
        <div
            class="mica-choice-group"
            role="group"
            :aria-label="ariaLabel || label || undefined"
        >
            <button
                v-for="option in options"
                :key="String(option.value)"
                class="mica-choice-btn"
                type="button"
                role="checkbox"
                :aria-checked="String(selected.includes(option.value))"
                :disabled="disabled || option.disabled"
                @click="onClick(option, $event)"
            >
                <span class="mica-check-mark" aria-hidden="true">
                    <MicaIcon v-if="selected.includes(option.value)" name="i-check-circle" />
                </span>
                {{ option.label }}
            </button>
        </div>
    </div>
</template>
