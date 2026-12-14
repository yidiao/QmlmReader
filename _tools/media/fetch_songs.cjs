#!/usr/bin/env node
/**
 * 红歌本地归档下载器（L2 个人存档，不进仓库、不发布）
 *
 * 用途：按 data/red-songs.json 的清单，逐首解析 B 站/YouTube 音源并下载为 m4a，
 *       在 data/red-songs-archive.json 记录 sha256/size/duration/来源，便于续跑与核对。
 *
 * 依赖：node（内置）、curl（PATH）、ffprobe（可选，用于校验时长）
 * 用法示例：
 *   node _tools/media/fetch_songs.cjs --tier A --limit 10 --dry-run
 *   node _tools/media/fetch_songs.cjs --only cn-a01,int-c01 --out "D:/AI Pj/金星与赤旗-资料集/音乐/红歌"
 *   node _tools/media/fetch_songs.cjs --tier A --retries 3 --proxy http://127.0.0.1:7890
 *
 * 设计要点：
 * - B 站：合成 buvid3 Cookie 即可调 view/playurl 接口；搜索接口同样可用。下载走 curl（带 Referer）。
 * - YouTube：交给 yt-dlp（本机 yt-dlp 对 ytsearch 可用；媒体流常 403，失败即记录，不重试到死）。
 * - 每首失败会记录 error 分类（json/404/412/403/ECONNRESET/timeout），最后打印失败清单。
 * - 已成功的条目录入 archive 后，重跑自动跳过（文件存在且 size 相符）。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const BILI_COOKIE = 'buvid3=F4E1A2B3-1C2D-3E4F-5A6B-7C8D9E0F1A2Binfoc; b_nut=1700000000';
const DEFAULT_OUT = 'D:/AI Pj/金星与赤旗-资料集/音乐/红歌';

function parseArgs(argv) {
  const a = { tier: '', only: [], limit: 0, out: DEFAULT_OUT, dryRun: false, retries: 2, timeout: 60, proxy: '', platform: 'auto', minDur: 45, maxDur: 1200, force: false, search: '' };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--tier') { a.tier = String(v || '').toUpperCase(); i++; }
    else if (k === '--only') { a.only = String(v || '').split(',').map(s => s.trim()).filter(Boolean); i++; }
    else if (k === '--limit') { a.limit = parseInt(v, 10) || 0; i++; }
    else if (k === '--out') { a.out = v; i++; }
    else if (k === '--dry-run') { a.dryRun = true; }
    else if (k === '--force') { a.force = true; }
    else if (k === '--retries') { a.retries = parseInt(v, 10) || 0; i++; }
    else if (k === '--timeout') { a.timeout = parseInt(v, 10) || 60; i++; }
    else if (k === '--proxy') { a.proxy = v; i++; }
    else if (k === '--platform') { a.platform = v; i++; }
    else if (k === '--min-dur') { a.minDur = parseInt(v, 10) || 0; i++; }
    else if (k === '--max-dur') { a.maxDur = parseInt(v, 10) || 1200; i++; }
    else if (k === '--search') { a.search = v; i++; }
  }
  return a;
}

const args = parseArgs(process.argv);
const DATA_FILE = path.join(ROOT, 'data', 'red-songs.json');
const SOURCE_FILE = path.join(ROOT, 'data', 'red-songs-sources.json');
const ARCHIVE_FILE = path.join(ROOT, 'data', 'red-songs-archive.json');
const LOG_DIR = path.join(ROOT, '_local', 'logs');

function log(...parts) {
  const line = parts.join(' ');
  console.log(line);
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 10);
    fs.appendFileSync(path.join(LOG_DIR, `fetch-songs-${stamp}.log`), `[${new Date().toISOString()}] ${line}\n`, 'utf8');
  } catch (_) { /* ignore */ }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/** curl 封装：返回 {ok, body, err} */
