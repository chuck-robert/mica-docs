<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MicaButton from './MicaButton.vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    total: {
        type: Number,
        default: 0
    },
    pageSize: {
        type: Number,
        default: 10
    },
    mode: {
        type: String,
        default: 'pages',
        validator: (value) => ['pages', 'infinite'].includes(value)
    },
    loading: Boolean,
    finished: Boolean,
    showLoadButton: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Number,
    default: 1
});

const emit = defineEmits(['change', 'load']);

const sentinel = ref(null);
const inView = ref(false);
let observer = null;

const isInfinite = computed(() => props.mode === 'infinite');
const totalPages = computed(() => {
    const size = Math.max(1, Number(props.pageSize) || 10);
    if (isInfinite.value && !(Number(props.total) > 0)) return Infinity;
    return Math.max(1, Math.ceil((Number(props.total) || 0) / size));
});
const current = computed(() => Math.min(totalPages.value, Math.max(1, Number(model.value) || 1)));
const reachedEnd = computed(() => (
    Boolean(props.finished) || (Number(props.total) > 0 && current.value >= totalPages.value)
));

const visiblePages = computed(() => {
    const count = totalPages.value;
    if (!Number.isFinite(count)) return [];
    if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);

    const pages = [1];
    const start = Math.max(2, current.value - 1);
    const end = Math.min(count - 1, current.value + 1);
    if (start > 2) pages.push('…');
    for (let page = start; page <= end; page += 1) pages.push(page);
    if (end < count - 1) pages.push('…');
    pages.push(count);
    return pages;
});

function goTo(page) {
    const target = Math.min(totalPages.value, Math.max(1, Number(page) || 1));
    if (target === current.value) return;
    model.value = target;
    emit('change', target);
}

function loadMore() {
    if (props.loading || reachedEnd.value) return;
    const nextPage = current.value + 1;
    if (Number.isFinite(totalPages.value) && nextPage > totalPages.value) return;
    model.value = nextPage;
    emit('change', nextPage);
    emit('load', nextPage);
}

function getScrollRoot(element) {
    let parent = element?.parentElement;
    while (parent) {
        const style = window.getComputedStyle(parent);
        const scrollable = /(auto|scroll|overlay)/.test(style.overflowY);
        if (scrollable && parent.scrollHeight > parent.clientHeight) return parent;
        parent = parent.parentElement;
    }
    return null;
}

function requestMore() {
    if (props.loading || reachedEnd.value) return;
    loadMore();
}

function observeSentinel() {
    observer?.disconnect();
    observer = null;
    inView.value = false;
    if (!isInfinite.value || !sentinel.value) return;
    if (typeof IntersectionObserver === 'undefined') return;
    observer = new IntersectionObserver((entries) => {
        inView.value = entries.some((entry) => entry.isIntersecting);
        if (inView.value) requestMore();
    }, {
        root: getScrollRoot(sentinel.value),
        rootMargin: '200px'
    });
    observer.observe(sentinel.value);
}

watch(
    () => [inView.value, props.loading, props.finished],
    () => {
        if (inView.value) requestMore();
    }
);

watch(
    () => props.mode,
    () => nextTick(observeSentinel)
);

onMounted(observeSentinel);
onBeforeUnmount(() => observer?.disconnect());

defineExpose({ goTo, loadMore });
</script>

<template>
    <nav
        v-if="!isInfinite"
        class="mica-pagination"
        :aria-label="ariaLabel || t('pagination.label')"
    >
        <button
            class="mica-pagination-btn is-prev"
            type="button"
            :aria-label="t('pagination.prev')"
            :disabled="current <= 1"
            @click="goTo(current - 1)"
        >
            <MicaIcon name="i-chevron-right" />
        </button>

        <template v-for="(page, index) in visiblePages" :key="`${page}-${index}`">
            <span v-if="page === '…'" class="mica-pagination-ellipsis">…</span>
            <button
                v-else
                class="mica-pagination-btn"
                type="button"
                :aria-label="t('pagination.page', { page })"
                :aria-current="page === current ? 'page' : undefined"
                @click="goTo(page)"
            >
                {{ page }}
            </button>
        </template>

        <button
            class="mica-pagination-btn is-next"
            type="button"
            :aria-label="t('pagination.next')"
            :disabled="Number.isFinite(totalPages) && current >= totalPages"
            @click="goTo(current + 1)"
        >
            <MicaIcon name="i-chevron-right" />
        </button>
    </nav>

    <div v-else class="mica-pagination-infinite">
        <div ref="sentinel" class="mica-pagination-sentinel" aria-hidden="true"></div>
        <MicaButton
            v-if="showLoadButton"
            :disabled="loading || reachedEnd"
            @click="requestMore"
        >
            {{ loading ? t('pagination.loading') : reachedEnd ? t('pagination.noMore') : t('pagination.load') }}
        </MicaButton>
        <span v-if="loading" class="mica-pagination-status" role="status">
            {{ t('pagination.loading') }}
        </span>
        <span v-else-if="reachedEnd" class="mica-pagination-status" role="status">
            {{ t('pagination.noMore') }}
        </span>
    </div>
</template>
