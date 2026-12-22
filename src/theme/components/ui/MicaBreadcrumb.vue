<script setup>
import { computed } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    items: {
        type: Array,
        required: true
    },
    separator: {
        type: String,
        default: 'slash',
        validator: (value) => ['slash', 'chevron'].includes(value)
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const resolvedAriaLabel = computed(() => props.ariaLabel || t('breadcrumb.label'));
const emit = defineEmits(['click', 'navigate']);

function onItemClick(item, index, event) {
    emit('click', item, index, event);
    if (index < props.items.length - 1 && item.href) {
        emit('navigate', item, index, event);
    }
}
</script>

<template>
    <nav class="breadcrumb" :aria-label="resolvedAriaLabel">
        <template v-for="(item, index) in items" :key="`${item.label}-${index}`">
            <span v-if="index > 0" class="crumb-sep" aria-hidden="true">
                <template v-if="separator === 'slash'">/</template>
                <MicaIcon v-else name="i-chevron-right" />
            </span>

            <a
                v-if="index < items.length - 1 && item.href"
                :href="item.href"
                @click="onItemClick(item, index, $event)"
            >
                <MicaIcon v-if="item.icon" :name="item.icon" />
                {{ item.label }}
            </a>
            <span
                v-else
                :aria-current="index === items.length - 1 ? 'page' : undefined"
                @click="onItemClick(item, index, $event)"
            >
                <MicaIcon v-if="item.icon" :name="item.icon" />
                {{ item.label }}
            </span>
        </template>
    </nav>
</template>
