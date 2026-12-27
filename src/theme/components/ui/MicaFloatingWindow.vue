<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MicaIcon from './MicaIcon.vue';
import { translate as t } from '@/composables/useI18n';


const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: ''
    },
    width: {
        type: Number,
        default: 670
    },
    height: {
        type: Number,
        default: 470
    },
    x: {
        type: Number,
        default: null
    },
    y: {
        type: Number,
        default: null
    },
    center: Boolean,
    minimizable: {
        type: Boolean,
        default: true
    },
    maximizable: {
        type: Boolean,
        default: true
    },
    closable: {
        type: Boolean,
        default: true
    },
    lockMaximize: Boolean,
    background: {
        type: String,
        default: ''
    },
    backgroundImage: {
        type: String,
        default: ''
    },
    transparent: Boolean,
    blur: {
        type: Boolean,
        default: true
    }
});

const open = defineModel({
    type: Boolean,
    default: false
});
const maximized = defineModel('maximized', {
    type: Boolean,
    default: false
});
const minimized = defineModel('minimized', {
    type: Boolean,
    default: false
});

const emit = defineEmits([
    'open',
    'close',
    'fullscreen',
    'minimize',
    'restore',
    'move',
    'dragstart',
    'drag',
    'dragend'
]);

const paths = {
    minimize: 'M65.3 332.9c0.4-36.1 22.2-68.5 55.5-82.2s71.5-6.2 97.1 19.2l294.5 294.5 294.5-294.5c34.8-35.1 91.4-35.2 126.4-0.3 35 34.9 35.1 91.7 0.3 126.8L575.7 753.9c-16.7 16.8-39.5 26.2-63.1 26.2s-46.4-9.4-63.1-26.2L91.6 396.3c-16.9-16.7-26.3-39.6-26.3-63.4z',
    maximize: 'M512 960c-79.6 0-154.3-19.9-224-59.7-69.7-39.8-124.4-94.6-164.3-164.3C83.9 666.3 64 591.6 64 512s19.9-154.3 59.7-224c39.8-69.7 94.6-124.4 164.3-164.3C357.7 83.9 432.4 64 512 64s154.3 19.9 224 59.7c69.7 39.8 124.4 94.6 164.3 164.3S960 432.4 960 512s-19.9 154.3-59.7 224S805.7 860.4 736 900.3C666.3 940.1 591.6 960 512 960z m292.7-448c0-79.6-28.9-148.3-86.6-206.1-57.7-57.7-126.4-86.6-206.1-86.6s-148.3 28.9-206.1 86.6c-57.7 57.7-86.6 126.4-86.6 206.1s28.9 148.3 86.6 206.1 126.4 86.6 206.1 86.6 148.3-28.9 206.1-86.6 86.6-126.4 86.6-206.1zM512 201.4z',
    restore: 'M950.930286 512q0 119.442286-58.88 220.306286t-159.744 159.744-220.306286 58.88-220.306286-58.88-159.744-159.744-58.88-220.306286 58.88-220.306286 159.744-159.744 220.306286-58.88 220.306286 58.88 159.744 159.744 58.88 220.306286z',
    close: 'M646.79249477 511.19614708L985.78537186 172.20166119c37.44508419-37.44508419 37.44508419-98.15367513 0.00160724-135.5971505-37.44347539-37.44347539-98.15367513-37.44508419-135.59715053 0L511.1953427 375.59899655 172.2008568 36.60451069c-37.44508419-37.44508419-98.15528237-37.44508419-135.59715051 0-37.44347539 37.44347539-37.44508419 98.15367513 0 135.5987593l338.99287708 338.99287709L36.60531351 850.19063297c-37.44508419 37.44508419-37.44508419 98.15367513 0 135.59715053 37.44347539 37.44508419 98.1520679 37.44508419 135.59715052 0l338.99126985-338.99126988 338.99287711 338.99287709c37.44669142 37.44508419 98.15528237 37.44347539 135.59875929 0 37.44508419-37.44508419 37.44508419-98.15367513 0-135.59715051L646.79249477 511.19614708z'
};

