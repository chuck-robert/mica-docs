<script setup>
import { computed } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    removable: {
        type: Boolean,
        default: true
    },
    editable: {
        type: Boolean,
        default: true
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['change', 'remove']);

const items = computed(() => (Array.isArray(model.value) ? model.value : []));
const listLabel = computed(() => props.ariaLabel || t('todo.label'));

function isEditable(item) {
    if (typeof item === 'string') return Boolean(props.editable);
    if (!props.editable || item?.disabled) return false;
    return item?.editable !== false;
}

function isRemovable(item) {
    if (typeof item === 'string') return Boolean(props.removable);
    if (!props.removable || item?.disabled) return false;
    return item?.removable !== false;
}

function itemLabel(item) {
    return typeof item === 'string' ? item : item?.label;
}

function toggle(index) {
    const item = items.value[index];
    if (!isEditable(item)) return;
    const next = items.value.map((entry, itemIndex) => {
        if (itemIndex !== index) return entry;
        if (typeof entry === 'string') {
            return { label: entry, done: true };
        }
        return { ...entry, done: !entry?.done };
    });
    model.value = next;
    emit('change', next, index);
}

function remove(index) {
    const item = items.value[index];
    if (!isRemovable(item)) return;
    const next = items.value.filter((_, itemIndex) => itemIndex !== index);
    model.value = next;
    emit('remove', item, index);
    emit('change', next, index);
}
</script>

<template>
    <ul class="t-todo-list" :aria-label="listLabel">
        <li
            v-for="(item, index) in items"
            :key="item?.id ?? index"
            class="t-todo-item"
            :class="{ 'is-done': item?.done, 'is-disabled': item?.disabled || !isEditable(item) }"
        >
            <label class="t-todo-label">
                <input
                    class="mica-check-input t-todo-check"
                    type="checkbox"
                    :checked="Boolean(item?.done)"
                    :disabled="!isEditable(item)"
                    @change="toggle(index)"
                >
                <span class="mica-check-mark" aria-hidden="true">
                    <MicaIcon v-if="item?.done" name="i-check-circle" />
                </span>
                <span class="t-todo-text">
                    <slot :item="item" :index="index">{{ itemLabel(item) }}</slot>
                </span>
            </label>

            <button
                v-if="isRemovable(item)"
                class="t-todo-remove"
                type="button"
                :aria-label="`${t('todo.remove')}: ${itemLabel(item)}`"
                :title="t('todo.remove')"
                @click="remove(index)"
            >
                <MicaIcon name="i-trash" />
            </button>
        </li>
    </ul>
</template>
