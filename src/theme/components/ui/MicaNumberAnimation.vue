<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
    from: {
        type: Number,
        default: 0
    },
    to: {
        type: Number,
        default: 0
    },
    duration: {
        type: Number,
        default: 1200
    },
    delay: {
        type: Number,
        default: 0
    },
    decimals: {
        type: Number,
        default: 0
    },
    prefix: {
        type: String,
        default: ''
    },
    suffix: {
        type: String,
        default: ''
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
const display = ref(props.from);
const started = ref(false);
let observer = null;
let raf = 0;

const formatted = computed(() => {
    const value = Number(display.value) || 0;
    const digits = Math.max(0, props.decimals);
    const text = value.toLocaleString('zh-CN', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
    });
    return `${props.prefix}${text}${props.suffix}`;
});

function cancel() {
    if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
    }
}

function start() {
    cancel();
    started.value = true;
    const from = Number(props.from) || 0;
    const to = Number(props.to) || 0;
    const duration = Math.max(0, Number(props.duration) || 0);
    const delay = Math.max(0, Number(props.delay) || 0);

    if (duration === 0) {
        display.value = to;
        return;
    }

    display.value = from;
    const startTime = performance.now();
    const tick = (now) => {
        const elapsed = now - startTime - delay;
        const progress = Math.min(1, Math.max(0, elapsed / duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        display.value = from + (to - from) * eased;
        if (progress < 1) {
            raf = requestAnimationFrame(tick);
        } else {
            raf = 0;
        }
    };
    raf = requestAnimationFrame(tick);
}

function reset() {
    cancel();
    started.value = false;
    display.value = props.from;
}

onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        display.value = props.to;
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
    cancel();
    observer?.disconnect();
});

defineExpose({ start, reset });
</script>

<template>
    <span ref="root" class="mica-number">{{ formatted }}</span>
</template>
