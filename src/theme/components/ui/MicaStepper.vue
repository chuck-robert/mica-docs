<script setup>
import { computed, ref } from 'vue';
import MicaButton from './MicaButton.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    steps: {
        type: Array,
        default: () => []
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    showControls: {
        type: Boolean,
        default: true
    },
    prevLabel: {
        type: String,
        default: ''
    },
    nextLabel: {
        type: String,
        default: ''
    },
    finishLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Number,
    default: 1
});

const emit = defineEmits(['change', 'prev', 'next', 'finish']);

const direction = ref('forward');
const total = computed(() => Math.max(1, props.steps.length));
const current = computed(() => Math.min(total.value, Math.max(1, Number(model.value) || 1)));
const isLast = computed(() => current.value >= total.value);
const currentTitle = computed(() => {
    const step = props.steps[current.value - 1];
    if (!step) return '';
    if (typeof step === 'string') return step;
    return step.title || step.label || '';
});
const groupLabel = computed(() => (
    props.ariaLabel || t('stepper.progress', { current: current.value, total: total.value })
));

function goTo(step) {
    const target = Math.min(total.value, Math.max(1, Number(step) || 1));
    if (target === current.value) return;
    direction.value = target > current.value ? 'forward' : 'back';
    model.value = target;
    emit('change', target, direction.value);
}

function prev() {
    if (current.value <= 1) return;
    const target = current.value - 1;
    emit('prev', target);
    goTo(target);
}

function next() {
    if (isLast.value) {
        emit('finish', current.value);
        return;
    }
    const target = current.value + 1;
    emit('next', target);
    goTo(target);
}

defineExpose({ next, prev, goTo });
</script>

<template>
    <div class="mica-stepper" role="group" :aria-label="groupLabel">
        <div class="mica-stepper-head">
            <span class="mica-stepper-title">{{ currentTitle }}</span>
            <div class="mica-stepper-dots" aria-hidden="true">
                <span
                    v-for="index in total"
                    :key="index"
                    class="mica-stepper-dot"
                    :class="{
                        'is-active': index <= current,
                        'is-current': index === current
                    }"
                ></span>
            </div>
        </div>

        <div class="mica-stepper-body">
            <Transition
                :name="direction === 'forward' ? 'mica-stepper-left' : 'mica-stepper-right'"
                mode="out-in"
            >
                <div :key="current" class="mica-stepper-panel">
                    <slot :name="`step-${current}`" :step="current" :steps="steps" />
                </div>
            </Transition>
        </div>

        <div v-if="showControls && total > 1" class="mica-stepper-controls">
            <MicaButton :disabled="current <= 1" @click="prev">
                {{ prevLabel || t('stepper.prev') }}
            </MicaButton>
            <MicaButton variant="solid" @click="next">
                {{ isLast ? (finishLabel || t('stepper.finish')) : (nextLabel || t('stepper.next')) }}
            </MicaButton>
        </div>
    </div>
</template>
