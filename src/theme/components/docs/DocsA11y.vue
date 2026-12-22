<script setup>
import DocsSection from './DocsSection.vue';
import MicaIcon from '@/components/ui/MicaIcon.vue';

defineProps({
    lead: {
        type: String,
        default: ''
    },
    items: {
        type: Array,
        required: true
    }
});
</script>

<template>
    <DocsSection id="a11y" title="无障碍">
        <template v-if="lead" #description>{{ lead }}</template>
        <ul class="feature-list">
            <li v-for="(item, index) in items" :key="index">
                <MicaIcon name="i-check-circle" />
                <span>{{ item }}</span>
            </li>
        </ul>
    </DocsSection>
</template>
