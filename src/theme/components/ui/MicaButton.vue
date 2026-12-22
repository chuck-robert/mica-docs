<script setup>
defineProps({
    variant: {
        type: String,
        default: 'default',
        validator: (value) => ['default', 'solid', 'success', 'warning', 'danger', 'warm'].includes(value)
    },
    size: {
        type: String,
        default: 'md',
        validator: (value) => ['sm', 'md', 'lg'].includes(value)
    },
    iconOnly: Boolean,
    block: Boolean,
    disabled: Boolean,
    type: {
        type: String,
        default: 'button'
    }
});
</script>

<template>
    <button
        :type="type"
        class="btn"
        :class="[
            variant !== 'default' ? `btn-${variant}` : '',
            size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '',
            { 'btn-icon': iconOnly, 'btn-block': block }
        ]"
        :disabled="disabled"
    >
        <slot name="icon" />
        <slot />
    </button>
</template>
