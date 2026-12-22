<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import MicaButton from '@/components/ui/MicaButton.vue';
import MicaProgress from '@/components/ui/MicaProgress.vue';
import MicaSwitch from '@/components/ui/MicaSwitch.vue';
import { useToast } from '@/composables/useToast';

import {site,pages} from 'virtual:mica-site'
import {brandLogo} from './brand'
import HomeBody from 'virtual:mica-home-body'
import {landing} from '../entry.js'
const installCommand = computed(()=>site.home.command || 'mica-docs init my-docs');
const start = ref(pages.find(p=>p.home && p.locale===site.fallbackLocale && p.edition===site.defaultVersion).path);
onMounted(()=>{
    let locale=''
    try {locale=localStorage.getItem('mica-docs-locale') || ''} catch {}
    const path = landing(site,'mica-docs-locale='+locale,navigator.languages.join(','))
    start.value='/'+path.slice(site.base.length)
});
const guide = computed(()=>pages.find(p=>p.key==='quick-start.md' && p.locale===pages.find(p=>p.path===start.value)?.locale && p.edition===site.defaultVersion)?.path || start.value);
const showcase = computed(()=>pages.find(p=>p.key==='publishing.md' && p.locale===pages.find(p=>p.path===start.value)?.locale && p.edition===site.defaultVersion)?.path || start.value);
const copied = ref(false);
const switchOn = ref(true);
const progress = 68;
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

const notes = [
    { no: '01', title: '编写示例', text: '代码、图库、流程图和公式可以写在同一篇 Markdown 文档里。' },
    { no: '02', title: '语义清晰', text: '原生控件、键盘操作、焦点与 aria 状态一起设计。' },
    { no: '03', title: '主题统一', text: '颜色、边框、阴影与动效由 CSS 变量集中管理。' }
];
</script>

<template>
    <div class="home">
        <header class="home-top">
            <RouterLink class="home-brand" to="/" aria-label="返回首页">
                <img class="home-brand-mark" :src="brandLogo(site)" alt="" width="28" height="28">
                <span>{{ site.title }}</span>
            </RouterLink>

            <nav class="home-nav" aria-label="首页导航">
                <RouterLink :to="showcase">组件预览</RouterLink>
                <RouterLink :to="start">介绍</RouterLink>
                <RouterLink :to="guide">安装</RouterLink>
                <RouterLink class="home-nav-cta" :to="start">打开文档</RouterLink>
            </nav>
        </header>

        <main class="home-main">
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

            <section v-if="site.home.showExamples!==false" class="home-specimen-band" aria-label="组件实例">
                <div class="home-band-head">
                    <span>LIVE COMPONENTS</span>
                    <RouterLink :to="showcase">全部 →</RouterLink>
                </div>

                <div class="home-band-grid">
                    <div class="home-band-item">
                        <span class="home-band-label">Button</span>
                        <div class="home-band-controls">
                            <MicaButton>默认</MicaButton>
                            <MicaButton variant="solid">主要操作</MicaButton>
                        </div>
                    </div>

                    <div class="home-band-item">
                        <span class="home-band-label">Switch</span>
                        <div class="home-band-inline">
                            <MicaSwitch v-model="switchOn" label="通知" />
                            <span>{{ switchOn ? '已开启' : '已关闭' }}</span>
                        </div>
                    </div>

                    <div class="home-band-item">
                        <span class="home-band-label">Progress</span>
                        <div class="home-band-inline home-band-inline--stack">
                            <MicaProgress :value="progress" />
                            <span>{{ progress }}%</span>
                        </div>
                    </div>
                </div>
            </section>

            <section v-if="site.home.showNotes!==false" class="home-notes" aria-labelledby="home-notes-title">
                <div class="home-notes-head">
                    <span>WHAT MATTERS</span>
                    <h2 id="home-notes-title">简单，但不简陋</h2>
                </div>

                <div class="home-note-list">
                    <article v-for="item in notes" :key="item.no" class="home-note-row">
                        <span class="home-note-no">{{ item.no }}</span>
                        <h3>{{ item.title }}</h3>
                        <p>{{ item.text }}</p>
                    </article>
                </div>
            </section>
        </main>

        <footer class="home-footer">
            <span>{{ site.title }} · Apache-2.0</span>
            <nav class="home-footer-nav" aria-label="页脚导航">
                <RouterLink :to="showcase">组件预览</RouterLink>
                <RouterLink :to="start">介绍</RouterLink>
                <RouterLink :to="guide">安装</RouterLink>
            </nav>
            <a :href="site.base+'rss.xml'">RSS</a>
            <span>Made for Vue 3 · v{{ site.version }}</span>
        </footer>
    </div>
</template>
