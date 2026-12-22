<script setup>
defineProps({
    title: {
        type: String,
        required: true
    },
    columns: {
        type: Array,
        required: true
    },
    rows: {
        type: Array,
        required: true
    },
    monoColumns: {
        type: Array,
        default: () => [0]
    }
});
</script>

<template>
    <div class="docs-api-group">
        <h3 class="docs-api-subtitle">{{ title }}</h3>
        <div class="docs-table-wrap">
            <table class="docs-table">
                <thead>
                    <tr>
                        <th v-for="column in columns" :key="column">{{ column }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
                        <td v-for="(cell, cellIndex) in row" :key="cellIndex">
                            <code v-if="monoColumns.includes(cellIndex)">{{ cell }}</code>
                            <template v-else>{{ cell }}</template>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
