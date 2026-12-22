<script setup>
import { computed } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    copyright: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const resolvedLabel = computed(() => props.ariaLabel || t('footer.label'));
</script>

<template>
    <footer class="mica-footer" :aria-label="resolvedLabel">
        <div class="mica-footer-inner">
            <div class="mica-footer-brand">
                <slot name="brand">
                    <strong v-if="title">{{ title }}</strong>
                    <p v-if="description">{{ description }}</p>
                </slot>
            </div>
            <div class="mica-footer-links">
                <slot />
            </div>
        </div>
        <div v-if="copyright || $slots.meta" class="mica-footer-meta">
            <slot name="meta">{{ copyright }}</slot>
        </div>
    </footer>
</template>
