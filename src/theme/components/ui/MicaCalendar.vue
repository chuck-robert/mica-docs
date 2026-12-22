<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { micaLocale, translate as t } from '@/composables/useI18n';

const props = defineProps({
    weekStart: {
        type: Number,
        default: 1,
        validator: (value) => value === 0 || value === 1
    },
    range: Boolean,
    maxRange: {
        type: Number,
        default: 0
    },
    minDate: {
        type: String,
        default: ''
    },
    maxDate: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: [String, Array],
    default: ''
});

const emit = defineEmits(['change']);

const pad = (value) => String(value).padStart(2, '0');
const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

function dayIndex(date) {
    return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function daysBetween(left, right) {
    return Math.abs(dayIndex(right) - dayIndex(left));
}

const today = new Date();
const todayKey = toKey(today);
const initial = parseDate(
    props.range && Array.isArray(model.value) ? model.value[0] : model.value
);
const viewYear = ref(initial ? initial.getFullYear() : today.getFullYear());
const viewMonth = ref(initial ? initial.getMonth() : today.getMonth());
const yearPageStart = ref(Math.floor(viewYear.value / 10) * 10);
const pickerOpen = ref(false);
const pickerMode = ref('year');
const root = ref(null);

const locale = computed(() => (micaLocale.value === 'zh-CN' ? 'zh-CN' : 'en-US'));

const monthOptions = computed(() => {
    const formatter = new Intl.DateTimeFormat(locale.value, { month: 'long' });
    return Array.from({ length: 12 }, (_, index) => ({
        value: index,
        label: formatter.format(new Date(2024, index, 1))
    }));
});

const yearLabel = computed(() => new Intl.DateTimeFormat(locale.value, {
    year: 'numeric'
}).format(new Date(viewYear.value, 0, 1)));

const monthLabel = computed(() => monthOptions.value[viewMonth.value]?.label || '');
const visibleYears = computed(() => Array.from(
    { length: 10 },
    (_, index) => yearPageStart.value + index
));

const weekdayLabels = computed(() => {
    const formatter = new Intl.DateTimeFormat(locale.value, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(2024, 0, 7 + props.weekStart + index);
        return formatter.format(date);
    });
});

const dateLabelFormatter = computed(() => new Intl.DateTimeFormat(locale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
}));

const rangeSelection = computed(() => {
    if (!props.range) {
        return { startKey: '', endKey: '', start: null, end: null };
    }
    const values = Array.isArray(model.value) ? model.value : [];
    const start = parseDate(values[0]);
    const end = parseDate(values[1]);
    if (!start) return { startKey: '', endKey: '', start: null, end: null };
    if (end && dayIndex(end) < dayIndex(start)) {
        return { startKey: toKey(end), endKey: toKey(start), start: end, end: start };
    }
    return {
        startKey: toKey(start),
        endKey: end ? toKey(end) : '',
        start,
        end: end || null
    };
});

const days = computed(() => {
    const first = new Date(viewYear.value, viewMonth.value, 1);
    const offset = (first.getDay() - props.weekStart + 7) % 7;
    const start = new Date(viewYear.value, viewMonth.value, 1 - offset);
    const selected = props.range ? null : parseDate(model.value);
    const selectedKey = selected ? toKey(selected) : '';
    const minDate = parseDate(props.minDate);
    const maxDate = parseDate(props.maxDate);
    const range = rangeSelection.value;

    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
        const key = toKey(date);
        const isRangeStart = key === range.startKey;
        const isRangeEnd = key === range.endKey;
        const inRange = Boolean(
            props.range
            && range.start
            && range.end
            && dayIndex(date) >= dayIndex(range.start)
            && dayIndex(date) <= dayIndex(range.end)
        );
        let disabled = false;
        if (minDate && dayIndex(date) < dayIndex(minDate)) disabled = true;
        if (maxDate && dayIndex(date) > dayIndex(maxDate)) disabled = true;
        if (
            props.range
            && props.maxRange > 0
            && range.start
            && !range.end
            && daysBetween(range.start, date) > props.maxRange - 1
        ) {
            disabled = true;
        }

        return {
            key,
            day: date.getDate(),
            inMonth: date.getMonth() === viewMonth.value,
            isToday: key === todayKey,
            isSelected: key === selectedKey || isRangeStart || isRangeEnd,
            isInRange: inRange,
            isRangeStart,
            isRangeEnd,
            disabled,
            label: dateLabelFormatter.value.format(date)
        };
    });
});

