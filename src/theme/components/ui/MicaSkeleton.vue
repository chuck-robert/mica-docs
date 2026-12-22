<script setup>
import { computed } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    width: {
        type: [String, Number],
        default: '100%'
    },
    height: {
        type: [String, Number],
        default: 14
    },
    rows: {
        type: Number,
        default: 1
    },
    circle: Boolean,
    animated: {
        type: Boolean,
        default: true
    }
});

const toSize = (value) => (typeof value === 'number' ? `${value}px` : value);
const rowCount = computed(() => Math.max(1, Number(props.rows) || 1));
const baseStyle = computed(() => ({
    height: toSize(props.height),
    borderRadius: props.circle ? '50%' : '4px'
}));
</script>

<template>
    <span class="mica-skeleton" role="status" :aria-label="t('skeleton.label')">
        <span
            v-for="row in rowCount"
            :key="row"
            class="mica-skeleton-block"
            :class="{ 'is-animated': animated }"
            :style="[
                baseStyle,
                {
                    width: row === rowCount && rowCount > 1 ? '72%' : toSize(width)
                }
            ]"
            aria-hidden="true"
        ></span>
    </span>
</template>
