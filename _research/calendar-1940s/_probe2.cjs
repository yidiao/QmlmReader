const fs=require('fs');
const src=fs.readFileSync('data/history-events.js','utf8');
const fn=new Function('module', src+'\nmodule.exports=historyData;');
const mod={exports:{}}; fn(mod); const data=mod.exports;
let types={};
for(let m=1;m<=12;m++) for(const e of (data[m]||[])){ types[typeof e.year]=(types[typeof e.year]||0)+1; }
console.log(types);
// entries 1935-1955
const near=[];
for(let m=1;m<=12;m++) for(const e of (data[m]||[])){ const y=Number(e.year); if(y>=1935&&y<=1955) near.push(y); }
const c={}; near.forEach(y=>c[y]=(c[y]||0)+1); console.log(c);
// count 1940s by Number
let n=0; for(let m=1;m<=12;m++) for(const e of (data[m]||[])){ const y=Number(e.year); if(y>=1940&&y<=1949)n++; }
console.log('numeric 1940s',n);
