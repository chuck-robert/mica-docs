<script setup>
import { nextTick, ref, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },
    ordered: Boolean,
    editable: Boolean,
    removable: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    }
});

const emit = defineEmits(['update:items', 'edit', 'remove', 'change']);

const localItems = ref([]);
const editingIndex = ref(-1);
const editValue = ref('');
const editInputEl = ref(null);

watch(
    () => props.items,
    (value) => {
        localItems.value = Array.isArray(value) ? [...value] : [];
    },
    { immediate: true, deep: true }
);

function labelOf(item) {
    if (typeof item === 'string') return item;
    return item?.label ?? item?.text ?? '';
}

function isDisabled(item) {
    return typeof item === 'object' && item?.disabled === true;
}

function canEdit(item) {
    if (!props.editable || isDisabled(item)) return false;
    return typeof item !== 'object' || item?.editable !== false;
}

function canRemove(item) {
    if (!props.removable || isDisabled(item)) return false;
    return typeof item !== 'object' || item?.removable !== false;
}

function startEdit(index) {
    const item = localItems.value[index];
    if (!canEdit(item)) return;
    editingIndex.value = index;
    editValue.value = labelOf(item);
    nextTick(() => editInputEl.value?.focus({ preventScroll: true }));
}

function cancelEdit() {
    editingIndex.value = -1;
    editValue.value = '';
}

function commitEdit(index) {
    if (editingIndex.value !== index) return;
    const label = editValue.value.trim();
    if (!label) {
        cancelEdit();
        return;
    }
    const next = localItems.value.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        return typeof item === 'string' ? label : { ...item, label };
    });
    localItems.value = next;
    editingIndex.value = -1;
    editValue.value = '';
    emit('update:items', next);
    emit('edit', next[index], index);
    emit('change', next);
}

function removeAt(index) {
    const item = localItems.value[index];
    if (!canRemove(item)) return;
    const next = localItems.value.filter((_, itemIndex) => itemIndex !== index);
    localItems.value = next;
    if (editingIndex.value === index) cancelEdit();
    emit('update:items', next);
    emit('remove', item, index);
    emit('change', next);
}

function onEditKeydown(event, index) {
    if (event.key === 'Enter') {
        event.preventDefault();
        commitEdit(index);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelEdit();
    }
}

function setEditInput(el, index) {
    if (editingIndex.value === index) editInputEl.value = el;
}
</script>

<template>
    <component
        :is="ordered ? 'ol' : 'ul'"
        class="t-list"
        :aria-label="ariaLabel || undefined"
    >
        <li
            v-for="(item, index) in localItems"
            :key="item?.id ?? index"
            class="t-list-item"
            :class="{ 'is-disabled': isDisabled(item), 'is-editing': editingIndex === index }"
        >
            <template v-if="editingIndex === index">
                <input
                    :ref="(el) => setEditInput(el, index)"
                    v-model="editValue"
                    class="t-list-edit"
                    type="text"
                    :aria-label="`${t('list.edit')}: ${labelOf(item)}`"
                    @keydown="onEditKeydown($event, index)"
                    @blur="commitEdit(index)"
                >
            </template>
            <template v-else>
                <span class="t-list-content">
                    <slot :item="item" :index="index">{{ labelOf(item) }}</slot>
                </span>
                <span
                    v-if="canEdit(item) || canRemove(item)"
                    class="t-list-actions"
                >
                    <button
                        v-if="canEdit(item)"
                        class="t-list-action"
                        type="button"
                        :aria-label="`${t('list.edit')}: ${labelOf(item)}`"
                        :title="t('list.edit')"
                        @click="startEdit(index)"
                    >
                        <MicaIcon name="i-type" />
                    </button>
                    <button
                        v-if="canRemove(item)"
                        class="t-list-action"
                        type="button"
                        :aria-label="`${t('list.remove')}: ${labelOf(item)}`"
                        :title="t('list.remove')"
                        @click="removeAt(index)"
                    >
                        <MicaIcon name="i-trash" />
                    </button>
                </span>
            </template>
        </li>
    </component>
</template>
