import { nextTick, onBeforeUnmount, watch } from 'vue';

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
].join(',');

let lockCount = 0;
let savedPaddingRight = '';

function lockScroll() {
    if (lockCount === 0) {
        const scrollbar = window.innerWidth - document.documentElement.clientWidth;
        savedPaddingRight = document.body.style.paddingRight;
        if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
        document.body.classList.add('is-locked');
    }
    lockCount += 1;
}

function unlockScroll() {
    if (lockCount === 0) return;
    lockCount -= 1;
    if (lockCount === 0) {
        document.body.classList.remove('is-locked');
        document.body.style.paddingRight = savedPaddingRight;
    }
}

/**
 * Modal / Drawer 共用浮层逻辑：
 * 焦点移交、焦点循环、Esc 关闭、背景滚动锁定、关闭后归还焦点。
 */
export function useOverlay(overlayRef, open, options = {}) {
    const { onClose, initialFocus, panelSelector = '.modal, .drawer' } = options;
    let lastFocus = null;
    let locked = false;
    let frame = 0;
    let retryTimer = 0;

    function getFocusable() {
        const root = overlayRef.value;
        if (!root) return [];
        return Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR)).filter((element) => (
            !element.disabled &&
            element.tabIndex >= 0 &&
            element.getClientRects().length > 0 &&
            !element.closest('[hidden]')
        ));
    }

    function focusInitial() {
        const root = overlayRef.value;
        if (!root || !open.value) return;
        const selectorTarget = initialFocus ? root.querySelector(initialFocus) : null;
        const target = selectorTarget || getFocusable()[0] || root.querySelector(panelSelector) || root;
        target.focus({ preventScroll: true });
    }

    function restoreFocus() {
        if (lastFocus && lastFocus.isConnected) {
            lastFocus.focus({ preventScroll: true });
        }
        lastFocus = null;
    }

    function handleKeydown(event) {
        if (!open.value) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            onClose?.();
            return;
        }

        if (event.key !== 'Tab') return;

        const focusable = getFocusable();
        if (!focusable.length) {
            event.preventDefault();
            overlayRef.value?.querySelector(panelSelector)?.focus({ preventScroll: true });
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const inside = overlayRef.value?.contains(active);

        if (event.shiftKey && (active === first || !inside)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (active === last || !inside)) {
            event.preventDefault();
            first.focus();
        }
    }

    function cleanup(restore = true) {
        if (frame) cancelAnimationFrame(frame);
        if (retryTimer) clearTimeout(retryTimer);
        frame = 0;
        retryTimer = 0;
        document.removeEventListener('keydown', handleKeydown);
        if (locked) {
            unlockScroll();
            locked = false;
        }
        if (restore) restoreFocus();
    }

    watch(
        open,
        (isOpen) => {
            if (isOpen) {
                lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                lockScroll();
                locked = true;
                document.addEventListener('keydown', handleKeydown);

                nextTick(() => {
                    if (!open.value) return;
                    frame = requestAnimationFrame(() => {
                        if (!open.value) return;
                        focusInitial();
                        retryTimer = window.setTimeout(() => {
                            if (open.value && overlayRef.value && !overlayRef.value.contains(document.activeElement)) {
                                focusInitial();
                            }
                        }, 80);
                    });
                });
            } else {
                cleanup(true);
            }
        },
        { immediate: true, flush: 'sync' }
    );

    onBeforeUnmount(() => cleanup(false));
}
