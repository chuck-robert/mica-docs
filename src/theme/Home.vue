<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useToast } from '@/composables/useToast';

import {site,pages} from 'virtual:mica-site'
import {brandLogo} from './brand'
import HomeBody from 'virtual:mica-home-body'
import {landing} from '../entry.js'
const installCommand = computed(()=>site.home.command || 'npx @stearsoft/mica-docs init');
const start = ref(pages.find(p=>p.home && p.locale===site.fallbackLocale && p.edition===site.defaultVersion).path);
onMounted(()=>{
    let locale=''
    try {locale=localStorage.getItem('mica-docs-locale') || ''} catch {}
    const path = landing(site,locale?'mica-docs-locale='+locale:document.cookie,(navigator.languages?.length?navigator.languages:[navigator.language]).join(','))
    start.value='/'+path.slice(site.base.length)
});
const guide = computed(()=>pages.find(p=>p.key==='quick-start.md' && p.locale===pages.find(p=>p.path===start.value)?.locale && p.edition===site.defaultVersion)?.path || start.value);
const showcase = computed(()=>pages.find(p=>p.key==='publishing.md' && p.locale===pages.find(p=>p.path===start.value)?.locale && p.edition===site.defaultVersion)?.path || start.value);
const copied = ref(false);
const { toast } = useToast();
let copyTimer = 0;

async function copyInstall() {
    try {
        await navigator.clipboard.writeText(installCommand.value);
        copied.value = true;
        toast('安装命令已复制', 'success');
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => { copied.value = false; }, 1600);
    } catch {
        toast('复制失败，请手动选择命令', 'error');
    }
}

onBeforeUnmount(() => window.clearTimeout(copyTimer));

</script>

<template>
    <div class="home">
        <header v-region="'header'" class="home-top">
            <RouterLink class="home-brand" to="/" aria-label="返回首页">
                <img class="home-brand-mark" :src="brandLogo(site)" alt="" width="28" height="28">
                <span>{{ site.regions.header?.brand || site.title }}</span>
            </RouterLink>

            <div v-if="site.regions.header?.html" class="home-nav" v-html="site.regions.header.html"></div>
            <nav v-else class="home-nav" aria-label="首页导航">
                <RouterLink :to="showcase">组件预览</RouterLink>
                <RouterLink :to="start">介绍</RouterLink>
                <RouterLink :to="guide">安装</RouterLink>
                <RouterLink class="home-nav-cta" :to="start">打开文档</RouterLink>
            </nav>
        </header>

        <main v-region="'home'" class="home-main">
            <section class="home-hero" aria-labelledby="home-title">
                <div class="home-hero-copy">
                    <div class="home-eyebrow">
                        <span class="home-status-dot" aria-hidden="true"></span>
                        Markdown 文档系统
                        <span>v{{ site.version }}</span>
                    </div>

                    <h1 id="home-title">{{ site.home.title || site.title }}</h1>

                    <p class="home-lead">
                        {{ site.home.description || '用 Markdown 编写文档、交互示例和图解，发布可独立访问的静态页面。' }}
                    </p>

                    <div class="home-actions">
                        <RouterLink class="home-button home-button--primary" :to="start">
                            阅读文档
                            <span aria-hidden="true">→</span>
                        </RouterLink>
                        <RouterLink class="home-button" :to="guide">安装指南</RouterLink>
                    </div>

                    <div class="home-command">
                        <span class="home-command-prompt" aria-hidden="true">$</span>
                        <code>{{ installCommand }}</code>
                        <button class="home-command-copy" type="button" @click="copyInstall">
                            {{ copied ? '已复制' : '复制' }}
                        </button>
                    </div>

                    <p class="home-meta">{{ pages.filter(p=>!p.tagIndex).length }} 篇文档 · {{ site.locales.length }} 种语言</p>
                </div>
            </section>

            <div class="home-markdown"><HomeBody /></div>

        </main>

        <footer v-region="'footer'" class="home-footer">
            <div v-if="site.regions.footer?.html" v-html="site.regions.footer.html"></div>
            <template v-else>
            <span>{{ site.title }} · Apache-2.0</span>
            <nav class="home-footer-nav" aria-label="页脚导航">
                <RouterLink :to="showcase">组件预览</RouterLink>
                <RouterLink :to="start">介绍</RouterLink>
                <RouterLink :to="guide">安装</RouterLink>
            </nav>
            <a :href="site.base+'rss.xml'">RSS</a>
            <span>Made for Vue 3 · v{{ site.version }}</span>
            </template>
        </footer>
    </div>
</template>
