<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import MicaIcon from './MicaIcon.vue';

const props = defineProps({
    items: {
        type: Array,
        required: true
    },
    label: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: ''
    },
    selectable: Boolean,
    ariaLabel: String
});

const model = defineModel({
    type: String,
    default: null
});

const emit = defineEmits(['select']);

const uid = useId();
const menuId = `mica-dropdown-${uid}`;
const triggerId = `mica-dropdown-trigger-${uid}`;

const dropdownRef = ref(null);
const triggerRef = ref(null);
const menuRef = ref(null);
const open = ref(false);

const selected = computed(() => props.items.find((item) => item.id === model.value));
const triggerText = computed(() => (
    props.selectable ? (selected.value?.label || props.label) : props.label
));

function focusableItems() {
    if (!menuRef.value) return [];
    return Array.from(menuRef.value.querySelectorAll('[role^="menuitem"]'))
        .filter((element) => !element.disabled);
}

function openMenu(focus = false) {
    open.value = true;
    if (!focus) return;

    nextTick(() => {
        const items = focusableItems();
        const target = focus === 'last' ? items[items.length - 1] : items[0];
        target?.focus({ preventScroll: true });
    });
}

function closeMenu(refocus = true) {
    if (!open.value) return;
    open.value = false;
    if (refocus) triggerRef.value?.focus({ preventScroll: true });
}

function toggleMenu() {
    if (open.value) closeMenu();
    else openMenu(false);
}

function onTriggerKeydown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu(event.key === 'ArrowDown' ? 'first' : 'last');
    } else if (event.key === 'Escape' && open.value) {
        event.preventDefault();
        closeMenu(true);
    }
}

function onChoose(item, event) {
    if (item.disabled) return;
    if (props.selectable) model.value = item.id;
    closeMenu(true);
    emit('select', item, event);
}

function onMenuKeydown(event) {
    const items = focusableItems();
    const currentIndex = items.indexOf(document.activeElement);

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (items.length) items[currentIndex < 0 ? 0 : (currentIndex + 1) % items.length].focus();
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (currentIndex <= 0) closeMenu(true);
        else items[currentIndex - 1].focus();
    } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
    } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
    } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
    } else if (event.key === 'Tab') {
        closeMenu(false);
    }
}

function onDocumentClick(event) {
    if (!open.value || !dropdownRef.value) return;
    if (!dropdownRef.value.contains(event.target)) closeMenu(false);
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));

defineExpose({ close: closeMenu, open: openMenu });
</script>

<template>
    <div ref="dropdownRef" class="dropdown" :class="{ 'is-open': open }">
        <button
            :id="triggerId"
            ref="triggerRef"
            class="btn"
            type="button"
            aria-haspopup="menu"
            :aria-label="ariaLabel"
            :aria-expanded="String(open)"
            :aria-controls="menuId"
            @click="toggleMenu"
            @keydown="onTriggerKeydown"
        >
            <MicaIcon v-if="icon" :name="icon" />
            <span v-if="selectable">{{ triggerText }}</span>
            <template v-else>{{ triggerText }}</template>
            <MicaIcon name="i-chevron-down" class="dropdown-caret" />
        </button>

        <div
            :id="menuId"
            ref="menuRef"
            class="dropdown-menu"
            role="menu"
            :aria-labelledby="triggerId"
            @keydown="onMenuKeydown"
        >
            <template v-for="(item, index) in items" :key="item.id || `sep-${index}`">
                <div v-if="item.separator" class="dropdown-sep" role="separator"></div>
                <button
                    v-else
                    class="dropdown-item"
                    :class="{ 'dropdown-item--danger': item.danger }"
                    type="button"
                    :role="selectable ? 'menuitemradio' : 'menuitem'"
                    :aria-checked="selectable ? String(model === item.id) : undefined"
                    :disabled="item.disabled"
                    @click="onChoose(item, $event)"
                >
                    <MicaIcon v-if="item.icon" :name="item.icon" />
                    <span v-if="selectable" class="dropdown-label">{{ item.label }}</span>
                    <template v-else>{{ item.label }}</template>
                    <span v-if="item.meta" class="dropdown-meta">{{ item.meta }}</span>
                    <MicaIcon v-if="selectable" name="i-check" class="dropdown-check" />
                </button>
            </template>
        </div>
    </div>
</template>
