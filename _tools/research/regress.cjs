/* §4 回归清单自动核对（数据层改动后）
 * 用法：node _tools/research/regress.cjs [WxH]
 * 前置：本地服务 8642 已起，无头 Chrome 9222 已开，页面已打开。
 * 单连接内完成全部探测（Emulation 覆盖按会话生效）。
 */
const http = require('http');

const VP = process.argv[2] || '1440x900';
const [VW, VH] = VP.split('x').map(Number);

function getJSON(url) {
  return new Promise((res, rej) => {
    http.get(url, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}

(async () => {
  const targets = await getJSON('http://127.0.0.1:9222/json');
  const t = targets.find(x => x.type === 'page' && /international\.html/.test(x.url)) || targets.find(x => x.type === 'page');
  if (!t) throw new Error('no page target');

  const ws = new WebSocket(t.webSocketDebuggerUrl);
  const pending = new Map();
  let mid = 0;
  const send = (method, params) => new Promise((res, rej) => {
    const id = ++mid;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error('timeout ' + method)); } }, 20000);
  });
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(JSON.stringify(m.error))); else res(m.result);
    }
  });
  await new Promise(r => ws.addEventListener('open', r));

  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: VW < 500 });
  await new Promise(r => setTimeout(r, 1500));

  async function ev(expr) {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
    if (r.exceptionDetails) throw new Error('EVAL: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  }

  const checks = [];
  const check = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });

  /* 1. 地图与着色 */
  const map = await ev(`(()=>{
    const paths=[...document.querySelectorAll('path[data-state]')];
    const uniq=new Set(paths.map(p=>p.getAttribute('data-state')));
    const chn=paths.find(p=>p.getAttribute('data-state')==='CHN');
    return {paths:paths.length, uniq:uniq.size, chnFill:chn?getComputedStyle(chn).fill:null,
            mixedDef:!!document.getElementById('atlasMixedPattern')};
  })()`);
  check('地图 path ≥ 212（唯一 212）', map.paths >= 212, map.paths + ' 个 path');
  check('data-state 唯一 = 212', map.uniq === 212, map.uniq);
  check('混合阵营斜纹 defs 存在', map.mixedDef, map.mixedDef);
  check('中国 1949 后恒为红', /rgb\(223,\s*68,\s*74\)/.test(map.chnFill || ''), map.chnFill);

  /* 2. 时间轴（先归一到折叠态，再展开测量） */
  const axis = await ev(`(async()=>{
    const ax=document.querySelector('.cv-axis');
    const segs=[...document.querySelectorAll('.era-seg')].map(s=>s.textContent.trim().slice(0,16));
    const fold=document.querySelector('.axis-fold');
    const snap=()=>({tickless:ax.classList.contains('tickless'),
                     ticks:document.querySelectorAll('.tick-row .tick').length,
                     cls:(document.querySelector('.tick-row')||{}).className||'',
                     h:Math.round(ax.getBoundingClientRect().height)});
    if(!ax.classList.contains('tickless')){ fold.click(); await new Promise(r=>setTimeout(r,600)); }
    const collapsed=snap();
    fold.click(); await new Promise(r=>setTimeout(r,700));
    const expanded=snap();
    fold.click(); await new Promise(r=>setTimeout(r,600));
    return {segs, collapsed, expanded, overflowX: document.documentElement.scrollWidth > innerWidth};
  })()`);
  check('6 个时代分段', axis.segs.length === 6, axis.segs.join(' | '));
  check('折叠态 tickless 且轴高 52px', axis.collapsed.tickless && axis.collapsed.h === 52, JSON.stringify(axis.collapsed));
  check('展开态 48 截面刻度', axis.expanded.ticks === 48, axis.expanded.ticks + ' cls=' + axis.expanded.cls);
  check('展开态轴高 96px', axis.expanded.h === 96, axis.expanded.h);
  check('无横向溢出', !axis.overflowX, axis.overflowX);

  /* 3. 检索室（先切到"历史节点"视图） */
  const search = await ev(`(async()=>{
    const f=document.getElementById('atlasFilters');
    const hist=[...document.querySelectorAll('#drawerAtlas .atlas-tab')].find(b=>/历史节点/.test(b.textContent));
    if(hist) hist.click();
    await new Promise(r=>setTimeout(r,300));
    const out={countryOpts:f.elements.country.options.length, eraOpts:f.elements.era.options.length};
    f.elements.query.value='朝鲜战争';
    f.elements.query.dispatchEvent(new Event('input',{bubbles:true}));
    await new Promise(r=>setTimeout(r,600));
    const res=document.getElementById('atlasResults');
    out.eventHits=res.querySelectorAll('article,.atlas-record').length;
    out.eventText=res.textContent.replace(/\\s+/g,' ').slice(0,70);
    out.links=res.querySelectorAll('a[href]').length;
    return out;
  })()`);
  check('国家下拉 34 项', search.countryOpts === 34, search.countryOpts);
  check('时代下拉 7 项', search.eraOpts === 7, search.eraOpts);
  check('检索"朝鲜战争"有结果', search.eventHits >= 1, search.eventHits + ' | ' + search.eventText.slice(0, 40));

  /* 4. 来源视图与专题 */
  const bib = await ev(`(()=>{
    const b=document.getElementById('atlasBibliography');
    return {bibItems:b?b.querySelectorAll('li').length:0,
            cominternParas:document.querySelectorAll('#atlasComintern p').length,
            genealogyRows:document.querySelectorAll('#atlasGenealogy > *').length,
            stateDetails:document.querySelectorAll('[id*=istor] details, .atlas-histories details').length};
  })()`);
  check('来源视图 ≥ 150 条', bib.bibItems >= 150, bib.bibItems);
  check('共产国际专题 6 段', bib.cominternParas === 6, bib.cominternParas);
  check('谱系 ≥ 7 行', bib.genealogyRows >= 7, bib.genealogyRows);
  check('逐国沿革 57 条', bib.stateDetails === 57, bib.stateDetails);

  /* 5. 日历抽屉（由左侧站牌 #st-cal .go 打开） */
  const cal = await ev(`(async()=>{
    const d=document.getElementById('drawerCal');
    const btn=document.querySelector('#st-cal .go');
    if(btn && !d.classList.contains('open')){ btn.click(); await new Promise(r=>setTimeout(r,700)); }
    return {days:d.querySelectorAll('.d').length, has:d.querySelectorAll('.d.has').length,
            open:d.classList.contains('open'), text:d.textContent.replace(/\\s+/g,' ').slice(0,90)};
  })()`);
  check('日历抽屉可打开', cal.open, cal.open);
  check('日历 30 格 / 有事件格 ≥ 20', cal.days === 30 && cal.has >= 20, cal.days + ' 格 / ' + cal.has + ' 有事件');
  check('日历条目渲染', /条史实/.test(cal.text), cal.text.slice(0, 60));

  /* 6. 深色模式 */
  const dark = await ev(`(async()=>{
    const t=document.querySelector('.dark-mode-toggle');
    const wasDark=document.body.classList.contains('dark-mode');
    if(t && !wasDark) t.click();
    await new Promise(r=>setTimeout(r,500));
    const cs=getComputedStyle(document.body);
    const d=getComputedStyle(document.getElementById('drawerCal'));
    const out={isDark:document.body.classList.contains('dark-mode'), bodyColor:cs.color, bodyBg:cs.backgroundColor, drawerBg:d.backgroundColor};
    if(t && !wasDark) t.click();
    await new Promise(r=>setTimeout(r,400));
    return out;
  })()`);
  check('深色模式生效', dark.isDark, JSON.stringify(dark).slice(0, 110));

  /* 汇总 */
  const bad = checks.filter(c => !c.ok);
  console.log(`\n=== §4 回归 @ ${VP} ===`);
  for (const c of checks) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + '  [' + c.detail + ']');
  console.log(`\n${checks.length - bad.length}/${checks.length} 通过`);
  ws.close();
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('ERROR', e.message); process.exit(2); });
