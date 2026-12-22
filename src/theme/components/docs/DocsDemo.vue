<script setup>
</script>

<template>
    <div class="docs-demo">
        <div class="docs-demo-preview">
            <slot name="preview" />
        </div>
        <div v-if="$slots.code" class="docs-demo-code">
            <slot name="code" />
        </div>
    </div>
</template>
