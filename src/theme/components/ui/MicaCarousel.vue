<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },
    autoplay: {
        type: Boolean,
        default: true
    },
    interval: {
        type: Number,
        default: 4000
    },
    loop: {
        type: Boolean,
        default: true
    },
    showDots: {
        type: Boolean,
        default: true
    },
    showArrows: {
        type: Boolean,
        default: true
    },
    indicator: {
        type: String,
        default: 'dots',
        validator: (value) => ['dots', 'bar', 'thumbnails', 'none'].includes(value)
    },
    indicatorPosition: {
        type: String,
        default: 'bottom',
        validator: (value) => ['top', 'bottom', 'left', 'right'].includes(value)
    },
    height: {
        type: [Number, String],
        default: 230
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Number,
    default: 0
});

const emit = defineEmits(['change']);

const root = ref(null);
const viewport = ref(null);
const trackPosition = ref(0);
const animating = ref(true);
const dragging = ref(false);
const dragOffset = ref(0);
const hoverPaused = ref(false);
const focusPaused = ref(false);
const reduceMotion = ref(false);

let timer = 0;
let snapTimer = 0;
let internalChange = false;
let dragStart = { x: 0, y: 0 };
let dragPointerId = null;

const total = computed(() => props.items.length);
const useLoop = computed(() => props.loop && total.value > 1);
const current = computed(() => {
    if (!total.value) return 0;
    return Math.min(total.value - 1, Math.max(0, Number(model.value) || 0));
});

trackPosition.value = current.value + (useLoop.value ? 1 : 0);

const slides = computed(() => {
    if (!useLoop.value) {
        return props.items.map((item, index) => ({ item, index, clone: '' }));
    }
    return [
        { item: props.items[total.value - 1], index: total.value - 1, clone: 'prev' },
        ...props.items.map((item, index) => ({ item, index, clone: '' })),
        { item: props.items[0], index: 0, clone: 'next' }
    ];
});

const indicatorMode = computed(() => (
    props.indicator === 'dots' && !props.showDots ? 'none' : props.indicator
));

const trackStyle = computed(() => ({
    transform: `translateX(calc(-${trackPosition.value * 100}% + ${dragOffset.value}px))`
}));

const heightStyle = computed(() => ({
    height: typeof props.height === 'number' ? `${props.height}px` : props.height
}));

function itemImage(item) {
    if (typeof item === 'string') return item;
    return item?.image || item?.src || '';
}

function itemAlt(item) {
    if (typeof item === 'string') return '';
    return item?.alt || item?.title || '';
}

function stopTimer() {
    if (timer) {
        window.clearInterval(timer);
        timer = 0;
    }
}

function startTimer() {
    stopTimer();
    if (!props.autoplay || hoverPaused.value || focusPaused.value || dragging.value || reduceMotion.value || total.value <= 1) return;
    timer = window.setInterval(() => {
        next();
    }, Math.max(1000, Number(props.interval) || 4000));
}

function clearSnapTimer() {
    if (snapTimer) {
        window.clearTimeout(snapTimer);
        snapTimer = 0;
    }
}

function finishSnap() {
    clearSnapTimer();
    if (!useLoop.value) return;
    if (trackPosition.value !== 0 && trackPosition.value !== total.value + 1) return;
    animating.value = false;
    trackPosition.value = trackPosition.value === 0 ? total.value : 1;
    nextTick(() => {
        requestAnimationFrame(() => {
            animating.value = true;
        });
    });
}

function scheduleSnap() {
    clearSnapTimer();
    snapTimer = window.setTimeout(finishSnap, 480);
}

function slideTo(targetIndex, position) {
    if (!total.value) return;
    animating.value = true;
    trackPosition.value = position;
    if (targetIndex !== current.value) {
        internalChange = true;
        model.value = targetIndex;
        emit('change', targetIndex, props.items[targetIndex]);
    }
    startTimer();
    if (useLoop.value && (position === 0 || position === total.value + 1)) {
        scheduleSnap();
    }
}

function goTo(index) {
    if (!total.value) return;
    let target = Number(index) || 0;
    if (props.loop) target = ((target % total.value) + total.value) % total.value;
    else target = Math.min(total.value - 1, Math.max(0, target));
    if (target === current.value) return;
    slideTo(target, target + (useLoop.value ? 1 : 0));
}

function next() {
    if (total.value <= 1) return;
    if (!useLoop.value) {
        if (current.value >= total.value - 1) return;
        slideTo(current.value + 1, current.value + 1);
        return;
    }
    if (current.value === total.value - 1) {
        slideTo(0, total.value + 1);
    } else {
        slideTo(current.value + 1, current.value + 2);
    }
}

function prev() {
    if (total.value <= 1) return;
    if (!useLoop.value) {
        if (current.value <= 0) return;
        slideTo(current.value - 1, current.value - 1);
        return;
    }
    if (current.value === 0) {
        slideTo(total.value - 1, 0);
    } else {
        slideTo(current.value - 1, current.value);
    }
}

function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest('button, a, input, select, textarea')) return;
    dragging.value = true;
    dragPointerId = event.pointerId;
    dragStart = { x: event.clientX, y: event.clientY };
    dragOffset.value = 0;
    stopTimer();
    event.currentTarget.setPointerCapture?.(event.pointerId);
}

function onPointerMove(event) {
    if (!dragging.value || event.pointerId !== dragPointerId) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    dragOffset.value = dx;
}

