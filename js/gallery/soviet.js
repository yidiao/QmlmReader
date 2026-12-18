(() => {
    const assetRoot = new URL('../../', document.currentScript.src);
    const base = new URL('assets/soviet-posters/', assetRoot);
    let allData = [];
    const categoryCounts = new Map();

    // 从文件名提取标题（去掉书名号和.jpg后缀）
    function parseTitle(filename) {
        return String(filename)
            .replace(/\.jpg$/i, '')
            .replace(/^《/, '')
            .replace(/》/, '');
    }

    let currentCat = 'all';
    let searchKw = '';
    let filteredData = [];
    let displayedCount = 0;
    const PAGE_SIZE = 24;
    let modalIndex = 0;
    let imageObserver = null;

    // 获取分类按钮HTML
    function getCatButtonsHTML() {
        let html = '<button class="filter-btn active" data-cat="all">全部（' + allData.length + '）</button>';
        for (const [category, count] of categoryCounts) {
            html += `<button class="filter-btn" data-cat="${category}">${category}（${count}）</button>`;
        }
        return html;
    }

    // 筛选
    function applyFilter() {
        const kw = searchKw.toLowerCase();
        filteredData = allData.filter(item => {
            const matchCat = currentCat === 'all' || item.cat === currentCat;
            const matchKw = !kw || item.title.toLowerCase().includes(kw);
            return matchCat && matchKw;
        });
        displayedCount = 0;
        document.getElementById('galleryGrid').innerHTML = '';
        document.getElementById('resultCount').textContent = '共 ' + filteredData.length + ' 张';
        initLazyLoader();
        loadMore();
    }

    function loadMore() {
        const grid = document.getElementById('galleryGrid');
        const end = Math.min(displayedCount + PAGE_SIZE, filteredData.length);
        for (let i = displayedCount; i < end; i++) {
            grid.appendChild(createCard(filteredData[i], i));
        }
        displayedCount = end;
        const btn = document.getElementById('loadMoreBtn');
        btn.disabled = displayedCount >= filteredData.length;
        btn.textContent = btn.disabled ? '已全部加载' : '加载更多（还剩 ' + (filteredData.length - displayedCount) + ' 张）';
    }

    function createCard(item, idx) {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.onclick = () => openModal(idx);

        div.innerHTML =
            '<img class="gallery-item-image lazy-placeholder" data-src="' + item.src + '" alt="' + item.title.replace(/"/g, '&quot;') + '" onerror="this.classList.remove(\'lazy-placeholder\');this.style.background=\'#e8e8e8\';this.alt=\'图片加载失败\'">' +
            '<div class="gallery-item-info">' +
            '<div class="gallery-item-title">' + item.title + '</div>' +
            '<div class="gallery-item-meta">' +
            '<span class="gallery-item-cat">' + item.cat + '</span>' +
            '</div></div>';

        const img = div.querySelector('img');
        if (imageObserver) imageObserver.observe(img);
        return div;
    }

    function initLazyLoader() {
        if (imageObserver) imageObserver.disconnect();
        imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.dataset.src;
                    if (src) {
                        const tmp = new Image();
                        tmp.onload = () => { img.src = src; img.classList.remove('lazy-placeholder'); img.classList.add('loaded'); };
                        tmp.onerror = () => { img.classList.remove('lazy-placeholder'); img.style.background = '#e8e8e8'; img.alt = '图片加载失败'; };
                        tmp.src = src;
                    }
                    imageObserver.unobserve(img);
                }
            });
        }, { rootMargin: '100px 0px', threshold: 0.01 });
    }

    // 模态框
    function openModal(idx) {
        modalIndex = idx;
        renderModal();
        document.getElementById('imageModal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        document.getElementById('imageModal').classList.remove('active');
        document.body.style.overflow = '';
    }

    function renderModal() {
        const item = filteredData[modalIndex];
        const modalImg = document.getElementById('modalImage');
        modalImg.classList.remove('loaded');
        modalImg.classList.add('loading');
        modalImg.removeAttribute('src');
        const tmp = new Image();
        tmp.onload = () => { modalImg.src = item.src; modalImg.classList.remove('loading'); modalImg.classList.add('loaded'); };
        tmp.onerror = () => { modalImg.classList.remove('loading'); modalImg.alt = '图片加载失败'; };
        tmp.src = item.src;
        document.getElementById('modalTitle').textContent = item.title;
        document.getElementById('modalMeta').textContent = item.cat;
        document.getElementById('modalCounter').textContent = (modalIndex + 1) + ' / ' + filteredData.length;
    }

    function modalNav(dir) {
        const next = modalIndex + dir;
        if (next >= 0 && next < filteredData.length) {
            modalIndex = next;
            renderModal();
            if (modalIndex >= displayedCount - 3) loadMore();
        }
    }

    // 事件绑定
    function bindEvents() {
        document.querySelectorAll('[data-cat]').forEach(btn => {
            btn.addEventListener('click', function () {
                document.querySelectorAll('[data-cat]').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentCat = this.dataset.cat;
                applyFilter();
            });
        });

        let searchTimer;
        document.getElementById('searchInput').addEventListener('input', function () {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => { searchKw = this.value.trim(); applyFilter(); }, 300);
        });

        document.getElementById('loadMoreBtn').addEventListener('click', () => loadMore());

        document.addEventListener('keydown', e => {
            if (!document.getElementById('imageModal').classList.contains('active')) return;
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowLeft') modalNav(-1);
            if (e.key === 'ArrowRight') modalNav(1);
        });

        document.querySelector('.modal-prev').addEventListener('click', () => modalNav(-1));
        document.querySelector('.modal-next').addEventListener('click', () => modalNav(1));
        document.querySelector('.modal-close').addEventListener('click', closeModal);
        document.getElementById('imageModal').addEventListener('click', function (e) {
            if (e.target === this) closeModal();
        });
    }

    async function renderDownloads() {
        const grid = document.getElementById('downloadGrid');
        const { posters } = await window.QMLMData.load('downloads');
        for (const item of posters) {
            if (!item.file?.startsWith('soviet-posters-')) continue;
            const link = document.createElement('a');
            link.className = 'dl-card';
            link.href = new URL('downloads/posters/' + encodeURIComponent(item.file), assetRoot);
            link.download = '';
            link.innerHTML = '<span class="dl-card-icon"></span><span class="dl-card-info">' +
                '<span class="dl-card-label"></span><span class="dl-card-size"></span></span>';
            link.querySelector('.dl-card-label').textContent = item.label.replace(/^苏联宣传画·/, '');
            link.querySelector('.dl-card-size').textContent = item.size;
            grid.appendChild(link);
        }
    }

    async function init() {
        const response = await fetch(new URL('data/soviet_filelist.json', assetRoot));
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const records = await response.json();
        allData = records.map(({ cat, filename }) => {
            categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
            return {
                cat,
                title: parseTitle(filename),
                src: new URL(encodeURIComponent(cat) + '/' + encodeURIComponent(filename), base).href
            };
        });

        document.getElementById('statTotal').textContent = allData.length;
        document.getElementById('statCategories').textContent = categoryCounts.size;
        document.getElementById('catFilterButtons').innerHTML = getCatButtonsHTML();
        bindEvents();
        applyFilter();
    }

    renderDownloads().catch(error => {
        console.error('[soviet] 无法加载下载目录', error);
        document.getElementById('downloadGrid').textContent = '下载目录加载失败，请刷新重试。';
    });
    init().catch(error => {
        console.error('[soviet] 海报清单加载失败', error);
        document.getElementById('resultCount').textContent = '海报清单加载失败，请刷新重试。';
    });
})();
