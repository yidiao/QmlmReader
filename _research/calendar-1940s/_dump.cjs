const fs=require('fs');
const src=fs.readFileSync('data/history-events.js','utf8');
const sandbox={};
const fn=new Function('module', src+'\nmodule.exports=historyData;');
const mod={exports:{}};
fn(mod);
const data=mod.exports;
const out=[];
for(let m=1;m<=12;m++){
  const arr=data[m]||[];
  arr.forEach((e,i)=>{ if(e.year>=1940&&e.year<=1949) out.push({month:m,idx:i,...e}); });
}
fs.writeFileSync('_research/calendar-1940s/_all1940s.json',JSON.stringify(out,null,1));
const byYear={};
out.forEach(e=>{byYear[e.year]=(byYear[e.year]||0)+1});
console.log('total',out.length);
console.log(JSON.stringify(byYear,null,1));
// also total entries
let tot=0; for(let m=1;m<=12;m++) tot+=(data[m]||[]).length;
console.log('all entries',tot);
