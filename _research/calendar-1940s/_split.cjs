const fs=require('fs');
const lines=fs.readFileSync('_research/raw/cpc100.txt','utf8').split(/\r?\n/);
let cur=null, buf={};
for(const ln of lines){
  const m=ln.match(/^(19\d\d|20\d\d)年$/);
  if(m){ cur=m[1]; buf[cur]=[]; continue; }
  if(cur) buf[cur].push(ln);
}
fs.mkdirSync('_research/calendar-1940s/_cpc',{recursive:true});
for(const y of Object.keys(buf)) fs.writeFileSync(`_research/calendar-1940s/_cpc/${y}.txt`, buf[y].join('\n'));
console.log(Object.keys(buf).sort().join(','));
for(const y of ['1940','1941','1942','1943','1944','1945','1946','1947','1948','1949']) console.log(y, (buf[y]||[]).length,'lines');