const winRef = ref(null);
const viewportWidth = ref(typeof window === 'undefined' ? 1440 : window.innerWidth);
const position = ref({ x: 0, y: 0 });
const dragging = ref(false);
const initialized = ref(false);
const savedPosition = ref(null);
let dragOffset = { x: 0, y: 0 };

const windowTitle = computed(() => props.title || t('window.title'));
const isMobile = computed(() => viewportWidth.value < 635);
const isMaximizedView = computed(() => maximized.value || isMobile.value);
const windowStyle = computed(() => {
    if (!open.value || isMaximizedView.value) return {};
    return {
        left: `${position.value.x}px`,
        top: `${position.value.y}px`,
        width: `${props.width}px`,
        height: `${props.height}px`
    };
});

const surfaceStyle = computed(() => {
    const style = {};
    if (props.background) style.backgroundColor = props.background;
    if (props.transparent) style.backgroundColor = 'transparent';
    if (props.backgroundImage) {
        style.backgroundImage = `url("${props.backgroundImage}")`;
        style.backgroundSize = 'cover';
        style.backgroundPosition = 'center';
        style.backgroundRepeat = 'no-repeat';
    }
    return style;
});

function clampPosition(x, y) {
    const width = Number(props.width) || winRef.value?.offsetWidth || 670;
    const height = Number(props.height) || winRef.value?.offsetHeight || 470;
    return {
        x: Math.min(Math.max(Number(x) || 0, 0), Math.max(viewportWidth.value - width, 0)),
        y: Math.min(Math.max(Number(y) || 0, 0), Math.max(window.innerHeight - height, 0))
    };
}

function placeWindow() {
    if (props.x !== null && props.y !== null) {
        position.value = clampPosition(props.x, props.y);
        initialized.value = true;
        return;
    }
    if (props.center) {
        position.value = clampPosition(
            (window.innerWidth - props.width) / 2,
            (window.innerHeight - props.height) / 2 - 20
        );
        initialized.value = true;
        return;
    }
    if (!initialized.value) {
        position.value = clampPosition(
            window.innerWidth - props.width - 24,
            86
        );
        initialized.value = true;
    }
}

function openWindow() {
    nextTick(placeWindow);
}

function close() {
    const wasOpen = open.value;
    open.value = false;
    minimized.value = false;
    maximized.value = false;
    if (wasOpen) emit('close');
}

function toggleMaximize() {
    if (!props.maximizable || (maximized.value && props.lockMaximize)) return;
    if (!maximized.value) {
        savedPosition.value = { ...position.value };
        maximized.value = true;
        minimized.value = false;
        emit('fullscreen', { maximized: true });
        return;
    }
    maximized.value = false;
    emit('fullscreen', { maximized: false });
    nextTick(() => {
        if (savedPosition.value) {
            position.value = clampPosition(savedPosition.value.x, savedPosition.value.y);
            savedPosition.value = null;
        } else {
            placeWindow();
        }
    });
}

function minimize() {
    if (!props.minimizable || minimized.value) return;
    minimized.value = true;
    maximized.value = false;
    emit('minimize', { minimized: true });
}

function restore() {
    if (!minimized.value) return;
    minimized.value = false;
    emit('restore', { minimized: false });
    nextTick(() => {
        if (savedPosition.value) {
            position.value = clampPosition(savedPosition.value.x, savedPosition.value.y);
        }
    });
}

function onPointerMove(event) {
    if (!dragging.value) return;
    const next = clampPosition(
        event.clientX - dragOffset.x,
        event.clientY - dragOffset.y
    );
    position.value = next;
    emit('move', { ...next });
    emit('drag', { ...next });
}

