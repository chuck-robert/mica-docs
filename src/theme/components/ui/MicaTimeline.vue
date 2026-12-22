<script setup>
defineProps({
    items: {
        type: Array,
        default: () => []
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});
</script>

<template>
    <ol class="mica-timeline" :aria-label="ariaLabel || undefined">
        <li
            v-for="(item, index) in items"
            :key="index"
            class="mica-timeline-item"
        >
            <span
                class="mica-timeline-dot"
                :style="item.color ? { background: item.color, borderColor: item.color } : undefined"
                aria-hidden="true"
            ></span>
            <div class="mica-timeline-main">
                <span v-if="item.time" class="mica-timeline-time">{{ item.time }}</span>
                <strong v-if="item.title" class="mica-timeline-title">{{ item.title }}</strong>
                <p v-if="item.content" class="mica-timeline-content">{{ item.content }}</p>
            </div>
        </li>
    </ol>
</template>
