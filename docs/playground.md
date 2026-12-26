---
tags: [组件]
title: 在线调试
description: 调整按钮的属性，查看预览和同步生成的 Vue 代码。
group: 编写文档
icon: i-sliders
iconColor: random
order: 3.5
---

## 从操作到代码 {#playground}

先选一个按钮变体，再切换禁用状态。预览用于检验读者实际看到的控件，旁边的代码则展示产生该状态所需的属性。选用仅图标模式后，请检查组件仍然有可读的名称。

此示例沿用 mica-ui 按钮文档的在线调试器。修改尺寸、变体或文字，然后点击「重置示例」恢复初始值。

::: playground
```vue
<script setup>
import { computed, reactive } from 'vue';
import DocsCode from '@/components/docs/DocsCode.vue';
import MicaButton from '@/components/ui/MicaButton.vue';
import MicaIcon from '@/components/ui/MicaIcon.vue';
import MicaInput from '@/components/ui/MicaInput.vue';
import MicaSwitch from '@/components/ui/MicaSwitch.vue';

const variantChoices = [
    { value: 'default', label: '默认' },
    { value: 'solid', label: '强调' },
    { value: 'success', label: '成功' },
    { value: 'warning', label: '警告' },
    { value: 'danger', label: '危险' },
    { value: 'warm', label: '暖色' }
];

const sizeChoices = [
    { value: 'sm', label: '小' },
    { value: 'md', label: '中' },
    { value: 'lg', label: '大' }
];

const playground = reactive({
    variant: 'solid',
    size: 'md',
    label: '确认提交',
    disabled: false,
    block: false,
    iconOnly: false
});

const buttonLabel = computed(() => playground.label.trim() || '按钮');

function escapeAttr(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

const playgroundCode = computed(() => {
    const attrs = [];
    if (playground.variant !== 'default') attrs.push(`variant="${playground.variant}"`);
    if (playground.size !== 'md') attrs.push(`size="${playground.size}"`);
    if (playground.iconOnly) attrs.push('icon-only');
    if (playground.block) attrs.push('block');
    if (playground.disabled) attrs.push('disabled');

    const aria = playground.iconOnly ? ` aria-label="${escapeAttr(buttonLabel.value)}"` : '';
    const lines = [
        `<MicaButton${attrs.length ? ` ${attrs.join(' ')}` : ''}${aria}>`,
        '  <template #icon><MicaIcon name="i-sparkles" /></template>'
    ];

    if (!playground.iconOnly) lines.push(`  ${buttonLabel.value}`);
    lines.push('</MicaButton>');
    return lines.join('\n');
});

function resetPlayground() {
    Object.assign(playground, {
        variant: 'solid',
        size: 'md',
        label: '确认提交',
        disabled: false,
        block: false,
        iconOnly: false
    });
}

</script>

<template>
<div class="docs-playground">
    <div class="docs-playground-controls">
        <div class="docs-control">
            <span class="docs-control-label">变体</span>
            <div class="docs-choice-row">
                <MicaButton
                    v-for="item in variantChoices"
                    :key="item.value"
                    size="sm"
                    :variant="playground.variant === item.value ? 'solid' : 'default'"
                    :aria-pressed="String(playground.variant === item.value)"
                    @click="playground.variant = item.value"
                >{{ item.label }}</MicaButton>
            </div>
        </div>

        <div class="docs-control">
            <span class="docs-control-label">尺寸</span>
            <div class="docs-choice-row">
                <MicaButton
                    v-for="item in sizeChoices"
                    :key="item.value"
                    size="sm"
                    :variant="playground.size === item.value ? 'solid' : 'default'"
                    :aria-pressed="String(playground.size === item.value)"
                    @click="playground.size = item.value"
                >{{ item.label }}</MicaButton>
            </div>
        </div>

        <MicaInput v-model="playground.label" label="按钮文字" placeholder="按钮文字" />

        <div class="docs-control">
            <span class="docs-control-label">状态与形态</span>
            <div class="docs-switch-grid">
                <div class="docs-switch-item">
                    <MicaSwitch v-model="playground.disabled" label="禁用" />
                    <span>禁用</span>
                </div>
                <div class="docs-switch-item">
                    <MicaSwitch v-model="playground.block" label="块级" />
                    <span>块级</span>
                </div>
                <div class="docs-switch-item">
                    <MicaSwitch v-model="playground.iconOnly" label="仅图标" />
                    <span>仅图标</span>
                </div>
            </div>
        </div>

        <div class="docs-control">
            <MicaButton size="sm" @click="resetPlayground">重置示例</MicaButton>
        </div>
    </div>

    <div class="docs-playground-output">
        <div class="docs-playground-preview">
            <div class="docs-preview-slot">
                <MicaButton
                    :variant="playground.variant"
                    :size="playground.size"
                    :icon-only="playground.iconOnly"
                    :block="playground.block"
                    :disabled="playground.disabled"
                    :aria-label="playground.iconOnly ? buttonLabel : undefined"
                >
                    <template #icon><MicaIcon name="i-sparkles" /></template>
                    <template v-if="!playground.iconOnly">{{ buttonLabel }}</template>
                </MicaButton>
            </div>
        </div>
        <DocsCode :code="playgroundCode" />
    </div>
</div>
</template>
```
:::

## 在 Markdown 中使用

要复用这个结构，先用 `::: playground` 包裹 Vue 围栏，再在 `<script setup>` 里声明状态。用计算属性从同一状态生成代码字符串，避免预览与读者复制到的参数不一致。下面是最小的可运行版本，改用 `::: example` 可以同时展示组件与源代码。

::: example
```vue
<script setup>
import { MicaButton } from "@stearsoft/mica-ui"
</script>
<template><MicaButton variant="solid">确认提交</MicaButton></template>
```
:::