function goMonth(delta) {
    const next = new Date(viewYear.value, viewMonth.value + delta, 1);
    viewYear.value = next.getFullYear();
    viewMonth.value = next.getMonth();
}

function selectDate(cell) {
    if (cell.disabled) return;
    const date = parseDate(cell.key);
    if (!date) return;

    if (!props.range) {
        model.value = cell.key;
        viewYear.value = date.getFullYear();
        viewMonth.value = date.getMonth();
        pickerOpen.value = false;
        emit('change', cell.key);
        return;
    }

    const values = Array.isArray(model.value) ? model.value : [];
    if (values.length === 0 || values.length >= 2) {
        model.value = [cell.key];
        viewYear.value = date.getFullYear();
        viewMonth.value = date.getMonth();
        pickerOpen.value = false;
        emit('change', [cell.key]);
        return;
    }

    const start = values[0];
    const range = cell.key >= start ? [start, cell.key] : [cell.key, start];
    const startDate = parseDate(range[0]);
    const endDate = parseDate(range[1]);
    if (
        props.maxRange > 0
        && startDate
        && endDate
        && daysBetween(startDate, endDate) + 1 > props.maxRange
    ) {
        return;
    }
    model.value = range;
    viewYear.value = date.getFullYear();
    viewMonth.value = date.getMonth();
    pickerOpen.value = false;
    emit('change', range);
}

function goToday() {
    viewYear.value = today.getFullYear();
    viewMonth.value = today.getMonth();
    const value = props.range ? [todayKey] : todayKey;
    model.value = value;
    pickerOpen.value = false;
    emit('change', value);
}

function openPicker(mode) {
    if (pickerOpen.value && pickerMode.value === mode) {
        pickerOpen.value = false;
        return;
    }
    pickerMode.value = mode;
    if (mode === 'year') {
        yearPageStart.value = Math.floor(viewYear.value / 10) * 10;
    }
    pickerOpen.value = true;
}

function closePicker() {
    pickerOpen.value = false;
}

function shiftYearPage(delta) {
    yearPageStart.value += delta * 10;
}

function chooseYear(year) {
    viewYear.value = year;
    pickerMode.value = 'month';
    pickerOpen.value = true;
}

function chooseMonth(month) {
    viewMonth.value = month;
    pickerOpen.value = false;
}

function onDocumentClick(event) {
    if (pickerOpen.value && root.value && !root.value.contains(event.target)) {
        pickerOpen.value = false;
    }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));

watch(
    () => model.value,
    (value) => {
        const date = parseDate(Array.isArray(value) ? value[0] : value);
        if (!date) return;
        viewYear.value = date.getFullYear();
        viewMonth.value = date.getMonth();
    }
);

defineExpose({ prevMonth: () => goMonth(-1), nextMonth: () => goMonth(1), goToday });
</script>

