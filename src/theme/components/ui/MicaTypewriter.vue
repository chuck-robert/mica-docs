<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
    text: {
        type: String,
        default: ''
    },
    mode: {
        type: String,
        default: 'char',
        validator: (value) => ['char', 'word'].includes(value)
    },
    speed: {
        type: Number,
        default: 70
    },
    transition: {
        type: Number,
        default: 260
    },
    delay: {
        type: Number,
        default: 0
    },
    blur: {
        type: Boolean,
        default: true
    },
    startOnView: {
        type: Boolean,
        default: true
    },
    once: {
        type: Boolean,
        default: true
    }
});

const root = ref(null);
const visibleCount = ref(0);
const inView = ref(false);
const reduceMotion = ref(false);
let observer = null;
let timer = 0;

const segments = computed(() => {
    if (props.mode === 'word') {
        return props.text.match(/\S+\s*/g) || [];
    }
    return Array.from(props.text);
});

const rootStyle = computed(() => ({
    '--typewriter-transition': `${Math.max(0, props.transition)}ms`,
    '--typewriter-blur': props.blur ? '4px' : '0px'
}));

function stop() {
    if (timer) {
        window.clearTimeout(timer);
        timer = 0;
    }
}

function start() {
    stop();
    visibleCount.value = 0;

    if (reduceMotion.value) {
        visibleCount.value = segments.value.length;
        return;
    }
    if (!segments.value.length) return;

    const revealNext = () => {
        if (visibleCount.value >= segments.value.length) return;
        visibleCount.value += 1;
        if (visibleCount.value < segments.value.length) {
            timer = window.setTimeout(revealNext, Math.max(0, props.speed));
        }
    };
    timer = window.setTimeout(revealNext, Math.max(0, props.delay));
}

function reset() {
    stop();
    visibleCount.value = 0;
}

watch(
    () => [props.text, props.mode],
    () => {
        const shouldStart = props.startOnView ? inView.value : true;
        if (shouldStart) start();
        else reset();
    }
);

onMounted(() => {
    reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion.value) {
        visibleCount.value = segments.value.length;
        return;
    }

    if (!props.startOnView) {
        start();
        return;
    }

    if (typeof IntersectionObserver === 'undefined') {
        start();
        return;
    }

    observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            inView.value = entry.isIntersecting;
            if (entry.isIntersecting) {
                start();
                if (props.once) observer?.disconnect();
            } else if (!props.once) {
                reset();
            }
        }
    }, { threshold: 0.2 });
    observer.observe(root.value);
});

onBeforeUnmount(() => {
    stop();
    observer?.disconnect();
});

defineExpose({ start, reset });
</script>

<template>
    <span ref="root" class="mica-typewriter" :style="rootStyle">
        <span
            v-for="(segment, index) in segments"
            :key="`${index}-${segment}`"
            class="mica-typewriter-segment"
            :class="{ 'is-visible': index < visibleCount }"
        >{{ segment }}</span>
    </span>
</template>
