const HIGHLIGHT_LANGUAGES = ['vue', 'html', 'javascript', 'typescript', 'css', 'json', 'bash'];

const languageAliases = {
    js: 'javascript',
    ts: 'typescript',
    sh: 'bash',
    shell: 'bash',
    htm: 'html'
};

let highlighterPromise = null;

export function normalizeLanguage(language) {
    const value = String(language || 'vue').toLowerCase();
    return languageAliases[value] || value;
}

export function resolveLanguage(highlighter, language) {
    const normalized = normalizeLanguage(language);
    const loaded = highlighter.getLoadedLanguages();
    return loaded.includes(normalized) ? normalized : 'text';
}

export function getHighlighter() {
    if (!highlighterPromise) {
        highlighterPromise = Promise.all([
            import('shiki/core'),
            import('shiki/engine/oniguruma'),
            import('shiki/themes/one-light.mjs'),
            import('shiki/themes/dracula.mjs'),
            import('shiki/langs/vue.mjs'),
            import('shiki/langs/html.mjs'),
            import('shiki/langs/css.mjs'),
            import('shiki/langs/javascript.mjs'),
            import('shiki/langs/typescript.mjs'),
            import('shiki/langs/json.mjs'),
            import('shiki/langs/bash.mjs')
        ]).then(([
            { createHighlighterCore },
            { createOnigurumaEngine },
            oneLightModule,
            draculaModule,
            vueModule,
            htmlModule,
            cssModule,
            javascriptModule,
            typescriptModule,
            jsonModule,
            bashModule
        ]) => createHighlighterCore({
            themes: [oneLightModule.default, draculaModule.default],
            langs: [
                vueModule.default,
                htmlModule.default,
                cssModule.default,
                javascriptModule.default,
                typescriptModule.default,
                jsonModule.default,
                bashModule.default
            ],
            engine: createOnigurumaEngine(() => import('shiki/wasm'))
        }));
    }

    return highlighterPromise;
}

export { HIGHLIGHT_LANGUAGES };
