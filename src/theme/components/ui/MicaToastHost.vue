<script setup>
import { toastIcons, useToast } from '@/composables/useToast';
import MicaIcon from './MicaIcon.vue';

const { toasts } = useToast();
</script>

<template>
    <Teleport to="#mica-overlays">
        <div class="toast-region" aria-live="polite" aria-atomic="false">
            <div
                v-for="toast in toasts"
                :key="toast.id"
                class="toast"
                :class="[`toast--${toast.type}`, { 'is-out': toast.leaving }]"
            >
                <span class="toast-icon" aria-hidden="true">
                    <MicaIcon :name="toastIcons[toast.type] || toastIcons.default" />
                </span>
                <span class="toast-message">{{ toast.message }}</span>
            </div>
        </div>
    </Teleport>
</template>
