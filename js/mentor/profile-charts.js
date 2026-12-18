(function () {
    'use strict';

    const scriptUrl = document.currentScript.src;
    const mentor = document.body.dataset.master;
    const panel = document.querySelector('.tab-content[data-tab="visual"]');
    const tab = document.querySelector('.tab-btn[data-tab="visual"]');
    const radar = panel?.querySelector('[data-mentor-radar]');
    if (!mentor || !tab || !radar) return;

    let pending;
    let ready = false;
    const status = document.createElement('p');
    status.className = 'chart-desc';
    status.setAttribute('role', 'status');
    status.hidden = true;
    panel.prepend(status);

    function loadChartLibrary() {
        if (window.Chart) return Promise.resolve(window.Chart);
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = new URL('../vendor/chart-4.6.3.min.js', scriptUrl).href;
            script.onload = () => window.Chart ? resolve(window.Chart) : reject(new Error('缺少图表库'));
            script.onerror = () => {
                script.remove();
                reject(new Error('无法加载图表库'));
            };
            document.head.appendChild(script);
        });
    }

    async function loadChartData() {
        const response = await fetch(new URL('../../data/masters/charts.json', scriptUrl));
        if (!response.ok) throw new Error('无法读取导师图表数据');
        return response.json();
    }

    function radarConfiguration({ labels, series }) {
        const datasets = Object.entries(series).map(([key, entry]) => {
            const active = key === mentor;
            return {
                label: entry.label,
                data: entry.data,
                borderColor: entry.color,
                backgroundColor: active ? entry.activeFill : entry.fill,
                pointBackgroundColor: entry.color,
                borderWidth: active ? 2.5 : 1.5,
                pointRadius: active ? 4 : 3,
                hidden: !active
            };
        });
        return {
            type: 'radar',
            data: { labels, datasets },
            options: {
                responsive: true,
                scales: { r: { min: 0, max: 10, ticks: { stepSize: 2, font: { size: 10 } }, pointLabels: { font: { size: 12 } } } },
                plugins: { legend: { display: false } }
            }
        };
    }

    function renderLegend(chart, series) {
        const legend = panel.querySelector('.radar-legend');
        const buttons = Object.values(series).map((entry, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'radar-legend-item';
            const dot = document.createElement('span');
            dot.className = 'radar-legend-dot';
            dot.style.backgroundColor = entry.color;
            dot.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.textContent = `${entry.label}（${entry.colorName}）`;
            button.append(dot, label);
            function update() {
                const visible = chart.isDatasetVisible(index);
                button.classList.toggle('hidden-dataset', !visible);
                button.setAttribute('aria-pressed', String(visible));
            }
            button.addEventListener('click', () => {
                chart.setDatasetVisibility(index, !chart.isDatasetVisible(index));
                chart.update();
                update();
            });
            update();
            return button;
        });
        legend.replaceChildren(...buttons);
    }

    async function render() {
        status.textContent = '正在加载图表…';
        status.hidden = false;
        const [Chart, data] = await Promise.all([loadChartLibrary(), loadChartData()]);
        if (!panel.classList.contains('active')) {
            status.hidden = true;
            return;
        }

        const charts = Object.entries(data.pages[mentor]).map(([id, config]) => [document.getElementById(id), config]);
        charts.unshift([radar, radarConfiguration(data.radar)]);
        const instances = [];
        try {
            charts.forEach(([canvas, config]) => instances.push(new Chart(canvas, config)));
            renderLegend(instances[0], data.radar.series);
        } catch (error) {
            instances.forEach(chart => chart.destroy());
            throw error;
        }
        ready = true;
        status.hidden = true;
    }

    tab.addEventListener('click', () => {
        if (ready || pending) return;
        // 公共标签切换先完成，Chart 才能按可见容器测量尺寸。
        pending = new Promise(resolve => requestAnimationFrame(resolve)).then(render).catch(() => {
            status.textContent = '图表加载失败，请再次点击「一目了然」重试。';
        }).finally(() => { pending = null; });
    });
})();
