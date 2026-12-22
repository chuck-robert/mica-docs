<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
    as: {
        type: String,
        default: 'div'
    },
    direction: {
        type: String,
        default: '',
        validator: (value) => ['', 'top', 'bottom', 'left', 'right'].includes(value)
    },
    x: {
        type: String,
        default: '-10px'
    },
    y: {
        type: String,
        default: '10px'
    },
    duration: {
        type: Number,
        default: 520
    },
    delay: {
        type: Number,
        default: 0
    },
    threshold: {
        type: Number,
        default: 0.15
    },
    once: {
        type: Boolean,
        default: true
    }
});

const root = ref(null);
const visible = ref(false);
let observer = null;

const offsets = computed(() => {
    if (props.direction === 'top') return { x: '0px', y: '-10px' };
    if (props.direction === 'bottom') return { x: '0px', y: '10px' };
    if (props.direction === 'left') return { x: '-10px', y: '0px' };
    if (props.direction === 'right') return { x: '10px', y: '0px' };
    return { x: props.x, y: props.y };
});

const revealStyle = computed(() => ({
    '--reveal-x': offsets.value.x,
    '--reveal-y': offsets.value.y,
    '--reveal-duration': `${Math.max(0, props.duration)}ms`,
    '--reveal-delay': `${Math.max(0, props.delay)}ms`
}));

function reveal() {
    visible.value = true;
    if (props.once) observer?.disconnect();
}

onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        visible.value = true;
        return;
    }
    if (typeof IntersectionObserver === 'undefined') {
        visible.value = true;
        return;
    }

    observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                reveal();
            } else if (!props.once) {
                visible.value = false;
            }
        }
    }, { threshold: props.threshold });
    observer.observe(root.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <component
        :is="as"
        ref="root"
        class="mica-reveal"
        :class="{ 'is-visible': visible }"
        :style="revealStyle"
    >
        <slot />
    </component>
</template>