function stopDragging(event) {
    if (!dragging.value) return;
    dragging.value = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', stopDragging);
    emit('dragend', {
        ...position.value,
        clientX: event?.clientX,
        clientY: event?.clientY
    });
}

function onHeaderPointerDown(event) {
    if (isMobile.value || maximized.value) return;
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest?.('button, input, textarea, select, a')) return;
    dragging.value = true;
    dragOffset = {
        x: event.clientX - position.value.x,
        y: event.clientY - position.value.y
    };
    emit('dragstart', { ...position.value });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDragging);
    event.preventDefault();
}

function onHeaderDoubleClick() {
    if (isMobile.value) return;
    toggleMaximize();
}

function onWindowResize() {
    viewportWidth.value = window.innerWidth;
    if (!maximized.value && !isMobile.value) {
        position.value = clampPosition(position.value.x, position.value.y);
    }
}

function setPosition(x, y) {
    if (maximized.value || isMobile.value) return;
    position.value = clampPosition(x, y);
    emit('move', { ...position.value });
}

watch(open, (value, previous) => {
    if (value) {
        if (previous !== true) {
            minimized.value = false;
            nextTick(placeWindow);
            emit('open');
        }
    } else if (previous === true) {
        minimized.value = false;
        maximized.value = false;
    }
}, { immediate: true });

onMounted(() => {
    window.addEventListener('resize', onWindowResize);
    placeWindow();
    if (open.value) openWindow();
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', onWindowResize);
    stopDragging();
});

defineExpose({
    close,
    minimize,
    restore,
    toggleMaximize,
    setPosition
});
</script>

<template>
    <Teleport to="#mica-overlays">
        <div v-if="open" class="mica-window-layer">
            <slot
                v-if="minimized"
                name="minimized"
                :restore="restore"
                :title="windowTitle"
                :icon="icon"
            />

            <section
                v-show="!minimized"
                ref="winRef"
                class="mica-window"
                :class="{
                    'is-maximized': maximized,
                    'is-mobile': isMobile,
                    'is-dragging': dragging,
                    'is-blur': blur,
                    'is-transparent': transparent
                }"
                :style="[windowStyle, surfaceStyle]"
                role="dialog"
                :aria-label="windowTitle"
                tabindex="-1"
            >
                <header
                    class="mica-window-header"
                    @pointerdown="onHeaderPointerDown"
                    @dblclick="onHeaderDoubleClick"
                >
                    <MicaIcon v-if="icon" class="mica-window-app-icon" :name="icon" />
                    <span class="mica-window-title">{{ windowTitle }}</span>
                    <span class="mica-window-spacer"></span>

                    <div class="mica-window-controls">
                        <button
                            v-if="minimizable && !isMobile"
                            class="mica-window-btn mica-window-btn--min"
                            type="button"
                            :title="t('window.minimize')"
                            :aria-label="t('window.minimize')"
                            @click.stop="minimize"
                            @dblclick.stop
                        >
                            <svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
                                <path :d="paths.minimize" />
                            </svg>
                        </button>
                        <button
                            v-if="maximizable && !isMobile"
                            class="mica-window-btn mica-window-btn--max"
                            type="button"
                            :title="maximized ? t('window.restore') : t('window.maximize')"
                            :aria-label="maximized ? t('window.restore') : t('window.maximize')"
                            @click.stop="toggleMaximize"
                            @dblclick.stop
                        >
                            <svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
                                <path :d="maximized ? paths.restore : paths.maximize" />
                            </svg>
                        </button>
                        <button
                            v-if="closable"
                            class="mica-window-btn mica-window-btn--close"
                            type="button"
                            :title="t('window.close')"
                            :aria-label="t('window.close')"
                            @click.stop="close"
                            @dblclick.stop
                        >
                            <svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
                                <path :d="paths.close" />
                            </svg>
                        </button>
                    </div>
                </header>

                <div class="mica-window-content">
                    <slot />
                </div>
            </section>
        </div>
    </Teleport>
</template>
