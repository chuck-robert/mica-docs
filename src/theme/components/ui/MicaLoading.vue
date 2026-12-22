<script setup>
import { translate as t } from '@/composables/useI18n';

defineProps({
    label: {
        type: String,
        default: ''
    },
    size: {
        type: Number,
        default: 20
    }
});
</script>

<template>
    <span
        class="mica-loading"
        role="status"
        aria-live="polite"
        :aria-label="label || t('loading.label')"
    >
        <span
            class="mica-loading-spinner"
            aria-hidden="true"
            :style="{ width: `${Math.max(8, size)}px`, height: `${Math.max(8, size)}px` }"
        ></span>
        <span v-if="label" class="mica-loading-label">{{ label }}</span>
    </span>
</template>