function finishDrag(event) {
    if (!dragging.value) return;
    const width = viewport.value?.clientWidth || 1;
    const offset = dragOffset.value;
    dragging.value = false;
    dragPointerId = null;
    dragOffset.value = 0;
    event.currentTarget?.releasePointerCapture?.(event.pointerId);
    if (offset > Math.max(24, width * 0.12)) prev();
    else if (offset < -Math.max(24, width * 0.12)) next();
    startTimer();
}

function cancelDrag() {
    dragging.value = false;
    dragPointerId = null;
    dragOffset.value = 0;
    startTimer();
}

function onPointerEnter() {
    hoverPaused.value = true;
    stopTimer();
}

function onPointerLeave() {
    hoverPaused.value = false;
    startTimer();
}

function onFocusIn() {
    focusPaused.value = true;
    stopTimer();
}

function onFocusOut(event) {
    if (!root.value?.contains(event.relatedTarget)) {
        focusPaused.value = false;
        startTimer();
    }
}

watch(current, (value) => {
    if (internalChange) {
        internalChange = false;
        return;
    }
    animating.value = true;
    trackPosition.value = value + (useLoop.value ? 1 : 0);
});

watch(
    () => [useLoop.value, total.value],
    () => {
        clearSnapTimer();
        internalChange = false;
        animating.value = true;
        trackPosition.value = current.value + (useLoop.value ? 1 : 0);
    }
);

watch(
    () => [props.autoplay, props.interval, total.value],
    () => startTimer()
);

onMounted(() => {
    reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    trackPosition.value = current.value + (useLoop.value ? 1 : 0);
    startTimer();
});

onBeforeUnmount(() => {
    stopTimer();
    clearSnapTimer();
});

defineExpose({ next, prev, goTo });
</script>

<template>
    <div
        ref="root"
        class="mica-carousel"
        role="region"
        aria-roledescription="carousel"
        :aria-label="ariaLabel || t('carousel.label')"
        :style="heightStyle"
        tabindex="0"
        @mouseenter="onPointerEnter"
        @mouseleave="onPointerLeave"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
        @keydown.left.prevent="prev"
        @keydown.right.prevent="next"
    >
        <div
            ref="viewport"
            class="mica-carousel-viewport"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="finishDrag"
            @pointercancel="cancelDrag"
        >
            <div
                class="mica-carousel-track"
                :class="{ 'is-dragging': dragging, 'is-snapping': !animating }"
                :style="trackStyle"
            >
                <div
                    v-for="slide in slides"
                    :key="`${slide.clone || 'slide'}-${slide.index}`"
                    class="mica-carousel-slide"
                    :aria-hidden="slide.clone || slide.index !== current ? 'true' : undefined"
                >
                    <slot name="slide" :item="slide.item" :index="slide.index">
                    <img
                        v-if="itemImage(slide.item)"
                        :src="itemImage(slide.item)"
                        :alt="itemAlt(slide.item)"
                        draggable="false"
                    >
                    <div
                        v-if="typeof slide.item === 'object' && (slide.item.title || slide.item.description)"
                        class="mica-carousel-caption"
                    >
                        <strong v-if="slide.item.title">{{ slide.item.title }}</strong>
                        <span v-if="slide.item.description">{{ slide.item.description }}</span>
                    </div>
                    </slot>
                </div>
            </div>

            <button
                v-if="showArrows && total > 1"
                class="mica-carousel-arrow is-prev"
                type="button"
                :aria-label="t('carousel.prev')"
                @click.stop="prev"
            >
                <MicaIcon name="i-chevron-right" />
            </button>
            <button
                v-if="showArrows && total > 1"
                class="mica-carousel-arrow is-next"
                type="button"
                :aria-label="t('carousel.next')"
                @click.stop="next"
            >
                <MicaIcon name="i-chevron-right" />
            </button>

            <slot
                v-if="$slots.indicator"
                name="indicator"
                :current="current"
                :total="total"
                :go-to="goTo"
                :goTo="goTo"
            />

            <div
                v-else-if="indicatorMode !== 'none' && total > 1"
                class="mica-carousel-indicator"
                :class="[`is-${indicatorMode}`, `is-${indicatorPosition}`]"
            >
                <template v-if="indicatorMode === 'dots'">
                    <button
                        v-for="(_, index) in items"
                        :key="index"
                        class="mica-carousel-dot"
                        type="button"
                        :aria-label="t('carousel.slide', { index: index + 1 })"
                        :aria-current="index === current ? 'true' : undefined"
                        @click.stop="goTo(index)"
                    ></button>
                </template>

                <div
                    v-else-if="indicatorMode === 'bar'"
                    class="mica-carousel-bar"
                    aria-hidden="true"
                >
                    <span :style="{ width: `${((current + 1) / total) * 100}%` }"></span>
                </div>

                <template v-else-if="indicatorMode === 'thumbnails'">
                    <button
                        v-for="(item, index) in items"
                        :key="index"
                        class="mica-carousel-thumb"
                        type="button"
                        :aria-label="t('carousel.slide', { index: index + 1 })"
                        :aria-current="index === current ? 'true' : undefined"
                        @click.stop="goTo(index)"
                    >
                        <img
                            v-if="itemImage(item)"
                            :src="itemImage(item)"
                            :alt="itemAlt(item)"
                            draggable="false"
                        >
                    </button>
                </template>
            </div>
        </div>
    </div>
</template>
