<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {site} from 'virtual:mica-site';
import DocsBrand from './DocsBrand.vue'
import DocsSearch from './DocsSearch.vue';
import MicaBreadcrumb from '@/components/ui/MicaBreadcrumb.vue';
import MicaDropdown from '@/components/ui/MicaDropdown.vue';
import DocsTools from './DocsTools.vue';
import MicaIcon from '@/components/ui/MicaIcon.vue';
import { isImageIcon, iconSource } from '../../../icons.js';
import { syncDocsTheme, useDocsTheme } from '@/composables/useDocsTheme';
import { useLibrary } from '@/data/docsPages';

defineProps({
    breadcrumb: {
        type: Array,
        required: true
    }
});

const route = useRoute();
const router = useRouter();
const mobileNavOpen = ref(false);
const { groups:docsGroups,current } = useLibrary();
const { isDark, preference, choose } = useDocsTheme();
const english = computed(()=>current.value.locale.startsWith('en'));
const themes = computed(()=>[{id:'system',label:english.value?'System':'跟随系统'},{id:'light',label:english.value?'Light':'浅色'},{id:'dark',label:english.value?'Dark':'深色'}]);
const themeOrder = ['system', 'light', 'dark'];
const activeThemeLabel = computed(()=>themes.value.find(theme=>theme.id===preference.value)?.label || themes.value[0].label);
function cycleTheme(event) {
    const index = themeOrder.indexOf(preference.value);
    choose(themeOrder[(index + 1) % themeOrder.length], event);
}

const navRef = ref(null);
const navIndicatorReady = ref(false);
const navIndicatorAnimated = ref(false);
const navIndicatorStyle = ref({ transform: 'translateY(0px)', height: '0px' });
let navResizeObserver = null;

function measureIndicator(link, nav) {
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    return {
        transform: `translateY(${linkRect.top - navRect.top + nav.scrollTop}px)`,
        height: `${linkRect.height}px`
    };
}

function enableIndicatorAnimation() {
    if (navIndicatorReady.value) return;
    navIndicatorReady.value = true;
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            navIndicatorAnimated.value = true;
        });
    });
}

function updateNavIndicator() {
    const nav = navRef.value;
    if (!nav) return;

    const active = nav.querySelector('a.is-active');
    if (!active) {
        navIndicatorReady.value = false;
        return;
    }

    navIndicatorStyle.value = measureIndicator(active, nav);
    enableIndicatorAnimation();
}

watch(
    () => route.fullPath,
    () => {
        mobileNavOpen.value = false;
    },
    { flush: 'post' }
);

watch(
    () => route.path,
    (path) => {
        nextTick(updateNavIndicator);
        const nav = navRef.value;
        if (!nav) return;
        const target = [...nav.querySelectorAll('a')]
            .find((link) => link.getAttribute('href') === router.resolve(path).href);
        if (!target) return;
        navIndicatorStyle.value = measureIndicator(target, nav);
        enableIndicatorAnimation();
    },
    { flush: 'sync' }
);

function onGlobalKeydown(event) {
    if (event.key === 'Escape' && mobileNavOpen.value) {
        mobileNavOpen.value = false;
    }
}

onMounted(() => {
    window.addEventListener('keydown', onGlobalKeydown);
    window.addEventListener('resize', updateNavIndicator);
    syncDocsTheme(true);
    nextTick(updateNavIndicator);
    window.requestAnimationFrame(updateNavIndicator);
    window.setTimeout(updateNavIndicator, 60);

    if ('ResizeObserver' in window && navRef.value) {
        navResizeObserver = new ResizeObserver(updateNavIndicator);
        navResizeObserver.observe(navRef.value);
    }

    if (document.fonts?.ready) {
        document.fonts.ready.then(updateNavIndicator);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onGlobalKeydown);
    window.removeEventListener('resize', updateNavIndicator);
    navResizeObserver?.disconnect();
});
</script>

<template>
    <div class="app docs-app" :class="{ 'nav-open': mobileNavOpen }">
        <aside class="demo-sidebar docs-sidebar" id="docsSidebar" aria-label="文档导航">

            <DocsBrand />
            <DocsSearch />
            <DocsTools class="docs-sidebar-tools" />

            <nav ref="navRef" class="demo-nav" aria-label="文档目录">
                <span
                    class="docs-nav-indicator"
                    :class="{ 'is-ready': navIndicatorReady, 'is-animated': navIndicatorAnimated }"
                    :style="navIndicatorStyle"
                    aria-hidden="true"
                ></span>
                <div v-for="group in docsGroups" :key="group.label" class="nav-group">
                    <RouterLink v-if="group.landing" :to="group.landing.path" class="nav-label docs-group-link"
                        active-class="is-active" @click="mobileNavOpen = false">{{ group.label }}</RouterLink>
                    <RouterLink
                        v-for="item in group.items.filter(page => page !== group.landing)"
                        :key="item.id"
                        v-ripple
                        :to="item.path"
                        active-class="is-active"
                        @click="mobileNavOpen = false"
                    >
                        <img v-if="isImageIcon(item.icon)" class="icon docs-page-icon" :src="iconSource(site,item.icon)" alt="" :style="{color:item.color}">
                        <MicaIcon v-else :name="item.icon" :style="{color:item.color}" />
                        <span>{{ item.title }}</span>
                    </RouterLink>
                </div>
            </nav>
        </aside>

        <div class="main">
            <main class="page docs-page">
                <div class="docs-crumb-row">
                    <button
                        class="icon-btn docs-menu-btn"
                        type="button"
                        aria-label="打开文档导航"
                        aria-controls="docsSidebar"
                        :aria-expanded="String(mobileNavOpen)"
                        @click="mobileNavOpen = !mobileNavOpen"
                    >
                        <MicaIcon name="i-menu" />
                    </button>
                    <MicaBreadcrumb
                        class="docs-breadcrumb"
                        :items="breadcrumb"
                        separator="chevron"
                        aria-label="面包屑"
                    />
                    <nav v-if="site.regions.header?.onDocs" v-region="'header'" class="docs-region-header" aria-label="站点导航" v-html="site.regions.header.html"></nav>
                    <DocsTools desktop class="docs-header-tools" />
                    <button
                        v-if="!site.mergeMenus"
                        class="btn docs-theme-toggle docs-theme-cycle"
                        type="button"
                        :aria-label="(english ? 'Theme: ' : '主题：') + activeThemeLabel"
                        :title="(english ? 'Theme: ' : '主题：') + activeThemeLabel"
                        @click="cycleTheme"
                    >
                        <MicaIcon :name="isDark ? 'ic-moon' : 'ic-sun'" />
                        <span>{{ activeThemeLabel }}</span>
                    </button>
                    <MicaDropdown v-else class="docs-theme-toggle theme-merged" :items="themes" :model-value="preference" selectable
                        :icon="isDark ? 'ic-moon' : 'ic-sun'" aria-label="明暗主题 / Theme" @select="(item,event)=>choose(item.id,event)" />
                </div>

                <div class="docs-card">
                    <slot />
                    <footer v-if="site.regions.footer?.onDocs" v-region="'footer'" class="docs-region-footer" v-html="site.regions.footer.html"></footer>
                </div>
            </main>
        </div>

        <div
            class="nav-scrim"
            aria-hidden="true"
            @click="mobileNavOpen = false"
        ></div>
    </div>
</template>
