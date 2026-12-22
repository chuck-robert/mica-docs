<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    label: String,
    hint: String,
    error: String,
    disabled: Boolean,
    id: String,
    ariaLabel: {
        type: String,
        default: ''
    },
    presets: {
        type: Array,
        default: () => []
    },
    alpha: {
        type: Boolean,
        default: true
    }
});

const model = defineModel({
    type: String,
    default: '#4263eb'
});

const format = defineModel('format', {
    type: String,
    default: 'hex'
});

const emit = defineEmits(['change']);

const colorModes = [
    { value: 'hex', label: 'HEX' },
    { value: 'rgb', label: 'RGB' },
    { value: 'hsl', label: 'HSL' }
];

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function toSix(value) {
    const text = String(value || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(text)) {
        return `#${text.slice(1).split('').map((char) => char + char).join('').toLowerCase()}`;
    }
    if (/^#[0-9a-f]{6}$/i.test(text)) return text.toLowerCase();
    return null;
}

function rgbToHsv(r, g, b) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    let hue = 0;
    if (delta) {
        if (max === red) hue = ((green - blue) / delta) % 6;
        else if (max === green) hue = (blue - red) / delta + 2;
        else hue = (red - green) / delta + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
    }
    return {
        h: Math.round(hue),
        s: Math.round((max === 0 ? 0 : delta / max) * 100),
        v: Math.round(max * 100)
    };
}

function hsvToRgb(hue, saturation, value) {
    const h = (((Number(hue) % 360) + 360) % 360) / 60;
    const s = saturation / 100;
    const v = value / 100;
    const c = v * s;
    const x = c * (1 - Math.abs((h % 2) - 1));
    const m = v - c;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h >= 0 && h < 1) { r = c; g = x; }
    else if (h < 2) { r = x; g = c; }
    else if (h < 3) { g = c; b = x; }
    else if (h < 4) { g = x; b = c; }
    else if (h < 5) { r = x; b = c; }
    else { r = c; b = x; }
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

function rgbToHsl(r, g, b) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    const lightness = (max + min) / 2;
    let hue = 0;
    let saturation = 0;
    if (delta) {
        saturation = delta / (1 - Math.abs(2 * lightness - 1));
        if (max === red) hue = ((green - blue) / delta) % 6;
        else if (max === green) hue = (blue - red) / delta + 2;
        else hue = (red - green) / delta + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
    }
    return { h: hue, s: saturation * 100, l: lightness * 100 };
}

