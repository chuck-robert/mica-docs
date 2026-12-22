<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    length: {
        type: Number,
        default: 6
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    describedby: String
});

const model = defineModel({
    type: String,
    default: ''
});

const resolvedLabel = computed(() => props.ariaLabel || t('otp.label'));
const digits = ref(Array.from({ length: props.length }, (_, index) => model.value[index] || ''));
const inputs = ref([]);

const complete = computed(() => (
    digits.value.length === props.length &&
    digits.value.every((digit) => digit.length === 1)
));

watch(
    () => model.value,
    (value) => {
        const clean = String(value || '').replace(/\D/g, '').slice(0, props.length);
        if (clean === digits.value.join('')) return;
        digits.value = Array.from({ length: props.length }, (_, index) => clean[index] || '');
    }
);

function setInput(el, index) {
    if (el) inputs.value[index] = el;
}

function commit(next) {
    digits.value = next;
    model.value = next.join('');
}

function focusAt(index) {
    const targetIndex = Math.max(0, Math.min(index, props.length - 1));
    nextTick(() => inputs.value[targetIndex]?.focus({ preventScroll: true }));
}

function distribute(raw, startIndex) {
    const clean = raw.replace(/\D/g, '').slice(0, props.length - startIndex);
    if (!clean) return;

    const next = [...digits.value];
    clean.split('').forEach((digit, offset) => {
        next[startIndex + offset] = digit;
    });
    commit(next);
    focusAt(Math.min(startIndex + clean.length, props.length - 1));
}

function onInput(index, event) {
    const input = event.target;
    const raw = input.value.replace(/\D/g, '');

    if (raw.length > 1) {
        input.value = '';
        distribute(raw, index);
        return;
    }

    const next = [...digits.value];
    next[index] = raw.slice(0, 1);
    commit(next);
    input.value = next[index];

    if (next[index] && index < props.length - 1) focusAt(index + 1);
}

function onKeydown(index, event) {
    if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
        event.preventDefault();
        const next = [...digits.value];
        next[index - 1] = '';
        commit(next);
        focusAt(index - 1);
    } else if (event.key === 'ArrowLeft' && index > 0) {
        event.preventDefault();
        focusAt(index - 1);
    } else if (event.key === 'ArrowRight' && index < props.length - 1) {
        event.preventDefault();
        focusAt(index + 1);
    }
}

function onPaste(index, event) {
    const clipboard = event.clipboardData || window.clipboardData;
    const raw = clipboard ? clipboard.getData('text') : '';
    if (!raw.replace(/\D/g, '')) return;
    event.preventDefault();
    distribute(raw, index);
}

function onFocus(event) {
    event.target.select();
}

defineExpose({ focus: () => focusAt(0) });
</script>

<template>
    <div
        class="otp"
        :class="{ 'is-complete': complete }"
        role="group"
        :aria-label="resolvedLabel"
        :aria-describedby="describedby"
    >
        <input
            v-for="(digit, index) in digits"
            :key="index"
            :ref="(el) => setInput(el, index)"
            class="otp-input"
            :class="{ 'is-filled': Boolean(digit) }"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            maxlength="1"
            :autocomplete="index === 0 ? 'one-time-code' : 'off'"
            :aria-label="t('otp.position', { label: resolvedLabel, index: index + 1 })"
            :value="digits[index]"
            @input="onInput(index, $event)"
            @keydown="onKeydown(index, $event)"
            @paste="onPaste(index, $event)"
            @focus="onFocus"
        >
    </div>
</template>
