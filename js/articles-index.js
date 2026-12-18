/* ==========================================================================
   articles-index.js — 经典著作档案馆（html/articles/articles.html）前端逻辑
   --------------------------------------------------------------------------
   数据：js/site-data.js 读取 data/articles.json 和 data/collections.json
   视图：卡捆合集浏览（就地展开）→ 吸顶检索台 → 档案索引（卡片/列表）
   契约：卡片保留 .article-card / .card-title a / .read-more / .card-footer /
         .card-footer-actions 钩子，js/preferences.js 的收藏与阅读历史依赖它们。
   ========================================================================== */
(function () {
    'use strict';

    if (window.__QMLM_ARTICLES_INDEX_READY__) return;

    var VIEW_MODE_KEY = 'qmlm:articles:view-mode';
    var SORT_KEY = 'qmlm:articles:sort';
    var FILTER_OPEN_KEY = 'qmlm:articles:filter-open';

    var AUTHOR_LABELS = { marx: '马克思', engels: '恩格斯', lenin: '列宁', stalin: '斯大林', mao: '毛泽东' };
    var AUTHOR_ORDER = ['marx', 'engels', 'lenin', 'stalin', 'mao'];
    var CATEGORY_LABELS = {
        philosophy: '哲学基础',
        politics: '政治理论',
        military: '军事战略',
        economics: '政治经济学',
        party: '党的建设',
        culture: '思想文化'
    };
    var CATEGORY_ORDER = ['philosophy', 'politics', 'military', 'economics', 'party', 'culture'];
    var PRIORITY_LABELS = { '5': '五★', '4': '四★', '3': '三★' };
    var SORTS = {
        'year-asc': { label: '编年 ↑', compare: compareYearAsc },
        'year-desc': { label: '编年 ↓', compare: compareYearDesc },
        'priority': { label: '评级 ↓', compare: comparePriority }
    };

    var state = {
        articles: [],          /* 可渲染条目（已剔除 imported 占位） */
        collections: [],
        articleMap: {},
        filters: {
            priority: 'all',
            author: 'all',
            category: 'all',
            decade: 'all',
            collection: 'all',
            search: ''
        },
        sort: 'year-asc',
        viewMode: 'grid',
        activeCollection: null,
        deckTrigger: null
    };

    /* ============================ 小工具 ============================ */

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function normalizeText(value) {
        return String(value == null ? '' : value).toLowerCase();
    }

    function byId(id) {
        return document.getElementById(id);
    }

    function store(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (err) { /* 隐私模式下静默降级 */ }
    }

    function readStore(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (err) {
            return null;
        }
    }

    function isImported(article) {
        return !!(article && article.file && String(article.file).indexOf('articles/imported/') === 0);
    }

    function isRenderable(article) {
        return !!article && !!article.title && !isImported(article);
    }

    function isWip(article) {
        return !article || article.ready === false || !article.file || isImported(article);
    }

    function priorityOf(article) {
        return Number(article && article.priority || 0);
    }

    function authorKeyOf(article) {
        return String(article && article.authorKey || '');
    }

    function categoryKeyOf(article) {
        return String(article && (article.type || article.category) || '');
    }

    function authorLabel(key) {
        return AUTHOR_LABELS[key] || String(key || '未署名');
    }

    function categoryLabel(key) {
        return CATEGORY_LABELS[key] || String(key || '未分类');
    }

    function yearOf(article) {
        var raw = String(article && (article.year || article.date) || '');
        var matched = raw.match(/\d{4}/);
        return matched ? parseInt(matched[0], 10) : 9999;
    }

    function dateLabel(article) {
        var raw = article && (article.date || article.year);
        return raw ? String(raw) : '年份待补';
    }

    /* 年代取整到十年（1843 -> 1840）；无年份返回 0，便于过滤时排除 */
    function decadeOf(article) {
        var year = yearOf(article);
        return year === 9999 ? 0 : Math.floor(year / 10) * 10;
    }

    /* 合集条目里的日期常只写四位年份，补一个「年」字保持列对齐 */
    function normalizeYearLabel(value) {
        var text = String(value == null ? '' : value).trim();
        return /^\d{4}$/.test(text) ? text + '年' : text;
    }

    function articleHref(article) {
        if (!article || !article.file) return '';
        return String(article.file)
            .replace(/^\.\//, '')
            .replace(/^articles\//, '')
            .replace(/^html\/articles\//, '');
    }

    function keywordsOf(article) {
        return Array.isArray(article && article.keywords) ? article.keywords.filter(Boolean).map(String) : [];
    }

    function searchText(article) {
        return normalizeText([
            article && article.title,
            article && article.author,
            article && article.category,
            categoryLabel(categoryKeyOf(article)),
            keywordsOf(article).join(' '),
            dateLabel(article),
            priorityOf(article) >= 5 ? '五★ 五星' : '四★ 四星'
        ].join(' '));
    }

    function starGlyphs(priority) {
        var filled = Math.max(0, Math.min(5, Number(priority) || 0));
        var html = '';
        for (var i = 0; i < filled; i++) html += '★';
        for (var j = filled; j < 5; j++) html += '☆';
        return html;
    }

    function pad2(n) {
        return (n < 10 ? '0' : '') + n;
    }

    /* ============================ 排序 ============================ */

    function compareYearAsc(a, b) {
        var ay = yearOf(a), by = yearOf(b);
        if (ay !== by) return ay - by;
        return String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hans-CN');
    }

    function compareYearDesc(a, b) {
        var ay = yearOf(a), by = yearOf(b);
        if (ay !== by) return by - ay;
        return String(b.title || '').localeCompare(String(a.title || ''), 'zh-Hans-CN');
    }

    function comparePriority(a, b) {
        var ap = priorityOf(a), bp = priorityOf(b);
        if (ap !== bp) return bp - ap;
        return compareYearAsc(a, b);
    }

    /* ============================ 过滤 ============================ */

    function matches(article, skipKey) {
        var priority = priorityOf(article);
        var status = isWip(article) ? 'wip' : String(priority);
        var filters = state.filters;

        if (skipKey !== 'priority' && filters.priority !== 'all') {
            if (filters.priority === 'wip') {
                if (status !== 'wip') return false;
            } else if (String(priority) !== String(filters.priority)) {
                return false;
            }
        }
        if (skipKey !== 'author' && filters.author !== 'all' && authorKeyOf(article) !== filters.author) return false;
        if (skipKey !== 'category' && filters.category !== 'all' && categoryKeyOf(article) !== filters.category) return false;
        if (skipKey !== 'decade' && filters.decade !== 'all' && String(decadeOf(article)) !== String(filters.decade)) return false;
        if (skipKey !== 'collection' && filters.collection !== 'all') {
            var ids = Array.isArray(article.collections) ? article.collections : [];
            if (ids.indexOf(filters.collection) === -1) return false;
        }
        if (skipKey !== 'search' && filters.search && searchText(article).indexOf(filters.search) === -1) return false;
        return true;
    }

    function filteredArticles() {
        var list = state.articles.filter(function (article) { return matches(article); });
        return list.sort(SORTS[state.sort].compare);
    }

    function countFor(key, value) {
        return state.articles.reduce(function (total, article) {
            if (!matches(article, key)) return total;
            if (key === 'priority') {
                var status = isWip(article) ? 'wip' : String(priorityOf(article));
                return status === value ? total + 1 : total;
            }
            if (key === 'author') return authorKeyOf(article) === value ? total + 1 : total;
            if (key === 'category') return categoryKeyOf(article) === value ? total + 1 : total;
            if (key === 'collection') {
                var ids = Array.isArray(article.collections) ? article.collections : [];
                return ids.indexOf(value) !== -1 ? total + 1 : total;
            }
            if (key === 'decade') return String(decadeOf(article)) === String(value) ? total + 1 : total;
            return total;
        }, 0);
    }

    /* ============================ 首屏数字 ============================ */

    function renderStats() {
        var list = state.articles;
        if (!list.length) return;

        var authors = {}, categories = {}, minYear = 9999, maxYear = 0;
        list.forEach(function (article) {
            authors[authorKeyOf(article)] = true;
            categories[categoryKeyOf(article)] = true;
            var y = yearOf(article);
            if (y !== 9999) {
                if (y < minYear) minYear = y;
                if (y > maxYear) maxYear = y;
            }
        });

        var values = {
            articles: list.length,
            authors: Object.keys(authors).length,
            categories: Object.keys(categories).length,
            span: maxYear >= minYear ? (maxYear - minYear) : 0,
            era: minYear + '—' + maxYear,
            footer: '经典著作档案 · ' + list.length + ' 篇 · ' + minYear + '—' + maxYear
        };

        var nodes = document.querySelectorAll('[data-stat]');
        for (var i = 0; i < nodes.length; i++) {
            var key = nodes[i].getAttribute('data-stat');
            if (Object.prototype.hasOwnProperty.call(values, key)) nodes[i].textContent = String(values[key]);
        }

        var fiveStar = document.getElementById('fiveStarCount');
        if (fiveStar) {
            fiveStar.textContent = String(list.filter(function (a) { return priorityOf(a) >= 5; }).length);
        }
    }

    /* ============================ 合集卡捆 ============================ */

    function collectionReadyCount(collection) {
        var articles = Array.isArray(collection && collection.articles) ? collection.articles : [];
        var ready = 0;
        articles.forEach(function (item) {
            if (item && item.status === 'ready') ready++;
        });
        return { ready: ready, total: articles.length };
    }

    function deckSeal(title) {
        var text = String(title || '').replace(/[\s·]/g, '');
        return text ? text.charAt(0) : '档';
    }

    function renderCollections() {
        var grid = byId('collectionsGrid');
        var count = byId('collectionCount');
        if (!grid) return;

        var collections = state.collections;
        if (!collections.length) {
            grid.innerHTML = '<div class="arc-loading">暂无合集数据</div>';
            if (count) count.textContent = '0 组';
            return;
        }

        var readySum = 0, totalSum = 0;
        grid.innerHTML = collections.map(function (collection, index) {
            var stat = collectionReadyCount(collection);
            readySum += stat.ready;
            totalSum += stat.total;
            var percent = stat.total ? Math.round((stat.ready / stat.total) * 100) : 0;
            var tone = (index % 6) + 1;
            return '<button type="button" class="deck" data-deck-index="' + index + '" data-tone="' + tone + '" aria-expanded="false">' +
                '<span class="deck-layers" aria-hidden="true"><span class="deck-layer"></span><span class="deck-layer"></span></span>' +
                '<span class="deck-face">' +
                    '<span class="deck-top">' +
                        '<span class="deck-code">' + pad2(index + 1) + '</span>' +
                        '<span class="deck-seal" aria-hidden="true">' + esc(deckSeal(collection.title)) + '</span>' +
                        '<span class="deck-count">' + stat.ready + ' / ' + stat.total + '</span>' +
                    '</span>' +
                    '<span class="deck-title">' + esc(collection.title || '未命名合集') + '</span>' +
                    '<span class="deck-sub">' + esc(collection.subtitle || '') + '</span>' +
                    '<span class="deck-desc">' + esc(collection.desc || '') + '</span>' +
                    '<span class="deck-progress" aria-hidden="true"><i style="width:' + percent + '%"></i></span>' +
                    '<span class="deck-cue">翻开查看 <span aria-hidden="true">→</span></span>' +
                '</span>' +
            '</button>';
        }).join('');

        if (count) count.textContent = collections.length + ' 组 · 已录入 ' + readySum + ' / ' + totalSum + ' 篇';

        var decks = grid.querySelectorAll('.deck');
        for (var i = 0; i < decks.length; i++) {
            decks[i].addEventListener('click', function () {
                var index = Number(this.getAttribute('data-deck-index'));
                openDeck(state.collections[index], this);
            });
        }
    }

    function openDeck(collection, trigger) {
        var viewer = byId('deckViewer');
        if (!viewer || !collection) return;

        state.deckTrigger = trigger || null;

        var items = Array.isArray(collection.articles) ? collection.articles : [];
        var ready = 0;
        var indexable = 0;
        items.forEach(function (item) {
            if (item && item.status === 'ready') {
                ready++;
                /* 导入稿（articles/imported/…）已发布但不进 30 篇档案索引，这里单独计数以便说明差额 */
                if (item.title && state.articleMap[item.title]) indexable++;
            }
        });

        state.activeCollection = collection.id || null;

        var kicker = byId('deckKicker');
        var title = byId('deckTitle');
        var sub = byId('deckSub');
        var desc = byId('deckDesc');
        var list = byId('deckList');
        var foot = byId('deckFoot');

        if (kicker) kicker.textContent = '合集 / COLLECTION';
        if (title) title.textContent = collection.title || '合集';
        if (sub) sub.textContent = collection.subtitle || '';
        if (desc) desc.textContent = collection.desc || '';

        if (list) {
            list.innerHTML = items.map(function (item, idx) {
                var articleTitle = item && item.title ? String(item.title) : '未命名条目';
                var matched = state.articleMap[articleTitle];
                var href = matched ? articleHref(matched) : (item && item.slug ? String(item.slug) + '.html' : '');
                var isReady = item && item.status === 'ready';
                var year = matched ? dateLabel(matched) : (item && item.date ? String(item.date) : '');
                year = normalizeYearLabel(year);
                return '<li class="deck-item">' +
                    '<span class="deck-item-num">' + pad2(idx + 1) + '</span>' +
                    '<span class="deck-item-year">' + esc(year) + '</span>' +
                    (href && isReady
                        ? '<a class="deck-item-title" href="' + esc(href) + '">' + esc(articleTitle) + '</a>'
                        : '<span class="deck-item-title is-wip">' + esc(articleTitle) + '</span>') +
                    '<span class="deck-item-status' + (isReady ? '' : ' is-wip') + '">' + (isReady ? '已录入' : '施工中') + '</span>' +
                '</li>';
            }).join('');
        }

        if (foot) {
            var footText = items.length === ready
                ? '本组共 ' + items.length + ' 篇 · 已全部录入，可直接阅读'
                : '本组共 ' + items.length + ' 篇 · 已录入 ' + ready + ' 篇 · 余下 ' + (items.length - ready) + ' 篇由编者整理中';
            if (ready > indexable) {
                footText += '（其中 ' + (ready - indexable) + ' 篇为导入稿，未收入档案索引）';
            }
            foot.textContent = footText;
        }

        viewer.hidden = false;

        // 卡捆高亮
        var decks = document.querySelectorAll('.deck');
        for (var i = 0; i < decks.length; i++) {
            var deckIndex = Number(decks[i].getAttribute('data-deck-index'));
            var isActive = state.collections[deckIndex] && state.collections[deckIndex].id === state.activeCollection;
            decks[i].classList.toggle('is-active', !!isActive);
            decks[i].setAttribute('aria-expanded', isActive ? 'true' : 'false');
        }

        // 让展开区进入视野（避开吸顶导航与检索台）
        window.setTimeout(function () {
            try {
                viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (err) {
                viewer.scrollIntoView();
            }
            var closeBtn = byId('deckClose');
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        }, 40);
    }

    function closeDeck() {
        var viewer = byId('deckViewer');
        if (viewer) viewer.hidden = true;
        var trigger = state.deckTrigger;
        state.activeCollection = null;
        state.deckTrigger = null;
        var decks = document.querySelectorAll('.deck');
        for (var i = 0; i < decks.length; i++) {
            decks[i].classList.remove('is-active');
            decks[i].setAttribute('aria-expanded', 'false');
        }
        /* 关掉详情后焦点回到触发它的卡捆，不要把焦点丢到 body */
        if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
            trigger.focus({ preventScroll: true });
        }
    }

    /* ============================ 筛选盘 ============================ */

    function chipHtml(dim, value, label, count, pressed) {
        return '<button type="button" class="chip' + (count === 0 && !pressed ? ' is-empty' : '') + '"' +
            ' data-dim="' + dim + '" data-value="' + esc(value) + '"' +
            ' aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
            label + ' <span class="chip-count">' + count + '</span>' +
        '</button>';
    }

    function renderFilterBars() {
        var priorityBar = byId('priorityBar');
        var authorBar = byId('authorBar');
        var categoryBar = byId('categoryBar');
        var decadeBar = byId('decadeBar');
        var filters = state.filters;

        if (priorityBar) {
            var hasWip = state.articles.some(isWip);
            var html = chipHtml('priority', 'all', '全部', state.articles.filter(function (a) { return matches(a, 'priority'); }).length, filters.priority === 'all');
            [5, 4].forEach(function (p) {
                var count = countFor('priority', String(p));
                if (count === 0 && String(filters.priority) !== String(p)) return;
                html += chipHtml('priority', String(p), PRIORITY_LABELS[String(p)] || (p + '★'), count, String(filters.priority) === String(p));
            });
            if (hasWip) {
                html += chipHtml('priority', 'wip', '施工中', countFor('priority', 'wip'), filters.priority === 'wip');
            }
            priorityBar.innerHTML = html;
        }

        if (authorBar) {
            var authors = Object.keys(AUTHOR_LABELS).filter(function (key) {
                return state.articles.some(function (a) { return authorKeyOf(a) === key; });
            });
            authors.sort(function (a, b) {
                return AUTHOR_ORDER.indexOf(a) - AUTHOR_ORDER.indexOf(b);
            });
            authorBar.innerHTML = chipHtml('author', 'all', '全部', state.articles.filter(function (a) { return matches(a, 'author'); }).length, filters.author === 'all') +
                authors.map(function (key) {
                    return chipHtml('author', key, authorLabel(key), countFor('author', key), filters.author === key);
                }).join('');
        }

        if (categoryBar) {
            var categories = Object.keys(CATEGORY_LABELS).filter(function (key) {
                return state.articles.some(function (a) { return categoryKeyOf(a) === key; });
            });
            categories.sort(function (a, b) {
                return CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b);
            });
            categoryBar.innerHTML = chipHtml('category', 'all', '全部', state.articles.filter(function (a) { return matches(a, 'category'); }).length, filters.category === 'all') +
                categories.map(function (key) {
                    return chipHtml('category', key, categoryLabel(key), countFor('category', key), filters.category === key);
                }).join('');
        }

        if (decadeBar) {
            /* 年代刻度：只列有篇目的十年段；计数用全集，保证这一行不随其它筛选抖动 */
            var decades = [];
            var seenDecade = {};
            state.articles.forEach(function (article) {
                var decade = decadeOf(article);
                if (!decade || seenDecade[decade]) return;
                seenDecade[decade] = true;
                decades.push(decade);
            });
            decades.sort(function (a, b) { return a - b; });
            /* 十年段清单固定（不随筛选消失），但计数按当前其它筛选收窄，0 篇的置灰 */
            decadeBar.innerHTML = chipHtml('decade', 'all', '全部', state.articles.filter(function (a) { return matches(a, 'decade'); }).length, filters.decade === 'all') +
                decades.map(function (decade) {
                    var count = countFor('decade', String(decade));
                    return chipHtml('decade', String(decade), decade + 's', count, String(filters.decade) === String(decade));
                }).join('');
        }

        /* 合集筛选只在从卡捆「只看这一组」进来时存在，此时补一行可见的合集行，
           否则筛选盘里全显示「全部」却带着 badge，用户找不到清空入口 */
        if (collectionRow && collectionBar) {
            var collectionActive = filters.collection !== 'all';
            collectionRow.hidden = !collectionActive;
            if (collectionActive) {
                var activeCollection = findCollection(filters.collection);
                collectionBar.innerHTML = chipHtml('collection', 'all', '全部', state.articles.filter(function (a) { return matches(a, 'collection'); }).length, false) +
                    chipHtml('collection', filters.collection, activeCollection ? activeCollection.title : filters.collection, countFor('collection', filters.collection), true);
            } else {
                collectionBar.innerHTML = '';
            }
        }

        var buttons = document.querySelectorAll('.filter-chips .chip');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function () {
                var dim = this.getAttribute('data-dim');
                var value = this.getAttribute('data-value') || 'all';
                if (dim === 'priority') state.filters.priority = value;
                if (dim === 'author') state.filters.author = value;
                if (dim === 'category') state.filters.category = value;
                if (dim === 'decade') state.filters.decade = value;
                if (dim === 'collection') state.filters.collection = value;
                applyAll(true);
            });
        }
    }

    /* ============================ 档案卡片 ============================ */

    function renderCard(article, index) {
        var href = articleHref(article);
        var wip = isWip(article) || !href;
        var priority = priorityOf(article);
        var categoryKey = categoryKeyOf(article);
        var keywords = keywordsOf(article).slice(0, 4).join(' · ');
        var collectionTitle = primaryCollectionTitle(article);
        var titleHtml = wip
            ? '<span>' + esc(article.title) + '</span>'
            : '<a href="' + esc(href) + '">' + esc(article.title) + '</a>';
        var readMore = wip
            ? '<span class="read-more is-wip">整理中</span>'
            : '<a class="read-more" href="' + esc(href) + '">阅读全文</a>';
        /* 页脚左侧不用一句「全文已录入」重复 30 遍，改成本篇所属合集，信息有用且有变化 */
        var footLeft = wip
            ? '<span class="arc-status is-wip">施工中</span>'
            : (collectionTitle
                ? '<span class="arc-collection" title="' + esc(collectionTitle) + '">' + esc(collectionTitle) + '</span>'
                : '<span class="arc-status">独立篇目</span>');

        return '<article class="article-card' + (wip ? ' is-wip' : '') + '"' +
            ' data-author="' + esc(authorKeyOf(article)) + '"' +
            ' data-category="' + esc(categoryKey) + '"' +
            ' data-priority="' + esc(String(priority)) + '"' +
            ' data-index="' + pad2(index + 1) + '">' +
            '<div class="arc-card-top">' +
                '<span class="arc-num">#' + pad2(index + 1) + '</span>' +
                '<span class="arc-stars" title="' + esc(priority + '★') + '" aria-label="评级 ' + priority + ' 星"><b>' + starGlyphs(priority) + '</b></span>' +
                '<span class="arc-year" title="' + esc(dateLabel(article)) + '">' + esc(article.year || yearOf(article)) + '</span>' +
            '</div>' +
            '<h3 class="card-title">' + titleHtml + '</h3>' +
            '<p class="arc-byline">' +
                '<span class="arc-author">' + esc(article.author || authorLabel(authorKeyOf(article))) + '</span>' +
                '<span class="arc-tag" data-category="' + esc(categoryKey) + '">' + esc(categoryLabel(categoryKey)) + '</span>' +
            '</p>' +
            (keywords ? '<p class="arc-kw">' + esc(keywords) + '</p>' : '') +
            '<div class="card-footer">' +
                footLeft +
                '<div class="card-footer-actions">' + readMore + '</div>' +
            '</div>' +
        '</article>';
    }

    /* 卡片页脚显示的合集名：取该篇挂的第一组合集 */
    function primaryCollectionTitle(article) {
        var ids = Array.isArray(article && article.collections) ? article.collections : [];
        for (var i = 0; i < ids.length; i++) {
            var collection = findCollection(ids[i]);
            if (collection && collection.title) return String(collection.title);
        }
        return '';
    }

    /* 编年序时按十年段插入刻度行，给长网格一点节奏；按评级排则不分段 */
    function buildIndexHtml(list) {
        var groupByDecade = state.sort === 'year-asc' || state.sort === 'year-desc';
        var html = '';
        var lastDecade = null;

        for (var i = 0; i < list.length; i++) {
            var article = list[i];
            if (groupByDecade) {
                var decade = decadeOf(article);
                if (decade !== lastDecade) {
                    var count = 0;
                    for (var j = i; j < list.length; j++) {
                        if (decadeOf(list[j]) === decade) count++;
                    }
                    html += '<div class="arc-decade" role="presentation">' +
                        '<span class="arc-decade-label">' + (decade || '年份待补') + (decade ? 's' : '') + '</span>' +
                        '<span class="arc-decade-rule" aria-hidden="true"></span>' +
                        '<span class="arc-decade-count">' + count + ' 篇</span>' +
                    '</div>';
                    lastDecade = decade;
                }
            }
            html += renderCard(article, i);
        }
        return html;
    }

    function renderIndex(isFresh) {
        var grid = byId('articleGrid');
        var empty = byId('emptyState');
        var endNote = byId('endNote');
        var resultCount = byId('resultCount');
        var resetBtn = byId('resetBtn');
        var list = filteredArticles();

        if (resultCount) {
            resultCount.textContent = list.length === state.articles.length
                ? '共 ' + state.articles.length + ' 篇'
                : '筛出 ' + list.length + ' / ' + state.articles.length + ' 篇';
        }
        if (resetBtn) resetBtn.hidden = !hasActiveFilters();

        if (grid) {
            if (!list.length) {
                grid.innerHTML = '';
            } else {
                grid.innerHTML = buildIndexHtml(list);
            }
            grid.classList.toggle('is-fresh', !!isFresh);
            if (isFresh) {
                window.setTimeout(function () {
                    grid.classList.remove('is-fresh');
                }, 320);
            }
        }

        if (empty) empty.hidden = list.length > 0;
        if (endNote) endNote.hidden = list.length === 0 || list.length < 6;

        syncFavorites(grid);
        renderActiveFilters();
        renderFilterBars();
    }

    function syncFavorites(grid) {
        if (!grid) return;
        if (window.QMLMPreferences && typeof window.QMLMPreferences.syncArticleFavoriteButtons === 'function') {
            window.QMLMPreferences.syncArticleFavoriteButtons(grid);
        }
    }

    function hasActiveFilters() {
        var filters = state.filters;
        return filters.priority !== 'all' || filters.author !== 'all' || filters.category !== 'all' ||
            filters.decade !== 'all' || filters.collection !== 'all' || !!filters.search;
    }

    function renderActiveFilters() {
        var box = byId('activeFilters');
        if (!box) return;

        var filters = state.filters;
        var chips = [];

        function push(dim, value, label) {
            chips.push('<span class="active-tag">' + label +
                '<button type="button" data-clear="' + dim + '" data-value="' + esc(value) + '" aria-label="移除筛选：' + esc(label) + '">×</button></span>');
        }

        if (filters.priority === 'wip') push('priority', 'wip', '施工中');
        else if (filters.priority !== 'all') push('priority', filters.priority, (PRIORITY_LABELS[filters.priority] || filters.priority) + ' 篇目');
        if (filters.author !== 'all') push('author', filters.author, authorLabel(filters.author));
        if (filters.category !== 'all') push('category', filters.category, categoryLabel(filters.category));
        if (filters.decade !== 'all') push('decade', filters.decade, filters.decade + 's 年代');
        if (filters.collection !== 'all') {
            var collection = findCollection(filters.collection);
            push('collection', filters.collection, collection ? collection.title : filters.collection);
        }
        if (filters.search) push('search', filters.search, '关键词「' + filters.search + '」');

        box.innerHTML = chips.join('');
        box.hidden = chips.length === 0;

        var clears = box.querySelectorAll('button[data-clear]');
        for (var i = 0; i < clears.length; i++) {
            clears[i].addEventListener('click', function () {
                var dim = this.getAttribute('data-clear');
                if (dim === 'search') {
                    state.filters.search = '';
                    var input = byId('searchInput');
                    if (input) input.value = '';
                } else {
                    state.filters[dim] = 'all';
                }
                applyAll(true);
            });
        }
    }

    function findCollection(id) {
        for (var i = 0; i < state.collections.length; i++) {
            if (state.collections[i] && state.collections[i].id === id) return state.collections[i];
        }
        return null;
    }

    function resetFilters() {
        state.filters = { priority: 'all', author: 'all', category: 'all', decade: 'all', collection: 'all', search: '' };
        var input = byId('searchInput');
        if (input) input.value = '';
        var clear = byId('searchClear');
        if (clear) clear.hidden = true;
        applyAll(true);
    }

    /* ============================ 视图 / 排序 / 状态 ============================ */

    function applyViewMode(mode, silent) {
        state.viewMode = mode === 'list' ? 'list' : 'grid';
        if (!silent) store(VIEW_MODE_KEY, state.viewMode);

        var body = document.body;
        var grid = byId('articleGrid');
        if (body) body.setAttribute('data-view-mode', state.viewMode);
        if (grid) grid.classList.toggle('is-list', state.viewMode === 'list');

        var buttons = document.querySelectorAll('[data-view-mode-btn]');
        for (var i = 0; i < buttons.length; i++) {
            var isActive = buttons[i].getAttribute('data-view-mode-btn') === state.viewMode;
            buttons[i].classList.toggle('is-active', isActive);
            buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
    }

    function applySort(sortKey, silent) {
        if (!SORTS[sortKey]) sortKey = 'year-asc';
        state.sort = sortKey;
        if (!silent) store(SORT_KEY, sortKey);
        var label = byId('sortLabel');
        if (label) label.textContent = SORTS[sortKey].label;
        renderIndex(true);
    }

    function cycleSort() {
        var order = ['year-asc', 'year-desc', 'priority'];
        var next = order[(order.indexOf(state.sort) + 1) % order.length];
        applySort(next);
    }

    function setFilterPanel(open, silent) {
        var shell = byId('filterShell');
        var toggle = byId('filterToggle');
        if (shell) shell.classList.toggle('is-collapsed', !open);
        if (toggle) toggle.setAttribute('aria-pressed', open ? 'true' : 'false');
        if (!silent) store(FILTER_OPEN_KEY, open ? '1' : '0');
    }

    function updateFilterBadge() {
        var badge = byId('filterBadge');
        if (!badge) return;
        var filters = state.filters;
        var count = 0;
        if (filters.priority !== 'all') count++;
        if (filters.author !== 'all') count++;
        if (filters.category !== 'all') count++;
        if (filters.decade !== 'all') count++;
        if (filters.collection !== 'all') count++;
        badge.textContent = String(count);
        badge.hidden = count === 0;
    }

    function applyAll(isFresh) {
        renderIndex(isFresh);
        updateFilterBadge();
        var fiveBtn = byId('fiveStarBtn');
        if (fiveBtn) fiveBtn.setAttribute('aria-pressed', String(state.filters.priority) === '5' ? 'true' : 'false');
    }

    /* ============================ 吸顶偏移 ============================ */

    var navOffsetCache = -1;

    /* 吸顶让位高度 = 全站导航当前实际占用的视口高度：
       展开时是一整条 header，收起态（body.nav-collapsed，header 上移离屏）应为 0，
       否则检索台顶部会空出一条 91px 的缝。 */
    function syncNavHeight() {
        var header = document.querySelector('.site-header');
        var offset = 0;
        /* 全站导航收起态：header 被 translateY 推出视口且 JS 写了负 margin，
           此时布局上不占位，直接按 0 处理（不依赖 rect，避免读到位移过渡的中间值） */
        if (header && !document.body.classList.contains('nav-collapsed')) {
            var position = window.getComputedStyle(header).position;
            if (position === 'sticky' || position === 'fixed') {
                var rect = header.getBoundingClientRect();
                /* 被 transform 推出视口时 bottom 会是负数，按 0 处理 */
                offset = Math.max(0, Math.min(Math.round(rect.height), Math.round(rect.bottom)));
            }
        }
        if (offset === navOffsetCache) return;
        navOffsetCache = offset;
        document.documentElement.style.setProperty('--arc-nav-h', offset + 'px');
    }

    function observeNavHeight() {
        syncNavHeight();
        var header = document.querySelector('.site-header');
        if (header && typeof window.ResizeObserver === 'function') {
            new window.ResizeObserver(function () { syncNavHeight(); }).observe(header);
        }
        /* 收起/展开导航只改 body 上的类和 header 的 transform，不会触发 resize/RO，
           所以盯一下 body 的 class 变化 */
        if (typeof window.MutationObserver === 'function' && document.body) {
            new window.MutationObserver(function () { syncNavHeight(); })
                .observe(document.body, { attributes: true, attributeFilter: ['class'] });
        }
        var navTicking = false;
        function scheduleNavSync() {
            if (navTicking) return;
            navTicking = true;
            window.requestAnimationFrame(function () { navTicking = false; syncNavHeight(); });
        }
        window.addEventListener('scroll', scheduleNavSync, { passive: true });
        window.addEventListener('resize', scheduleNavSync, { passive: true });
        window.addEventListener('load', syncNavHeight);
        if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
            document.fonts.ready.then(syncNavHeight).catch(function () { });
        }
    }

    function bindStickyShadow() {
        var bar = byId('archive');
        if (!bar) return;

        var ticking = false;

        function update() {
            ticking = false;
            var navH = parseInt(window.getComputedStyle(document.documentElement).getPropertyValue('--arc-nav-h'), 10) || 0;
            var rect = bar.getBoundingClientRect();
            /* 只有真的贴住吸顶位（且还在视口里）才加阴影，页首时不该有 */
            bar.classList.toggle('is-stuck', rect.top <= navH + 1 && rect.bottom > 0);
        }

        function schedule() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        update();
    }

    /* ============================ 交互绑定 ============================ */

    function bindControls() {
        var searchInput = byId('searchInput');
        var searchClear = byId('searchClear');
        var timer = null;

        if (searchInput) {
            searchInput.addEventListener('input', function () {
                var value = normalizeText(searchInput.value.trim());
                if (searchClear) searchClear.hidden = !searchInput.value;
                window.clearTimeout(timer);
                timer = window.setTimeout(function () {
                    state.filters.search = value;
                    applyAll(true);
                }, 130);
            });
            searchInput.addEventListener('keydown', function (event) {
                if (event.key === 'Escape') {
                    if (searchInput.value) {
                        searchInput.value = '';
                        state.filters.search = '';
                        if (searchClear) searchClear.hidden = true;
                        applyAll(true);
                    } else {
                        searchInput.blur();
                    }
                }
            });
        }

        if (searchClear) {
            searchClear.addEventListener('click', function () {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                state.filters.search = '';
                searchClear.hidden = true;
                applyAll(true);
            });
        }

        var fiveBtn = byId('fiveStarBtn');
        if (fiveBtn) {
            fiveBtn.addEventListener('click', function () {
                state.filters.priority = state.filters.priority === '5' ? 'all' : '5';
                applyAll(true);
            });
        }

        var sortBtn = byId('sortBtn');
        if (sortBtn) sortBtn.addEventListener('click', cycleSort);

        var filterToggle = byId('filterToggle');
        if (filterToggle) {
            filterToggle.addEventListener('click', function () {
                var open = filterToggle.getAttribute('aria-pressed') !== 'true';
                setFilterPanel(open);
            });
        }

        var viewButtons = document.querySelectorAll('[data-view-mode-btn]');
        for (var i = 0; i < viewButtons.length; i++) {
            viewButtons[i].addEventListener('click', function () {
                applyViewMode(this.getAttribute('data-view-mode-btn'));
            });
        }

        var resetBtn = byId('resetBtn');
        if (resetBtn) resetBtn.addEventListener('click', resetFilters);
        var emptyReset = byId('emptyReset');
        if (emptyReset) emptyReset.addEventListener('click', resetFilters);

        var randomBtns = document.querySelectorAll('[data-random-article]');
        for (var j = 0; j < randomBtns.length; j++) {
            randomBtns[j].addEventListener('click', function () {
                var pool = filteredArticles();
                if (!pool.length) pool = state.articles.slice().sort(compareYearAsc);
                if (!pool.length) return;
                var pick = pool[Math.floor(Math.random() * pool.length)];
                var href = articleHref(pick);
                if (href) window.location.href = href;
            });
        }

        var deckClose = byId('deckClose');
        if (deckClose) deckClose.addEventListener('click', closeDeck);

        var deckFilter = byId('deckFilter');
        if (deckFilter) {
            deckFilter.addEventListener('click', function () {
                if (!state.activeCollection) return;
                state.filters.collection = state.activeCollection;
                applyAll(true);
                closeDeck();
                var archive = byId('archive');
                if (archive) {
                    try {
                        archive.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } catch (err) {
                        archive.scrollIntoView();
                    }
                }
            });
        }

        document.addEventListener('keydown', function (event) {
            var target = event.target || {};
            var tag = String(target.tagName || '').toLowerCase();
            var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;

            if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
                if (searchInput) {
                    event.preventDefault();
                    searchInput.focus();
                    searchInput.select();
                }
                return;
            }
            if (event.key === 'Escape') {
                if (!byId('deckViewer') || byId('deckViewer').hidden) return;
                closeDeck();
            }
        });

        window.addEventListener('resize', syncNavHeight);
        window.addEventListener('load', syncNavHeight);
    }

    /* ============================ 启动 ============================ */

    function buildArticleMap(articles) {
        var map = {};
        for (var i = 0; i < articles.length; i++) {
            var article = articles[i];
            if (article && article.title) map[String(article.title)] = article;
        }
        return map;
    }

    function initViewPrefs() {
        var storedView = readStore(VIEW_MODE_KEY);
        applyViewMode(storedView === 'list' ? 'list' : 'grid', true);

        var storedSort = readStore(SORT_KEY);
        var sortLabel = byId('sortLabel');
        if (SORTS[storedSort]) {
            state.sort = storedSort;
            if (sortLabel) sortLabel.textContent = SORTS[storedSort].label;
        }

        var filterOpen = readStore(FILTER_OPEN_KEY);
        /* 没有历史偏好时：窄屏默认收起筛选盘，把首屏让给卡片 */
        var open = filterOpen === null ? window.innerWidth > 700 : filterOpen !== '0';
        setFilterPanel(open, true);
    }

    function init() {
        initViewPrefs();
        bindControls();
        bindStickyShadow();
        observeNavHeight();

        var collectionsRequest = window.QMLMData.load('collections').catch(function (error) {
            console.error(error);
            return [];
        });

        window.QMLMData.load('articles').then(function (rawArticles) {
            state.articles = rawArticles.filter(isRenderable);
            state.articleMap = buildArticleMap(state.articles);

            if (!state.articles.length) throw new Error('没有可渲染的正式条目');

            renderStats();
            applyAll(false);
            renderCollections();

            return collectionsRequest.then(function (collections) {
                state.collections = Array.isArray(collections) ? collections : [];
                renderCollections();
                applyAll(false); /* 合集到位后补上卡片页脚的「所属合集」 */
            });
        }).catch(function (error) {
            console.error(error);
            var grid = byId('articleGrid');
            if (grid) {
                grid.innerHTML = '<div class="arc-loading">文章索引加载失败：' + esc(error.message || '未知错误') + '</div>';
            }
            var resultCount = byId('resultCount');
            if (resultCount) resultCount.textContent = '加载失败';
        });

        document.addEventListener('DOMContentLoaded', function () {
            syncNavHeight();
            syncFavorites(byId('articleGrid'));
        });
    }

    init();
    window.__QMLM_ARTICLES_INDEX_READY__ = true;
})();