function hslToRgb(hue, saturation, lightness) {
    const h = (((Number(hue) % 360) + 360) % 360) / 360;
    const s = saturation / 100;
    const l = lightness / 100;
    if (s === 0) {
        const value = Math.round(l * 255);
        return { r: value, g: value, b: value };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hueToRgb = (t0) => {
        let value = t0;
        if (value < 0) value += 1;
        if (value > 1) value -= 1;
        if (value < 1 / 6) return p + (q - p) * 6 * value;
        if (value < 1 / 2) return q;
        if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
        return p;
    };
    return {
        r: Math.round(hueToRgb(h + 1 / 3) * 255),
        g: Math.round(hueToRgb(h) * 255),
        b: Math.round(hueToRgb(h - 1 / 3) * 255)
    };
}

function hsvToHex(hue, saturation, value) {
    const rgb = hsvToRgb(hue, saturation, value);
    return `#${[rgb.r, rgb.g, rgb.b].map((item) => item.toString(16).padStart(2, '0')).join('')}`;
}

function parseAlpha(value) {
    if (value === undefined || value === '') return 1;
    const text = String(value).trim();
    const number = text.endsWith('%') ? parseFloat(text) / 100 : parseFloat(text);
    return Number.isFinite(number) ? clamp(number, 0, 1) : 1;
}

function parseColor(value) {
    const text = String(value ?? '').trim();
    const hexMatch = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text);
    if (hexMatch) {
        let hex = hexMatch[1];
        if (hex.length === 3 || hex.length === 4) {
            hex = hex.split('').map((char) => char + char).join('');
        }
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return { ...rgbToHsv(r, g, b), a };
    }

    const rgbMatch = /^rgba?\(\s*([0-9.]+%?)\s*[, ]\s*([0-9.]+%?)\s*[, ]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(text);
    if (rgbMatch) {
        const channel = (input) => clamp(Math.round(input.endsWith('%') ? (parseFloat(input) / 100) * 255 : parseFloat(input)), 0, 255);
        const r = channel(rgbMatch[1]);
        const g = channel(rgbMatch[2]);
        const b = channel(rgbMatch[3]);
        return { ...rgbToHsv(r, g, b), a: parseAlpha(rgbMatch[4]) };
    }

    const hslMatch = /^hsla?\(\s*(-?[0-9.]+)(?:deg)?\s*[, ]\s*([0-9.]+)%\s*[, ]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(text);
    if (hslMatch) {
        const h = ((parseFloat(hslMatch[1]) % 360) + 360) % 360;
        const s = clamp(parseFloat(hslMatch[2]), 0, 100);
        const l = clamp(parseFloat(hslMatch[3]), 0, 100);
        const rgb = hslToRgb(h, s, l);
        return { ...rgbToHsv(rgb.r, rgb.g, rgb.b), a: parseAlpha(hslMatch[4]) };
    }

    return null;
}

const generatedId = useId();
const root = ref(null);
const textInput = ref(null);
const areaRef = ref(null);
const panelOpen = ref(false);
const textId = computed(() => props.id || `mica-color-${generatedId}`);
const errorId = computed(() => `${textId.value}-error`);
const hintId = computed(() => `${textId.value}-hint`);
const panelId = computed(() => `${textId.value}-panel`);
const describedBy = computed(() => (
    props.error ? errorId.value : props.hint ? hintId.value : undefined
));
const currentFormat = computed(() => (
    colorModes.some((item) => item.value === format.value) ? format.value : 'hex'
));

const initialColor = parseColor(model.value) || parseColor('#4263eb');
const hsv = ref({ h: initialColor.h, s: initialColor.s, v: initialColor.v });
const alphaValue = ref(props.alpha ? initialColor.a : 1);
const editingText = ref(false);
const baseHex = computed(() => hsvToHex(hsv.value.h, hsv.value.s, hsv.value.v));
const currentColorString = computed(() => formatColor(hsv.value, alphaValue.value, currentFormat.value));
const textValue = ref(currentColorString.value);
let draggingArea = false;
let areaPointerId = null;

function formatColor(color, alpha, mode) {
    const rgb = hsvToRgb(color.h, color.s, color.v);
    const opacity = props.alpha ? clamp(Number(alpha), 0, 1) : 1;
    const alphaText = String(Number(opacity.toFixed(2)));
    if (mode === 'rgb') {
        return opacity < 1
            ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alphaText})`
            : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    }
    if (mode === 'hsl') {
        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        const hue = Math.round(hsl.h);
        const saturation = Math.round(hsl.s);
        const lightness = Math.round(hsl.l);
        return opacity < 1
            ? `hsla(${hue}, ${saturation}%, ${lightness}%, ${alphaText})`
            : `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }
    const hex = hsvToHex(color.h, color.s, color.v);
    if (opacity < 1) {
        return `${hex}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
    }
    return hex;
}

const areaStyle = computed(() => ({
    background: `linear-gradient(to top, #000, rgba(0, 0, 0, 0)), linear-gradient(to right, #fff, hsl(${hsv.value.h} 100% 50%))`
}));

const knobStyle = computed(() => ({
    left: `${hsv.value.s}%`,
    top: `${100 - hsv.value.v}%`,
    background: currentColorString.value
}));

watch(
    () => model.value,
    (value) => {
        const parsed = parseColor(value);
        if (!parsed) return;
        hsv.value = { h: parsed.h, s: parsed.s, v: parsed.v };
        alphaValue.value = props.alpha ? parsed.a : 1;
        if (!editingText.value) {
            textValue.value = formatColor(hsv.value, alphaValue.value, currentFormat.value);
        }
    }
);

