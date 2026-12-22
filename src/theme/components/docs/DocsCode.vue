<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';
import { useDocsTheme } from '@/composables/useDocsTheme';
import { useToast } from '@/composables/useToast';
import { getHighlighter, resolveLanguage } from '@/utils/highlighter';

const props = defineProps({
    html: String,
    title: String,
    numberFrom: Number,
    code: {
        type: String,
        required: true
    },
    language: {
        type: String,
        default: 'vue'
    }
});

const { toast } = useToast();
const { isDark } = useDocsTheme();
const highlightedHtml = ref('');
const copied = ref(false);
const highlightedElement=ref(null);
let resetTimer = 0;
let highlightRun = 0;

async function highlight() {
    if (props.html || typeof window === 'undefined') return;
    const run = ++highlightRun;

    try {
        const highlighter = await getHighlighter();
        const html = highlighter.codeToHtml(props.code, {
            lang: resolveLanguage(highlighter, props.language),
            theme: isDark.value ? 'dracula' : 'one-light'
        });

        if (run === highlightRun) highlightedHtml.value = html;
    } catch {
        if (run === highlightRun) highlightedHtml.value = '';
    }
}

watch([() => props.code, () => props.language, isDark], highlight, { immediate: true });

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    textarea.remove();
    if (!success) throw new Error('copy failed');
}

async function copy() {
    const text=highlightedElement.value?.querySelector('code')?.textContent ?? props.code;
    let copiedSuccessfully = false;

    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            copiedSuccessfully = true;
        } catch {
            copiedSuccessfully = false;
        }
    }

    if (!copiedSuccessfully) {
        try {
            fallbackCopy(text);
            copiedSuccessfully = true;
        } catch {
            copiedSuccessfully = false;
        }
    }

    if (!copiedSuccessfully) {
        toast('复制失败，请手动选择代码', 'error');
        return;
    }

    copied.value = true;
    toast('代码已复制', 'success');
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
        copied.value = false;
    }, 1600);
}

onBeforeUnmount(() => window.clearTimeout(resetTimer));
</script>

<template>
    <div class="docs-code" :class="{'md-numbered':numberFrom!=null}" :style="numberFrom!=null?{'counter-reset':'code-line '+(numberFrom-1)}:undefined">
        <div class="docs-code-head">
            <span>{{ title || language }}</span>
            <button class="docs-code-copy" type="button" @click="copy">
                {{ copied ? '已复制' : '复制代码' }}
            </button>
        </div>

        <div
            ref="highlightedElement"
            v-if="html || highlightedHtml"
            class="docs-code-highlight"
            v-html="html || highlightedHtml"
        ></div>
        <pre v-else class="docs-code-fallback"><code>{{ code }}</code></pre>
    </div>
</template>
