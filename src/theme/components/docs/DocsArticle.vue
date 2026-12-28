<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import MicaProgress from '@/components/ui/MicaProgress.vue';
import DocsSource from './DocsSource.vue';
import DocsActions from './DocsActions.vue';
import MicaBadge from '@/components/ui/MicaBadge.vue';
import MicaButton from '@/components/ui/MicaButton.vue';
import { site } from 'virtual:mica-site';
import { useLibrary, getDocsPage } from '@/data/docsPages';

const props = defineProps({
    slug: {
        type: String,
        required: true
    }
});

const route = useRoute();
const page = computed(() => getDocsPage(props.slug));
const isDesignFoundation = computed(() => page.value.group === '设计基础');
const firstSectionId = computed(() => page.value.sections[0]?.id || '');
const apiSection = computed(() => (
    isDesignFoundation.value
        ? null
        : page.value.sections.find((section) => section.id === 'api')
));
const {ordered} = useLibrary();
const tagPage=computed(()=>ordered.value.find(p=>p.tagIndex))
const index = computed(()=>ordered.value.findIndex(p=>p.id===props.slug));
const categoryPages = computed(()=>ordered.value.filter(p=>p.group===page.value.group && p.id!==props.slug));
const english = computed(()=>page.value.locale.startsWith('en'));

const activeToc = ref(page.value.sections[0]?.id || '');
const progress=ref(0);
const narrow=ref(false), heroTools=ref(null);
let layoutQuery;
function syncLayout(){narrow.value=layoutQuery.matches}
let observer;
let tocTicking = false;
let tocScrollRoot = null;

