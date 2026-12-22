<script setup>
defineProps({
    hover: Boolean,
    tag: {
        type: String,
        default: 'article'
    }
});
</script>

<template>
    <component :is="tag" class="card" :class="{ 'card-hover': hover }">
        <slot />
    </component>
</template>
