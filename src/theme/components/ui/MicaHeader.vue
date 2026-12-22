<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import MicaDropdown from './MicaDropdown.vue';
import MicaIcon from './MicaIcon.vue';
import MicaScrollTo from './MicaScrollTo.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    subtitle: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: ''
    },
    logo: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    sticky: Boolean,
    bordered: {
        type: Boolean,
        default: true
    },
    menus: {
        type: Array,
        default: () => []
    },
    hideAtTop: Boolean,
    showAfter: {
        type: Number,
        default: 0
    },
    hideAfter: {
        type: Number,
        default: 0
    },
    hideBackgroundAtTop: Boolean,
    hideShadowAtTop: Boolean,
    blur: {
        type: Boolean,
        default: true
    },
    shadow: Boolean
});

const emit = defineEmits(['menu-select']);

const root = ref(null);
const scrollTop = ref(0);
let scrollParent = null;

const resolvedLabel = computed(() => props.ariaLabel || t('header.label'));
const atTop = computed(() => scrollTop.value <= 4);
const isHidden = computed(() => (
    (props.hideAtTop && atTop.value)
    || (props.showAfter > 0 && scrollTop.value < props.showAfter)
    || (props.hideAfter > 0 && scrollTop.value >= props.hideAfter)
));
const backgroundHidden = computed(() => props.hideBackgroundAtTop && atTop.value);
const headerClass = computed(() => ({
    'is-sticky': props.sticky,
    'is-bordered': props.bordered,
    'is-hidden': isHidden.value,
    'is-transparent': backgroundHidden.value,
    'is-blur': props.blur && !backgroundHidden.value,
    'has-shadow': props.shadow && !(props.hideShadowAtTop && atTop.value)
}));

const menuItems = computed(() => (props.menus || [])
    .filter(Boolean)
    .map((item, index) => (typeof item === 'string'
        ? { id: `menu-${index}`, label: item }
        : { ...item, id: item.id ?? `menu-${index}` })));

function findScrollParent(element) {
    let parent = element?.parentElement;
    while (parent) {
        const style = window.getComputedStyle(parent);
        const scrollable = /(auto|scroll|overlay)/.test(style.overflowY);
        if (scrollable && parent.scrollHeight > parent.clientHeight) return parent;
        parent = parent.parentElement;
    }
    return null;
}

function readScroll() {
    scrollTop.value = scrollParent
        ? scrollParent.scrollTop
        : (window.scrollY || document.documentElement.scrollTop || 0);
}

function onScroll() {
    readScroll();
}

function dropdownItems(children) {
    return (children || []).map((child, index) => ({
        ...child,
        id: child.id ?? child.label ?? `sub-${index}`,
        label: child.label ?? child.id ?? ''
    }));
}

function isHash(href) {
    return typeof href === 'string' && href.startsWith('#');
}

function scrollToHash(href) {
    let target = null;
    try {
        target = document.querySelector(href);
    } catch {
        return;
    }
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

function runMenuAction(item, event) {
    if (!item) return;
    if (typeof item.action === 'function') item.action(item, event);
    if (typeof item.onClick === 'function') item.onClick(item, event);
    if (item.href) {
        if (isHash(item.href)) scrollToHash(item.href);
        else if (item.target === '_blank') window.open(item.href, '_blank', 'noopener,noreferrer');
        else window.location.href = item.href;
    }
    emit('menu-select', item, event);
}

function onMenuClick(item, event) {
    emit('menu-select', item, event);
}

function onDropdownSelect(item) {
    runMenuAction(item);
}

onMounted(() => {
    scrollParent = findScrollParent(root.value);
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollParent?.addEventListener('scroll', onScroll, { passive: true });
    readScroll();
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll);
    scrollParent?.removeEventListener('scroll', onScroll);
});
</script>

<template>
    <header
        ref="root"
        class="mica-header"
        :class="headerClass"
        :aria-label="resolvedLabel"
    >
        <div class="mica-header-inner">
            <div class="mica-header-brand">
                <slot name="brand">
                    <img
                        v-if="logo"
                        class="mica-header-logo"
                        :src="logo"
                        alt=""
                        draggable="false"
                    >
                    <span v-else-if="icon" class="mica-header-icon" aria-hidden="true">
                        <MicaIcon :name="icon" />
                    </span>
                    <span
                        v-if="title || subtitle"
                        class="mica-header-brand-text"
                    >
                        <strong v-if="title" class="mica-header-title">{{ title }}</strong>
                        <span v-if="subtitle" class="mica-header-subtitle">{{ subtitle }}</span>
                    </span>
                </slot>
            </div>

            <div v-if="$slots.left" class="mica-header-left">
                <slot name="left" />
            </div>

            <div class="mica-header-content">
                <nav
                    v-if="menuItems.length"
                    class="mica-header-menus"
                    :aria-label="t('header.nav')"
                >
                    <template v-for="item in menuItems" :key="item.id">
                        <MicaDropdown
                            v-if="item.children?.length"
                            :items="dropdownItems(item.children)"
                            :label="item.label"
                            :icon="item.icon"
                            :aria-label="item.label"
                            @select="onDropdownSelect"
                        />
                        <MicaScrollTo
                            v-else-if="isHash(item.href)"
                            class="mica-header-link"
                            :class="{ 'is-active': item.active }"
                            :target="item.href"
                            :aria-label="item.label"
                            @click="onMenuClick(item, $event)"
                        >
                            <MicaIcon v-if="item.icon" :name="item.icon" />
                            <span>{{ item.label }}</span>
                        </MicaScrollTo>
                        <a
                            v-else-if="item.href"
                            class="mica-header-link"
                            :class="{ 'is-active': item.active }"
                            :href="item.href"
                            :target="item.target"
                            :rel="item.target === '_blank' ? 'noopener noreferrer' : undefined"
                            :aria-label="item.label"
                            @click="onMenuClick(item, $event)"
                        >
                            <MicaIcon v-if="item.icon" :name="item.icon" />
                            <span>{{ item.label }}</span>
                        </a>
                        <button
                            v-else
                            class="mica-header-link"
                            :class="{ 'is-active': item.active }"
                            type="button"
                            :aria-label="item.label"
                            @click="runMenuAction(item, $event)"
                        >
                            <MicaIcon v-if="item.icon" :name="item.icon" />
                            <span>{{ item.label }}</span>
                        </button>
                    </template>
                </nav>
                <slot />
            </div>

            <div
                v-if="$slots.actions || $slots.right || $slots.avatar"
                class="mica-header-actions"
            >
                <slot name="actions" />
                <slot name="right" />
                <slot name="avatar" />
            </div>
        </div>
    </header>
</template>