function curl(url, opts = {}) {
  const args2 = ['-sS', '--compressed', '-A', UA, '--max-time', String(opts.timeout || args.timeout)];
  if (args.proxy) args2.push('--proxy', args.proxy);
  if (opts.headers) for (const [k, v] of Object.entries(opts.headers)) args2.push('-H', `${k}: ${v}`);
  args2.push(url);
  try {
    const out = execFileSync('curl', args2, { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, body: out.toString('utf8') };
  } catch (e) {
    return { ok: false, err: (e.stderr ? e.stderr.toString('utf8') : e.message || '').trim().slice(0, 200) };
  }
}

function curlJson(url, headers) {
  const r = curl(url, { headers });
  if (!r.ok) return { error: r.err || 'curl failed' };
  try { return JSON.parse(r.body); } catch (e) { return { error: 'json parse: ' + r.body.slice(0, 80) }; }
}

function curlDownload(url, file, headers, opts = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.part';
  const args2 = ['-sS', '-L', '--http1.1', '--retry', String(Math.max(1, args.retries)), '--retry-all-errors', `--max-time`, String(Math.max(180, args.timeout * 5)), '-A', UA, '-o', tmp];
  if (opts.range) args2.push('-r', '0-');
  if (args.proxy) args2.push('--proxy', args.proxy);
  if (headers) for (const [k, v] of Object.entries(headers)) args2.push('-H', `${k}: ${v}`);
  args2.push(url);
  try {
    execFileSync('curl', args2, { stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 4 * 1024 * 1024 });
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    return { ok: false, err: (e.stderr ? e.stderr.toString('utf8') : e.message || '').trim().slice(0, 200) };
  }
  const size = fs.existsSync(tmp) ? fs.statSync(tmp).size : 0;
  // 小于 100 KB 基本是错误页/截断流（B 站 CDN 偶发 567 + 7 KB 伪 mp4）
  if (size < 100 * 1024) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    return { ok: false, err: `too small (${size}B)` };
  }
  fs.renameSync(tmp, file);
  return { ok: true, size };
}

function sha256(file) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(file));
  return h.digest('hex');
}

function ffprobe(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const j = JSON.parse(out);
    return parseFloat(j.format && j.format.duration) || 0;
  } catch (_) { return 0; }
}

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim();
}

function norm(s) {
  return String(s || '').toLowerCase().replace(/[\s"'“”‘’·・,，。.、:：;；!！?？\-—_()（）\[\]【】《》<>/\\|]/g, '');
}

const BAD = /伴奏|纯音乐|翻唱|鬼畜|音MAD|KTV|教程|钢琴|吉他|简谱|曲谱|合集|混剪|剪辑|reaction|cover|instrumental|karaoke|tutorial|三版|对比|排名|串烧|top\s*\d/i;
const GOOD = /官方|原版|原唱|合唱|军乐|中央乐团|中央广播|纪录片|电影|现场|原声|苏联|红旗|革命|历史|完整版|修复/i;

function scoreCandidate(cand, song) {
  const t = norm(stripHtml(cand.title));
  let s = 0;
  const names = [song.title].concat(song.alias || []).map(norm).filter(Boolean);
  for (const n of names) {
    if (!n) continue;
    if (t === n) s = Math.max(s, 12);
    else if (t.startsWith(n)) s = Math.max(s, 10);
    else if (t.includes(n)) s = Math.max(s, 7);
  }
  if (!s) return -1;
  if (BAD.test(cand.title)) s -= 8;
  if (GOOD.test(cand.title)) s += 3;
  const dur = cand.duration || 0;
  if (!dur) s -= 1;
  else if (dur < args.minDur || dur > args.maxDur) s -= 6;
  else if (dur >= 90 && dur <= 420) s += 2;
  if (/music|音乐|官方|中央|军网|央视|cctv|纪录/i.test(cand.author || '')) s += 2;
  return s;
}

async function biliSearch(song) {
  const kw = encodeURIComponent(song.title || (song.alias && song.alias[0]) || song.q || '');
  const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${kw}&page=1`;
  const headers = { Referer: 'https://www.bilibili.com/', Cookie: BILI_COOKIE };
  let j = curlJson(url, headers);
  // 412 是 B 站限流：等 20 s 再试一次，别直接掉到 YouTube
  if (!j.error && j.code === 412) {
    await sleep(20000);
    j = curlJson(url, headers);
  }
  if (j.error) return { error: j.error };
  if (j.code !== 0) return { error: `bili search code ${j.code} ${j.message || ''}` };
  const list = (j.data && j.data.result) || [];
  // 中文名搜不到时，用别名（多为俄文/原文名）再搜一次
  if (!list.length && song.alias && song.alias[0]) {
    const j2 = curlJson(`https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(song.alias[0])}&page=1`, headers);
    if (!j2.error && j2.code === 0) {
      const l2 = (j2.data && j2.data.result) || [];
      if (l2.length) {
        const c2 = l2.map(x => ({
          platform: 'bilibili', bvid: x.bvid, title: stripHtml(x.title), author: x.author,
          duration: parseDur(x.duration), play: x.play || 0, url: `https://www.bilibili.com/video/${x.bvid}`,
        })).filter(x => x.bvid);
        for (const c of c2) c.score = scoreCandidate(c, song);
        c2.sort((a, b) => b.score - a.score || b.play - a.play);
        return { cands: c2.filter(c => c.score > 0), via: 'alias' };
      }
    }
  }
  const cands = list.map(x => ({
    platform: 'bilibili', bvid: x.bvid, title: stripHtml(x.title), author: x.author,
    duration: parseDur(x.duration), play: x.play || 0, url: `https://www.bilibili.com/video/${x.bvid}`,
  })).filter(x => x.bvid);
  for (const c of cands) c.score = scoreCandidate(c, song);
  cands.sort((a, b) => b.score - a.score || b.play - a.play);
  return { cands };
}

