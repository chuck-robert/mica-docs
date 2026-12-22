<script setup>
import { computed, ref } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    data: {
        type: Array,
        default: () => []
    },
    checkable: {
        type: Boolean,
        default: true
    },
    showCheckbox: {
        type: Boolean,
        default: true
    },
    defaultExpandAll: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['change', 'check']);

function childrenOf(node) {
    return Array.isArray(node?.children) ? node.children : [];
}

function collectExpandable(nodes, acc = []) {
    for (const node of nodes) {
        const children = childrenOf(node);
        if (children.length) {
            acc.push(node.id);
            collectExpandable(children, acc);
        }
    }
    return acc;
}

function collectKeys(node, acc = []) {
    acc.push(node.id);
    for (const child of childrenOf(node)) collectKeys(child, acc);
    return acc;
}

const expandedKeys = ref(props.defaultExpandAll ? collectExpandable(props.data) : []);

const selectedSet = computed(() => new Set(Array.isArray(model.value) ? model.value : []));

const visibleNodes = computed(() => {
    const rows = [];
    const walk = (nodes, depth) => {
        for (const node of nodes) {
            const children = childrenOf(node);
            const hasChildren = children.length > 0;
            rows.push({ node, depth, hasChildren });
            if (hasChildren && expandedKeys.value.includes(node.id)) {
                walk(children, depth + 1);
            }
        }
    };
    walk(props.data, 0);
    return rows;
});

function isExpanded(node) {
    return expandedKeys.value.includes(node.id);
}

function toggleExpand(node) {
    if (!childrenOf(node).length) return;
    expandedKeys.value = isExpanded(node)
        ? expandedKeys.value.filter((id) => id !== node.id)
        : [...expandedKeys.value, node.id];
}

function isChecked(node) {
    return selectedSet.value.has(node.id);
}

function isIndeterminate(node) {
    const descendants = collectKeys(node).slice(1);
    if (!descendants.length) return false;
    const count = descendants.filter((id) => selectedSet.value.has(id)).length;
    return count > 0 && count < descendants.length;
}

function syncAncestors(set, nodes) {
    for (const node of nodes) {
        const children = childrenOf(node);
        if (!children.length) continue;
        syncAncestors(set, children);
        if (children.every((child) => set.has(child.id))) set.add(node.id);
        else set.delete(node.id);
    }
}

function setChecked(node, checked) {
    if (node.disabled) return;
    const set = new Set(selectedSet.value);
    const keys = collectKeys(node);
    if (checked) keys.forEach((id) => set.add(id));
    else keys.forEach((id) => set.delete(id));
    syncAncestors(set, props.data);

    const ordered = [];
    const collectSelected = (nodes) => {
        for (const item of nodes) {
            if (set.has(item.id)) ordered.push(item.id);
            collectSelected(childrenOf(item));
        }
    };
    collectSelected(props.data);
    model.value = ordered;
    emit('change', ordered);
    emit('check', node, Boolean(checked));
}

function toggleCheck(node, event) {
    setChecked(node, event.target.checked);
}
</script>

<template>
    <ul
        class="mica-tree"
        role="tree"
        :aria-label="ariaLabel || t('tree.label')"
        :aria-multiselectable="checkable && showCheckbox ? 'true' : undefined"
    >
        <li
            v-for="{ node, depth, hasChildren } in visibleNodes"
            :key="node.id"
            class="mica-tree-item"
            role="treeitem"
            :aria-level="depth + 1"
            :aria-expanded="hasChildren ? String(isExpanded(node)) : undefined"
            :style="{ paddingLeft: `${depth * 18 + 8}px` }"
        >
            <button
                v-if="hasChildren"
                class="mica-tree-toggle"
                type="button"
                :aria-label="isExpanded(node) ? t('tree.collapse') : t('tree.expand')"
                :aria-expanded="String(isExpanded(node))"
                @click="toggleExpand(node)"
            >
                <MicaIcon name="i-chevron-right" />
            </button>
            <span v-else class="mica-tree-toggle-placeholder" aria-hidden="true"></span>

            <span v-if="node.icon" class="mica-tree-icon" aria-hidden="true">
                <MicaIcon :name="node.icon" />
            </span>

            <component
                :is="checkable && showCheckbox && !$slots.checkbox ? 'label' : 'span'"
                class="mica-tree-label"
                :class="{ 'is-text': !checkable || !showCheckbox || !!$slots.checkbox }"
            >
                <template v-if="checkable && showCheckbox">
                    <slot
                        name="checkbox"
                        :node="node"
                        :checked="isChecked(node)"
                        :indeterminate="isIndeterminate(node)"
                        :toggle="(value) => setChecked(node, value)"
                    >
                        <input
                            class="mica-check-input"
                            type="checkbox"
                            :checked="isChecked(node)"
                            :indeterminate.prop="isIndeterminate(node)"
                            :disabled="node.disabled"
                            @change="toggleCheck(node, $event)"
                        >
                        <span
                            class="mica-check-mark"
                            :class="{ 'is-indeterminate': isIndeterminate(node) }"
                            aria-hidden="true"
                        >
                            <span
                                v-if="isIndeterminate(node)"
                                class="mica-check-indeterminate"
                            ></span>
                            <MicaIcon
                                v-else-if="isChecked(node)"
                                name="i-check-circle"
                            />
                        </span>
                    </slot>
                </template>
                <span>{{ node.label }}</span>
            </component>
        </li>
        <li v-if="!visibleNodes.length" class="mica-tree-empty">
            {{ t('tree.empty') }}
        </li>
    </ul>
</template>
