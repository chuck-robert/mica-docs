import { reactive } from 'vue';

let nextId = 0;
const state = reactive({ toasts: [] });

export const toastIcons = {
    default: 'i-info',
    success: 'i-check-circle',
    warning: 'i-alert-triangle',
    error: 'i-x-circle'
};

function dismiss(id) {
    const toast = state.toasts.find((item) => item.id === id);
    if (!toast || toast.leaving) return;
    toast.leaving = true;
    window.setTimeout(() => {
        const index = state.toasts.findIndex((item) => item.id === id);
        if (index >= 0) state.toasts.splice(index, 1);
    }, 260);
}

function toast(message, type = 'default') {
    if (!message) return;
    const id = ++nextId;
    state.toasts.push({
        id,
        message,
        type: toastIcons[type] ? type : 'default',
        leaving: false
    });

    while (state.toasts.length > 4) {
        state.toasts.shift();
    }

    window.setTimeout(() => dismiss(id), 3200);
    return id;
}

export function useToast() {
    return {
        toasts: state.toasts,
        toast,
        dismiss
    };
}
