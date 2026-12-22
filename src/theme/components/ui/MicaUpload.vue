<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';

const props = defineProps({
    accept: {
        type: String,
        default: ''
    },
    multiple: {
        type: Boolean,
        default: true
    },
    disabled: Boolean,
    ariaLabel: {
        type: String,
        default: ''
    },
    hint: {
        type: String,
        default: ''
    },
    preview: {
        type: Boolean,
        default: true
    }
});

const model = defineModel({
    type: Array,
    default: () => []
});

const emit = defineEmits(['change', 'select', 'remove']);

const inputRef = ref(null);
const dragActive = ref(false);
const previewUrls = new Map();

const files = computed(() => (Array.isArray(model.value) ? model.value : []));
const imageFiles = computed(() => files.value.filter(isImage));

function isImage(file) {
    return typeof file?.type === 'string' && file.type.startsWith('image/');
}

function previewUrl(file) {
    if (!props.preview || !isImage(file) || typeof URL === 'undefined') return '';
    if (!previewUrls.has(file)) {
        previewUrls.set(file, URL.createObjectURL(file));
    }
    return previewUrls.get(file) || '';
}

function revokePreviews() {
    for (const url of previewUrls.values()) URL.revokeObjectURL(url);
    previewUrls.clear();
}

watch(files, (list) => {
    const current = new Set(list);
    for (const [file, url] of previewUrls) {
        if (!current.has(file)) {
            URL.revokeObjectURL(url);
            previewUrls.delete(file);
        }
    }
});

watch(() => props.preview, (value) => {
    if (!value) revokePreviews();
});

onBeforeUnmount(revokePreviews);

function formatSize(bytes) {
    const size = Number(bytes) || 0;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function openPicker() {
    if (props.disabled) return;
    inputRef.value?.click();
}

function addFiles(fileList) {
    if (props.disabled) return;
    let incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    if (!props.multiple) incoming = incoming.slice(0, 1);

    const next = props.multiple ? [...files.value, ...incoming] : incoming;
    model.value = next;
    emit('select', incoming);
    emit('change', next);
}

function onInputChange(event) {
    addFiles(event.target.files);
    event.target.value = '';
}

function onDragOver(event) {
    if (props.disabled) return;
    event.preventDefault();
    dragActive.value = true;
}

function onDragLeave(event) {
    if (props.disabled) return;
    event.preventDefault();
    dragActive.value = false;
}

function onDrop(event) {
    event.preventDefault();
    dragActive.value = false;
    addFiles(event.dataTransfer?.files);
}

function remove(index) {
    const removed = files.value[index];
    const next = files.value.filter((_, itemIndex) => itemIndex !== index);
    model.value = next;
    emit('remove', removed, index);
    emit('change', next);
}
</script>

<template>
    <div class="mica-upload" :class="{ 'is-disabled': disabled }">
        <button
            class="mica-upload-zone"
            :class="{ 'is-dragging': dragActive }"
            type="button"
            :disabled="disabled"
            :aria-label="ariaLabel || t('upload.label')"
            @click="openPicker"
            @dragover="onDragOver"
            @dragleave="onDragLeave"
            @drop="onDrop"
        >
            <span
                v-if="preview && imageFiles.length"
                class="mica-upload-previews"
                aria-hidden="true"
            >
                <img
                    v-for="(file, index) in imageFiles.slice(0, 4)"
                    :key="`${file.name}-${file.size}-${index}`"
                    :src="previewUrl(file)"
                    alt=""
                >
                <span v-if="imageFiles.length > 4" class="mica-upload-previews-more">
                    +{{ imageFiles.length - 4 }}
                </span>
            </span>
            <MicaIcon name="i-cloud-upload" />
            <strong>{{ t('upload.choose') }}</strong>
            <span class="mica-upload-hint">{{ hint || t('upload.drop') }}</span>
            <span v-if="accept" class="mica-upload-hint">{{ accept }}</span>
        </button>

        <input
            ref="inputRef"
            class="mica-upload-input"
            type="file"
            :accept="accept"
            :multiple="multiple"
            :disabled="disabled"
            tabindex="-1"
            @change="onInputChange"
        >

        <ul v-if="files.length" class="mica-upload-list">
            <li
                v-for="(file, index) in files"
                :key="`${file.name}-${file.size}-${index}`"
                class="mica-upload-item"
            >
                <slot
                    name="preview"
                    :file="file"
                    :url="previewUrl(file)"
                    :index="index"
                    :image="isImage(file)"
                >
                    <img
                        v-if="preview && isImage(file)"
                        class="mica-upload-item-preview"
                        :src="previewUrl(file)"
                        :alt="file.name"
                        loading="lazy"
                    >
                    <MicaIcon v-else class="mica-upload-item-icon" name="ic-file" />
                </slot>
                <span class="mica-upload-name">{{ file.name }}</span>
                <span class="mica-upload-size">{{ formatSize(file.size) }}</span>
                <button
                    class="mica-upload-remove"
                    type="button"
                    :aria-label="`${t('upload.remove')}: ${file.name}`"
                    :title="t('upload.remove')"
                    @click="remove(index)"
                >
                    <MicaIcon name="i-trash" />
                </button>
            </li>
        </ul>
    </div>
</template>
