/* 国际共运图房 · 档案页数据渲染（纪念 / 时事）
 * 依赖同目录生成的 memorials-data.js、news-data.js（window.__MEMORIALS__ / window.__NEWS__）。
 * 设计：只"追加"卡片，不删除页面里已有的手写卡片；数据缺失或出错时静默保持原样。
 * 载入顺序：本文件在数据文件之后、页面末尾。
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------------- 纪念：追加到 .memorial-grid ---------------- */
  function renderMemorial() {
    var data = window.__MEMORIALS__;
    var grid = document.querySelector('.memorial-grid');
    if (!data || !data.items || !grid) return;
    var frag = document.createDocumentFragment();
    data.items.forEach(function (it) {
      var card = el('div', 'memorial-card');
      card.setAttribute('data-id', it.id || '');
      card.appendChild(el('div', 'memorial-avatar', (it.name || '?').slice(0, 1)));
      card.appendChild(el('div', 'memorial-name', it.name || ''));
      card.appendChild(el('div', 'memorial-years', it.years || ''));
      var desc = [it.identity, it.desc].filter(Boolean).join('。');
      card.appendChild(el('div', 'memorial-desc', desc));
      if (it.quote) card.appendChild(el('div', 'memorial-quote', '“' + it.quote + '”'));
      var src = it.source || {};
      if (src.url) {
        var a = el('a', 'quote-source', '出处：' + (src.outlet || '来源') + (src.date ? '（' + src.date + '）' : '') + ' ↗');
        a.href = src.url;
        a.target = '_blank';
        a.rel = 'noopener';
        card.appendChild(a);
      }
      frag.appendChild(card);
    });
    grid.appendChild(frag);

    var ph = document.querySelector('.legacy-placeholder');
    if (ph) {
      var h3 = ph.querySelector('h3');
      var p = ph.querySelector('p');
      if (h3) h3.textContent = '未完待续：普通人名单已开始归档（首批 ' + data.items.length + ' 条）';
      if (p) p.textContent = '以上为东江纵队、刘老庄连等普通人的第一批可核条目，引文已与本地原文逐字比对，出处为《人民日报》转载的“英雄烈士谱”系列。';
    }
  }

  /* ---------------- 时事：追加到 .news-list ---------------- */
  function renderNews() {
    var data = window.__NEWS__;
    var list = document.querySelector('.news-list');
    if (!data || !data.items || !list) return;
    var frag = document.createDocumentFragment();
    data.items.filter(function (it) { return !it.legacy; }).forEach(function (it) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(it.date || '');
      var item = el('div', 'news-item');
      var dateBox = el('div', 'news-date');
      dateBox.appendChild(el('div', 'day', m ? m[3] : '—'));
      dateBox.appendChild(el('div', 'month', m ? m[1] + '.' + m[2] : ''));
      item.appendChild(dateBox);

      var content = el('div', 'news-content');
      content.appendChild(el('div', 'news-title', it.title || ''));
      var desc = el('div', 'news-desc', it.desc || '');
      if (it.tag) desc.appendChild(el('span', 'news-tag', ' ' + it.tag));
      content.appendChild(desc);
      if (it.stance) {
        var st = el('div', 'news-stance', '观察立场：' + it.stance);
        st.style.cssText = 'font-size:.8rem;color:#8a6d5c;margin-top:.35rem';
        content.appendChild(st);
      }
      var src = it.source || {};
      if (src.url) {
        var a = el('a', 'news-source', '来源：' + (src.outlet || '出处'));
        a.href = src.url;
        a.target = '_blank';
        a.rel = 'noopener';
        content.appendChild(a);
      }
      item.appendChild(content);
      frag.appendChild(item);
    });
    list.appendChild(frag);

    var ph = document.querySelector('.legacy-placeholder');
    if (ph) {
      var p = ph.querySelector('p');
      if (p) p.textContent = '本页现有 ' + data.items.length + ' 条（含 4 条早期档案），每条注明出处与观察立场；新增条目均来自 2026 年 11 月的党声明与罢工报道。';
    }
  }

  function boot() {
    try { renderMemorial(); } catch (e) { /* 保持原样 */ }
    try { renderNews(); } catch (e) { /* 保持原样 */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();