<script setup>
defineProps({
    text: {
        type: String,
        required: true
    },
    placement: {
        type: String,
        default: 'top',
        validator: (value) => ['top', 'right', 'bottom'].includes(value)
    },
    id: String
});
</script>

<template>
    <span class="tooltip-wrap">
        <slot />
        <span
            class="tooltip"
            :class="{ 'tooltip--right': placement === 'right', 'tooltip--bottom': placement === 'bottom' }"
            :id="id"
            role="tooltip"
        >{{ text }}</span>
    </span>
</template>
