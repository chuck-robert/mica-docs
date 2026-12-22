<script setup>
import { computed, ref } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    placeholder: {
        type: String,
        default: ''
    },
    disabled: Boolean,
    max: {
        type: Number,
        default: 0
    },
    allowDuplicate: Boolean
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['add', 'remove', 'change', 'limit']);

const draft = ref('');
const focused = ref(false);
const inputRef = ref(null);

const tags = computed(() => (Array.isArray(model.value) ? model.value : []));

function addTag() {
    if (props.disabled) return;
    const value = draft.value.trim();
    if (!value) return;
    if (props.max > 0 && tags.value.length >= props.max) {
        emit('limit', value);
        return;
    }
    if (!props.allowDuplicate && tags.value.includes(value)) {
        draft.value = '';
        return;
    }
    const next = [...tags.value, value];
    model.value = next;
    draft.value = '';
    emit('add', value);
    emit('change', next);
}

function removeTag(index) {
    if (props.disabled) return;
    const removed = tags.value[index];
    const next = tags.value.filter((_, itemIndex) => itemIndex !== index);
    model.value = next;
    emit('remove', removed, index);
    emit('change', next);
}

function onKeydown(event) {
    if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
        event.preventDefault();
        addTag();
        return;
    }
    if (event.key === 'Backspace' && !draft.value && tags.value.length) {
        removeTag(tags.value.length - 1);
    }
}

function focus() {
    if (!props.disabled) inputRef.value?.focus();
}

defineExpose({ focus });
</script>

<template>
    <div
        class="mica-tag-input"
        :class="{ 'is-disabled': disabled, 'is-focused': focused }"
        @click="focus"
    >
        <span
            v-for="(tag, index) in tags"
            :key="`${tag}-${index}`"
            class="mica-tag-input-tag"
        >
            <span>{{ tag }}</span>
            <button
                class="mica-tag-input-remove"
                type="button"
                :aria-label="`${t('tagInput.remove')}: ${tag}`"
                :disabled="disabled"
                @click.stop="removeTag(index)"
            >
                <MicaIcon name="i-close" />
            </button>
        </span>
        <input
            ref="inputRef"
            v-model="draft"
            class="mica-tag-input-field"
            type="text"
            :placeholder="tags.length ? '' : (placeholder || t('tagInput.placeholder'))"
            :aria-label="placeholder || t('tagInput.placeholder')"
            :disabled="disabled"
            @keydown="onKeydown"
            @focus="focused = true"
            @blur="focused = false"
        >
    </div>
</template>
