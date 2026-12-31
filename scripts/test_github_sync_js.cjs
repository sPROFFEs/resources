const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const snapshot = JSON.parse(fs.readFileSync('data/github-projects.json', 'utf8'));
const valid = structuredClone(snapshot);
valid.updated_at = new Date(Math.max(Date.now(), Date.parse(snapshot.updated_at) + 1000)).toISOString();
valid.projects['vitreo-launcher'].stars = 999;
valid.projects['vitreo-launcher'].version = 'v9.0.0';
valid.projects['mayhem-portapack-enchanced'].version = 'v8.0.0-alpha';
const nodes = Object.keys(snapshot.projects).map(name => ({
    dataset: {githubRepo: name}, textContent: 'static'
}));
const rfLink = {dataset: {githubPrereleaseLink: 'mayhem-portapack-enchanced'}, href: ''};
const label = {textContent: 'static'};
const translations = Object.fromEntries(['en','es','de','fr'].map(lang => [lang, {}]));
const doc = {
    documentElement: {lang: 'es'},
    querySelectorAll: selector => selector === '[data-github-repo]' ? nodes : [rfLink],
    querySelector: () => label,
    addEventListener: (_, listener) => listener()
};
const ctx = {
    document: doc, translations, Intl, Date, Number, Math, AbortController, setTimeout, clearTimeout,
    fetch: async url => ({ok: true, json: async () => url.startsWith('http') ? valid : snapshot})
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/github-sync.js','utf8'), ctx);
setImmediate(() => {
    const vitreo = nodes.find(n => n.dataset.githubRepo === 'vitreo-launcher');
    assert.equal(vitreo.textContent, 'v9.0.0 · ★ 999');
    assert.match(rfLink.href, /releases\/tag\/v8\.0\.0-alpha$/);
    for (const lang of ['en','es','de','fr']) assert.ok(translations[lang]['projects-snapshot']);
    assert.match(label.textContent, /^GitHub actualizado/);
    console.log('Frontend metadata, release link and translations OK.');
});
