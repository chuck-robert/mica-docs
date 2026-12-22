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
const itemEls = ref([]);
const navRef = ref(null);
const indicatorReady = ref(false);
const indicatorAnimated = ref(false);
const indicatorStyle = ref({ transform: 'translate(0px, 0px)', width: '0px', height: '0px' });
let navResizeObserver = null;

const active = computed(() => (
    props.items.some((item) => item.id === model.value)
        ? model.value
        : props.items[0]?.id
));

function measureIndicator() {
    const nav = navRef.value;
    const index = props.items.findIndex((item) => item.id === active.value);
    const item = itemEls.value[index];
    if (!nav || !item) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    indicatorStyle.value = {
        transform: `translate(${itemRect.left - navRect.left + nav.scrollLeft}px, ${itemRect.top - navRect.top + nav.scrollTop}px)`,
        width: `${itemRect.width}px`,
        height: `${itemRect.height}px`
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

    if ('ResizeObserver' in window && navRef.value) {
        navResizeObserver = new ResizeObserver(measureIndicator);
        navResizeObserver.observe(navRef.value);
    }

    if (document.fonts?.ready) {
        document.fonts.ready.then(measureIndicator);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', measureIndicator);
    navResizeObserver?.disconnect();
});

function setItem(el, index) {
    if (el) itemEls.value[index] = el;
}

function select(id, shouldFocus = false) {
    const changed = active.value !== id;
    model.value = id;
    if (changed) emit('change', id);

    if (!shouldFocus) return;

    nextTick(() => {
        const index = props.items.findIndex((item) => item.id === id);
        itemEls.value[index]?.focus({ preventScroll: true });
    });
}

function onItemClick(item, event) {
    emit('click', item, event);
    select(item.id);
}

function onKeydown(event, index) {
    let targetIndex = -1;

    if (event.key === 'ArrowDown') targetIndex = (index + 1) % props.items.length;
    else if (event.key === 'ArrowUp') targetIndex = (index - 1 + props.items.length) % props.items.length;
    else if (event.key === 'Home') targetIndex = 0;
    else if (event.key === 'End') targetIndex = props.items.length - 1;

    if (targetIndex < 0) return;
    event.preventDefault();
    select(props.items[targetIndex].id, true);
}
</script>

<template>
    <div class="settings-shell">
        <div
            ref="navRef"
            class="side-nav"
            :class="{ 'side-nav--sliding': sliding }"
            role="tablist"
            :aria-label="ariaLabel"
            aria-orientation="vertical"
        >
            <span
                class="side-indicator"
                :class="{ 'is-ready': sliding && indicatorReady, 'is-animated': indicatorAnimated }"
                :style="indicatorStyle"
                aria-hidden="true"
            ></span>
            <button
                v-for="(item, index) in items"
                :key="item.id"
                :ref="(el) => setItem(el, index)"
                v-ripple
                class="side-item"
                type="button"
                role="tab"
                :id="`${uid}-side-tab-${item.id}`"
                :aria-controls="`${uid}-side-panel-${item.id}`"
                :aria-selected="String(active === item.id)"
                :tabindex="active === item.id ? 0 : -1"
                @click="onItemClick(item, $event)"
                @keydown="onKeydown($event, index)"
            >
                <MicaIcon v-if="item.icon" :name="item.icon" />
                {{ item.label }}
            </button>
        </div>

        <div class="side-panels">
            <div
                v-for="item in items"
                :key="item.id"
                v-show="active === item.id"
                class="side-panel"
                role="tabpanel"
                :id="`${uid}-side-panel-${item.id}`"
                :aria-labelledby="`${uid}-side-tab-${item.id}`"
                tabindex="0"
            >
                <slot :name="item.id" />
            </div>
        </div>
    </div>
</template>
