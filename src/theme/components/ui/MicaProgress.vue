<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    value: {
        type: Number,
        default: 0
    },
    variant: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'success', 'warning', 'danger'].includes(value)
    },
    size: {
        type: String,
        default: 'md',
        validator: (value) => ['sm', 'md', 'lg'].includes(value)
    },
    indeterminate: Boolean,
    simulate: Boolean,
    complete: Boolean,
    stutters: {
        type: Array,
        default: () => []
    },
    label: {
        type: String,
        default: ''
    }
});

const resolvedLabel = computed(() => props.label || t('progress.label'));
const indeterminateText = computed(() => t('progress.indeterminate'));
const clamped = computed(() => Math.min(100, Math.max(0, Number(props.value) || 0)));
const simulated = ref(0);
let progressTimer = null;
let stutterUntil = 0;

const visibleValue = computed(() => {
    if (props.simulate && !props.indeterminate) {
        const target = props.complete ? 100 : 99;
        return Math.min(target, simulated.value);
    }
    return clamped.value;
});

function stopSimulation() {
    if (progressTimer) {
        window.clearInterval(progressTimer);
        progressTimer = null;
    }
}

function startSimulation() {
    stopSimulation();
    simulated.value = 0;
    stutterUntil = 0;

    if (!props.simulate || props.indeterminate) return;
    if (props.complete) {
        simulated.value = 100;
        return;
    }

    progressTimer = window.setInterval(() => {
        const now = performance.now();
        if (now < stutterUntil) return;

        const target = props.complete ? 100 : 99;
        const current = simulated.value;
        if (current >= target) return;

        const remaining = target - current;
        const speed = Math.max(0.1, remaining * 0.07);
        const next = current + speed;

        const nextStall = props.stutters
            .map(Number)
            .filter((point) => Number.isFinite(point) && point > current && point <= target)
            .sort((a, b) => a - b)[0];

        if (nextStall !== undefined && next >= nextStall) {
            simulated.value = nextStall;
            stutterUntil = now + 550;
            return;
        }

        if (nextStall === undefined && remaining - speed < 0.35) {
            simulated.value = target;
            return;
        }

        simulated.value = Math.min(target, next);
    }, 60);
}

watch(
    () => [props.simulate, props.indeterminate],
    () => {
        if (props.simulate && !props.indeterminate) startSimulation();
        else stopSimulation();
    }
);

watch(
    () => props.complete,
    (complete) => {
        if (!props.simulate || props.indeterminate) return;
        if (complete) {
            stopSimulation();
            stutterUntil = 0;
            simulated.value = 100;
        } else {
            startSimulation();
        }
    }
);

onMounted(() => {
    if (props.simulate && !props.indeterminate) startSimulation();
});

onBeforeUnmount(stopSimulation);
</script>

<template>
    <div
        class="progress"
        :class="[
            variant !== 'default' ? `progress--${variant}` : '',
            size === 'sm' ? 'progress--sm' : size === 'lg' ? 'progress--lg' : '',
            { 'progress--indeterminate': indeterminate }
        ]"
        role="progressbar"
        :aria-label="resolvedLabel"
        :aria-valuemin="indeterminate ? undefined : 0"
        :aria-valuemax="indeterminate ? undefined : 100"
        :aria-valuenow="indeterminate ? undefined : Math.round(visibleValue)"
        :aria-valuetext="indeterminate ? indeterminateText : undefined"
    >
        <span
            class="progress-bar"
            :style="indeterminate ? undefined : { width: `${visibleValue}%` }"
        ></span>
    </div>
</template>