watch(currentColorString, (value) => {
    if (!editingText.value) {
        textValue.value = value;
    }
});

watch(() => props.alpha, (value) => {
    if (!value) alphaValue.value = 1;
});

function commit(event) {
    editingText.value = false;
    const next = currentColorString.value;
    textValue.value = next;
    if (model.value !== next) {
        model.value = next;
        emit('change', next, event);
    }
}

function applyHsv(next, event) {
    hsv.value = next;
    commit(event);
}

function onTextInput(event) {
    const raw = event.target.value;
    textValue.value = raw;
    editingText.value = true;
    const parsed = parseColor(raw);
    if (!parsed) return;
    hsv.value = { h: parsed.h, s: parsed.s, v: parsed.v };
    alphaValue.value = props.alpha ? parsed.a : 1;
    const next = formatColor(hsv.value, alphaValue.value, currentFormat.value);
    if (model.value !== next) {
        model.value = next;
        emit('change', next, event);
    }
}

function onTextBlur() {
    editingText.value = false;
    textValue.value = currentColorString.value;
}

function selectPreset(color, event) {
    const parsed = parseColor(color);
    if (!parsed) return;
    hsv.value = { h: parsed.h, s: parsed.s, v: parsed.v };
    alphaValue.value = props.alpha ? parsed.a : 1;
    commit(event);
}

function onHueInput(event) {
    applyHsv({ ...hsv.value, h: Number(event.target.value) }, event);
}

function onAlphaInput(event) {
    alphaValue.value = clamp(Number(event.target.value) / 100, 0, 1);
    commit(event);
}

function setFormat(next, event) {
    if (next === currentFormat.value) return;
    format.value = next;
    editingText.value = false;
    nextTick(() => commit(event));
}

function updateFromArea(event) {
    if (!areaRef.value) return;
    const rect = areaRef.value.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    applyHsv({
        ...hsv.value,
        s: Math.round(x * 100),
        v: Math.round((1 - y) * 100)
    }, event);
}

function onAreaPointerDown(event) {
    if (props.disabled) return;
    draggingArea = true;
    areaPointerId = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromArea(event);
    event.preventDefault();
}

function onAreaPointerMove(event) {
    if (!draggingArea || event.pointerId !== areaPointerId) return;
    updateFromArea(event);
}

function releaseArea(event) {
    if (!draggingArea) return;
    draggingArea = false;
    areaPointerId = null;
    event.currentTarget?.releasePointerCapture?.(event.pointerId);
}

function onAreaKeydown(event) {
    const step = event.shiftKey ? 10 : 2;
    let saturation = hsv.value.s;
    let value = hsv.value.v;
    if (event.key === 'ArrowLeft') saturation = Math.max(0, saturation - step);
    else if (event.key === 'ArrowRight') saturation = Math.min(100, saturation + step);
    else if (event.key === 'ArrowUp') value = Math.min(100, value + step);
    else if (event.key === 'ArrowDown') value = Math.max(0, value - step);
    else return;
    event.preventDefault();
    applyHsv({ ...hsv.value, s: saturation, v: value }, event);
}

function togglePanel() {
    if (props.disabled) return;
    panelOpen.value = !panelOpen.value;
}

function closePanel() {
    panelOpen.value = false;
}

function onDocumentClick(event) {
    if (panelOpen.value && root.value && !root.value.contains(event.target)) {
        closePanel();
    }
}

function focus() {
    textInput.value?.focus({ preventScroll: true });
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));

defineExpose({ focus });
</script>

