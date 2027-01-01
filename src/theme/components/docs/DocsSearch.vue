<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MicaIcon from '@/components/ui/MicaIcon.vue';
import { site } from 'virtual:mica-site';
import { isImageIcon, iconSource } from '../../../icons.js';
import { useLibrary } from '@/data/docsPages';

const {searches,current} = useLibrary();
const english = computed(()=>current.value.locale.startsWith('en'));
const route = useRoute();
const router = useRouter();

const rootRef = ref(null);
const inputRef = ref(null);
const listId = `docs-search-list-${useId()}`;
const query = ref('');
const open = ref(false);
const activeIndex = ref(-1);

const results = computed(() => {
    const keyword = query.value.trim().toLowerCase();
    if (!keyword) return searches.value.filter((entry) => entry.kind === 'page');

    return searches.value.filter(entry => {
        const fields = entry.kind === 'page' ? [entry.label,entry.description] : [entry.label,entry.keywords];
        return fields.some(value=>value.toLowerCase().includes(keyword));
    }).sort((a,b)=>Number(b.label.toLowerCase()===keyword)-Number(a.label.toLowerCase()===keyword) || Number(b.kind==='section')-Number(a.kind==='section'));
});

watch(results, (list) => {
    if (!list.length) {
        activeIndex.value = -1;
        return;
    }
    if (activeIndex.value < 0 || activeIndex.value >= list.length) {
        activeIndex.value = 0;
    }
});

watch(() => route.fullPath, () => {
    query.value = '';
    open.value = false;
    activeIndex.value = -1;
});

function focusSearch() {
    const target = inputRef.value;
    if (!target) return;
    target.focus();
    target.select();
}

function onFocus() {
    open.value = true;
    if (results.value.length) activeIndex.value = 0;
}

function onInput() {
    open.value = true;
    activeIndex.value = results.value.length ? 0 : -1;
}

function close() {
    open.value = false;
    activeIndex.value = -1;
}

function selectResult(entry) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCurrentPage = route.path === entry.path;

    query.value = '';
    close();
    inputRef.value?.blur();

    if (isCurrentPage && route.hash === (entry.hash ? '#'+entry.hash : '')) {
        if (entry.hash) {
            document.getElementById(entry.hash)?.scrollIntoView({
                behavior: reduce ? 'auto' : 'smooth',
                block: 'start'
            });
        } else {
            const card = document.querySelector('.docs-card');
            if (card) {
                card.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            }
        }
        return;
    }

    const location = { path: entry.path };
    if (entry.hash) location.hash = `#${entry.hash}`;
    router.push(location);
}

function onKeydown(event) {
    if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!open.value) open.value = true;
        if (!results.value.length) return;
        activeIndex.value = activeIndex.value < 0
            ? 0
            : (activeIndex.value + 1) % results.value.length;
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!open.value) open.value = true;
        if (!results.value.length) return;
        activeIndex.value = activeIndex.value <= 0
            ? results.value.length - 1
            : activeIndex.value - 1;
    } else if (event.key === 'Enter') {
        if (!open.value) return;
        const target = results.value[activeIndex.value >= 0 ? activeIndex.value : 0];
        if (!target) return;
        event.preventDefault();
        selectResult(target);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        close();
        inputRef.value?.blur();
    } else if (event.key === 'Tab') {
        close();
    }
}

function onDocumentClick(event) {
    if (!open.value) return;
    if (rootRef.value && !rootRef.value.contains(event.target)) close();
}

function onDocumentKeydown(event) {
    const target = event.target;
    const editable = target instanceof HTMLElement && (
        target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    );
    const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey;
    const command = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';

    if ((slash && !editable) || command) {
        event.preventDefault();
        focusSearch();
    }
}

onMounted(() => {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onDocumentKeydown);
});
</script>

<template>
    <div ref="rootRef" class="docs-search">
        <div class="docs-search-box">
            <MicaIcon name="i-search" />
            <input
                ref="inputRef"
                v-model="query"
                class="docs-search-input"
                type="search"
                :placeholder="english ? 'Search docs…' : '搜索文档…'"
                aria-label="搜索文档"
                autocomplete="off"
                role="combobox"
                aria-autocomplete="list"
                :aria-expanded="String(open)"
                :aria-controls="listId"
                :aria-activedescendant="open && activeIndex >= 0 && results[activeIndex] ? `${listId}-${activeIndex}` : undefined"
                @focus="onFocus"
                @input="onInput"
                @keydown="onKeydown"
            >
            <kbd aria-hidden="true">/</kbd>
        </div>

        <div
            v-if="open"
            :id="listId"
            class="docs-search-results"
            role="listbox"
            aria-label="搜索结果"
        >
            <button
                v-for="(entry, index) in results"
                :id="`${listId}-${index}`"
                :key="entry.id"
                class="docs-search-result"
                :class="{ 'is-active': index === activeIndex }"
                type="button"
                role="option"
                :aria-selected="String(index === activeIndex)"
                @mousedown.prevent
                @mouseenter="activeIndex = index"
                @click="selectResult(entry)"
            >
                <img v-if="isImageIcon(entry.icon)" class="icon docs-page-icon" :src="iconSource(site,entry.icon)" alt="" :style="{color:entry.color}">
                <MicaIcon v-else :name="entry.icon" :style="{color:entry.color}" />
                <span class="docs-search-result-body">
                    <span class="docs-search-result-label">{{ entry.label }}</span>
                    <span class="docs-search-result-desc">{{ entry.description }}</span>
                </span>
                <span class="docs-search-result-group">{{ entry.group }}</span>
            </button>
            <div v-if="!results.length" class="docs-search-empty">
                {{ english ? 'No matching pages' : '没有找到相关文档' }}
            </div>
        </div>
    </div>
</template>
