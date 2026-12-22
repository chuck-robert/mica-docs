<script setup>
defineProps({
    level: {
        type: [Number, String],
        default: 2,
        validator: (value) => [1, 2, 3, 4, '1', '2', '3', '4'].includes(value)
    }
});
</script>

<template>
    <component :is="`h${level}`" :class="`t-h${level}`">
        <slot />
    </component>
</template>