<template>
    <div ref="root" class="field" @keydown.esc="closePanel">
        <label v-if="label" class="field-label" :for="textId">{{ label }}</label>

        <div class="mica-color-picker">
            <button
                class="mica-color-swatch"
                type="button"
                :disabled="disabled"
                :aria-label="ariaLabel || label || t('color.open')"
                :aria-haspopup="dialog"
                :aria-expanded="String(panelOpen)"
                :aria-controls="panelId"
                @click="togglePanel"
            >
                <span
                    class="mica-color-swatch-value"
                    :style="{ backgroundColor: currentColorString }"
                    aria-hidden="true"
                ></span>
            </button>
            <input
                :id="textId"
                ref="textInput"
                class="inp mica-color-text"
                type="text"
                :value="textValue"
                :disabled="disabled"
                spellcheck="false"
                :aria-invalid="error ? 'true' : undefined"
                :aria-describedby="describedBy"
                @input="onTextInput"
                @blur="onTextBlur"
            >

            <div
                v-if="panelOpen"
                :id="panelId"
                class="mica-color-panel"
                role="dialog"
                :aria-label="ariaLabel || label || t('color.label')"
            >
                <div
                    ref="areaRef"
                    class="mica-color-area"
                    :style="areaStyle"
                    role="slider"
                    tabindex="0"
                    :aria-label="t('color.area')"
                    :aria-valuemin="0"
                    :aria-valuemax="100"
                    :aria-valuenow="hsv.s"
                    :aria-valuetext="`${t('color.saturation')} ${hsv.s}%, ${t('color.lightness')} ${hsv.v}%`"
                    @pointerdown="onAreaPointerDown"
                    @pointermove="onAreaPointerMove"
                    @pointerup="releaseArea"
                    @pointercancel="releaseArea"
                    @keydown="onAreaKeydown"
                >
                    <span
                        class="mica-color-area-knob"
                        :style="knobStyle"
                        aria-hidden="true"
                    ></span>
                </div>

                <label class="mica-color-field">
                    <span class="mica-color-field-label">{{ t('color.hue') }}</span>
                    <input
                        class="mica-color-hue-range"
                        type="range"
                        min="0"
                        max="360"
                        :value="hsv.h"
                        :disabled="disabled"
                        @input="onHueInput"
                    >
                </label>

                <label v-if="alpha" class="mica-color-field">
                    <span class="mica-color-field-label">
                        {{ t('color.alpha') }}
                        <em>{{ Math.round(alphaValue * 100) }}%</em>
                    </span>
                    <input
                        class="mica-color-alpha-range"
                        type="range"
                        min="0"
                        max="100"
                        :value="Math.round(alphaValue * 100)"
                        :disabled="disabled"
                        :style="{ '--alpha-color': baseHex }"
                        @input="onAlphaInput"
                    >
                </label>

                <div class="mica-color-modes" role="group" :aria-label="t('color.mode')">
                    <button
                        v-for="item in colorModes"
                        :key="item.value"
                        class="mica-color-mode"
                        type="button"
                        :aria-pressed="String(currentFormat === item.value)"
                        @click="setFormat(item.value, $event)"
                    >
                        {{ item.label }}
                    </button>
                </div>

                <div class="mica-color-panel-foot">
                    <span class="mica-color-panel-value">{{ currentColorString }}</span>
                    <button class="mica-color-done" type="button" @click="closePanel">
                        {{ t('color.done') }}
                    </button>
                </div>
            </div>
        </div>

        <div
            v-if="presets.length"
            class="mica-color-presets"
            role="group"
            :aria-label="ariaLabel || label || t('color.label')"
        >
            <button
                v-for="preset in presets"
                :key="preset"
                class="mica-color-preset"
                type="button"
                :style="{ background: preset }"
                :aria-label="preset"
                :aria-pressed="String(baseHex === toSix(preset))"
                :disabled="disabled"
                @click="selectPreset(preset, $event)"
            ></button>
        </div>

        <span v-if="error" :id="errorId" class="field-error" role="alert">
            <MicaIcon name="i-info" />
            {{ error }}
        </span>
        <span v-else-if="hint" :id="hintId" class="field-hint">{{ hint }}</span>
    </div>
</template>
