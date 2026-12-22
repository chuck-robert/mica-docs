const handlers = new WeakMap();

function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function handleRipple(event) {
    const host = event.currentTarget;

    if (prefersReducedMotion()) return;

    const rect = host.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    const originX = event.detail === 0 ? rect.width / 2 : event.clientX - rect.left;
    const originY = event.detail === 0 ? rect.height / 2 : event.clientY - rect.top;

    ripple.className = 'corrugation-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${originX - size / 2}px`;
    ripple.style.top = `${originY - size / 2}px`;

    host.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
}

/**
 * 点击涟漪指令（参考 tfseek.top 的 corrugation 实现）。
 * 用法：<button v-ripple>...</button>
 */
export const ripple = {
    mounted(el) {
        el.style.position = 'relative';
        el.style.overflow = 'hidden';
        el.addEventListener('click', handleRipple);
        handlers.set(el, handleRipple);
    },
    unmounted(el) {
        const handler = handlers.get(el);
        if (handler) el.removeEventListener('click', handler);
        handlers.delete(el);
    }
};

export default ripple;
