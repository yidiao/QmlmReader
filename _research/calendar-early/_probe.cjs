// quick reachability probe: one attempt per URL, 12s timeout
const urls = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';
(async () => {
  for (const u of urls) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 12000);
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' }, redirect: 'follow', signal: ac.signal });
      const buf = Buffer.from(await r.arrayBuffer());
      console.log(r.status, buf.length, u);
    } catch (e) {
      console.log('ERR', String(e && e.message || e).slice(0, 60), u);
    } finally { clearTimeout(t); }
  }
})();