function scrollToId(id) {
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

function scrollToHash(hash) {
    if (!hash) {tocScrollRoot?.scrollTo({top:0});return;}
    nextTick(() => {
        const id = hash.replace(/^#/, '');
        const target = document.getElementById(id);
        if (!target) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
}

function updateActiveToc() {
    if (!tocScrollRoot) return;

    const max=tocScrollRoot.scrollHeight-tocScrollRoot.clientHeight;
    progress.value=max>0?Math.round(Math.min(1,Math.max(0,tocScrollRoot.scrollTop/max))*100):100;
    const probe = tocScrollRoot.getBoundingClientRect().top + 90;
    let current = page.value.sections[0]?.id || '';

    for (const section of page.value.sections) {
        const element = document.getElementById(section.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= probe) current = section.id;
    }

    if (tocScrollRoot.scrollTop + tocScrollRoot.clientHeight >= tocScrollRoot.scrollHeight - 8) {
        current = page.value.sections[page.value.sections.length - 1]?.id || current;
    }

    activeToc.value = current;
}

function onTocScroll() {
    if (tocTicking) return;
    tocTicking = true;
    window.requestAnimationFrame(() => {
        updateActiveToc();
        tocTicking = false;
    });
}

watch(() => route.hash, (hash) => {
    scrollToHash(hash);
});

onMounted(() => {
    layoutQuery=window.matchMedia('(max-width:1180px)');
    syncLayout();
    layoutQuery.addEventListener('change',syncLayout);
    tocScrollRoot = document.querySelector('.docs-card');
    if (tocScrollRoot) tocScrollRoot.scrollTop = 0;
    updateActiveToc();
    if(tocScrollRoot && window.ResizeObserver){observer=new ResizeObserver(onTocScroll);observer.observe(tocScrollRoot);observer.observe(tocScrollRoot.firstElementChild)}
    tocScrollRoot?.addEventListener('scroll', onTocScroll, { passive: true });
    window.addEventListener('resize', updateActiveToc);
    scrollToHash(route.hash);
});

onBeforeUnmount(() => {
    layoutQuery?.removeEventListener('change',syncLayout);
    observer?.disconnect();
    tocScrollRoot?.removeEventListener('scroll', onTocScroll);
    window.removeEventListener('resize', updateActiveToc);
});
</script>

<template>
    <div class="docs-layout">
        <div class="docs-content">
                <header class="docs-hero">
                    <div class="docs-meta-row">
                    <div v-if="!page.autoCategory" class="docs-hero-meta">
                        <MicaBadge v-if="page.group">{{ page.group }}</MicaBadge>
                        <MicaBadge :variant="page.statusVariant || 'success'">
                            {{ page.status || (english ? 'Stable' : '稳定') }}
                        </MicaBadge>
                        <span v-if="page.version" class="docs-version">v{{ page.version }}</span>
                        <time class="docs-version" :datetime="page.updatedAt">{{ english ? 'Updated' : '更新于' }} {{ page.updatedAt }}</time>
                        <span v-if="site.readingTime" class="docs-version">{{ english ? page.minutes+' min read' : '约 '+page.minutes+' 分钟阅读' }}</span>
                    </div>
                    <div ref="heroTools" class="docs-hero-tools"></div>
                    </div>
                    <img v-if="page.cover" class="docs-cover" :src="page.cover" :alt="page.coverAlt">
                    <h1 :id="page.headingId || undefined">{{ page.title }}</h1>
                    <nav class="docs-tags" v-if="page.tags?.length && tagPage" aria-label="Tags"><RouterLink v-for="tag in page.tags" :key="tag" :to="{path:tagPage.path,hash:'#tag-'+tag}"># {{ tag }}</RouterLink></nav>
                    <p class="docs-lead">{{ page.description }}</p>
                    <div data-export-ignore v-if="apiSection || isDesignFoundation" class="docs-hero-actions">
                        <MicaButton v-if="isDesignFoundation" variant="solid" @click="scrollToId(firstSectionId)">
                            开始阅读
                        </MicaButton>
                        <MicaButton v-if="apiSection" @click="scrollToId(apiSection.id)">
                            API
                        </MicaButton>
                    </div>
                </header>

                <slot />

                <nav v-if="page.category" class="docs-category-list" aria-label="分类文章">
                    <RouterLink v-for="item in categoryPages" :key="item.id" :to="item.path"><strong>{{ item.title }}</strong><span>{{ item.description }}</span></RouterLink>
                </nav>
                <DocsSource v-if="page.showSource && !page.special" :path="page.route" :english="english"/>
                <nav data-export-ignore v-if="site.pagination && index>=0 && ordered.length>1" class="docs-pagination" aria-label="文章导航">
                    <RouterLink v-if="index>0" rel="prev" :to="ordered[index-1].path"><small>← {{ english ? 'Previous' : '上一篇' }}</small>{{ ordered[index-1].title }}</RouterLink>
                    <RouterLink v-if="index+1<ordered.length" rel="next" :to="ordered[index+1].path"><small>{{ english ? 'Next' : '下一篇' }} →</small>{{ ordered[index+1].title }}</RouterLink>
                </nav>
            </div>

            <aside class="docs-toc" aria-label="本页目录">
                <span class="docs-toc-title">{{ english ? 'On this page' : '本页目录' }}</span>
                <nav class="docs-toc-nav">
                    <a
                        v-for="item in page.sections"
                        :key="item.id"
                        :href="`#${item.id}`"
                        :class="{ 'is-active': activeToc === item.id }"
                        @click.prevent="scrollToId(item.id)"
                    >{{ item.label }}</a>
                </nav>
                <Teleport to="#mica-overlays" :disabled="!narrow">
                    <MicaProgress v-if="site.readingProgress" class="reading-meter" :class="{'reading-meter-edge':narrow}" size="sm"
                        :value="progress" :label="english?'Reading progress':'阅读进度'"/>
                </Teleport>
                <Teleport :to="heroTools || '#mica-overlays'" :disabled="!narrow || !heroTools">
                    <DocsActions :page="page"/>
                </Teleport>
            </aside>
    </div>
</template>
