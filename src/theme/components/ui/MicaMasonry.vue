<script setup>
import { computed } from 'vue';

const props = defineProps({
    items: {
        type: Array,
        default: () => []
    },
    columns: {
        type: Number,
        default: 3
    },
    gap: {
        type: Number,
        default: 12
    },
    ariaLabel: {
        type: String,
        default: ''
    }
});

const columnCount = computed(() => Math.max(1, Number(props.columns) || 1));

const masonryStyle = computed(() => ({
    gap: `${Math.max(0, Number(props.gap) || 0)}px`
}));

const columnStyle = computed(() => ({
    gap: `${Math.max(0, Number(props.gap) || 0)}px`
}));

const columnGroups = computed(() => {
    const groups = Array.from({ length: columnCount.value }, () => []);
    props.items.forEach((item, index) => {
        groups[index % columnCount.value].push({ item, index });
    });
    return groups;
});

function itemImage(item) {
    if (typeof item === 'string') return item;
    return item?.image || item?.src || '';
}

function itemAlt(item) {
    if (typeof item === 'string') return '';
    return item?.alt || item?.title || '';
}
</script>

<template>
    <div
        class="mica-masonry"
        :style="masonryStyle"
        role="list"
        :aria-label="ariaLabel || undefined"
    >
        <div
            v-for="(group, columnIndex) in columnGroups"
            :key="columnIndex"
            class="mica-masonry-column"
            :style="columnStyle"
            role="presentation"
        >
            <figure
                v-for="{ item, index } in group"
                :key="index"
                class="mica-masonry-item"
                role="listitem"
            >
                <div
                    class="mica-masonry-media"
                    :style="typeof item === 'object' && item?.ratio ? { aspectRatio: item.ratio } : undefined"
                >
                    <img
                        v-if="itemImage(item)"
                        :src="itemImage(item)"
                        :alt="itemAlt(item)"
                        loading="lazy"
                        draggable="false"
                    >
                </div>
                <figcaption
                    v-if="typeof item === 'object' && (item.title || item.description)"
                    class="mica-masonry-caption"
                >
                    <strong v-if="item.title">{{ item.title }}</strong>
                    <span v-if="item.description">{{ item.description }}</span>
                </figcaption>
            </figure>
        </div>
    </div>
</template>
