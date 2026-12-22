import { computed, ref } from 'vue';
import { site } from 'virtual:mica-site';

const STORAGE_KEY = 'mica-docs-theme';

const preference = ref(site.theme);
const docsTheme = ref('light');
let media;
function refresh() {
    docsTheme.value = preference.value === 'system' ? (media?.matches ? 'dark' : 'light') : preference.value;
    applyDocsThemeClass(true);
}

function applyDocsThemeClass(active) {
    document.documentElement.classList.toggle('docs-dark', Boolean(active) && docsTheme.value === 'dark');
}

export function syncDocsTheme(active) {
    if (!media) {
        media = window.matchMedia('(prefers-color-scheme: dark)');
        media.addEventListener('change', refresh);
    }
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (['light','dark','system'].includes(stored)) preference.value = stored;
    } catch {}
    refresh();
    applyDocsThemeClass(active);
}

export function useDocsTheme() {
    const isDark = computed(() => docsTheme.value === 'dark');

    function choose(nextTheme,event) {
        const applyNextTheme = () => {
            preference.value = nextTheme;
            refresh();
            try {
                window.localStorage.setItem(STORAGE_KEY, preference.value);
            } catch {
                // localStorage 不可用时仅保留当前会话状态
            }
            applyDocsThemeClass(true);
        };

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || reduceMotion) {
            applyNextTheme();
            return;
        }

        const x = event?.clientX ?? window.innerWidth / 2;
        const y = event?.clientY ?? window.innerHeight / 2;
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        let transition;
        try {
            transition = document.startViewTransition(applyNextTheme);
        } catch {
            applyNextTheme();
            return;
        }
        transition.ready.then(() => {
            document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${radius}px at ${x}px ${y}px)`
                    ]
                },
                {
                    duration: 480,
                    easing: 'cubic-bezier(.22, .8, .32, 1)',
                    pseudoElement: '::view-transition-new(root)'
                }
            );
        }).catch(() => {});
    }

    return { isDark, preference, choose };
}
