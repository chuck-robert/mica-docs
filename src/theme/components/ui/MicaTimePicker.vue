<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    label: String,
    hint: String,
    error: String,
    disabled: Boolean,
    placeholder: {
        type: String,
        default: ''
    },
    id: String,
    step: {
        type: Number,
        default: 60
    },
    min: {
        type: String,
        default: ''
    },
    max: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: String,
    default: ''
});

const emit = defineEmits(['change']);

const generatedId = useId();
const triggerId = computed(() => props.id || `mica-time-${generatedId}`);
const errorId = computed(() => `${triggerId.value}-error`);
const hintId = computed(() => `${triggerId.value}-hint`);
const describedBy = computed(() => (
    props.error ? errorId.value : props.hint ? hintId.value : undefined
));

const root = ref(null);
const trigger = ref(null);
const panelRef = ref(null);
const open = ref(false);

const pad = (value) => String(value).padStart(2, '0');

function parseTime(value) {
    const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(value || ''));
    if (!match) return null;
    return {
        hour: Number(match[1]),
        minute: Number(match[2]),
        second: Number(match[3] || 0)
    };
}

function toSeconds(value) {
    const parsed = parseTime(value);
    if (!parsed) return null;
    return parsed.hour * 3600 + parsed.minute * 60 + parsed.second;
}

const includeSeconds = computed(() => Number(props.step) > 0 && Number(props.step) < 60);
const current = computed(() => parseTime(model.value));
const selected = computed(() => current.value || { hour: 0, minute: 0, second: 0 });
const hours = Array.from({ length: 24 }, (_, index) => index);
const minutes = Array.from({ length: 60 }, (_, index) => index);
const seconds = computed(() => {
    if (!includeSeconds.value) return [];
    const step = Math.max(1, Math.round(Number(props.step) || 1));
    return Array.from({ length: Math.ceil(60 / step) }, (_, index) => index * step);
});

const displayValue = computed(() => {
    if (!current.value) return props.placeholder || t('timePicker.placeholder');
    return formatTime(current.value.hour, current.value.minute, includeSeconds.value ? current.value.second : 0);
});

function formatTime(hour, minute, second) {
    const base = `${pad(hour)}:${pad(minute)}`;
    return includeSeconds.value ? `${base}:${pad(second)}` : base;
}

function commit(hour, minute, second) {
    if (props.disabled) return;
    let total = hour * 3600 + minute * 60 + (includeSeconds.value ? second : 0);
    const min = toSeconds(props.min);
    const max = toSeconds(props.max);
    if (min !== null && total < min) total = min;
    if (max !== null && total > max) total = max;
    const nextHour = Math.floor(total / 3600) % 24;
    const nextMinute = Math.floor(total / 60) % 60;
    const nextSecond = total % 60;
    const next = formatTime(nextHour, nextMinute, includeSeconds.value ? nextSecond : 0);
    model.value = next;
    emit('change', next);
}

function chooseHour(hour) {
    commit(hour, selected.value.minute, selected.value.second);
}

function chooseMinute(minute) {
    commit(selected.value.hour, minute, selected.value.second);
}

function chooseSecond(second) {
    commit(selected.value.hour, selected.value.minute, second);
}

function setNow() {
    const now = new Date();
    commit(now.getHours(), now.getMinutes(), now.getSeconds());
}

function clear() {
    if (props.disabled) return;
    model.value = '';
    emit('change', '');
}

function openPanel() {
    if (props.disabled) return;
    open.value = true;
    nextTick(() => {
        panelRef.value?.querySelectorAll('.is-selected').forEach((element) => {
            element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
    });
}

function closePanel() {
    open.value = false;
}

function togglePanel() {
    if (open.value) closePanel();
    else openPanel();
}

function onDocumentClick(event) {
    if (!open.value || !root.value) return;
    if (!root.value.contains(event.target)) closePanel();
}

function onKeydown(event) {
    if (event.key === 'Escape') {
        event.preventDefault();
        closePanel();
    }
}

function focus() {
    trigger.value?.focus({ preventScroll: true });
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));

defineExpose({ focus });
</script>

<template>
    <div ref="root" class="field">
        <label v-if="label" class="field-label" :for="triggerId">{{ label }}</label>

        <div class="mica-time-picker">
            <button
                :id="triggerId"
                ref="trigger"
                class="mica-time-trigger"
                :class="{ 'is-error': !!error, 'has-value': !!current }"
                type="button"
                :disabled="disabled"
                aria-haspopup="dialog"
                :aria-expanded="String(open)"
                :aria-describedby="describedBy"
                @click="togglePanel"
                @keydown="onKeydown"
            >
                <span class="mica-time-value" :class="{ 'is-placeholder': !current }">
                    {{ displayValue }}
                </span>
                <MicaIcon name="i-clock" />
            </button>

            <div
                v-if="open"
                ref="panelRef"
                class="mica-time-panel"
                role="dialog"
                :aria-label="label || t('timePicker.placeholder')"
            >
                <div class="mica-time-columns" :class="{ 'has-seconds': includeSeconds }">
                    <div class="mica-time-col" role="listbox" :aria-label="t('timePicker.hour')">
                        <button
                            v-for="hour in hours"
                            :key="hour"
                            class="mica-time-option"
                            :class="{ 'is-selected': selected.hour === hour }"
                            type="button"
                            role="option"
                            :aria-selected="String(selected.hour === hour)"
                            @click="chooseHour(hour)"
                        >
                            {{ pad(hour) }}
                        </button>
                    </div>
                    <div class="mica-time-col" role="listbox" :aria-label="t('timePicker.minute')">
                        <button
                            v-for="minute in minutes"
                            :key="minute"
                            class="mica-time-option"
                            :class="{ 'is-selected': selected.minute === minute }"
                            type="button"
                            role="option"
                            :aria-selected="String(selected.minute === minute)"
                            @click="chooseMinute(minute)"
                        >
                            {{ pad(minute) }}
                        </button>
                    </div>
                    <div
                        v-if="includeSeconds"
                        class="mica-time-col"
                        role="listbox"
                        :aria-label="t('timePicker.second')"
                    >
                        <button
                            v-for="second in seconds"
                            :key="second"
                            class="mica-time-option"
                            :class="{ 'is-selected': selected.second === second }"
                            type="button"
                            role="option"
                            :aria-selected="String(selected.second === second)"
                            @click="chooseSecond(second)"
                        >
                            {{ pad(second) }}
                        </button>
                    </div>
                </div>

                <div class="mica-time-foot">
                    <button class="mica-time-foot-btn" type="button" @click="setNow">
                        {{ t('timePicker.now') }}
                    </button>
                    <button class="mica-time-foot-btn" type="button" @click="clear">
                        {{ t('timePicker.clear') }}
                    </button>
                    <button class="mica-time-foot-btn is-primary" type="button" @click="closePanel">
                        {{ t('timePicker.confirm') }}
                    </button>
                </div>
            </div>
        </div>

        <span v-if="error" :id="errorId" class="field-error" role="alert">
            <MicaIcon name="i-info" />
            {{ error }}
        </span>
        <span v-else-if="hint" :id="hintId" class="field-hint">{{ hint }}</span>
    </div>
</template>
