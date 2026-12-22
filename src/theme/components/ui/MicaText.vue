<script setup>
defineProps({
    as: {
        type: String,
        default: 'p'
    },
    variant: {
        type: String,
        default: 'body',
        validator: (value) => ['body', 'sm', 'caption', 'muted', 'accent', 'strong', 'link', 'strike', 'hidden', 'capitalize'].includes(value)
    }
});
</script>

<template>
    <component :is="as" :class="`t-${variant}`">
        <slot />
    </component>
</template>
