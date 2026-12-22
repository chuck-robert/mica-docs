<script setup>
import { computed } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    label: {
        type: String,
        default: ''
    }
});

const resolvedLabel = computed(() => props.label || t('common.close'));

defineEmits(['click']);
</script>

<template>
    <button
        class="win-close"
        type="button"
        :aria-label="resolvedLabel"
        :title="resolvedLabel"
        @click="$emit('click', $event)"
    >
        <svg class="win-close-icon" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
            <use href="#i-win-close" xlink:href="#i-win-close" />
        </svg>
    </button>
</template>
