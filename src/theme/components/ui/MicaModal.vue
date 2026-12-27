<script setup>
import { ref, useId } from 'vue';
import { useOverlay } from '@/composables/useOverlay';
import { translate as t } from '@/composables/useI18n';
import MicaWindowClose from './MicaWindowClose.vue';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    initialFocus: {
        type: String,
        default: ''
    }
});

const open = defineModel({
    type: Boolean,
    default: false
});

const overlayRef = ref(null);
const titleId = `mica-modal-title-${useId()}`;

function close() {
    open.value = false;
}

useOverlay(overlayRef, open, {
    onClose: close,
    initialFocus: props.initialFocus,
    panelSelector: '.modal'
});
</script>

<template>
    <Teleport to="#mica-overlays">
        <div
            ref="overlayRef"
            class="modal-backdrop"
            :class="{ 'is-open': open }"
            :aria-hidden="open ? 'false' : 'true'"
            :inert="open ? undefined : ''"
            v-bind="$attrs"
            @click.self="close"
        >
            <section
                class="modal"
                role="dialog"
                aria-modal="true"
                :aria-labelledby="titleId"
                tabindex="-1"
            >
                <header class="modal-head">
                    <h3 :id="titleId">{{ title }}</h3>
                    <MicaWindowClose
                        class="modal-close"
                        :label="t('modal.close')"
                        @click="close"
                    />
                </header>

                <div class="modal-body">
                    <slot />
                </div>

                <footer v-if="$slots.footer" class="modal-foot">
                    <slot name="footer" />
                </footer>
            </section>
        </div>
    </Teleport>
</template>