<template>
    <div
        ref="root"
        class="mica-calendar"
        role="group"
        :aria-label="ariaLabel || t('calendar.label')"
        @keydown.esc="closePicker"
    >
        <div class="mica-calendar-head">
            <button
                class="mica-calendar-nav is-prev"
                type="button"
                :aria-label="t('calendar.prevMonth')"
                @click="goMonth(-1)"
            >
                <MicaIcon name="i-chevron-right" />
            </button>
            <div class="mica-calendar-selects">
                <button
                    class="mica-calendar-picker-trigger"
                    type="button"
                    aria-haspopup="dialog"
                    :aria-expanded="String(pickerOpen && pickerMode === 'year')"
                    :aria-label="t('calendar.year')"
                    @click.stop="openPicker('year')"
                >
                    {{ yearLabel }}
                </button>
                <button
                    class="mica-calendar-picker-trigger"
                    type="button"
                    aria-haspopup="dialog"
                    :aria-expanded="String(pickerOpen && pickerMode === 'month')"
                    :aria-label="t('calendar.month')"
                    @click.stop="openPicker('month')"
                >
                    {{ monthLabel }}
                </button>
            </div>
            <button
                class="mica-calendar-nav is-next"
                type="button"
                :aria-label="t('calendar.nextMonth')"
                @click="goMonth(1)"
            >
                <MicaIcon name="i-chevron-right" />
            </button>
        </div>

        <div
            v-if="pickerOpen"
            class="mica-calendar-picker"
            role="dialog"
            :aria-label="pickerMode === 'year' ? t('calendar.year') : t('calendar.month')"
        >
            <template v-if="pickerMode === 'year'">
                <div class="mica-calendar-picker-head">
                    <button
                        class="mica-calendar-nav is-prev"
                        type="button"
                        :aria-label="t('calendar.prevYear')"
                        @click.stop="shiftYearPage(-1)"
                    >
                        <MicaIcon name="i-chevron-right" />
                    </button>
                    <span class="mica-calendar-picker-title">
                        {{ yearPageStart }} – {{ yearPageStart + 9 }}
                    </span>
                    <button
                        class="mica-calendar-nav is-next"
                        type="button"
                        :aria-label="t('calendar.nextYear')"
                        @click.stop="shiftYearPage(1)"
                    >
                        <MicaIcon name="i-chevron-right" />
                    </button>
                </div>
                <div class="mica-calendar-picker-grid">
                    <button
                        v-for="year in visibleYears"
                        :key="year"
                        class="mica-calendar-picker-cell"
                        :class="{
                            'is-selected': year === viewYear,
                            'is-current': year === today.getFullYear()
                        }"
                        type="button"
                        :aria-pressed="String(year === viewYear)"
                        @click.stop="chooseYear(year)"
                    >
                        {{ year }}
                    </button>
                </div>
            </template>

            <template v-else>
                <div class="mica-calendar-picker-head">
                    <span class="mica-calendar-picker-title">{{ yearLabel }}</span>
                </div>
                <div class="mica-calendar-picker-grid is-months">
                    <button
                        v-for="month in monthOptions"
                        :key="month.value"
                        class="mica-calendar-picker-cell"
                        :class="{ 'is-selected': month.value === viewMonth }"
                        type="button"
                        :aria-pressed="String(month.value === viewMonth)"
                        @click.stop="chooseMonth(month.value)"
                    >
                        {{ month.label }}
                    </button>
                </div>
            </template>
        </div>

        <div class="mica-calendar-weekdays" aria-hidden="true">
            <span v-for="label in weekdayLabels" :key="label">{{ label }}</span>
        </div>

        <div class="mica-calendar-grid">
            <button
                v-for="cell in days"
                :key="cell.key"
                class="mica-calendar-day"
                :class="{
                    'is-outside': !cell.inMonth,
                    'is-today': cell.isToday,
                    'is-selected': cell.isSelected,
                    'is-in-range': cell.isInRange,
                    'is-range-start': cell.isRangeStart,
                    'is-range-end': cell.isRangeEnd,
                    'is-disabled': cell.disabled
                }"
                type="button"
                :disabled="cell.disabled"
                :aria-label="cell.label"
                :aria-pressed="String(cell.isSelected)"
                :aria-current="cell.isToday ? 'date' : undefined"
                @click="selectDate(cell)"
            >
                {{ cell.day }}
            </button>
        </div>

        <div class="mica-calendar-foot">
            <button class="mica-calendar-today" type="button" @click="goToday">
                {{ t('calendar.today') }}
            </button>
        </div>
    </div>
</template>
