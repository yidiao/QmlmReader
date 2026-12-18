// Shared data readers. Paths are relative to this script in both site layouts.
(function () {
    'use strict';
    const root = new URL('../', document.currentScript.src);
    const sources = {
        articles: 'data/articles.json',
        collections: 'data/collections.json',
        gallery: 'data/gallery.json',
        rectify: 'data/rectify.json',
        columns: 'data/international-columns.json',
        downloads: 'downloads/manifest.unified.json'
    };
    const requests = new Map();

    window.QMLMData = {
        url(path) {
            return new URL(path, root).href;
        },
        load(name) {
            if (!Object.hasOwn(sources, name)) return Promise.reject(new Error('未知数据源：' + name));
            if (!requests.has(name)) {
                const path = sources[name];
                const request = fetch(new URL(path, root)).then(response => {
                    if (!response.ok) throw new Error(path + '：HTTP ' + response.status);
                    return response.json();
                }).catch(error => {
                    requests.delete(name);
                    throw error;
                });
                requests.set(name, request);
            }
            return requests.get(name);
        }
    };
})();
