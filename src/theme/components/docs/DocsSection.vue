<script setup>
defineProps({
    id: {
        type: String,
        required: true
    },
    titleHtml: String,
    title: {
        type: String,
        required: true
    }
});
</script>

<template>
    <section :id="id" class="docs-section">
        <div class="docs-section-head">
            <h2 v-if="titleHtml" class="docs-section-title" v-html="titleHtml"></h2>
            <h2 v-else class="docs-section-title">{{ title }}</h2>
        </div>
        <p v-if="$slots.description" class="docs-section-lead">
            <slot name="description" />
        </p>
        <slot />
    </section>
</template>
