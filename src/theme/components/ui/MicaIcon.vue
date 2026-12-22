<script setup>
import { computed } from 'vue';

const props = defineProps({
    name: {
        type: String,
        required: true
    },
    viewBox: {
        type: String,
        default: '0 0 24 24'
    },
    label: {
        type: String,
        default: ''
    }
});

const href = computed(() => `#${props.name.replace(/^#/, '')}`);
</script>

<template>
    <svg
        class="icon"
        :viewBox="viewBox"
        :role="label ? 'img' : undefined"
        :aria-label="label || undefined"
        :aria-hidden="label ? undefined : 'true'"
        focusable="false"
    >
        <use :href="href" :xlink:href="href" />
    </svg>
</template>