function parseDur(d) {
  if (typeof d === 'number') return d;
  const m = String(d || '').match(/^(\d+):(\d+)$/);
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function biliAudioUrl(bvid) {
  const v = curlJson(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`, {
    Referer: 'https://www.bilibili.com/', Cookie: BILI_COOKIE,
  });
  if (v.error) return { error: v.error };
  if (v.code !== 0) return { error: `bili view code ${v.code}` };
  const d = v.data;
  const pages = d.pages || [];
  const cid = (d.cid || (pages[0] && pages[0].cid));
  if (!cid) return { error: 'no cid' };
  const p = curlJson(`https://api.bilibili.com/x/player/playurl?bvid=${bvid}&cid=${cid}&fnval=16&fourk=1`, {
    Referer: 'https://www.bilibili.com/', Cookie: BILI_COOKIE,
  });
  if (p.error) return { error: p.error };
  if (p.code !== 0) return { error: `bili playurl code ${p.code}` };
  const audios = (p.data && p.data.dash && p.data.dash.audio) || [];
  if (!audios.length) return { error: 'no dash audio (need login for some videos)' };
  audios.sort((a, b) => (b.id || 0) - (a.id || 0) || (b.bandwidth || 0) - (a.bandwidth || 0));
  return {
    urls: audios.map(a => ({ url: a.baseUrl || a.base_url, id: a.id, bandwidth: a.bandwidth })),
    title: d.title,
    duration: d.duration,
  };
}

/** 老视频没有 dash 音频时，走 fnval=1 的 durl（mp4 合并流），再用 ffmpeg 抽音频 */
function biliFallbackMp4(bvid, file) {
  const v = curlJson(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`, {
    Referer: 'https://www.bilibili.com/', Cookie: BILI_COOKIE,
  });
  if (v.error || v.code !== 0) return { ok: false, err: v.error || `view code ${v.code}` };
  const cid = v.data.cid || (v.data.pages && v.data.pages[0] && v.data.pages[0].cid);
  const p = curlJson(`https://api.bilibili.com/x/player/playurl?bvid=${bvid}&cid=${cid}&fnval=1&qn=64`, {
    Referer: 'https://www.bilibili.com/', Cookie: BILI_COOKIE,
  });
  if (p.error || p.code !== 0) return { ok: false, err: p.error || `playurl code ${p.code}` };
  const durl = (p.data && p.data.durl) || [];
  if (!durl.length) return { ok: false, err: 'no durl either' };
  const tmpMp4 = file + '.mp4.part';
  const hdrs = { Referer: 'https://www.bilibili.com/', Origin: 'https://www.bilibili.com' };
  const r = curlDownload(durl[0].url, file.replace(/\.m4a$/, '.mp4src'), hdrs, {});
  if (!r.ok) return { ok: false, err: 'durl ' + r.err };
  const src = file.replace(/\.m4a$/, '.mp4src');
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vn', '-c:a', 'copy', file], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 120000 });
  } catch (e) {
    try { fs.unlinkSync(src); } catch (_) {}
    return { ok: false, err: 'ffmpeg extract failed' };
  }
  try { fs.unlinkSync(src); } catch (_) {}
  return { ok: fs.existsSync(file) && fs.statSync(file).size > 100 * 1024, size: fs.statSync(file).size };
}

function ytSearchDownload(song, file) {
  const res = spawnSync('yt-dlp', ['-x', '--audio-format', 'm4a', '--no-warnings', '--no-playlist',
    '--extractor-args', 'youtube:player_client=web', '-o', file + '.%(ext)s', `ytsearch3:${song.q || song.title}`],
  { encoding: 'utf8', timeout: 300000, stdio: ['ignore', 'pipe', 'pipe'] });
  if (res.status !== 0) return { ok: false, err: (res.stderr || '').split('\n').filter(l => /ERROR/.test(l)).slice(-2).join(' | ').slice(0, 200) };
  const base = path.basename(file).replace(/\.m4a$/, '');
  const dir = path.dirname(file);
  const found = fs.readdirSync(dir).filter(f => f.startsWith(base) && /\.(m4a|webm|mp3|opus|aac)$/i.test(f));
  if (!found.length) return { ok: false, err: 'yt-dlp no file' };
  return { ok: true, file: path.join(dir, found[0]) };
}

