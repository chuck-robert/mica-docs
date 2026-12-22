<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';

const props = defineProps({
    items: {
        type: Array,
        required: true
    },
    ariaLabel: String,
    sliding: {
        type: Boolean,
        default: true
    }
});

const model = defineModel({
    type: String,
    default: ''
});

const emit = defineEmits(['click', 'change']);

const uid = useId();
const tabEls = ref([]);
const tabsRef = ref(null);
const indicatorReady = ref(false);
const indicatorAnimated = ref(false);
const indicatorStyle = ref({ transform: 'translate(0px, 0px)', width: '0px', height: '0px' });
let tabsResizeObserver = null;

const active = computed(() => (
    props.items.some((item) => item.id === model.value)
        ? model.value
        : props.items[0]?.id
));

function measureIndicator() {
    const root = tabsRef.value;
    const index = props.items.findIndex((item) => item.id === active.value);
    const tab = tabEls.value[index];
    if (!root || !tab) return;

    const rootRect = root.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    indicatorStyle.value = {
        transform: `translate(${tabRect.left - rootRect.left + root.scrollLeft}px, ${tabRect.top - rootRect.top + root.scrollTop}px)`,
        width: `${tabRect.width}px`,
        height: `${tabRect.height}px`
    };

    if (!indicatorReady.value) {
        indicatorReady.value = true;
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                indicatorAnimated.value = true;
            });
        });
    }
}

watch(active, () => nextTick(measureIndicator));

onMounted(() => {
    nextTick(measureIndicator);
    window.addEventListener('resize', measureIndicator);

    if ('ResizeObserver' in window && tabsRef.value) {
        tabsResizeObserver = new ResizeObserver(measureIndicator);
        tabsResizeObserver.observe(tabsRef.value);
    }

    if (document.fonts?.ready) {
        document.fonts.ready.then(measureIndicator);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', measureIndicator);
    tabsResizeObserver?.disconnect();
});

function setTab(el, index) {
    if (el) tabEls.value[index] = el;
}

function select(id, shouldFocus = false) {
    const changed = active.value !== id;
    model.value = id;
    if (changed) emit('change', id);

    if (!shouldFocus) return;

    nextTick(() => {
        const index = props.items.findIndex((item) => item.id === id);
        tabEls.value[index]?.focus({ preventScroll: true });
    });
}

function onTabClick(item, event) {
    emit('click', item, event);
    select(item.id);
}

function onKeydown(event, index) {
    let targetIndex = -1;

    if (event.key === 'ArrowRight') targetIndex = (index + 1) % props.items.length;
    else if (event.key === 'ArrowLeft') targetIndex = (index - 1 + props.items.length) % props.items.length;
    else if (event.key === 'Home') targetIndex = 0;
    else if (event.key === 'End') targetIndex = props.items.length - 1;

    if (targetIndex < 0) return;
    event.preventDefault();
    select(props.items[targetIndex].id, true);
}
</script>

<template>
    <div
        ref="tabsRef"
        class="tabs"
        :class="{ 'tabs--sliding': sliding }"
        role="tablist"
        :aria-label="ariaLabel"
    >
        <span
            class="tabs-indicator"
            :class="{ 'is-ready': sliding && indicatorReady, 'is-animated': indicatorAnimated }"
            :style="indicatorStyle"
            aria-hidden="true"
        ></span>
        <button
            v-for="(item, index) in items"
            :key="item.id"
            :ref="(el) => setTab(el, index)"
            v-ripple
            class="tab"
            type="button"
            role="tab"
            :id="`${uid}-tab-${item.id}`"
            :aria-controls="`${uid}-panel-${item.id}`"
            :aria-selected="String(active === item.id)"
            :tabindex="active === item.id ? 0 : -1"
            @click="onTabClick(item, $event)"
            @keydown="onKeydown($event, index)"
        >
            <MicaIcon v-if="item.icon" :name="item.icon" />
            {{ item.label }}
        </button>
    </div>

    <div class="tab-panels">
        <div
            v-for="item in items"
            :key="item.id"
            v-show="active === item.id"
            class="tab-panel"
            role="tabpanel"
            :id="`${uid}-panel-${item.id}`"
            :aria-labelledby="`${uid}-tab-${item.id}`"
            tabindex="0"
        >
            <slot :name="item.id" />
        </div>
    </div>
</template>
