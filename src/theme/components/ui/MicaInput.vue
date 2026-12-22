<script setup>
import { computed, ref, useId } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { micaLocale, translate as t } from '@/composables/useI18n';
import { inputPatterns } from '@/data/inputPatterns';
import { inputPatternMessagesEn } from '@/data/inputPatternMessages';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    label: String,
    hint: String,
    error: String,
    icon: String,
    multiline: Boolean,
    rows: {
        type: [String, Number],
        default: 3
    },
    wide: Boolean,
    type: {
        type: String,
        default: 'text'
    },
    placeholder: {
        type: String,
        default: ''
    },
    disabled: Boolean,
    floating: Boolean,
    id: String,
    match: {
        type: String,
        default: ''
    },
    pattern: {
        type: [String, RegExp],
        default: null
    },
    patternMessage: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: String,
    default: ''
});

const generatedId = useId();
const controlId = computed(() => props.id || `mica-input-${generatedId}`);
const isFloating = computed(() => Boolean(props.floating && !props.multiline && props.label));
const errorId = computed(() => `${controlId.value}-error`);
const hintId = computed(() => `${controlId.value}-hint`);

const matchPreset = computed(() => (
    props.match ? inputPatterns[props.match] : null
));
const matchRule = computed(() => props.pattern || matchPreset.value?.pattern || '');

function toRegExp(rule) {
    try {
        if (rule instanceof RegExp) {
            return new RegExp(rule.source, rule.flags.replace(/[gy]/g, ''));
        }
        return new RegExp(String(rule));
    } catch {
        return null;
    }
}

const presetMessage = computed(() => {
    const preset = matchPreset.value;
    if (!preset) return '';
    if (micaLocale.value === 'en-US') {
        return inputPatternMessagesEn[props.match] || preset.message;
    }
    return preset.message;
});

const matchError = computed(() => {
    if (!matchRule.value) return '';
    const value = String(model.value ?? '');
    if (!value) return '';

    const regex = toRegExp(matchRule.value);
    if (!regex) {
        return props.patternMessage || t('input.invalidPattern');
    }

    if (regex.test(value)) return '';

    if (props.patternMessage) return props.patternMessage;
    if (!props.pattern) return presetMessage.value || t('input.invalidMatch');
    return t('input.invalidMatch');
});

const displayError = computed(() => props.error || matchError.value);
const describedBy = computed(() => (
    displayError.value ? errorId.value : props.hint ? hintId.value : undefined
));

const control = ref(null);

function focus() {
    control.value?.focus({ preventScroll: true });
}

defineExpose({ focus });
</script>

<template>
    <div class="field" :class="{ 'span-2': wide }">
        <label v-if="label && !isFloating" class="field-label" :for="controlId">{{ label }}</label>

        <div
            v-if="!multiline"
            class="input-wrap"
            :class="{ 'has-floating-label': isFloating }"
        >
            <MicaIcon v-if="icon" :name="icon" />
            <input
                :id="controlId"
                ref="control"
                v-model="model"
                v-bind="$attrs"
                class="inp"
                :class="{ 'has-icon': icon, 'is-error': !!displayError }"
                :type="type"
                :placeholder="isFloating ? ' ' : placeholder"
                :disabled="disabled"
                :aria-invalid="displayError ? 'true' : undefined"
                :aria-describedby="describedBy"
            >
            <label
                v-if="isFloating"
                class="floating-label"
                :for="controlId"
            >{{ label }}</label>
        </div>

        <textarea
            v-else
            :id="controlId"
            ref="control"
            v-model="model"
            v-bind="$attrs"
            class="inp"
            :class="{ 'is-error': !!displayError }"
            :rows="rows"
            :placeholder="placeholder"
            :disabled="disabled"
            :aria-invalid="displayError ? 'true' : undefined"
            :aria-describedby="describedBy"
        ></textarea>

        <span v-if="displayError" :id="errorId" class="field-error" role="alert">
            <MicaIcon name="i-info" />
            {{ displayError }}
        </span>
        <span v-else-if="hint" :id="hintId" class="field-hint">{{ hint }}</span>
    </div>
</template>
