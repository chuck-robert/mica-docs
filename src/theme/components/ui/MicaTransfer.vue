<script setup>
import { computed, ref } from 'vue';
import MicaButton from './MicaButton.vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    data: {
        type: Array,
        default: () => []
    },
    sourceTitle: {
        type: String,
        default: ''
    },
    targetTitle: {
        type: String,
        default: ''
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['change']);

const checkedLeft = ref([]);
const checkedRight = ref([]);

const rightIds = computed(() => (Array.isArray(model.value) ? model.value : []));
const leftItems = computed(() => props.data.filter((item) => !rightIds.value.includes(item.id)));
const rightItems = computed(() => props.data.filter((item) => rightIds.value.includes(item.id)));

function toggleChecked(side, id, event) {
    const target = side === 'left' ? checkedLeft : checkedRight;
    if (event.target.checked) {
        if (!target.value.includes(id)) target.value = [...target.value, id];
    } else {
        target.value = target.value.filter((item) => item !== id);
    }
}

function moveRight() {
    if (!checkedLeft.value.length) return;
    const next = props.data
        .filter((item) => rightIds.value.includes(item.id) || checkedLeft.value.includes(item.id))
        .map((item) => item.id);
    model.value = next;
    checkedLeft.value = [];
    emit('change', next, 'right');
}

function moveLeft() {
    if (!checkedRight.value.length) return;
    const next = props.data
        .filter((item) => rightIds.value.includes(item.id) && !checkedRight.value.includes(item.id))
        .map((item) => item.id);
    model.value = next;
    checkedRight.value = [];
    emit('change', next, 'left');
}
</script>

<template>
    <div class="mica-transfer" role="group" :aria-label="ariaLabel || t('transfer.label')">
        <section class="mica-transfer-panel" :aria-label="sourceTitle || t('transfer.source')">
            <header class="mica-transfer-head">
                <span>{{ sourceTitle || t('transfer.source') }}</span>
                <span>{{ leftItems.length }}</span>
            </header>
            <ul class="mica-transfer-list">
                <li
                    v-for="item in leftItems"
                    :key="item.id"
                    class="mica-transfer-item"
                >
                    <label>
                        <input
                            class="mica-check-input"
                            type="checkbox"
                            :checked="checkedLeft.includes(item.id)"
                            :disabled="item.disabled"
                            @change="toggleChecked('left', item.id, $event)"
                        >
                        <span class="mica-check-mark" aria-hidden="true">
                            <MicaIcon v-if="checkedLeft.includes(item.id)" name="i-check-circle" />
                        </span>
                        <span>{{ item.label }}</span>
                    </label>
                </li>
                <li v-if="!leftItems.length" class="mica-transfer-empty">
                    {{ t('transfer.empty') }}
                </li>
            </ul>
        </section>

        <div class="mica-transfer-actions">
            <MicaButton
                size="sm"
                :disabled="!checkedLeft.length"
                :aria-label="t('transfer.moveRight')"
                :title="t('transfer.moveRight')"
                @click="moveRight"
            >
                <template #icon><MicaIcon name="i-arrow-right" /></template>
                {{ t('transfer.moveRight') }}
            </MicaButton>
            <MicaButton
                size="sm"
                :disabled="!checkedRight.length"
                :aria-label="t('transfer.moveLeft')"
                :title="t('transfer.moveLeft')"
                @click="moveLeft"
            >
                <template #icon>
                    <MicaIcon class="mica-transfer-left-icon" name="i-arrow-right" />
                </template>
                {{ t('transfer.moveLeft') }}
            </MicaButton>
        </div>

        <section class="mica-transfer-panel" :aria-label="targetTitle || t('transfer.target')">
            <header class="mica-transfer-head">
                <span>{{ targetTitle || t('transfer.target') }}</span>
                <span>{{ rightItems.length }}</span>
            </header>
            <ul class="mica-transfer-list">
                <li
                    v-for="item in rightItems"
                    :key="item.id"
                    class="mica-transfer-item"
                >
                    <label>
                        <input
                            class="mica-check-input"
                            type="checkbox"
                            :checked="checkedRight.includes(item.id)"
                            :disabled="item.disabled"
                            @change="toggleChecked('right', item.id, $event)"
                        >
                        <span class="mica-check-mark" aria-hidden="true">
                            <MicaIcon v-if="checkedRight.includes(item.id)" name="i-check-circle" />
                        </span>
                        <span>{{ item.label }}</span>
                    </label>
                </li>
                <li v-if="!rightItems.length" class="mica-transfer-empty">
                    {{ t('transfer.empty') }}
                </li>
            </ul>
        </section>
    </div>
</template>
