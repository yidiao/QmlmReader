#!/usr/bin/env node
/* 无浏览器的渲染冒烟测试：用极简 DOM 桩运行 js/international/archive-render.js，
 * 断言纪念追加 11 张、时事追加 12 张（legacy 4 条不重复渲染），且不抛异常。
 * 用法：node _tools/research/test-archive-render.cjs
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');

function makeEl(tag) {
  return {
    tag, className: '', _text: '', children: [], attrs: {}, style: { cssText: '' },
    set textContent(v) { this._text = String(v); this.children = []; },
    get textContent() { return this._text; },
    appendChild(c) { if (c && c.tag === 'fragment') { c.children.forEach(x => this.children.push(x)); } else { this.children.push(c); } return c; },
    setAttribute(k, v) { this.attrs[k] = v; },
    querySelector(sel) {
      const cls = sel.replace(/^\./, '');
      for (const c of this.children) {
        if (c.className === cls) return c;
        const d = c.querySelector && c.querySelector(sel);
        if (d) return d;
      }
      return null;
    }
  };
}

const counts = { memorialGrid: 0, newsList: 0 };
const grid = makeEl('div'); grid.className = 'memorial-grid';
const list = makeEl('div'); list.className = 'news-list';
const memPh = makeEl('div'); memPh.className = 'legacy-placeholder';
memPh.children.push(Object.assign(makeEl('h3'), { className: 'h3' }), Object.assign(makeEl('p'), { className: 'p' }));
const newsPh = makeEl('div'); newsPh.className = 'legacy-placeholder';
newsPh.children.push(Object.assign(makeEl('p'), { className: 'p' }));

const doc = {
  readyState: 'complete',
  createElement: makeEl,
  createDocumentFragment: () => makeEl('fragment'),
  querySelector(sel) {
    if (sel === '.memorial-grid') return grid;
    if (sel === '.news-list') return list;
    if (sel === '.legacy-placeholder') return grid === grid && memPhUsed ? newsPh : memPh;
    return null;
  },
  addEventListener() { }
};
let memPhUsed = false;

const sandbox = { window: {}, document: doc, console };
sandbox.window.document = doc;
vm.createContext(sandbox);

/* 载入数据 + 渲染脚本 */
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/international/memorials-data.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/international/news-data.js'), 'utf8'), sandbox);
sandbox.window.document = doc;

let threw = null;
try {
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/international/archive-render.js'), 'utf8'), sandbox);
} catch (e) { threw = e; }

const memCards = grid.children.filter(c => c.className === 'memorial-card').length;
const newsItems = list.children.filter(c => c.className === 'news-item').length;
console.log(JSON.stringify({ threw: threw ? threw.message : null, memCards, newsItems }, null, 1));
const ok = !threw && memCards === 11 && newsItems === 12;
console.log(ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);