function safeName(s) {
  return String(s || '').replace(/[\\/:*?"<>|\n\r\t]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 60);
}

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; }
}

function saveJson(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1), 'utf8');
  fs.renameSync(tmp, file);
}

async function main() {
  const data = loadJson(DATA_FILE, null);
  if (!data || !Array.isArray(data.songs)) { console.error('无法读取 data/red-songs.json'); process.exit(1); }
  const sources = loadJson(SOURCE_FILE, { byTitle: {}, byId: {} });
  const archive = loadJson(ARCHIVE_FILE, { version: 1, updatedAt: '', root: args.out, items: {} });
  archive.root = args.out;
  archive.items = archive.items || {};

  let songs = data.songs;
  if (args.tier) songs = songs.filter(s => s.tier === args.tier);
  if (args.only.length) songs = songs.filter(s => args.only.includes(s.id));
  if (args.search) {
    const q = args.search.toLowerCase();
    songs = songs.filter(s => (s.title + ' ' + (s.alias || []).join(' ')).toLowerCase().includes(q));
  }
  if (args.limit) songs = songs.slice(0, args.limit);

  log(`候选 ${songs.length} 首 | tier=${args.tier || 'ALL'} | out=${args.out} | dryRun=${args.dryRun} | proxy=${args.proxy || '(无)'}`);

  const report = { ok: 0, skipped: 0, failed: 0, failures: [], plan: [] };

  for (let idx = 0; idx < songs.length; idx++) {
    const song = songs[idx];
    const rec = archive.items[song.id];
    const fileName = `${song.id}_${safeName(song.title)}.m4a`;
    const tierDir = path.join(args.out, song.tier || 'X');
    const file = path.join(tierDir, fileName);
    const rel = path.relative(args.out, file).replace(/\\/g, '/');

    if (rec && rec.status === 'ok' && fs.existsSync(file) && fs.statSync(file).size === rec.bytes && !args.force) {
      report.skipped++;
      log(`[${idx + 1}/${songs.length}] SKIP ${song.id} ${song.title}`);
      continue;
    }

    // 1) 显式来源优先（data/red-songs-sources.json）
    const explicit = (sources.byId && sources.byId[song.id]) || null;
    const explicitTitle = sources.byTitle && sources.byTitle[song.title];
    let candidates = [];
    if (explicit && explicit.length) candidates = explicit.map(x => ({ platform: 'bilibili', bvid: x.bvid, title: x.label || song.title, url: `https://www.bilibili.com/video/${x.bvid}`, score: 9, duration: 0, author: '显式来源' }));
    else if (explicitTitle && explicitTitle.length) candidates = explicitTitle.map(x => ({ platform: 'bilibili', bvid: x.bvid, title: x.label || song.title, url: `https://www.bilibili.com/video/${x.bvid}`, score: 9, duration: 0, author: '显式来源' }));
    else if (args.platform !== 'yt') {
      const r = await biliSearch(song);
      if (r.cands) candidates = r.cands.filter(c => c.score > 0);
      else report.failures.push({ id: song.id, title: song.title, stage: 'search', error: r.error });
    }

    // 页面上的显式链接可能已失效（view code -400）：补一轮搜索作后备
    if (candidates.length && candidates[0].author === '显式来源' && args.platform !== 'yt') {
      const r = await biliSearch(song);
      if (r.cands) candidates = candidates.concat(r.cands.filter(c => c.score > 0).slice(0, 4).map(c => ({ ...c, fallback: true })));
    }

    if (args.dryRun) {
      report.plan.push({ id: song.id, title: song.title, file: rel, candidates: candidates.slice(0, 3).map(c => ({ title: c.title, url: c.url, score: c.score, duration: c.duration })) });
      log(`[${idx + 1}/${songs.length}] DRY ${song.id} ${song.title} -> ${candidates.length ? candidates[0].title : '(无候选)'}`);
      continue;
    }

    let done = false;
    let lastErr = '';

    for (const cand of candidates.slice(0, 6)) {
      if (cand.platform === 'bilibili') {
        let info = biliAudioUrl(cand.bvid);
        if (info.error) info = { urls: [], title: cand.title, duration: 0, _err: info.error };
        let got = null;
        for (const u of (info.urls || []).slice(0, 3)) {
          for (const variant of [false, true]) {
            const r = curlDownload(u.url, file, { Referer: 'https://www.bilibili.com/', Origin: 'https://www.bilibili.com' }, { range: variant });
            if (r.ok) { got = { size: r.size, u }; break; }
            lastErr = r.err;
            // 567/截断流：换 Range 再试一次；握手失败：等 8 s 再试
            if (/\(35\)|handshake|SSL/i.test(r.err)) await sleep(8000);
          }
          if (got) break;
          await sleep(1500);
        }
        if (!got) {
          const fb = biliFallbackMp4(cand.bvid, file);
          if (fb.ok) got = { size: fb.size, u: { id: 'durl' } };
          else lastErr = fb.err || lastErr;
        }
        if (!got) continue;
        const dur = ffprobe(file);
        archive.items[song.id] = {
          id: song.id, title: song.title, tier: song.tier, status: 'ok', rel, bytes: fs.statSync(file).size,
          sha256: sha256(file), duration: Math.round(dur || info.duration || 0), platform: 'bilibili',
          url: cand.url, page_title: info.title || cand.title, uploader: cand.author || '', fetchedAt: new Date().toISOString(),
        };
        report.ok++;
        log(`[${idx + 1}/${songs.length}] OK   ${song.id} ${song.title} <- ${cand.bvid} (${Math.round((archive.items[song.id].duration) || 0)}s, ${(archive.items[song.id].bytes / 1048576).toFixed(1)}MB)`);
        done = true;
        break;
      }
    }

    if (!done && args.platform !== 'bili') {
      const r = ytSearchDownload(song, file);
      if (r.ok) {
        const dur = ffprobe(r.file);
        archive.items[song.id] = {
          id: song.id, title: song.title, tier: song.tier, status: 'ok', rel: path.relative(args.out, r.file).replace(/\\/g, '/'),
          bytes: fs.statSync(r.file).size, sha256: sha256(r.file), duration: Math.round(dur), platform: 'youtube',
          url: '', page_title: path.basename(r.file), uploader: '', fetchedAt: new Date().toISOString(),
        };
        report.ok++;
        log(`[${idx + 1}/${songs.length}] OK   ${song.id} ${song.title} <- youtube`);
        done = true;
      } else {
        lastErr = lastErr || r.err;
      }
    }

    if (!done) {
      archive.items[song.id] = {
        id: song.id, title: song.title, tier: song.tier, status: 'failed', rel,
        attempts: ((rec && rec.attempts) || 0) + 1, lastError: (lastErr || 'no candidate').slice(0, 300),
        updatedAt: new Date().toISOString(),
      };
      report.failed++;
      report.failures.push({ id: song.id, title: song.title, error: lastErr || 'no candidate' });
      log(`[${idx + 1}/${songs.length}] FAIL ${song.id} ${song.title} :: ${lastErr || 'no candidate'}`);
    }

    archive.updatedAt = new Date().toISOString();
    saveJson(ARCHIVE_FILE, archive);
    await sleep(2000);
  }

  archive.updatedAt = new Date().toISOString();
  saveJson(ARCHIVE_FILE, archive);

  if (args.dryRun) {
    const planFile = path.join(ROOT, '_local', 'logs', 'fetch-plan.json');
    saveJson(planFile, report.plan);
    log(`dry-run 计划已写 ${planFile}（${report.plan.length} 条）`);
  }

  log(`完成：ok=${report.ok} skip=${report.skipped} fail=${report.failed}`);
  if (report.failures.length) {
    log('失败清单：');
    for (const f of report.failures.slice(0, 200)) log(`  - ${f.id} ${f.title} :: ${f.error}`);
  }
  printSummary(archive);
}

function printSummary(archive) {
  const items = Object.values(archive.items || {});
  const ok = items.filter(x => x.status === 'ok');
  const byTier = {};
  for (const x of ok) byTier[x.tier] = (byTier[x.tier] || 0) + 1;
  const bytes = ok.reduce((a, b) => a + (b.bytes || 0), 0);
  log(`归档：${ok.length} 首 / ${(bytes / 1048576).toFixed(1)} MB | 分级 ${JSON.stringify(byTier)} | 记录 ${ARCHIVE_FILE}`);
}

main().catch(e => { console.error(e); process.exit(1); });
