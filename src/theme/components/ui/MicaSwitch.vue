<script setup>
import { computed } from 'vue';
import { translate as t } from '@/composables/useI18n';

const model = defineModel({
    type: Boolean,
    default: false
});

const emit = defineEmits(['click', 'change']);

function toggle(event) {
    model.value = !model.value;
    emit('click', event, model.value);
    emit('change', model.value, event);
}

const props = defineProps({
    disabled: Boolean,
    size: {
        type: String,
        default: 'md',
        validator: (value) => ['md', 'sm'].includes(value)
    },
    label: {
        type: String,
        default: ''
    }
});

const resolvedLabel = computed(() => props.label || t('switch.label'));
</script>

<template>
    <button
        class="switch"
        :class="{ 'switch--sm': size === 'sm' }"
        type="button"
        role="switch"
        :aria-checked="String(model)"
        :aria-label="resolvedLabel"
        :disabled="disabled"
        @click="toggle"
    ></button>
</template>
