<script setup>
import { computed, nextTick, ref } from 'vue';

const props = defineProps({
    options: {
        type: Array,
        default: () => []
    },
    label: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    disabled: Boolean
});

const model = defineModel({
    type: String,
    default: ''
});

const emit = defineEmits(['click', 'change']);

const buttons = ref([]);

const enabledOptions = computed(() => props.options.filter((option) => !option.disabled));
const activeValue = computed(() => {
    if (enabledOptions.value.some((option) => option.value === model.value)) {
        return model.value;
    }
    return enabledOptions.value[0]?.value ?? '';
});

function setButton(el, index) {
    if (el) buttons.value[index] = el;
}

function select(option, event) {
    if (props.disabled || option.disabled) return;
    emit('click', option, event);
    if (model.value !== option.value) {
        model.value = option.value;
        emit('change', option.value, option);
    }
}

function onKeydown(event, index) {
    if (props.disabled) return;
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    const current = props.options.findIndex((option) => option.value === activeValue.value);
    const enabledIndexes = props.options
        .map((option, optionIndex) => (option.disabled ? -1 : optionIndex))
        .filter((optionIndex) => optionIndex >= 0);
    if (!enabledIndexes.length) return;

    const currentEnabledPosition = enabledIndexes.findIndex((optionIndex) => optionIndex === (index >= 0 ? index : current));
    let nextPosition = currentEnabledPosition;
    if (event.key === 'Home') nextPosition = 0;
    else if (event.key === 'End') nextPosition = enabledIndexes.length - 1;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextPosition = (currentEnabledPosition + 1) % enabledIndexes.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextPosition = (currentEnabledPosition - 1 + enabledIndexes.length) % enabledIndexes.length;

    const targetIndex = enabledIndexes[nextPosition];
    const target = props.options[targetIndex];
    if (!target) return;
    model.value = target.value;
    emit('change', target.value, target);
    nextTick(() => buttons.value[targetIndex]?.focus({ preventScroll: true }));
}
</script>

<template>
    <div class="mica-choice-field">
        <span v-if="label" class="field-label">{{ label }}</span>
        <div
            class="mica-choice-group"
            role="radiogroup"
            :aria-label="ariaLabel || label || undefined"
        >
            <button
                v-for="(option, index) in options"
                :key="String(option.value)"
                :ref="(el) => setButton(el, index)"
                class="mica-choice-btn"
                type="button"
                role="radio"
                :aria-checked="String(model === option.value)"
                :tabindex="option.value === activeValue ? 0 : -1"
                :disabled="disabled || option.disabled"
                @click="select(option, $event)"
                @keydown="onKeydown($event, index)"
            >
                <span class="mica-check-mark is-radio" aria-hidden="true">
                    <span class="mica-choice-dot"></span>
                </span>
                {{ option.label }}
            </button>
        </div>
    </div>
</template>
