<script setup>
import { ref, useId } from 'vue';
import { useOverlay } from '@/composables/useOverlay';
import { translate as t } from '@/composables/useI18n';
import MicaIcon from './MicaIcon.vue';
import MicaWindowClose from './MicaWindowClose.vue';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    kicker: {
        type: String,
        default: ''
    },
    kickerIcon: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    initialFocus: {
        type: String,
        default: '.drawer-close'
    },
    placement: {
        type: String,
        default: 'right',
        validator: (value) => ['top', 'bottom', 'left', 'right'].includes(value)
    }
});

const open = defineModel({
    type: Boolean,
    default: false
});

const overlayRef = ref(null);
const titleId = `mica-drawer-title-${useId()}`;

function close() {
    open.value = false;
}

useOverlay(overlayRef, open, {
    onClose: close,
    initialFocus: props.initialFocus,
    panelSelector: '.drawer'
});
</script>

<template>
    <Teleport to="#mica-overlays">
        <div
            ref="overlayRef"
            class="drawer-backdrop"
            :class="[`drawer-backdrop--${placement}`, { 'is-open': open }]"
            :aria-hidden="open ? 'false' : 'true'"
            :inert="open ? undefined : ''"
            v-bind="$attrs"
            @click.self="close"
        >
            <aside
                class="drawer"
                :class="`drawer--${placement}`"
                role="dialog"
                aria-modal="true"
                :aria-labelledby="titleId"
                tabindex="-1"
            >
                <header class="drawer-head">
                    <div>
                        <span v-if="kicker" class="drawer-kicker">
                            <MicaIcon v-if="kickerIcon" :name="kickerIcon" />
                            {{ kicker }}
                        </span>
                        <h3 :id="titleId">{{ title }}</h3>
                        <p v-if="description">{{ description }}</p>
                    </div>
                    <MicaWindowClose
                        class="drawer-close"
                        :label="t('drawer.close')"
                        @click="close"
                    />
                </header>

                <div class="drawer-body">
                    <slot />
                </div>

                <footer v-if="$slots.footer" class="drawer-foot">
                    <slot name="footer" />
                </footer>
            </aside>
        </div>
    </Teleport>
</template>
