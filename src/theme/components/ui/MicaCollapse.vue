<script setup>
import { computed, useId } from 'vue';
import MicaIcon from './MicaIcon.vue';

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },
    accordion: Boolean
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['change']);

const uid = useId();
const activeIds = computed(() => (Array.isArray(model.value) ? model.value : []));

function itemKey(item, index) {
    return item?.id ?? index;
}

function isOpen(item, index) {
    return activeIds.value.includes(itemKey(item, index));
}

function toggle(item, index) {
    if (item?.disabled) return;
    const key = itemKey(item, index);
    const opened = activeIds.value.includes(key);
    const next = props.accordion
        ? (opened ? [] : [key])
        : (opened ? activeIds.value.filter((id) => id !== key) : [...activeIds.value, key]);
    model.value = next;
    emit('change', next, key);
}
</script>

<template>
    <div class="mica-collapse">
        <section
            v-for="(item, index) in items"
            :key="itemKey(item, index)"
            class="mica-collapse-item"
            :class="{ 'is-open': isOpen(item, index) }"
        >
            <h3 class="mica-collapse-head">
                <button
                    :id="`${uid}-collapse-trigger-${itemKey(item, index)}`"
                    class="mica-collapse-trigger"
                    type="button"
                    :aria-expanded="String(isOpen(item, index))"
                    :aria-controls="`${uid}-collapse-panel-${itemKey(item, index)}`"
                    :disabled="item?.disabled"
                    @click="toggle(item, index)"
                >
                    <span>{{ item?.title }}</span>
                    <MicaIcon name="i-chevron-down" />
                </button>
            </h3>

            <div
                class="mica-collapse-panel-wrap"
                :class="{ 'is-open': isOpen(item, index) }"
            >
                <div
                    :id="`${uid}-collapse-panel-${itemKey(item, index)}`"
                    class="mica-collapse-panel"
                    role="region"
                    :aria-labelledby="`${uid}-collapse-trigger-${itemKey(item, index)}`"
                    :aria-hidden="isOpen(item, index) ? undefined : 'true'"
                    :inert="isOpen(item, index) ? undefined : ''"
                >
                    <div class="mica-collapse-content">
                        <slot :item="item" :index="index">{{ item?.content }}</slot>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>
