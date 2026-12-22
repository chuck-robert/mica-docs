<script setup>
import { computed } from 'vue';

const props = defineProps({
    target: {
        type: [String, Function],
        default: ''
    },
    offset: {
        type: Number,
        default: 0
    },
    behavior: {
        type: String,
        default: 'smooth',
        validator: (value) => ['smooth', 'auto'].includes(value)
    },
    block: {
        type: String,
        default: 'start',
        validator: (value) => ['start', 'center', 'end', 'nearest'].includes(value)
    },
    as: {
        type: String,
        default: 'a',
        validator: (value) => ['a', 'button'].includes(value)
    },
    ariaLabel: {
        type: String,
        default: ''
    },
    disabled: Boolean
});

const emit = defineEmits(['click', 'scroll', 'not-found']);

const href = computed(() => (
    typeof props.target === 'string' && props.target.trim() ? props.target.trim() : '#'
));

function resolveTarget() {
    if (typeof props.target === 'function') return props.target();
    if (typeof props.target === 'string') {
        const selector = props.target.trim();
        if (!selector) return null;
        try {
            return document.querySelector(selector)
                || (!selector.startsWith('#') ? document.getElementById(selector) : null);
        } catch {
            return null;
        }
    }
    return null;
}

function getScrollParent(element) {
    let parent = element.parentElement;
    while (parent) {
        const style = window.getComputedStyle(parent);
        const scrollable = /(auto|scroll|overlay)/.test(style.overflowY);
        if (scrollable && parent.scrollHeight > parent.clientHeight) return parent;
        parent = parent.parentElement;
    }
    return null;
}

function blockOffset(containerHeight, elementHeight) {
    if (props.block === 'center') return (containerHeight - elementHeight) / 2;
    if (props.block === 'end') return containerHeight - elementHeight;
    return 0;
}

function performScroll(element) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduce ? 'auto' : props.behavior;
    const container = getScrollParent(element);

    if (container) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = element.getBoundingClientRect();
        const top = container.scrollTop
            + (targetRect.top - containerRect.top)
            - blockOffset(container.clientHeight, element.getBoundingClientRect().height)
            - props.offset;
        container.scrollTo({ top: Math.max(0, top), behavior });
        return;
    }

    const top = window.scrollY
        + element.getBoundingClientRect().top
        - blockOffset(window.innerHeight, element.getBoundingClientRect().height)
        - props.offset;
    window.scrollTo({ top: Math.max(0, top), behavior });
}

function scroll() {
    if (props.disabled) return false;
    const target = resolveTarget();
    if (!target) {
        emit('not-found', props.target);
        return false;
    }
    performScroll(target);
    emit('scroll', target);
    return true;
}

function onClick(event) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = resolveTarget();
    emit('click', event, target);
    if (!target) {
        emit('not-found', props.target);
        return;
    }
    performScroll(target);
    emit('scroll', target);
}

defineExpose({ scroll });
</script>

<template>
    <component
        :is="as === 'button' ? 'button' : 'a'"
        class="mica-scroll-to"
        :href="as === 'a' ? href : undefined"
        :type="as === 'button' ? 'button' : undefined"
        :disabled="as === 'button' && disabled ? true : undefined"
        :aria-label="ariaLabel || undefined"
        :aria-disabled="disabled ? 'true' : undefined"
        :tabindex="disabled ? -1 : undefined"
        @click="onClick"
    >
        <slot />
    </component>
</template>
