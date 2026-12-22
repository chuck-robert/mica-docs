<script setup>
import DocsDemo from './DocsDemo.vue';
import DocsCode from './DocsCode.vue';

defineProps({
    code: {
        type: String,
        required: true
    },
    language: {
        type: String,
        default: 'vue'
    }
});
</script>

<template>
    <DocsDemo>
        <template #preview>
            <slot />
        </template>
        <template #code>
            <DocsCode :code="code" :language="language" />
        </template>
    </DocsDemo>
</template>
